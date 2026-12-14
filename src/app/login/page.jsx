"use client";

import { useState } from "react";
import { LoginForm } from "@/components/login-form";
import { useRouter } from "next/navigation";
import { useLoginMutation } from "@/redux/api/auth";
import { toast } from "sonner";

export default function Page() {
  const router = useRouter();
  const [login, { isLoading }] = useLoginMutation();
  const [formData, setFormData] = useState({
    username: "",
    password: "",
    isShowPassword: false,
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleTogglePassword = () => {
    setFormData((prev) => ({ ...prev, isShowPassword: !prev.isShowPassword }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await login({
        username: formData.username,
        password: formData.password,
      });
      if (res.data) {
        router.replace("/");
      }
      if (res.error) {
        if (res.error.data.detail) {
          toast.error(res.error.data.detail);
        }
      }
    } catch (err) {
      console.log(err);
    }
  };

  return (
    <div className="flex min-h-svh w-full items-center justify-center p-6 md:p-10">
      <div className="w-full max-w-sm">
        <LoginForm
          formData={formData}
          handleChange={handleChange}
          handleTogglePassword={handleTogglePassword}
          handleSubmit={handleSubmit}
          isLoading={isLoading}
        />
      </div>
    </div>
  );
}
