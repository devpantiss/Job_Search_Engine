import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema } from "../../utils/validators";
import { useAuth } from "../../hooks/useAuth";
import { UserRole } from "../../types/auth.types";
import { Mail, Lock, User, Briefcase, ShieldCheck } from "lucide-react";
import Input from "../ui/Input";
import Button from "../ui/Button";
import { useNavigate, useLocation } from "react-router-dom";
import { z } from "zod";

type LoginInputs = z.infer<typeof loginSchema>;

export const LoginForm: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [activeRole, setActiveRole] = useState<UserRole>("employee");
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginInputs>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      role: "employee",
      email: "",
      password: "",
    },
  });

  const handleRoleChange = (role: UserRole) => {
    setActiveRole(role);
    setValue("role", role);
  };

  const onSubmit = async (data: LoginInputs) => {
    setLoading(true);
    try {
      await login(data.email, data.password, data.role);
      const destination =
        location.state?.from?.pathname ||
        (data.role === "employee"
          ? "/employee/dashboard"
          : data.role === "employer"
          ? "/employer/dashboard"
          : "/admin/dashboard");
      navigate(destination, { replace: true });
    } catch (err) {
      // toast notifications already handled by AuthContext
    } finally {
      setLoading(false);
    }
  };

  const autofillCredentials = () => {
    if (activeRole === "employee") {
      setValue("email", "worker@industrialink.com");
      setValue("password", "Worker@2024");
    } else if (activeRole === "employer") {
      setValue("email", "hr@miningcorp.com");
      setValue("password", "Employer@2024");
    } else {
      setValue("email", "admin@industrialink.com");
      setValue("password", "Admin@2024");
    }
  };

  return (
    <div className="flex flex-col gap-6 w-full">
      {/* Role Selection Tabs */}
      <div className="flex bg-surface p-1 rounded-xl border border-border w-full">
        {(["employee", "employer", "admin"] as UserRole[]).map((role) => (
          <button
            key={role}
            type="button"
            onClick={() => handleRoleChange(role)}
            className={`flex-1 flex items-center justify-center gap-2 py-3.5 rounded-lg text-xs font-black tracking-wider uppercase transition duration-200 ${
              activeRole === role
                ? "bg-primary text-text-primary shadow-lg"
                : "text-text-secondary hover:text-text-primary hover:bg-elevated/40"
            }`}
          >
            {role === "employee" ? (
              <User className="h-4 w-4" />
            ) : role === "employer" ? (
              <Briefcase className="h-4 w-4" />
            ) : (
              <ShieldCheck className="h-4 w-4" />
            )}
            {role}
          </button>
        ))}
      </div>

      {/* Login Form */}
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <Input
          label="Email Address"
          placeholder={`Enter your ${activeRole} email`}
          type="email"
          icon={Mail}
          error={errors.email?.message}
          {...register("email")}
        />

        <Input
          label="Password"
          placeholder="••••••••"
          type="password"
          icon={Lock}
          error={errors.password?.message}
          {...register("password")}
        />

        {/* Remember me & Forgot Password */}
        <div className="flex items-center justify-between text-xs font-bold text-text-secondary mt-1">
          <label className="flex items-center gap-2.5 cursor-pointer hover:text-text-primary">
            <input type="checkbox" className="rounded bg-surface border-border accent-primary h-4 w-4" />
            <span>Remember me</span>
          </label>
          <a href="#forgot" className="text-primary hover:text-primary-light hover:underline">
            Forgot Password?
          </a>
        </div>

        {/* Submit */}
        <Button type="submit" loading={loading} className="w-full mt-4 py-3">
          Log In
        </Button>
      </form>

      {/* Demo Credentials Auto Fill */}
      <div className="rounded-xl border border-dashed border-border bg-surface/50 p-4.5 text-center flex flex-col gap-2">
        <p className="text-xs font-semibold text-text-secondary leading-normal">
          Testing? Auto-fill default seed credentials for the active tab:
        </p>
        <button
          type="button"
          onClick={autofillCredentials}
          className="text-xs font-black text-primary hover:text-primary-light transition flex items-center justify-center gap-1.5 hover:underline"
        >
          🔑 Auto-Fill Demo Credentials
        </button>
      </div>

      {/* Register Link */}
      <div className="text-center text-sm font-semibold text-text-secondary mt-1">
        <span>New to IndustriaLink? </span>
        <button
          onClick={() => navigate(`/register/${activeRole}`)}
          className="text-primary font-black hover:text-primary-light hover:underline"
        >
          Create {activeRole} account
        </button>
      </div>
    </div>
  );
};
export default LoginForm;
