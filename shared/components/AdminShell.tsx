"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/shared/components/ui/sidebar";
import { AdminNavigationGroup } from "./AdminNavigationGroup";
import { ADMIN_NAVIGATION } from "./adminNavigation";

function SidebarBrand() {
  return (
    <SidebarHeader className="flex-row items-center gap-2 p-4 group-data-[collapsible=icon]:p-2">
      <span aria-hidden className="size-3 shrink-0 rounded-full bg-brand group-data-[collapsible=icon]:mx-auto" />
      <span className="truncate font-extrabold group-data-[collapsible=icon]:hidden">Kima News CMS</span>
    </SidebarHeader>
  );
}

export function AdminShell({ children, footer }: { children: ReactNode; footer?: ReactNode }) {
  const activePath = usePathname();
  return (
    <SidebarProvider>
      <Sidebar collapsible="icon">
        <SidebarBrand />
        <SidebarContent>
          {ADMIN_NAVIGATION.map((group) => (
            <AdminNavigationGroup key={group.label} group={group} activePath={activePath} />
          ))}
        </SidebarContent>
        {footer}
      </Sidebar>
      <SidebarInset className="bg-background">
        <div className="p-2">
          <SidebarTrigger aria-label="Buka/tutup menu" className="size-11" />
        </div>
        <div className="px-6 pb-6">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  );
}
