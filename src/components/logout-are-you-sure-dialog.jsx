import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { updateDialog } from "@/redux/slices/dialogs";
import { updateUser } from "@/redux/slices/user";
import { useRouter } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import { Button } from "@/components/ui/button";

export function LogoutAreYouSureDialog() {
  const router = useRouter();
  const dispatch = useDispatch();
  const { isShowAreYouSure } = useSelector((state) => state.dialogs);

  function handleClose() {
    dispatch(
      updateDialog({
        key: "isShowAreYouSure",
        value: false,
      })
    );
  }

  function logout() {
    localStorage.removeItem("user");
    dispatch(updateUser(null));
    router.replace("/login");
    handleClose();
  }

  return (
    <AlertDialog open={isShowAreYouSure} onOpenChange={handleClose}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
          <AlertDialogDescription>
            You will be logged out from the system.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={handleClose}>Cancel</AlertDialogCancel>
          <Button variant="destructive" onClick={logout}>
            Logout
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
