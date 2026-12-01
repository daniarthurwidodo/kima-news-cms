type Environment = Record<string, string | undefined>;
export type AdminCredentials = { email: string; password?: string };

const EMAIL_FLAG = "--email";
const LOCAL_HOSTS = ["localhost", "127.0.0.1", "[::1]"];

function isLocalDatabase(databaseUrl: string | undefined): boolean {
  if (!databaseUrl || !URL.canParse(databaseUrl)) return false;
  return LOCAL_HOSTS.includes(new URL(databaseUrl).hostname);
}

function fromEnvironment(env: Environment): AdminCredentials {
  // The password in .env.local is for development; it must not reach a shared database.
  if (!isLocalDatabase(env.DATABASE_URL)) {
    throw new Error(`ADMIN_PASSWORD is only used with a local database. Pass ${EMAIL_FLAG} instead.`);
  }
  const { ADMIN_EMAIL: email, ADMIN_PASSWORD: password } = env;
  if (!email || !password) {
    throw new Error(`Set ADMIN_EMAIL and ADMIN_PASSWORD in .env.local, or pass ${EMAIL_FLAG} you@example.com`);
  }
  return { email, password };
}

export function resolveAdminCredentials(argv: string[], env: Environment): AdminCredentials {
  const flagIndex = argv.indexOf(EMAIL_FLAG);
  if (flagIndex === -1) return fromEnvironment(env);

  const email = argv[flagIndex + 1];
  if (!email) throw new Error(`Usage: npm run admin:create -- ${EMAIL_FLAG} you@example.com`);
  return { email };
}
