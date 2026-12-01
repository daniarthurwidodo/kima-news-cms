import { BookOpen, BookUser, Church, CirclePlay, MessageCircleHeart, Newspaper, ToggleRight, Users, Wallet } from "lucide-react";
import type { LucideIcon } from "lucide-react";

export type NavigationGroup = { label: string; items: { label: string; href: string; icon: LucideIcon }[] };

export const ADMIN_NAVIGATION: NavigationGroup[] = [
  {
    label: "Konten",
    items: [
      { label: "Renungan", href: "/admin/renungan", icon: BookOpen },
      { label: "Warta", href: "/admin/warta", icon: Newspaper },
      { label: "Kotbah", href: "/admin/kotbah", icon: CirclePlay },
    ],
  },
  {
    label: "Komunitas",
    items: [
      { label: "Komsel", href: "/admin/komsel", icon: Users },
      { label: "Prayer Req.", href: "/admin/prayer-requests", icon: MessageCircleHeart },
    ],
  },
  { label: "Giving", items: [{ label: "Persembahan", href: "/admin/persembahan", icon: Wallet }] },
  { label: "Direktori", items: [{ label: "Contacts", href: "/admin/contacts", icon: BookUser }] },
  {
    label: "Pengaturan",
    items: [
      { label: "Profil Gereja", href: "/admin/church-profile", icon: Church },
      { label: "Feature Flags", href: "/admin/feature-flags", icon: ToggleRight },
    ],
  },
];
