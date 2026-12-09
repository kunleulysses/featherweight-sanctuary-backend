// Validation bounds each serialized package independently of provider tokenization.
const MAX_PACKAGE_BYTES = 20_000;

export function checkPackageSize(payload) {
  const bytes = Buffer.byteLength(JSON.stringify(payload), 'utf8');
  return { ok: bytes <= MAX_PACKAGE_BYTES, bytes, limitBytes: MAX_PACKAGE_BYTES };
}
