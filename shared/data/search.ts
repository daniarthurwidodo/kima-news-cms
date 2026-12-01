const LIKE_SPECIAL_CHARACTERS = /[\\%_]/g;

// Value for a parameterised `ILIKE $n`: user text matches literally.
export function containsPattern(search: string): string {
  return `%${search.replace(LIKE_SPECIAL_CHARACTERS, "\\$&")}%`;
}
