import { createInterface } from "node:readline/promises";
import { Writable } from "node:stream";
import { logger } from "@/shared/lib/logger";
import { createAdmin } from "@/features/auth/services/adminUserService";
import { resolveAdminCredentials } from "./adminCredentials";
import { runDatabaseTask } from "./runDatabaseTask";

async function askPassword(): Promise<string> {
  // Output is swallowed so the password is not echoed to the terminal.
  const silent = new Writable({ write: (_chunk, _encoding, done) => done() });
  const reader = createInterface({ input: process.stdin, output: silent, terminal: process.stdin.isTTY });
  process.stdout.write("Password: ");
  try {
    return await reader.question("");
  } finally {
    reader.close();
    process.stdout.write("\n");
  }
}

void runDatabaseTask(async () => {
  const { email, password } = resolveAdminCredentials(process.argv, process.env);
  await createAdmin({ email, password: password ?? (await askPassword()) });
  logger.info("Admin created");
});
