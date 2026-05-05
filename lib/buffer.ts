// ArrayBuffer → base64
export function bufToBase64(buffer: ArrayBuffer) {
  return btoa(String.fromCharCode(...new Uint8Array(buffer)));
}

// base64 → ArrayBuffer
export function base64ToBuf(base64: string) {
  const normalized = base64.replace(/-/g, "+").replace(/_/g, "/");

  // add padding if missing
  const padded = normalized.padEnd(
    normalized.length + ((4 - (normalized.length % 4)) % 4),
    "=",
  );

  return Uint8Array.from(atob(padded), (c) => c.charCodeAt(0)).buffer;
}
