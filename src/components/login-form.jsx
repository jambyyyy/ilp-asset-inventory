import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { IconEye, IconEyeOff } from "@tabler/icons-react";

export function LoginForm({
  className,
  formData,
  handleChange,
  handleTogglePassword,
  handleSubmit,
  isLoading,
}) {
  return (
    <div className={cn("flex flex-col gap-6", className)}>
      <Card>
        <CardHeader>
          <CardTitle>Your System Name</CardTitle>
          <CardDescription>Login to your account</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit}>
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="username">Username</FieldLabel>
                <Input
                  name="username"
                  type="text"
                  value={formData?.username}
                  onChange={handleChange}
                  required
                  disabled={isLoading}
                />
                <FieldLabel htmlFor="username">Password</FieldLabel>
                <div className="flex flex-row gap-2">
                  <Input
                    name="password"
                    type={formData?.isShowPassword ? "text" : "password"}
                    value={formData?.password}
                    onChange={handleChange}
                    required
                    disabled={isLoading}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={handleTogglePassword}
                  >
                    {formData?.isShowPassword ? <IconEye /> : <IconEyeOff />}
                  </Button>
                </div>
              </Field>
              <Field>
                <Button type="submit" className="w-full" disabled={isLoading}>
                  {isLoading ? <Spinner /> : "Login"}
                </Button>
              </Field>
            </FieldGroup>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
