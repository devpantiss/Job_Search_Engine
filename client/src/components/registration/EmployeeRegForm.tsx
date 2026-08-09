import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  employeeStep1Schema,
  employeeStep2Schema,
  employeeStep3Schema,
  employeeStep4Schema,
} from "../../utils/validators";
import { User, MapPin, Briefcase, FileText, CheckCircle } from "lucide-react";
import Stepper from "../ui/Stepper";
import Input from "../ui/Input";
import Select from "../ui/Select";
import Button from "../ui/Button";
import Card from "../ui/Card";
import { INDIAN_STATES, GENDER_OPTIONS, AVAILABILITY_OPTIONS, EMPLOYMENT_TYPES } from "../../utils/constants";
import { sectorsList, sectorsConfig } from "../../utils/sectorConfig";
import { SectorKey } from "../../types/sector.types";
import { useNotifications } from "../../contexts/NotificationContext";
import api, { setAuthToken } from "../../services/api";
import { useNavigate } from "react-router-dom";

const steps = [
  { label: "Personal Info", icon: User },
  { label: "Contact & Location", icon: MapPin },
  { label: "Work Profile", icon: Briefcase },
  { label: "Skills & Documents", icon: FileText },
  { label: "Review & Submit", icon: CheckCircle },
];

export const EmployeeRegForm: React.FC = () => {
  const [currentStep, setCurrentStep] = useState(0);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [formData, setFormData] = useState<any>({});
  const [loading, setLoading] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [agreeAccurate, setAgreeAccurate] = useState(false);

  const { showSuccess, showError } = useNotifications();
  const navigate = useNavigate();
  // Selected Primary Sector (to dynamically load certifications and job categories)
  const [selectedPrimarySector, setSelectedPrimarySector] = useState<SectorKey>("mining");

  // Step 1 Form
  const formStep1 = useForm({
    resolver: zodResolver(employeeStep1Schema),
    defaultValues: {
      fullName: "",
      dob: "",
      gender: "male",
      nationality: "Indian",
      nationalId: "",
    },
  });

  // Step 2 Form
  const formStep2 = useForm({
    resolver: zodResolver(employeeStep2Schema),
    defaultValues: {
      phone: "",
      email: "",
      address: { street: "", city: "", state: "", pincode: "", country: "India" },
      willingToRelocate: false,
      preferredLocations: [] as string[],
    },
  });

  // Step 3 Form
  const formStep3 = useForm({
    resolver: zodResolver(employeeStep3Schema),
    defaultValues: {
      primarySector: "mining" as SectorKey,
      secondarySector: "",
      jobCategory: "",
      experienceYears: 0,
      employmentTypeSought: "full-time" as const,
      expectedSalaryMin: 15000,
      expectedSalaryMax: 30000,
      currency: "INR" as const,
      availability: "immediate",
    },
  });

  // Step 4 Form
  const formStep4 = useForm({
    resolver: zodResolver(employeeStep4Schema),
    defaultValues: {
      skills: [] as string[],
      certifications: [] as string[],
      safetyHours: 0,
      resumeName: "",
    },
  });

  // Navigation handlers
  const handleNextStep1 = formStep1.handleSubmit((data) => {
    setFormData((prev: any) => ({ ...prev, ...data }));
    setCompletedSteps((prev) => [...new Set([...prev, 0])]);
    setCurrentStep(1);
  });

  const handleNextStep2 = formStep2.handleSubmit((data) => {
    setFormData((prev: any) => ({ ...prev, ...data }));
    setCompletedSteps((prev) => [...new Set([...prev, 1])]);
    setCurrentStep(2);
  });

  const handleNextStep3 = formStep3.handleSubmit((data) => {
    setFormData((prev: any) => ({ ...prev, ...data }));
    setSelectedPrimarySector(data.primarySector);
    setCompletedSteps((prev) => [...new Set([...prev, 2])]);
    setCurrentStep(3);
  });

  const handleNextStep4 = formStep4.handleSubmit((data) => {
    setFormData((prev: any) => ({ ...prev, ...data }));
    setCompletedSteps((prev) => [...new Set([...prev, 3])]);
    setCurrentStep(4);
  });

  const handlePrev = () => {
    setCurrentStep((prev) => Math.max(0, prev - 1));
  };

  const handleFinalSubmit = async () => {
    if (!agreeTerms || !agreeAccurate) {
      showError("Please check both declarations before submitting");
      return;
    }

    setLoading(true);
    try {
      const response = await api.post("/auth/register/employee", formData);
      const { accessToken, workerId } = response.data;

      // Authenticate inside context immediately
      setAuthToken(accessToken);
      navigate("/employee/dashboard");
      showSuccess(`Registration complete! Your worker ID is ${workerId}`);
      window.location.reload(); // Quick refresh to boot layouts from context hydration
    } catch (err: any) {
      showError(err.response?.data?.message || "Registration failed. Try again.");
    } finally {
      setLoading(false);
    }
  };

  const activeSectorConfig = sectorsList.find((s) => s.key === selectedPrimarySector);

  // Core helper to toggle array lists
  const handleToggleItem = (field: "skills" | "certifications" | "preferredLocations", item: string, form: any) => {
    const current = form.getValues(field) || [];
    const updated = current.includes(item) ? current.filter((x: string) => x !== item) : [...current, item];
    form.setValue(field, updated, { shouldValidate: true });
  };

  // Mock file uploader helper
  const handleMockUpload = (fileName: string, field: string, form: any) => {
    form.setValue(field, fileName, { shouldValidate: true });
  };

  return (
    <div className="flex flex-col gap-8 w-full max-w-4xl mx-auto">
      {/* Stepper display */}
      <Stepper steps={steps} currentStep={currentStep} completedSteps={completedSteps} />

      {/* Stepper Cards */}
      <Card className="shadow-xl border-border/80">
        {/* Step 1: Personal Info */}
        {currentStep === 0 && (
          <form onSubmit={handleNextStep1} className="flex flex-col gap-6">
            <h3 className="text-lg font-bold text-text-primary">Legal Personal Information</h3>
            <div className="grid md:grid-cols-2 gap-4">
              <Input
                label="Full Legal Name"
                placeholder="Rajan Mehta"
                error={formStep1.formState.errors.fullName?.message}
                {...formStep1.register("fullName")}
              />
              <Input
                label="Date of Birth"
                type="date"
                error={formStep1.formState.errors.dob?.message}
                {...formStep1.register("dob")}
              />
              <Select
                label="Gender"
                options={GENDER_OPTIONS}
                error={formStep1.formState.errors.gender?.message}
                {...formStep1.register("gender")}
              />
              <Input
                label="Nationality"
                placeholder="Indian"
                error={formStep1.formState.errors.nationality?.message}
                {...formStep1.register("nationality")}
              />
            </div>
            <Input
              label="National ID / Aadhaar / Passport"
              placeholder="Enter 12-digit Aadhaar or Passport number"
              error={formStep1.formState.errors.nationalId?.message}
              {...formStep1.register("nationalId")}
            />
            <div className="flex justify-end mt-4">
              <Button type="submit">Next: Contact & Location</Button>
            </div>
          </form>
        )}

        {/* Step 2: Contact & Location */}
        {currentStep === 1 && (
          <form onSubmit={handleNextStep2} className="flex flex-col gap-6">
            <h3 className="text-lg font-bold text-text-primary">Contact Coordinates & Relocation</h3>
            <div className="grid md:grid-cols-2 gap-4">
              <Input
                label="Mobile Number"
                placeholder="Enter 10-digit number"
                error={formStep2.formState.errors.phone?.message}
                {...formStep2.register("phone")}
              />
              <Input
                label="Email Address"
                placeholder="worker@industrialink.com"
                type="email"
                error={formStep2.formState.errors.email?.message}
                {...formStep2.register("email")}
              />
            </div>

            <div className="flex flex-col gap-4 border-t border-border/40 pt-4">
              <h4 className="text-sm font-semibold text-text-secondary tracking-wide uppercase">Residential Address</h4>
              <Input
                label="Street Address"
                placeholder="Flat/House No, Building, Area"
                error={formStep2.formState.errors.address?.street?.message}
                {...formStep2.register("address.street")}
              />
              <div className="grid md:grid-cols-3 gap-4">
                <Input
                  label="City"
                  placeholder="Rourkela"
                  error={formStep2.formState.errors.address?.city?.message}
                  {...formStep2.register("address.city")}
                />
                <Select
                  label="State"
                  options={[{ value: "", label: "Select State" }, ...INDIAN_STATES.map((s) => ({ value: s, label: s }))]}
                  error={formStep2.formState.errors.address?.state?.message}
                  {...formStep2.register("address.state")}
                />
                <Input
                  label="Pincode"
                  placeholder="769001"
                  error={formStep2.formState.errors.address?.pincode?.message}
                  {...formStep2.register("address.pincode")}
                />
              </div>
            </div>

            <div className="flex flex-col gap-3 border-t border-border/40 pt-4">
              <label className="flex items-center gap-3 cursor-pointer hover:text-text-primary select-none text-sm font-bold text-text-secondary">
                <input
                  type="checkbox"
                  className="rounded bg-surface border-border accent-primary h-4.5 w-4.5"
                  {...formStep2.register("willingToRelocate")}
                />
                <span>Are you willing to relocate for work?</span>
              </label>

              <div className="flex flex-col gap-2 mt-2">
                <label className="text-xs font-semibold text-text-secondary tracking-wide uppercase">
                  Preferred Work Locations (Select States)
                </label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 max-h-48 overflow-y-auto border border-border p-3 rounded-lg bg-surface">
                  {INDIAN_STATES.map((state) => {
                    const currentLocs = formStep2.watch("preferredLocations") || [];
                    const checked = currentLocs.includes(state);
                    return (
                      <button
                        key={state}
                        type="button"
                        onClick={() => handleToggleItem("preferredLocations", state, formStep2)}
                        className={`px-3 py-2 rounded-lg text-xs font-semibold border text-center transition ${
                          checked
                            ? "bg-primary border-primary text-text-primary"
                            : "bg-surface border-border text-text-secondary hover:border-text-muted"
                        }`}
                      >
                        {state}
                      </button>
                    );
                  })}
                </div>
                {formStep2.formState.errors.preferredLocations && (
                  <span className="text-xs font-bold text-danger">
                    {formStep2.formState.errors.preferredLocations.message}
                  </span>
                )}
              </div>
            </div>

            <div className="flex justify-between mt-4">
              <Button type="button" variant="secondary" onClick={handlePrev}>
                Back
              </Button>
              <Button type="submit">Next: Work Profile</Button>
            </div>
          </form>
        )}

        {/* Step 3: Work Profile */}
        {currentStep === 2 && (
          <form onSubmit={handleNextStep3} className="flex flex-col gap-6">
            <h3 className="text-lg font-bold text-text-primary">Work Profile & Salary Expectation</h3>
            <div className="grid md:grid-cols-2 gap-4">
              <Select
                label="Primary Industrial Sector"
                options={[
                  { value: "", label: "Select Sector" },
                  ...sectorsList.map((s) => ({ value: s.key, label: s.label })),
                ]}
                error={formStep3.formState.errors.primarySector?.message}
                {...formStep3.register("primarySector")}
              />
              <Select
                label="Secondary Sector (Optional)"
                options={[
                  { value: "", label: "None" },
                  ...sectorsList.map((s) => ({ value: s.key, label: s.label })),
                ]}
                error={formStep3.formState.errors.secondarySector?.message}
                {...formStep3.register("secondarySector")}
              />
              <Select
                label="Job Category / Role"
                options={[
                  { value: "", label: "Select Category / Role" },
                  ...(sectorsConfig[formStep3.watch("primarySector") as SectorKey]?.jobCategories.map((c: string) => ({
                    value: c,
                    label: c,
                  })) || []),
                ]}
                error={formStep3.formState.errors.jobCategory?.message}
                {...formStep3.register("jobCategory")}
              />
              <Input
                label="Total Years of Experience"
                type="number"
                placeholder="e.g. 5"
                error={formStep3.formState.errors.experienceYears?.message}
                {...formStep3.register("experienceYears")}
              />
              <Select
                label="Employment Type Sought"
                options={EMPLOYMENT_TYPES}
                error={formStep3.formState.errors.employmentTypeSought?.message}
                {...formStep3.register("employmentTypeSought")}
              />
              <Select
                label="Availability"
                options={AVAILABILITY_OPTIONS}
                error={formStep3.formState.errors.availability?.message}
                {...formStep3.register("availability")}
              />
            </div>

            <div className="flex flex-col gap-4 border-t border-border/40 pt-4">
              <h4 className="text-sm font-semibold text-text-secondary tracking-wide uppercase">Expected Monthly Salary</h4>
              <div className="grid md:grid-cols-3 gap-4">
                <Input
                  label="Minimum (₹ or $)"
                  type="number"
                  placeholder="30000"
                  error={formStep3.formState.errors.expectedSalaryMin?.message}
                  {...formStep3.register("expectedSalaryMin")}
                />
                <Input
                  label="Maximum (₹ or $)"
                  type="number"
                  placeholder="50000"
                  error={formStep3.formState.errors.expectedSalaryMax?.message}
                  {...formStep3.register("expectedSalaryMax")}
                />
                <Select
                  label="Currency"
                  options={[
                    { value: "INR", label: "INR (₹)" },
                    { value: "USD", label: "USD ($)" },
                  ]}
                  error={formStep3.formState.errors.currency?.message}
                  {...formStep3.register("currency")}
                />
              </div>
            </div>

            <div className="flex justify-between mt-4">
              <Button type="button" variant="secondary" onClick={handlePrev}>
                Back
              </Button>
              <Button type="submit">Next: Skills & Documents</Button>
            </div>
          </form>
        )}

        {/* Step 4: Skills & Certifications */}
        {currentStep === 3 && (
          <form onSubmit={handleNextStep4} className="flex flex-col gap-6">
            <h3 className="text-lg font-bold text-text-primary">Skills, Certifications & Credentials</h3>

            <div className="flex flex-col gap-2">
              <label className="text-xs font-semibold text-text-secondary tracking-wide uppercase">
                Core Sector Skills (Select all that apply)
              </label>
              <div className="flex flex-wrap gap-2 border border-border p-3.5 rounded-lg bg-surface max-h-48 overflow-y-auto">
                {activeSectorConfig?.jobCategories.map((skill) => {
                  const currentSkills = formStep4.watch("skills") || [];
                  const checked = currentSkills.includes(skill);
                  return (
                    <button
                      key={skill}
                      type="button"
                      onClick={() => handleToggleItem("skills", skill, formStep4)}
                      className={`px-3 py-2 rounded-lg text-xs font-semibold border transition ${
                        checked
                          ? "bg-emerald-600 border-emerald-600 text-white"
                          : "bg-surface border-border text-text-secondary hover:border-text-muted"
                      }`}
                    >
                      {skill}
                    </button>
                  );
                })}
              </div>
              {formStep4.formState.errors.skills && (
                <span className="text-xs font-bold text-danger">{formStep4.formState.errors.skills.message}</span>
              )}
            </div>

            <div className="flex flex-col gap-2 border-t border-border/40 pt-4">
              <label className="text-xs font-semibold text-text-secondary tracking-wide uppercase">
                Certifications Held
              </label>
              <div className="grid md:grid-cols-2 gap-3.5 border border-border p-3.5 rounded-lg bg-surface">
                {activeSectorConfig?.certifications.map((cert) => {
                  const currentCerts = formStep4.watch("certifications") || [];
                  const checked = currentCerts.includes(cert);
                  return (
                    <button
                      key={cert}
                      type="button"
                      onClick={() => handleToggleItem("certifications", cert, formStep4)}
                      className={`px-3.5 py-2.5 rounded-lg text-xs text-left border font-semibold transition ${
                        checked
                          ? "bg-accent border-accent text-slate-950 font-bold"
                          : "bg-surface border-border text-text-secondary hover:border-text-muted"
                      }`}
                    >
                      {cert}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4 border-t border-border/40 pt-4">
              <Input
                label="Safety Training Hours Audited"
                type="number"
                placeholder="e.g. 40"
                error={formStep4.formState.errors.safetyHours?.message}
                {...formStep4.register("safetyHours")}
              />

              {/* Simulated file upload */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-text-secondary tracking-wide uppercase">
                  Upload Resume (PDF only, max 5MB)
                </label>
                <div className="flex items-center gap-3">
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => handleMockUpload("Resume_Verified.pdf", "resumeName", formStep4)}
                    className="shrink-0"
                  >
                    Attach PDF
                  </Button>
                  <span className="text-sm font-semibold text-text-secondary truncate">
                    {formStep4.watch("resumeName") || "No file chosen"}
                  </span>
                </div>
                {formStep4.formState.errors.resumeName && (
                  <span className="text-xs font-bold text-danger">{formStep4.formState.errors.resumeName.message}</span>
                )}
              </div>
            </div>

            <div className="flex justify-between mt-4">
              <Button type="button" variant="secondary" onClick={handlePrev}>
                Back
              </Button>
              <Button type="submit">Next: Review Profile</Button>
            </div>
          </form>
        )}

        {/* Step 5: Review & Submit */}
        {currentStep === 4 && (
          <div className="flex flex-col gap-6">
            <h3 className="text-lg font-bold text-text-primary">Review Worker Application</h3>

            <div className="grid md:grid-cols-2 gap-4 text-sm leading-relaxed text-text-secondary">
              {/* Cards summarizing data */}
              <div className="p-4 border border-border rounded-xl bg-surface">
                <h4 className="font-extrabold text-text-primary uppercase tracking-wide text-xs mb-2">Personal</h4>
                <p>
                  <strong>Legal Name:</strong> {formData.fullName}
                </p>
                <p>
                  <strong>DOB:</strong> {formData.dob}
                </p>
                <p>
                  <strong>Gender:</strong> {formData.gender}
                </p>
                <p>
                  <strong>Nationality:</strong> {formData.nationality}
                </p>
                <p>
                  <strong>National ID/Passport:</strong> {formData.nationalId}
                </p>
              </div>

              <div className="p-4 border border-border rounded-xl bg-surface">
                <h4 className="font-extrabold text-text-primary uppercase tracking-wide text-xs mb-2">Contact</h4>
                <p>
                  <strong>Phone:</strong> {formData.phone}
                </p>
                <p>
                  <strong>Email:</strong> {formData.email}
                </p>
                <p>
                  <strong>Address:</strong>{" "}
                  {`${formData.address?.street}, ${formData.address?.city}, ${formData.address?.state} - ${formData.address?.pincode}`}
                </p>
              </div>

              <div className="p-4 border border-border rounded-xl bg-surface">
                <h4 className="font-extrabold text-text-primary uppercase tracking-wide text-xs mb-2">Sector & Role</h4>
                <p>
                  <strong>Primary Sector:</strong> {formData.primarySector?.toUpperCase()}
                </p>
                <p>
                  <strong>Role Specialty:</strong> {formData.jobCategory}
                </p>
                <p>
                  <strong>Experience:</strong> {formData.experienceYears} Years
                </p>
                <p>
                  <strong>Employment Seeking:</strong> {formData.employmentTypeSought?.toUpperCase()}
                </p>
                <p>
                  <strong>Expected Salary:</strong> {formData.expectedSalaryMin} - {formData.expectedSalaryMax}{" "}
                  {formData.currency}/month
                </p>
              </div>

              <div className="p-4 border border-border rounded-xl bg-surface">
                <h4 className="font-extrabold text-text-primary uppercase tracking-wide text-xs mb-2">Credentials</h4>
                <p>
                  <strong>Skills Selected:</strong> {formData.skills?.join(", ") || "None"}
                </p>
                <p>
                  <strong>Certifications:</strong> {formData.certifications?.join(", ") || "None"}
                </p>
                <p>
                  <strong>Safety hours:</strong> {formData.safetyHours} hours
                </p>
                <p>
                  <strong>Attached Doc:</strong> {formData.resumeName}
                </p>
              </div>
            </div>

            {/* Declarations */}
            <div className="flex flex-col gap-3.5 border-t border-border/40 pt-4 mt-2">
              <label className="flex items-start gap-3 cursor-pointer hover:text-text-primary select-none text-xs font-bold text-text-secondary">
                <input
                  type="checkbox"
                  checked={agreeAccurate}
                  onChange={() => setAgreeAccurate(!agreeAccurate)}
                  className="rounded bg-surface border-border accent-primary h-4.5 w-4.5 shrink-0 mt-0.5"
                />
                <span>I confirm all information provided is accurate, complete, and legally binding.</span>
              </label>

              <label className="flex items-start gap-3 cursor-pointer hover:text-text-primary select-none text-xs font-bold text-text-secondary">
                <input
                  type="checkbox"
                  checked={agreeTerms}
                  onChange={() => setAgreeTerms(!agreeTerms)}
                  className="rounded bg-surface border-border accent-primary h-4.5 w-4.5 shrink-0 mt-0.5"
                />
                <span>I agree to IndustriaLink Worker Terms of Service, compliance standards, and Privacy Policy.</span>
              </label>
            </div>

            <div className="flex justify-between mt-4">
              <Button type="button" variant="secondary" onClick={handlePrev}>
                Back
              </Button>
              <Button onClick={handleFinalSubmit} loading={loading}>
                Submit Application
              </Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
};
export default EmployeeRegForm;
