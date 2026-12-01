import { redirect } from "next/navigation";
import { HOME_PATH } from "@/shared/models/navigation";

export default function AdminIndexPage() {
  redirect(HOME_PATH);
}
