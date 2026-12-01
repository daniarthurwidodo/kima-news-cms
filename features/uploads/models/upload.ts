export const MAX_IMAGE_BYTES = 2 * 1024 * 1024;

export type ImageType = { contentType: string; extension: string; matches: (bytes: Buffer) => boolean };

const startsWith = (bytes: Buffer, signature: number[], offset = 0) =>
  signature.every((value, index) => bytes[offset + index] === value);
const ascii = (text: string) => [...Buffer.from(text, "ascii")];

// The file's own bytes decide its type; the browser's Content-Type can be anything.
export const IMAGE_TYPES: ImageType[] = [
  { contentType: "image/jpeg", extension: "jpg", matches: (bytes) => startsWith(bytes, [0xff, 0xd8, 0xff]) },
  {
    contentType: "image/png",
    extension: "png",
    matches: (bytes) => startsWith(bytes, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  },
  {
    contentType: "image/webp",
    extension: "webp",
    matches: (bytes) => startsWith(bytes, ascii("RIFF")) && startsWith(bytes, ascii("WEBP"), 8),
  },
];
