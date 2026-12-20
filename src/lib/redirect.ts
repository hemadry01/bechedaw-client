/**
 * Resolves the `redirect` search param to a same-site path.
 * Anything missing, external, or protocol-relative falls back to the home page
 * so the param can never be used as an open redirect.
 */
export function getSafeRedirect(value: string | null | undefined): string {
  if (!value) return "/";
  if (!value.startsWith("/") || value.startsWith("//")) return "/";
  return value;
}
