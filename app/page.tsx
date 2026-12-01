import { redirect } from "next/navigation";
import { HOME_PATH } from "@/models/navigation";

export default function Page() {
  redirect(HOME_PATH);
}
