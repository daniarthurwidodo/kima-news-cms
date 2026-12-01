export const HOME_PATH = "/admin/renungan";
export const ADMIN_ROOT_PATH = "/admin";
export const LOGIN_PATH = "/login";
// Only used to resolve relative paths; never requested.
const PLACEHOLDER_ORIGIN = "http://cms.invalid";

export function loginPathFor(destination: string): string {
  return `${LOGIN_PATH}?${new URLSearchParams({ next: destination })}`;
}

export function safeAdminPath(candidate: string | null): string {
  if (!candidate?.startsWith("/")) return HOME_PATH;

  const url = new URL(candidate, PLACEHOLDER_ORIGIN);
  const isAdminPath = url.pathname === ADMIN_ROOT_PATH || url.pathname.startsWith(`${ADMIN_ROOT_PATH}/`);
  if (url.origin !== PLACEHOLDER_ORIGIN || !isAdminPath) return HOME_PATH;
  return `${url.pathname}${url.search}`;
}
