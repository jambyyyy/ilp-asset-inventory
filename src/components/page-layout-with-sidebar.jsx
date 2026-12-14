"use client";

import { AppSidebar } from "@/components/app-sidebar";
import { SiteHeader } from "@/components/site-header";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { setSelectedRoute, updateUser } from "@/redux/slices/user";
import { useRouter, usePathname } from "next/navigation";
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import MyDialogs from "@/components/my-dialogs";
import MySheets from "@/components/my-sheets";

export default function PageLayoutWithSidebar({ children }) {
  const router = useRouter();
  const currentPath = usePathname();
  const dispatch = useDispatch();
  const { isLoggedIn, routes } = useSelector((state) => state.user);

  const checkAuth = () => {
    const savedUser = JSON.parse(localStorage.getItem("user"));
    if (!savedUser) {
      localStorage.removeItem("user");
      router.replace("/login");
      return;
    }
    dispatch(updateUser(savedUser));
  };

  useEffect(() => {
    checkAuth();
  }, []);

  useEffect(() => {
    if (!isLoggedIn) {
      router.replace("/login");
    }
  }, [isLoggedIn]);

  useEffect(() => {
    const currentRoute = routes.find((route) => route.url === currentPath);
    dispatch(setSelectedRoute(currentRoute));
  }, [currentPath]);

  return (
    <SidebarProvider
      style={{
        "--sidebar-width": "calc(var(--spacing) * 72)",
        "--header-height": "calc(var(--spacing) * 12)",
      }}
    >
      <AppSidebar variant="inset" />
      <SidebarInset>
        <SiteHeader />
        <MyDialogs />
        <MySheets />
        <div className="flex flex-1 flex-col">
          <div className="@container/main flex flex-1 flex-col gap-2">
            <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
              {children}
            </div>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
