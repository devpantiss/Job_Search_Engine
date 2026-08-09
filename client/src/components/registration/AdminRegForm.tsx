import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { adminRegisterSchema } from "../../utils/validators";
import { ShieldCheck, Mail, Phone, Code } from "lucide-react";
import Input from "../ui/Input";
import Select from "../ui/Select";
import Button from "../ui/Button";
import Card from "../ui/Card";
import { sectorsList } from "../../utils/sectorConfig";
import { useNotifications } from "../../contexts/NotificationContext";
import api, { setAuthToken } from "../../services/api";
import { useNavigate } from "react-router-dom";

type AdminInputs = {
  fullName: string;
  employeeId: string;
  adminRole: "super_admin" | "sector_admin" | "compliance_officer" | "support";
  sectorJurisdiction: string;
  email: string;
  phone: string;
  inviteCode: string;
  twoFAMethod: "authenticator" | "sms";
};

export const AdminRegForm: React.FC = () => {
  const { showSuccess, showError } = useNotifications();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<AdminInputs>({
    resolver: zodResolver(adminRegisterSchema),
    defaultValues: {
      fullName: "",
      employeeId: "",
      adminRole: "compliance_officer",
      sectorJurisdiction: "",
      email: "",
      phone: "",
      inviteCode: "",
      twoFAMethod: "authenticator",
    },
  });

  const onSubmit = async (data: AdminInputs) => {
    setLoading(true);
    try {
      const response = await api.post("/auth/register/admin", data);
      const { accessToken } = response.data;

      setAuthToken(accessToken);
      navigate("/admin/dashboard");
      showSuccess("Admin account created successfully! Supervisor approval pending.");
      window.location.reload();
    } catch (err: any) {
      showError(err.response?.data?.message || "Admin creation failed");
    } finally {
      setLoading(false);
    }
  };

  const selectedRole = watch("adminRole");

  return (
    <Card className="max-w-xl mx-auto shadow-2xl border-border/80">
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
        <div className="flex items-center gap-3 border-b border-border/40 pb-4 mb-2">
          <ShieldCheck className="h-6 w-6 text-primary" />
          <h3 className="text-lg font-bold text-text-primary">Admin Account Provisioning</h3>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <Input
            label="Full Name"
            placeholder="Priya Sharma"
            error={errors.fullName?.message}
            {...register("fullName")}
          />
          <Input
            label="Employee ID (Internal)"
            placeholder="EMP-AD-991"
            error={errors.employeeId?.message}
            {...register("employeeId")}
          />
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <Select
            label="Admin Role Category"
            options={[
              { value: "super_admin", label: "Super Admin" },
              { value: "sector_admin", label: "Sector Admin" },
              { value: "compliance_officer", label: "Compliance Officer" },
              { value: "support", label: "Support Representative" },
            ]}
            error={errors.adminRole?.message}
            {...register("adminRole")}
          />

          <Select
            label="Sector Jurisdiction"
            options={[
              { value: "", label: "Not Applicable" },
              ...sectorsList.map((s) => ({ value: s.key, label: s.label })),
            ]}
            error={errors.sectorJurisdiction?.message}
            disabled={selectedRole !== "sector_admin"}
            {...register("sectorJurisdiction")}
          />
        </div>

        <Input
          label="Corporate Email (ending in @industrialink.com)"
          placeholder="priya@industrialink.com"
          type="email"
          icon={Mail}
          error={errors.email?.message}
          {...register("email")}
        />

        <Input
          label="Secure Contact Number"
          placeholder="Enter 10-digit number"
          icon={Phone}
          error={errors.phone?.message}
          {...register("phone")}
        />

        <div className="grid sm:grid-cols-2 gap-4">
          <Input
            label="Secret Invite Code"
            placeholder="ADMIN-INVITE-2024"
            icon={Code}
            error={errors.inviteCode?.message}
            {...register("inviteCode")}
          />

          <Select
            label="2FA Method"
            options={[
              { value: "authenticator", label: "Google Authenticator" },
              { value: "sms", label: "SMS Authentication" },
            ]}
            error={errors.twoFAMethod?.message}
            {...register("twoFAMethod")}
          />
        </div>

        <div className="rounded-lg bg-surface border border-border p-3 mt-2 flex items-start gap-2.5">
          <input type="checkbox" required className="rounded bg-background border-border accent-primary h-4.5 w-4.5 mt-0.5" />
          <span className="text-xs text-text-secondary leading-relaxed font-bold">
            I confirm access is requested under official authority of IndustriaLink Platform Security Guidelines.
          </span>
        </div>

        <Button type="submit" loading={loading} className="w-full py-3 mt-2">
          Provision Admin Access
        </Button>
      </form>
    </Card>
  );
};
export default AdminRegForm;
