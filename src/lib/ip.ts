export type ParsedEntry = { value: string; version: 4 | 6; prefix: number | null; note?: string; broad: boolean };

function ipv4ToInt(address: string): number | null {
  const parts = address.split(".");
  if (parts.length !== 4) return null;
  let total = 0;
  for (const part of parts) {
    if (!/^(0|[1-9]\d{0,2})$/.test(part)) return null;
    const n = Number(part);
    if (n > 255) return null;
    total = total * 256 + n;
  }
  return total;
}

function intToIpv4(value: number): string {
  return [24, 16, 8, 0].map((shift) => Math.floor(value / 2 ** shift) % 256).join(".");
}

function isIpv6(address: string): boolean {
  if (!address.includes(":") || /[^0-9a-fA-F:.]/.test(address)) return false;
  try {
    return new URL(`http://[${address}]/`).hostname.length > 2;
  } catch {
    return false;
  }
}

/** Validates an IPv4/IPv6 address or CIDR range. The backend validates again and stores normalized networks. */
export function parseEntry(raw: string): { ok: true; entry: ParsedEntry } | { ok: false; error: string } {
  const value = raw.trim();
  if (!value) return { ok: false, error: "Enter an IP address or CIDR range." };
  const [address, prefixText, extra] = value.split("/");
  if (extra !== undefined) return { ok: false, error: "Use one address with an optional /prefix." };
  const prefix = prefixText === undefined ? null : /^\d{1,3}$/.test(prefixText) ? Number(prefixText) : NaN;

  const v4 = ipv4ToInt(address);
  if (v4 !== null) {
    if (Number.isNaN(prefix) || (prefix !== null && prefix > 32)) return { ok: false, error: "IPv4 prefixes go from /0 to /32." };
    let note: string | undefined;
    if (prefix !== null && prefix < 32) {
      const size = 2 ** (32 - prefix);
      const network = Math.floor(v4 / size) * size;
      if (network !== v4) note = `Will be stored as ${intToIpv4(network)}/${prefix}.`;
    }
    return { ok: true, entry: { value, version: 4, prefix, note, broad: prefix !== null && prefix < 16 } };
  }
  if (isIpv6(address)) {
    if (Number.isNaN(prefix) || (prefix !== null && prefix > 128)) return { ok: false, error: "IPv6 prefixes go from /0 to /128." };
    return { ok: true, entry: { value, version: 6, prefix, broad: prefix !== null && prefix < 32 } };
  }
  return { ok: false, error: "That isn't a valid IPv4 or IPv6 address." };
}

export const MAX_ENTRIES = 32;
