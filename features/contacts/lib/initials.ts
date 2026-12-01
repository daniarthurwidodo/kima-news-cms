const MAX_INITIALS = 2;
const NO_INITIALS = "?";
const TITLES = new Set(["pdt.", "pnt.", "ev.", "bpk.", "ibu", "sdr.", "sdri."]);

// Same rule as the client avatar (07 §7): leading titles dropped, first letter of the first two words.
export function initialsOf(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  const firstNameIndex = words.findIndex((word) => !TITLES.has(word.toLowerCase()));
  if (firstNameIndex < 0) return NO_INITIALS;
  return words
    .slice(firstNameIndex, firstNameIndex + MAX_INITIALS)
    // Array.from splits by code point, so an emoji or other astral character stays whole.
    .map((word) => Array.from(word)[0].toUpperCase())
    .join("");
}
