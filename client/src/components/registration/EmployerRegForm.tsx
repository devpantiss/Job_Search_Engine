import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  employerStep1Schema,
  employerStep2Schema,
  employerStep3Schema,
  employerStep4Schema,
  employerStep5Schema,
} from "../../utils/validators";
import { Building2, ShieldAlert, Globe, User, CheckSquare, UploadCloud } from "lucide-react";
import Stepper from "../ui/Stepper";
import Input from "../ui/Input";
import Select from "../ui/Select";
import Button from "../ui/Button";
import Card from "../ui/Card";
import { INDIAN_STATES, COMPANY_TYPES } from "../../utils/constants";
import { sectorsList } from "../../utils/sectorConfig";
import { useNotifications } from "../../contexts/NotificationContext";
import api, { setAuthToken } from "../../services/api";
import { useNavigate } from "react-router-dom";

const steps = [
  { label: "Company Info", icon: Building2 },
  { label: "Compliance", icon: ShieldAlert },
  { label: "Operations", icon: Globe },
  { label: "HR Coordinator", icon: User },
  { label: "Preferences", icon: CheckSquare },
  { label: "Review & Docs", icon: UploadCloud },
];

export const EmployerRegForm: React.FC = () => {
  const [currentStep, setCurrentStep] = useState(0);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [formData, setFormData] = useState<any>({});
  const [loading, setLoading] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [agreeCompliance, setAgreeCompliance] = useState(false);

  const { showSuccess, showError } = useNotifications();
  const navigate = useNavigate();

  // Step Forms setup
  const formStep1 = useForm({
    resolver: zodResolver(employerStep1Schema),
    defaultValues: { legalName: "", brandName: "", sectors: [] as string[], companyType: "Private", establishedYear: 2000, website: "" },
  });

  const formStep2 = useForm({
    resolver: zodResolver(employerStep2Schema),
    defaultValues: { cin: "", gst: "", pan: "", epfoCode: "", esicCode: "", authorizedSignatory: "", signatoryDesignation: "" },
  });

  const formStep3 = useForm({
    resolver: zodResolver(employerStep3Schema),
    defaultValues: {
      hqAddress: { street: "", city: "", state: "", pincode: "", country: "India" },
      plantLocationsCount: 1,
      workforceStrength: 50,
      annualHiringVolume: 10,
    },
  });

  const formStep4 = useForm({
    resolver: zodResolver(employerStep4Schema),
    defaultValues: { name: "", designation: "", email: "", phone: "", department: "HR" },
  });

  const formStep5 = useForm({
    resolver: zodResolver(employerStep5Schema),
    defaultValues: { jobRoles: [] as string[], providesAccommodation: false, providesTransport: false, hazardPay: false, isUnionWorkplace: false },
  });

  // Step 6 File Attachments State
  const [incorpCert, setIncorpCert] = useState("");
  const [boardRes, setBoardRes] = useState("");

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
    setCompletedSteps((prev) => [...new Set([...prev, 2])]);
    setCurrentStep(3);
  });

  const handleNextStep4 = formStep4.handleSubmit((data) => {
    setFormData((prev: any) => ({ ...prev, hrContact: data }));
    setCompletedSteps((prev) => [...new Set([...prev, 3])]);
    setCurrentStep(4);
  });

  const handleNextStep5 = formStep5.handleSubmit((data) => {
    setFormData((prev: any) => ({ ...prev, ...data }));
    setCompletedSteps((prev) => [...new Set([...prev, 4])]);
    setCurrentStep(5);
  });

  const handlePrev = () => {
    setCurrentStep((prev) => Math.max(0, prev - 1));
  };

  const handleFinalSubmit = async () => {
    if (!incorpCert || !boardRes) {
      showError("Please upload both requested files");
      return;
    }
    if (!agreeTerms || !agreeCompliance) {
      showError("Please check both declarations before submitting");
      return;
    }

    setLoading(true);
    try {
      const response = await api.post("/auth/register/employer", formData);
      const { accessToken, employerId } = response.data;

      setAuthToken(accessToken);
      navigate("/employer/dashboard");
      showSuccess(`Company registered! Employer ID is ${employerId}. Pending document verification.`);
      window.location.reload();
    } catch (err: any) {
      showError(err.response?.data?.message || "Employer registration failed. Try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleToggleSector = (sector: string) => {
    const current = formStep1.getValues("sectors") || [];
    const updated = current.includes(sector) ? current.filter((x: string) => x !== sector) : [...current, sector];
    formStep1.setValue("sectors", updated, { shouldValidate: true });
  };

  return (
    <div className="flex flex-col gap-8 w-full max-w-4xl mx-auto">
      <Stepper steps={steps} currentStep={currentStep} completedSteps={completedSteps} />

      <Card className="shadow-xl border-border/80">
        {/* Step 1 */}
        {currentStep === 0 && (
          <form onSubmit={handleNextStep1} className="flex flex-col gap-6">
            <h3 className="text-lg font-bold text-text-primary">Corporate Identity</h3>
            <div className="grid md:grid-cols-2 gap-4">
              <Input
                label="Company Legal Name"
                placeholder="Vedanta Mining Corp Ltd"
                error={formStep1.formState.errors.legalName?.message}
                {...formStep1.register("legalName")}
              />
              <Input
                label="Brand / Trade Name"
                placeholder="Vedanta"
                error={formStep1.formState.errors.brandName?.message}
                {...formStep1.register("brandName")}
              />
              <Select
                label="Company Type"
                options={COMPANY_TYPES}
                error={formStep1.formState.errors.companyType?.message}
                {...formStep1.register("companyType")}
              />
              <Input
                label="Year of Establishment"
                type="number"
                placeholder="2000"
                error={formStep1.formState.errors.establishedYear?.message}
                {...formStep1.register("establishedYear")}
              />
            </div>
            <Input
              label="Corporate Website URL"
              placeholder="https://www.company.com"
              error={formStep1.formState.errors.website?.message}
              {...formStep1.register("website")}
            />

            <div className="flex flex-col gap-2.5">
              <label className="text-xs font-semibold text-text-secondary tracking-wide uppercase">
                Active Industrial Sectors
              </label>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2.5">
                {sectorsList.map((sector) => {
                  const active = formStep1.watch("sectors") || [];
                  const checked = active.includes(sector.key);
                  return (
                    <button
                      key={sector.key}
                      type="button"
                      onClick={() => handleToggleSector(sector.key)}
                      className={`px-3.5 py-3 rounded-lg text-xs font-semibold border flex items-center justify-center gap-2 transition ${
                        checked
                          ? "bg-primary border-primary text-text-primary"
                          : "bg-surface border-border text-text-secondary hover:border-text-muted"
                      }`}
                    >
                      <span className={`h-2.5 w-2.5 rounded-full ${sector.color}`} />
                      {sector.label}
                    </button>
                  );
                })}
              </div>
              {formStep1.formState.errors.sectors && (
                <span className="text-xs font-bold text-danger">{formStep1.formState.errors.sectors.message}</span>
              )}
            </div>

            <div className="flex justify-end mt-4">
              <Button type="submit">Next: Legal & Compliance</Button>
            </div>
          </form>
        )}

        {/* Step 2 */}
        {currentStep === 1 && (
          <form onSubmit={handleNextStep2} className="flex flex-col gap-6">
            <h3 className="text-lg font-bold text-text-primary">Legal registration & signatories</h3>
            <div className="grid md:grid-cols-2 gap-4">
              <Input
                label="CIN (Corporate Identification No)"
                placeholder="e.g. U12345MH2000PTC123456"
                error={formStep2.formState.errors.cin?.message}
                {...formStep2.register("cin")}
              />
              <Input
                label="GST Registration Number"
                placeholder="e.g. 27AAAAA0000A1Z5"
                error={formStep2.formState.errors.gst?.message}
                {...formStep2.register("gst")}
              />
              <Input
                label="PAN Card Number"
                placeholder="e.g. AAAAA0000A"
                error={formStep2.formState.errors.pan?.message}
                {...formStep2.register("pan")}
              />
              <Input
                label="EPFO Establishment Code"
                placeholder="e.g. MHBUM0088123000"
                error={formStep2.formState.errors.epfoCode?.message}
                {...formStep2.register("epfoCode")}
              />
              <Input
                label="ESIC Establishment Code (Optional)"
                placeholder="e.g. 31000123450001001"
                error={formStep2.formState.errors.esicCode?.message}
                {...formStep2.register("esicCode")}
              />
            </div>
            <div className="grid md:grid-cols-2 gap-4 border-t border-border/40 pt-4">
              <Input
                label="Authorized Signatory Full Name"
                placeholder="Karen DSouza"
                error={formStep2.formState.errors.authorizedSignatory?.message}
                {...formStep2.register("authorizedSignatory")}
              />
              <Input
                label="Signatory Professional Designation"
                placeholder="VP - HR Operations"
                error={formStep2.formState.errors.signatoryDesignation?.message}
                {...formStep2.register("signatoryDesignation")}
              />
            </div>

            <div className="flex justify-between mt-4">
              <Button type="button" variant="secondary" onClick={handlePrev}>
                Back
              </Button>
              <Button type="submit">Next: Operations</Button>
            </div>
          </form>
        )}

        {/* Step 3 */}
        {currentStep === 2 && (
          <form onSubmit={handleNextStep3} className="flex flex-col gap-6">
            <h3 className="text-lg font-bold text-text-primary">Operations & Workforce</h3>
            <div className="grid md:grid-cols-3 gap-4 border border-border p-4.5 rounded-xl bg-surface">
              <Input
                label="Plant/Site locations count"
                type="number"
                error={formStep3.formState.errors.plantLocationsCount?.message}
                {...formStep3.register("plantLocationsCount")}
              />
              <Input
                label="Total Workforce Size"
                type="number"
                error={formStep3.formState.errors.workforceStrength?.message}
                {...formStep3.register("workforceStrength")}
              />
              <Input
                label="Annual Hiring Volume"
                type="number"
                error={formStep3.formState.errors.annualHiringVolume?.message}
                {...formStep3.register("annualHiringVolume")}
              />
            </div>

            <div className="flex flex-col gap-4 pt-2">
              <h4 className="text-sm font-semibold text-text-secondary tracking-wide uppercase">Headquarters Location</h4>
              <Input
                label="Street Address"
                placeholder="HQ building, Tech Park"
                error={formStep3.formState.errors.hqAddress?.street?.message}
                {...formStep3.register("hqAddress.street")}
              />
              <div className="grid md:grid-cols-3 gap-4">
                <Input
                  label="City"
                  placeholder="Mumbai"
                  error={formStep3.formState.errors.hqAddress?.city?.message}
                  {...formStep3.register("hqAddress.city")}
                />
                <Select
                  label="State"
                  options={[{ value: "", label: "Select State" }, ...INDIAN_STATES.map((s) => ({ value: s, label: s }))]}
                  error={formStep3.formState.errors.hqAddress?.state?.message}
                  {...formStep3.register("hqAddress.state")}
                />
                <Input
                  label="Pincode"
                  placeholder="400079"
                  error={formStep3.formState.errors.hqAddress?.pincode?.message}
                  {...formStep3.register("hqAddress.pincode")}
                />
              </div>
            </div>

            <div className="flex justify-between mt-4">
              <Button type="button" variant="secondary" onClick={handlePrev}>
                Back
              </Button>
              <Button type="submit">Next: HR Coordinate</Button>
            </div>
          </form>
        )}

        {/* Step 4 */}
        {currentStep === 3 && (
          <form onSubmit={handleNextStep4} className="flex flex-col gap-6">
            <h3 className="text-lg font-bold text-text-primary">Corporate HR coordinator</h3>
            <div className="grid md:grid-cols-2 gap-4">
              <Input
                label="HR Manager Full Name"
                placeholder="Karen DSouza"
                error={formStep4.formState.errors.name?.message}
                {...formStep4.register("name")}
              />
              <Input
                label="Designation"
                placeholder="Recruitment Head"
                error={formStep4.formState.errors.designation?.message}
                {...formStep4.register("designation")}
              />
              <Input
                label="HR Email (Corporate Only)"
                placeholder="karen@company.com"
                type="email"
                error={formStep4.formState.errors.email?.message}
                hint="Free domains like Gmail or Yahoo are not allowed for corporate compliance validation"
                {...formStep4.register("email")}
              />
              <Input
                label="Direct Mobile"
                placeholder="Enter 10-digit number"
                error={formStep4.formState.errors.phone?.message}
                {...formStep4.register("phone")}
              />
            </div>

            <div className="flex justify-between mt-4">
              <Button type="button" variant="secondary" onClick={handlePrev}>
                Back
              </Button>
              <Button type="submit">Next: Preferences</Button>
            </div>
          </form>
        )}

        {/* Step 5 */}
        {currentStep === 4 && (
          <form onSubmit={handleNextStep5} className="flex flex-col gap-6">
            <h3 className="text-lg font-bold text-text-primary">Hiring Preferences & Toggles</h3>

            <div className="flex flex-col gap-3">
              <label className="text-xs font-semibold text-text-secondary tracking-wide uppercase">
                Job Roles typically hired for
              </label>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2.5">
                {["Heavy Operators", "Welders", "Riggers", "Drivers", "HSE Officers", "Crane Operators"].map((role) => {
                  const activeRoles = formStep5.watch("jobRoles") || [];
                  const checked = activeRoles.includes(role);
                  return (
                    <button
                      key={role}
                      type="button"
                      onClick={() => {
                        const current = formStep5.getValues("jobRoles") || [];
                        const updated = current.includes(role)
                          ? current.filter((x: string) => x !== role)
                          : [...current, role];
                        formStep5.setValue("jobRoles", updated, { shouldValidate: true });
                      }}
                      className={`px-3.5 py-3 rounded-lg text-xs font-semibold border text-center transition ${
                        checked
                          ? "bg-primary border-primary text-text-primary"
                          : "bg-surface border-border text-text-secondary hover:border-text-muted"
                      }`}
                    >
                      {role}
                    </button>
                  );
                })}
              </div>
              {formStep5.formState.errors.jobRoles && (
                <span className="text-xs font-bold text-danger">{formStep5.formState.errors.jobRoles.message}</span>
              )}
            </div>

            <div className="grid md:grid-cols-2 gap-3.5 border-t border-border/40 pt-4 mt-2">
              <label className="flex items-center gap-3 cursor-pointer hover:text-text-primary select-none text-xs font-bold text-text-secondary">
                <input
                  type="checkbox"
                  className="rounded bg-surface border-border accent-primary h-4.5 w-4.5"
                  {...formStep5.register("providesAccommodation")}
                />
                <span>We provide workforce accommodation/housing</span>
              </label>
              <label className="flex items-center gap-3 cursor-pointer hover:text-text-primary select-none text-xs font-bold text-text-secondary">
                <input
                  type="checkbox"
                  className="rounded bg-surface border-border accent-primary h-4.5 w-4.5"
                  {...formStep5.register("providesTransport")}
                />
                <span>We provide shuttle transit / transport</span>
              </label>
              <label className="flex items-center gap-3 cursor-pointer hover:text-text-primary select-none text-xs font-bold text-text-secondary">
                <input
                  type="checkbox"
                  className="rounded bg-surface border-border accent-primary h-4.5 w-4.5"
                  {...formStep5.register("hazardPay")}
                />
                <span>Hazard pay is applicable for hazardous job profiles</span>
              </label>
              <label className="flex items-center gap-3 cursor-pointer hover:text-text-primary select-none text-xs font-bold text-text-secondary">
                <input
                  type="checkbox"
                  className="rounded bg-surface border-border accent-primary h-4.5 w-4.5"
                  {...formStep5.register("isUnionWorkplace")}
                />
                <span>We operate as a union-regulated workplace</span>
              </label>
            </div>

            <div className="flex justify-between mt-4">
              <Button type="button" variant="secondary" onClick={handlePrev}>
                Back
              </Button>
              <Button type="submit">Next: Review & Documents</Button>
            </div>
          </form>
        )}

        {/* Step 6 */}
        {currentStep === 5 && (
          <div className="flex flex-col gap-6">
            <h3 className="text-lg font-bold text-text-primary">Corporate documentation & declarations</h3>

            <div className="grid md:grid-cols-2 gap-4 border border-border p-4.5 rounded-xl bg-surface">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-text-secondary tracking-wide uppercase">
                  Incorporation Certificate (PDF)
                </label>
                <div className="flex items-center gap-3">
                  <Button type="button" variant="secondary" onClick={() => setIncorpCert("Certificate_of_Incorp.pdf")}>
                    Attach Cert
                  </Button>
                  <span className="text-xs font-semibold text-text-secondary truncate">
                    {incorpCert || "No file chosen"}
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-text-secondary tracking-wide uppercase">
                  Board Resolution Signatory Proof (PDF)
                </label>
                <div className="flex items-center gap-3">
                  <Button type="button" variant="secondary" onClick={() => setBoardRes("Board_Resolution_Signatory.pdf")}>
                    Attach Proof
                  </Button>
                  <span className="text-xs font-semibold text-text-secondary truncate">
                    {boardRes || "No file chosen"}
                  </span>
                </div>
              </div>
            </div>

            {/* Declarations */}
            <div className="flex flex-col gap-3.5 border-t border-border/40 pt-4 mt-2">
              <label className="flex items-start gap-3 cursor-pointer hover:text-text-primary select-none text-xs font-bold text-text-secondary">
                <input
                  type="checkbox"
                  checked={agreeCompliance}
                  onChange={() => setAgreeCompliance(!agreeCompliance)}
                  className="rounded bg-surface border-border accent-primary h-4.5 w-4.5 shrink-0 mt-0.5"
                />
                <span>We confirm adherence to all Central/State labor laws and fair hiring protocols.</span>
              </label>

              <label className="flex items-start gap-3 cursor-pointer hover:text-text-primary select-none text-xs font-bold text-text-secondary">
                <input
                  type="checkbox"
                  checked={agreeTerms}
                  onChange={() => setAgreeTerms(!agreeTerms)}
                  className="rounded bg-surface border-border accent-primary h-4.5 w-4.5 shrink-0 mt-0.5"
                />
                <span>We agree to IndustriaLink Employer Terms of Engagement and verification standards.</span>
              </label>
            </div>

            <div className="flex justify-between mt-4">
              <Button type="button" variant="secondary" onClick={handlePrev}>
                Back
              </Button>
              <Button onClick={handleFinalSubmit} loading={loading}>
                Submit Employer Registration
              </Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
};
export default EmployerRegForm;
