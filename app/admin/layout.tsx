import { AdminSessionGate } from "@/features/auth/components/AdminSessionGate";
import { LogoutFooter } from "@/features/auth/components/LogoutFooter";
import { AdminShell } from "@/shared/components/AdminShell";

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <AdminShell footer={<LogoutFooter />}>
      <AdminSessionGate>{children}</AdminSessionGate>
    </AdminShell>
  );
}
