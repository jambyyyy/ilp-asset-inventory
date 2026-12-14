import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useDispatch, useSelector } from "react-redux";
import { updateDialog } from "@/redux/slices/dialogs";
import { IconEye, IconEyeOff } from "@tabler/icons-react";
import { useState } from "react";
import { useChangePasswordMutation } from "@/redux/api/auth";
import { Spinner } from "@/components/ui/spinner";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircleIcon } from "lucide-react";
import { toast } from "sonner";

export function ChangePasswordDialog() {
  const dispatch = useDispatch();
  const { isShowChangePassword } = useSelector((state) => state.dialogs);
  const [changePassword, { isLoading }] = useChangePasswordMutation();
  const [formData, setFormData] = useState({
    oldPassword: "",
    newPassword: "",
    isShowOldPassword: false,
    isShowNewPassword: false,
    errorMessage: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  function handleClose() {
    dispatch(
      updateDialog({
        key: "isShowChangePassword",
        value: false,
      })
    );
  }

  function handleShowOldPassword() {
    setFormData((prev) => ({
      ...prev,
      isShowOldPassword: !prev.isShowOldPassword,
    }));
  }

  function handleShowNewPassword() {
    setFormData((prev) => ({
      ...prev,
      isShowNewPassword: !prev.isShowNewPassword,
    }));
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      handleChange({
        target: {
          name: "errorMessage",
          value: "",
        },
      });
      const res = await changePassword({
        old_password: formData.oldPassword,
        new_password: formData.newPassword,
        confirm_password: formData.newPassword,
      });

      if (res.data) {
        handleClose();
        toast.success("Successfully saved changes!");
        setFormData({
          ...formData,
          oldPassword: "",
          newPassword: "",
        });
      }
      if (res.error) {
        if (res.error.data.message) {
          handleChange({
            target: {
              name: "errorMessage",
              value: res.error.data.message,
            },
          });
        }
      }
    } catch (err) {
      console.log(err);
    }
  };

  return (
    <Dialog open={isShowChangePassword} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Change Password</DialogTitle>
          <DialogDescription>
            Make changes to your password here. Click save when you&apos;re
            done.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <FieldGroup>
            <Field>
              <FieldLabel>Old Password</FieldLabel>
              <div className="flex flex-row gap-2">
                <Input
                  name="oldPassword"
                  value={formData.oldPassword}
                  type={formData.isShowOldPassword ? "text" : "password"}
                  onChange={handleChange}
                  required
                />
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={handleShowOldPassword}
                >
                  {formData.isShowOldPassword ? <IconEye /> : <IconEyeOff />}
                </Button>
              </div>
            </Field>
            <Field>
              <FieldLabel>New Password</FieldLabel>
              <div className="flex flex-row gap-2">
                <Input
                  name="newPassword"
                  value={formData.newPassword}
                  type={formData.isShowNewPassword ? "text" : "password"}
                  onChange={handleChange}
                  required
                />
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={handleShowNewPassword}
                >
                  {formData.isShowNewPassword ? <IconEye /> : <IconEyeOff />}
                </Button>
              </div>
            </Field>
            {formData.errorMessage && (
              <Alert variant="destructive">
                <AlertCircleIcon />
                <AlertTitle>Unable to save your changes.</AlertTitle>
                <AlertDescription>
                  <p>{formData.errorMessage}</p>
                </AlertDescription>
              </Alert>
            )}
            <DialogFooter>
              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? <Spinner /> : "Save Changes"}
              </Button>
            </DialogFooter>
          </FieldGroup>
        </form>
      </DialogContent>
    </Dialog>
  );
}
