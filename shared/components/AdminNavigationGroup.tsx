import Link from "next/link";
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/shared/components/ui/sidebar";
import type { NavigationGroup } from "./adminNavigation";

const ITEM_CLASSES = [
  "relative rounded-sm hover:bg-background [&_svg]:size-5 [&_svg]:text-text-secondary",
  "data-active:text-sidebar-primary data-active:[&_svg]:text-sidebar-primary",
  "data-active:before:absolute data-active:before:inset-y-0 data-active:before:left-0",
  "data-active:before:w-[3px] data-active:before:bg-brand",
].join(" ");

export function AdminNavigationGroup({ group, activePath }: { group: NavigationGroup; activePath: string }) {
  return (
    <SidebarGroup>
      <SidebarGroupLabel className="font-semibold uppercase text-muted-foreground">{group.label}</SidebarGroupLabel>
      <SidebarGroupContent>
        <SidebarMenu>
          {group.items.map(({ label, href, icon: Icon }) => {
            const isActive = activePath.startsWith(href);
            return (
              <SidebarMenuItem key={href}>
                <SidebarMenuButton isActive={isActive} tooltip={label} className={ITEM_CLASSES}
                  render={<Link href={href} aria-current={isActive ? "page" : undefined} />}>
                  <Icon aria-hidden />
                  <span>{label}</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            );
          })}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}
