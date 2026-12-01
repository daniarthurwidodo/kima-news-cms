import Image from "next/image";
import { initialsOf } from "@/features/contacts/lib/initials";
import type { Contact } from "@/features/contacts/models/contact";

const THUMBNAIL_SIZE_PX = 32;

export function ContactThumbnail({ contact }: { contact: Pick<Contact, "name" | "photoUrl"> }) {
  if (contact.photoUrl) {
    return (
      <Image src={contact.photoUrl} alt={`Foto ${contact.name}`} unoptimized width={THUMBNAIL_SIZE_PX}
        height={THUMBNAIL_SIZE_PX} className="size-8 rounded-full object-cover" />
    );
  }
  return (
    <span aria-hidden className="flex size-8 items-center justify-center rounded-full bg-muted text-xs font-bold text-muted-foreground">
      {initialsOf(contact.name)}
    </span>
  );
}
