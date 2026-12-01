import { z } from "zod";
import { phoneSchema } from "@/shared/lib/phone";
import { storedImageUrlSchema } from "@/shared/models/storedImage";

export const MAX_NAME_LENGTH = 100;
export const MAX_ADDRESS_LENGTH = 255;
const MAX_URL_LENGTH = 2048;
const HTTPS_PROTOCOL = "https:";
const ANY_PATH = "/";
const MAPS_PATH = "/maps";

type AllowedPathByHost = ReadonlyMap<string, string>;

// Host → path the link must start with. A Map, so hosts like "constructor" never match.
export const ALLOWED_HOSTS = {
  mapsUrl: new Map([
    ["google.com", MAPS_PATH],
    ["www.google.com", MAPS_PATH],
    ["maps.google.com", ANY_PATH],
    ["maps.app.goo.gl", ANY_PATH],
    ["goo.gl", MAPS_PATH],
  ]),
  youtubeUrl: new Map([
    ["youtube.com", ANY_PATH],
    ["www.youtube.com", ANY_PATH],
    ["m.youtube.com", ANY_PATH],
    ["youtu.be", ANY_PATH],
  ]),
  instagramUrl: new Map([
    ["instagram.com", ANY_PATH],
    ["www.instagram.com", ANY_PATH],
  ]),
  facebookUrl: new Map([
    ["facebook.com", ANY_PATH],
    ["www.facebook.com", ANY_PATH],
    ["m.facebook.com", ANY_PATH],
    ["fb.com", ANY_PATH],
  ]),
} satisfies Record<string, AllowedPathByHost>;

function isAllowedLink(value: string, allowedHosts?: AllowedPathByHost): boolean {
  if (!URL.canParse(value)) return false;
  const { protocol, hostname, pathname } = new URL(value);
  if (protocol !== HTTPS_PROTOCOL) return false;
  if (!allowedHosts) return true;
  const requiredPath = allowedHosts.get(hostname);
  return requiredPath !== undefined && pathname.startsWith(requiredPath);
}

// null = link hidden in the app. "" is never accepted: the payload builder sends null instead.
const linkSchema = (message: string, allowedHosts?: AllowedPathByHost) =>
  z
    .string()
    .max(MAX_URL_LENGTH, `Maksimal ${MAX_URL_LENGTH} karakter`)
    .refine((value) => isAllowedLink(value, allowedHosts), message)
    .nullable();

const text = (maxLength: number) =>
  z.string().trim().min(1, "Wajib diisi").max(maxLength, `Maksimal ${maxLength} karakter`);

export const churchProfileInputSchema = z.object({
  name: text(MAX_NAME_LENGTH),
  logoUrl: storedImageUrlSchema,
  address: text(MAX_ADDRESS_LENGTH).nullable(),
  mapsUrl: linkSchema("Link harus https Google Maps", ALLOWED_HOSTS.mapsUrl),
  youtubeUrl: linkSchema("Link harus https YouTube", ALLOWED_HOSTS.youtubeUrl),
  instagramUrl: linkSchema("Link harus https Instagram", ALLOWED_HOSTS.instagramUrl),
  facebookUrl: linkSchema("Link harus https Facebook", ALLOWED_HOSTS.facebookUrl),
  websiteUrl: linkSchema("Link harus diawali https://"),
  whatsappNumber: phoneSchema.nullable(),
});

export type ChurchProfileInput = z.output<typeof churchProfileInputSchema>;
export type ChurchProfile = ChurchProfileInput;
export type AdminChurchProfile = ChurchProfile & { updatedAt: string };
