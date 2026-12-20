/** Patterns copied from the API contract (Username, CreateOrganizationRequest.slug). */
export const USERNAME_PATTERN = /^[a-z][a-z0-9._-]{2,63}$/;
export const SLUG_PATTERN = /^[a-z0-9][a-z0-9-]{1,62}$/;

export function usernameError(value: string): string | undefined {
  if (!value) return "Enter a username.";
  if (!USERNAME_PATTERN.test(value)) return "3–64 characters: start with a letter, then lowercase letters, numbers, dots, dashes or underscores.";
  return undefined;
}

export function displayNameError(value: string): string | undefined {
  if (!value.trim()) return "Enter a display name.";
  if (value.trim().length > 100) return "Use 100 characters or fewer.";
  return undefined;
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 63);
}
