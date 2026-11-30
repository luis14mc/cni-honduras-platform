import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createMediaRewriter } from './rewrite-media-urls.mjs';

const origin = 'https://pub-a123.r2.dev';
const proxy = 'https://testing.cni.hn/media';
const rewrite = createMediaRewriter(origin, proxy);

test('rewrites the file and only matching format URLs, then converges', () => {
  const input = {
    url: origin + '/foto.webp',
    formats: {
      small: { url: origin + '/small_foto.webp', width: 500 },
      other: { url: 'https://pub-other.r2.dev/foto.webp' },
      unknown: { width: 100 },
    },
  };
  const output = rewrite(input);
  assert.deepEqual(output, {
    url: proxy + '/foto.webp',
    formats: { ...input.formats, small: { url: proxy + '/small_foto.webp', width: 500 } },
    fileChanged: true,
    variants: 1,
  });
  assert.equal(input.formats.small.url, origin + '/small_foto.webp');
  assert.deepEqual(rewrite(output), { ...output, fileChanged: false, variants: 0 });
});

test('ignores relative URLs, lookalike hostnames and empty format data', () => {
  for (const url of ['/uploads/photo.webp', origin + '.example.com/photo.webp', null]) {
    assert.deepEqual(rewrite({ url, formats: null }), { url, formats: null, fileChanged: false, variants: 0 });
  }
});

test('requires an exact public source and an HTTPS /media destination', () => {
  assert.throws(() => createMediaRewriter('https://r2.dev', proxy), /--from/);
  assert.throws(() => createMediaRewriter(origin, 'http://testing.cni.hn/media'), /--to/);
});
