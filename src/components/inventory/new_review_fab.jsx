"use client";
import { useEffect, useState } from "react";
import { Plus, X } from "lucide-react";
import NewReviewForm from "@/components/inventory/new_review_form";
export default function NewReviewFab() {
  const [open, setOpen] = useState(false);
  // Esc closes the form
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  return (
    <>
      {!open && (
        <button
          aria-label="New review"
          title="New review"
          onClick={() => setOpen(true)}
          className="fixed bottom-6 right-6 z-40 grid h-14 w-14 place-items-center rounded-full bg-ilp text-white shadow-xl transition hover:scale-105 hover:bg-ilp-dark"
        >
          <Plus size={28} />
        </button>
      )}

      {open && (
        <div
          className="fixed inset-0 z-50 overflow-y-auto bg-black/50 p-4"
          onClick={() => setOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="New review"
            className="mx-auto my-8 max-w-4xl rounded-2xl bg-white shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 md:px-8">
              <h2 className="text-2xl font-bold text-navy">New review</h2>
              <button
                aria-label="Close"
                onClick={() => setOpen(false)}
                className="rounded-lg p-1 text-slate-500 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>
            <NewReviewForm />
          </div>
        </div>
      )}
    </>
  );
}
