import { GetObjectCommand, HeadObjectCommand, S3Client } from "@aws-sdk/client-s3";
import {
  allowsMediaRange,
  matchesMediaETag,
  mediaResponseHeaders,
  publicMediaKey,
} from "@/src/lib/mediaProxy";

export const runtime = "nodejs";

type Context = { params: Promise<{ key: string[] }> };
const PUBLIC_BUCKETS = new Set(["cni-media-test", "cni-media-prod"]);
let storage: { client: S3Client; bucket: string } | undefined;

function publicStorage() {
  if (storage) return storage;
  const { MEDIA_BUCKET: bucket, MEDIA_ENDPOINT: endpoint,
    MEDIA_ACCESS_KEY: accessKeyId, MEDIA_SECRET_KEY: secretAccessKey } = process.env;
  if (!bucket || !PUBLIC_BUCKETS.has(bucket) || !endpoint || !accessKeyId || !secretAccessKey) return null;
  storage = {
    bucket,
    client: new S3Client({
      endpoint,
      region: "auto",
      forcePathStyle: true,
      credentials: { accessKeyId, secretAccessKey },
    }),
  };
  return storage;
}

function empty(status: number, extra: Record<string, string> = {}): Response {
  return new Response(null, {
    status,
    headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", ...extra },
  });
}

function s3Status(error: unknown): number | undefined {
  return (error as { $metadata?: { httpStatusCode?: number } } | null)?.$metadata?.httpStatusCode;
}

async function serve(request: Request, { params }: Context): Promise<Response> {
  const key = publicMediaKey((await params).key);
  if (!key) return empty(404);
  const source = publicStorage();
  if (!source) return empty(503);

  const { client, bucket } = source;
  const input = { Bucket: bucket, Key: key };
  const options = { abortSignal: request.signal };
  const head = () => client.send(new HeadObjectCommand(input), options);
  const condition = request.headers.get("If-None-Match");
  const requestedRange = request.headers.get("Range");
  let range = request.method === "GET" && requestedRange && /^bytes=(?:\d+-\d*|-\d+)$/i.test(requestedRange)
    ? requestedRange.toLowerCase()
    : undefined;
  const ifRange = range ? request.headers.get("If-Range") : null;

  try {
    if (request.method === "HEAD" || condition || ifRange) {
      const metadata = await head();
      if (condition && matchesMediaETag(condition, metadata.ETag)) {
        return new Response(null, { status: 304, headers: mediaResponseHeaders(metadata, true) });
      }
      if (request.method === "HEAD") {
        return new Response(null, { headers: mediaResponseHeaders(metadata) });
      }
      if (!allowsMediaRange(ifRange, metadata.ETag, metadata.LastModified)) range = undefined;
    }

    const object = await client.send(new GetObjectCommand({ ...input, Range: range }), options);
    if (!object.Body) return empty(502);
    return new Response(object.Body.transformToWebStream(), {
      status: object.ContentRange ? 206 : 200,
      headers: mediaResponseHeaders(object),
    });
  } catch (error) {
    const status = s3Status(error);
    if (status === 403 || status === 404) return empty(404);
    if (status === 416) {
      const metadata = await head().catch(() => null);
      if (metadata?.ContentLength !== undefined) {
        return empty(416, { "Content-Range": `bytes */${metadata.ContentLength}` });
      }
      return empty(416);
    }
    return empty(502);
  }
}

export const GET = serve;
export const HEAD = serve;
