import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export const getApiUrl = () => {
  if (typeof window !== "undefined") {
    const hostname = window.location.hostname;

    if (hostname.includes("30.")) {
      return process.env.NEXT_PUBLIC_API_URL_VLAN_30;
    } else if (hostname.includes("35.")) {
      return process.env.NEXT_PUBLIC_API_URL_VLAN_35;
    } else {
      return process.env.NEXT_PUBLIC_API_URL;
    }
  }

  return process.env.NEXT_PUBLIC_API_URL;
};

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}
