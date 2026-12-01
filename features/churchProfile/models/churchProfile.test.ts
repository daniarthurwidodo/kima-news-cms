import { describe, expect, it } from "vitest";
import { churchProfileInputSchema } from "./churchProfile";

const EMPTY_LINKS = {
  logoUrl: null, address: null, mapsUrl: null, youtubeUrl: null, instagramUrl: null,
  facebookUrl: null, websiteUrl: null, whatsappNumber: null,
};
const NAME_ONLY = { name: "Kima", ...EMPTY_LINKS };
const issuePaths = (input: unknown) =>
  churchProfileInputSchema.safeParse(input).error?.issues.map((issue) => issue.path[0]);

describe("churchProfileInputSchema", () => {
  it("accepts a name with every other field null", () => {
    expect(churchProfileInputSchema.parse(NAME_ONLY)).toEqual(NAME_ONLY);
  });

  it("trims the name and address and normalises the WhatsApp number (AC-5)", () => {
    const parsed = churchProfileInputSchema.parse({
      ...NAME_ONLY, name: " Kima ", address: " Jl. Damai 1 ", whatsappNumber: "0812-3456-7890",
    });
    expect(parsed).toMatchObject({ name: "Kima", address: "Jl. Damai 1", whatsappNumber: "+6281234567890" });
  });

  it.each([
    ["mapsUrl", "https://www.google.com/maps/place/Kima"],
    ["mapsUrl", "https://google.com/maps?q=Kima"],
    ["mapsUrl", "https://maps.google.com/?q=Kima"],
    ["mapsUrl", "https://maps.app.goo.gl/abc123"],
    ["mapsUrl", "https://goo.gl/maps/abc123"],
    ["youtubeUrl", "https://www.youtube.com/@kima"],
    ["youtubeUrl", "https://youtube.com/@kima"],
    ["youtubeUrl", "https://m.youtube.com/@kima"],
    ["youtubeUrl", "https://youtu.be/abc"],
    ["instagramUrl", "https://instagram.com/kima"],
    ["instagramUrl", "https://www.instagram.com/kima"],
    ["facebookUrl", "https://facebook.com/kima"],
    ["facebookUrl", "https://www.facebook.com/kima"],
    ["facebookUrl", "https://m.facebook.com/kima"],
    ["facebookUrl", "https://fb.com/kima"],
    ["websiteUrl", "https://kima.or.id/tentang"],
    ["logoUrl", "/uploads/logo-1.png"],
  ])("accepts %s %s", (field, value) => {
    expect(issuePaths({ ...NAME_ONLY, [field]: value })).toBeUndefined();
  });

  it.each([
    ["name", ""],
    ["name", "   "],
    ["name", "a".repeat(101)],
    ["name", null],
    ["address", ""],
    ["address", "   "],
    ["address", "a".repeat(256)],
    ["mapsUrl", "https://www.google.com/search?q=Kima"],
    ["mapsUrl", "https://goo.gl/abc123"],
    ["mapsUrl", "http://maps.google.com/?q=Kima"],
    ["youtubeUrl", "https://evil.com/x"],
    ["youtubeUrl", "https://youtube.com.evil.com/x"],
    ["youtubeUrl", "https://youtube.com@evil.com/x"],
    ["youtubeUrl", "http://youtube.com/@kima"],
    ["instagramUrl", "https://facebook.com/kima"],
    ["facebookUrl", "https://instagram.com/kima"],
    ["facebookUrl", ""],
    ["websiteUrl", "http://kima.or.id"],
    ["websiteUrl", "kima.or.id"],
    ["websiteUrl", `https://kima.or.id/${"a".repeat(2048)}`],
    ["whatsappNumber", "12345"],
    ["whatsappNumber", ""],
    ["logoUrl", "https://evil.com/x.png"],
  ])("rejects %s %j (AC-4, AC-6)", (field, value) => {
    expect(issuePaths({ ...NAME_ONLY, [field]: value })).toEqual([field]);
  });

  it("requires every field to be sent, as null when empty", () => {
    expect(issuePaths({ name: "Kima" })).toEqual(Object.keys(EMPTY_LINKS));
  });
});
