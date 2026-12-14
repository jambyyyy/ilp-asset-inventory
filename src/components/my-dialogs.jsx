import React from "react";
import { ChangePasswordDialog } from "@/components/change-password-dialog";
import { LogoutAreYouSureDialog } from "@/components/logout-are-you-sure-dialog";

export default function MyDialogs() {
  return (
    <>
      <ChangePasswordDialog />
      <LogoutAreYouSureDialog />
    </>
  );
}
