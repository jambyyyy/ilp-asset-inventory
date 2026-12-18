"use client";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

// Goes to the previous page; falls back to the home page when the tab has no history
export default function BackButton({ fallback = "/" }: { fallback?: string }) {
  const router = useRouter();
  return (
    <Button
      type="button"
      size="sm"
      variant="outline"
      className="mb-4"
      onClick={() =>
        window.history.length > 1 ? router.back() : router.push(fallback)
      }
    >
      <ArrowLeft size={16} />
      Back
    </Button>
  );
}