"use client";

import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { setSelectedRoute } from "@/redux/slices/user";
import { useRouter } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import {
  IconChartBar,
  IconDashboard,
  IconFolder,
  IconListDetails,
  IconUsers,
} from "@tabler/icons-react";
import { NavUser } from "@/components/nav-user";

export function NavMain() {
  const dispatch = useDispatch();
  const router = useRouter();
  const { routes: items } = useSelector((state) => state.user);

  const handleClick = (route) => {
    dispatch(setSelectedRoute(route));
    router.push(route?.url);
  };

  const iconMap = {
    dashboard: IconDashboard,
    listDetails: IconListDetails,
    chartBar: IconChartBar,
    folder: IconFolder,
    users: IconUsers,
  };

  return (
    <SidebarGroup>
      <SidebarGroupContent className="flex flex-col gap-2">
        <NavUser />
        <SidebarMenu>
          {items.map((item, i) => {
            const Icon = iconMap[item.icon];

            return (
              <SidebarMenuItem key={i}>
                <SidebarMenuButton
                  tooltip={item.title}
                  isActive={item.isActive}
                  onClick={() => handleClick(item)}
                >
                  {Icon && <Icon />}
                  <span>{item.title}</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            );
          })}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}
