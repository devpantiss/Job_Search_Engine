import React from "react";
import AuthLayout from "../../layouts/AuthLayout";
import AdminRegForm from "../../components/registration/AdminRegForm";

export const AdminRegister: React.FC = () => {
  return (
    <AuthLayout>
      <div className="flex flex-col gap-6 text-center max-w-xl mx-auto mb-8">
        <h2 className="text-3xl font-extrabold text-text-primary tracking-tight">
          Admin invite provisioning
        </h2>
        <p className="text-sm font-semibold text-text-secondary">
          Platform administration registration is invite-only. Entering a valid secret invite code and platforms @industrialink.com domain coordinates is mandatory.
        </p>
      </div>
      <AdminRegForm />
    </AuthLayout>
  );
};
export default AdminRegister;
