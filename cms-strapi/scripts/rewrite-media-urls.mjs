import { parseArgs } from 'node:util';
import { pathToFileURL } from 'node:url';

export function createMediaRewriter(from, to) {
  const source = new URL(from);
  const target = new URL(to);
  const clean = (url) => url.protocol === 'https:' && !url.username && !url.password &&
    !url.port && !url.search && !url.hash;
  if (!clean(source) || !/^pub-[a-z0-9]+\.r2\.dev$/i.test(source.hostname) || source.pathname !== '/') {
    throw new Error('--from must be the HTTPS origin of the old public r2.dev bucket.');
  }
  if (!clean(target) || !/^\/media\/?$/.test(target.pathname) || target.hostname.endsWith('.r2.dev')) {
    throw new Error('--to must be an HTTPS site origin followed by /media.');
  }
  const prefix = source.origin + '/';
  const replacement = target.origin + '/media/';
  const rewrite = (url) => typeof url === 'string' && url.startsWith(prefix)
    ? replacement + url.slice(prefix.length)
    : url;

  return function rewriteFile({ url, formats }) {
    const nextUrl = rewrite(url);
    let nextFormats = formats;
    let variants = 0;
    for (const [name, format] of Object.entries(formats ?? {})) {
      const updated = rewrite(format?.url);
      if (updated !== format?.url) {
        if (nextFormats === formats) nextFormats = { ...formats };
        nextFormats[name] = { ...format, url: updated };
        variants++;
      }
    }
    return { url: nextUrl, formats: nextFormats, fileChanged: nextUrl !== url, variants };
  };
}

async function main() {
  const { values } = parseArgs({
    options: {
      from: { type: 'string' },
      to: { type: 'string' },
      apply: { type: 'boolean', default: false },
    },
  });
  const rewrite = createMediaRewriter(values.from, values.to);
  const { DATABASE_URL, DATABASE_SCHEMA = 'public', DATABASE_SSL, DATABASE_SSL_REJECT_UNAUTHORIZED } = process.env;
  if (!DATABASE_URL) throw new Error('DATABASE_URL is required.');
  if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(DATABASE_SCHEMA)) throw new Error('Invalid DATABASE_SCHEMA.');
  const table = `"${DATABASE_SCHEMA}"."files"`;
  const { default: pg } = await import('pg');
  const client = new pg.Client({
    connectionString: DATABASE_URL,
    ...(DATABASE_SSL === 'true' ? { ssl: { rejectUnauthorized: DATABASE_SSL_REJECT_UNAUTHORIZED !== 'false' } } : {}),
  });
  const summary = { mode: values.apply ? 'apply' : 'audit', scanned: 0, rows: 0, fileUrls: 0, formatUrls: 0 };
  await client.connect();
  try {
    await client.query(values.apply ? 'BEGIN' : 'BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY');
    let after = 0;
    while (true) {
      const { rows } = await client.query(
        `SELECT id, url, formats FROM ${table} WHERE id > $1 ORDER BY id LIMIT 250${values.apply ? ' FOR UPDATE' : ''}`,
        [after]
      );
      if (!rows.length) break;
      summary.scanned += rows.length;
      after = rows.at(-1).id;
      for (const row of rows) {
        const updated = rewrite(row);
        if (!updated.fileChanged && !updated.variants) continue;
        summary.rows++;
        summary.fileUrls += Number(updated.fileChanged);
        summary.formatUrls += updated.variants;
        if (values.apply) {
          await client.query(`UPDATE ${table} SET url = $1, formats = $2 WHERE id = $3`, [
            updated.url, updated.formats === null ? null : JSON.stringify(updated.formats), row.id,
          ]);
        }
      }
    }
    await client.query('COMMIT');
    console.log(JSON.stringify(summary));
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    await client.end();
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  });
}
