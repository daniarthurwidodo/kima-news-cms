import { redirect } from "next/navigation";
import { HOME_PATH } from "@/shared/models/navigation";

export default function Page() {
  redirect(HOME_PATH);
}
