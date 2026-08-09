import React from "react";
import AuthLayout from "../../layouts/AuthLayout";
import EmployerRegForm from "../../components/registration/EmployerRegForm";

export const EmployerRegister: React.FC = () => {
  return (
    <AuthLayout>
      <div className="flex flex-col gap-6 text-center max-w-xl mx-auto mb-8">
        <h2 className="text-3xl font-extrabold text-text-primary tracking-tight">
          Register Corporate Profile
        </h2>
        <p className="text-sm font-semibold text-text-secondary">
          Onboard your company to hire verified, safety-audited heavy technical crew. Instant job postings, candidate filters, and verification queue dashboards.
        </p>
      </div>
      <EmployerRegForm />
    </AuthLayout>
  );
};
export default EmployerRegister;
