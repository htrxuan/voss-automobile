/**
 * mobile.de Seller-API accounts to sync, e.g. separate branches/lots each
 * with their own dealer login. Configured as one JSON array so accounts can
 * be added/removed without a code change:
 *   MOBILEDE_ACCOUNTS=[{"label":"München","user":"...","password":"..."}]
 */
export interface MobileDeAccount {
  label: string;
  user: string;
  password: string;
}

export function getAccounts(): MobileDeAccount[] {
  const raw = process.env.MOBILEDE_ACCOUNTS;
  if (!raw) return [];
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error("MOBILEDE_ACCOUNTS is not valid JSON");
  }
  if (!Array.isArray(parsed)) throw new Error("MOBILEDE_ACCOUNTS must be a JSON array");
  return parsed.filter(
    (a): a is MobileDeAccount =>
      typeof a?.label === "string" && typeof a?.user === "string" && typeof a?.password === "string"
  );
}

export function isConfigured(): boolean {
  return getAccounts().length > 0;
}
