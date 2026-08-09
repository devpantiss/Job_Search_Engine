import React from "react";
import AuthLayout from "../../layouts/AuthLayout";
import EmployeeRegForm from "../../components/registration/EmployeeRegForm";

export const EmployeeRegister: React.FC = () => {
  return (
    <AuthLayout>
      <div className="flex flex-col gap-6 text-center max-w-xl mx-auto mb-8">
        <h2 className="text-3xl font-extrabold text-text-primary tracking-tight">
          Create Worker Profile
        </h2>
        <p className="text-sm font-semibold text-text-secondary">
          Join India's leading industrial workforce database. Verified status unlocks premium listings, immediate placement calls, and relocation transport.
        </p>
      </div>
      <EmployeeRegForm />
    </AuthLayout>
  );
};
export default EmployeeRegister;
