"use client";

import { LogOut } from "lucide-react";
import { useLogout } from "@/features/auth/hooks/useLogout";
import { SidebarFooter, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from "@/shared/components/ui/sidebar";

export function LogoutFooter() {
  const { logout, isLoggingOut } = useLogout();
  return (
    <SidebarFooter className="border-t">
      <SidebarMenu>
        <SidebarMenuItem>
          <SidebarMenuButton disabled={isLoggingOut} tooltip="Logout" onClick={logout}>
            <LogOut aria-hidden />
            <span>Logout</span>
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
    </SidebarFooter>
  );
}
