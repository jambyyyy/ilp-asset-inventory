"use client";

import {
  IconLogout,
  IconSettings,
  IconEdit,
  IconUser,
} from "@tabler/icons-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { useRouter } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import { updateUser } from "@/redux/slices/user";
import { updateDialog } from "@/redux/slices/dialogs";
import { updateSheet } from "@/redux/slices/sheets";

export function NavUser() {
  const router = useRouter();
  const dispatch = useDispatch();
  const { isMobile } = useSidebar();
  const { user } = useSelector((state) => state.user);

  const handleLogout = () => {
    dispatch(
      updateDialog({
        key: "isShowAreYouSure",
        value: true,
      })
    );
  };

  function handleShowChangePasswordDialog() {
    dispatch(
      updateDialog({
        key: "isShowChangePassword",
        value: true,
      })
    );
  }

  function handleShowProfileSheet() {
    dispatch(
      updateSheet({
        key: "isShowEditProfile",
        value: true,
      })
    );
  }

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton
              size="lg"
              className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
            >
              <Avatar className="h-8 w-8 rounded-lg grayscale">
                <AvatarImage
                  src={user?.avatar}
                  alt={`${user?.first_name} ${user?.last_name}`}
                />
                <AvatarFallback className="rounded-lg">CN</AvatarFallback>
              </Avatar>
              <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-medium text-transform: capitalize">{`${user?.first_name} ${user?.last_name}`}</span>
                <span className="text-muted-foreground truncate text-xs">
                  {user?.email}
                </span>
              </div>
              <IconSettings className="ml-auto size-4" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-lg"
            side={isMobile ? "bottom" : "right"}
            align="end"
            sideOffset={4}
          >
            <DropdownMenuLabel className="p-0 font-normal">
              <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                <Avatar className="h-8 w-8 rounded-lg">
                  <AvatarImage
                    src={user?.avatar}
                    alt={`${user?.first_name} ${user?.last_name}`}
                  />
                  <AvatarFallback className="rounded-lg">CN</AvatarFallback>
                </Avatar>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-medium text-transform: capitalize">{`${user?.first_name} ${user?.last_name}`}</span>
                  <span className="text-muted-foreground truncate text-xs">
                    {user?.email}
                  </span>
                </div>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleShowProfileSheet}>
              <IconUser />
              Profile
            </DropdownMenuItem>
            <DropdownMenuItem onClick={handleShowChangePasswordDialog}>
              <IconEdit />
              Change Password
            </DropdownMenuItem>
            <DropdownMenuItem variant="destructive" onClick={handleLogout}>
              <IconLogout />
              Log out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
