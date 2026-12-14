"use client";

import { DataTable } from "@/components/data-table";
import PageLayoutWithSidebar from "@/components/page-layout-with-sidebar";

export default function Page() {
  return (
    <PageLayoutWithSidebar>
      <DataTable data={[]} />
    </PageLayoutWithSidebar>
  );
}
