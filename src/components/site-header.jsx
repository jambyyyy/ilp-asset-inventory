import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { useTheme } from "next-themes";
import { useSelector } from "react-redux";
import { Button } from "@/components/ui/button";
import { IconBrightnessFilled } from "@tabler/icons-react";

export function SiteHeader() {
  const { theme, setTheme } = useTheme();
  const { routes: items } = useSelector((state) => state.user);

  function handleToggleTheme() {
    setTheme(theme === "dark" ? "light" : "dark");
  }

  return (
    <header className="flex h-(--header-height) shrink-0 items-center gap-2 border-b transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-(--header-height)">
      <div className="flex w-full items-center gap-1 px-4 lg:gap-2 lg:px-6">
        <SidebarTrigger className="-ml-1" />
        <Separator
          orientation="vertical"
          className="mx-2 data-[orientation=vertical]:h-4"
        />
        {items.map((item, i) => {
          return (
            item.isActive && (
              <h1 key={i} className="text-base font-medium">
                {item.title}
              </h1>
            )
          );
        })}
        <div className="ml-auto flex items-center gap-2">
          <Button variant="ghost" size="icon" onClick={handleToggleTheme}>
            <IconBrightnessFilled />
          </Button>
        </div>
      </div>
    </header>
  );
}
