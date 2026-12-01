import { assertSaltConfigured } from "@/features/prayerRequests/lib/submitterHash";

const NODE_RUNTIME = "nodejs";

export async function register() {
  if (process.env.NEXT_RUNTIME !== NODE_RUNTIME) return;
  assertSaltConfigured();
}
