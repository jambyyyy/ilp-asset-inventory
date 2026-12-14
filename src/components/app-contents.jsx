"use client";

import { useEffect, useState } from "react";

export default function AppContent({ children }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  if (!mounted) return null; // avoids hydration mismatch

  return <>{children}</>;
}
