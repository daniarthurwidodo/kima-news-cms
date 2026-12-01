import { put } from "@vercel/blob";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const LOCAL_DIRECTORY = "public/uploads";
const LOCAL_URL_PREFIX = "/uploads";

async function saveToBlob(name: string, bytes: Buffer, contentType: string): Promise<string> {
  if (!process.env.BLOB_READ_WRITE_TOKEN) throw new Error("BLOB_READ_WRITE_TOKEN is not set");
  const { url } = await put(name, bytes, { access: "public", contentType });
  return url;
}

// Local storage is for `next dev`: `next start` does not serve files added after the build.
async function saveToDisk(name: string, bytes: Buffer): Promise<string> {
  const directory = path.join(/* turbopackIgnore: true */ process.cwd(), LOCAL_DIRECTORY);
  await mkdir(directory, { recursive: true });
  await writeFile(path.join(directory, name), bytes);
  return `${LOCAL_URL_PREFIX}/${name}`;
}

export function saveImage(name: string, bytes: Buffer, contentType: string): Promise<string> {
  return process.env.VERCEL ? saveToBlob(name, bytes, contentType) : saveToDisk(name, bytes);
}
