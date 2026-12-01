import { createInterface } from "node:readline/promises";
import { Writable } from "node:stream";
import { logger } from "@/shared/lib/logger";
import { createAdmin } from "@/features/auth/services/adminUserService";
import { runDatabaseTask } from "./runDatabaseTask";

const EMAIL_FLAG = "--email";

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
  const email = process.argv[process.argv.indexOf(EMAIL_FLAG) + 1];
  if (!process.argv.includes(EMAIL_FLAG) || !email) throw new Error("Usage: npm run admin:create -- --email you@example.com");

  await createAdmin({ email, password: await askPassword() });
  logger.info("Admin created");
});
