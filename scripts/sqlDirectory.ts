import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { SqlFiles } from "./migrationRunner";

export function sqlDirectory(relativePath: string): SqlFiles {
  const directory = path.resolve(process.cwd(), relativePath);
  return {
    list: () => readdir(directory),
    read: (fileName) => readFile(path.join(directory, fileName), "utf8"),
  };
}
