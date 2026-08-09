import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import Card from "../../components/ui/Card";
import Input from "../../components/ui/Input";
import Select from "../../components/ui/Select";
import Button from "../../components/ui/Button";
import { useNotifications } from "../../contexts/NotificationContext";
import { User, MapPin, Briefcase, Award, ShieldCheck, ChevronDown, ChevronUp, FolderOpen } from "lucide-react";
import { INDIAN_STATES, GENDER_OPTIONS, AVAILABILITY_OPTIONS } from "../../utils/constants";
import { sectorsList } from "../../utils/sectorConfig";

export const Profile: React.FC = () => {
  const { user } = useAuth();
  const { showSuccess } = useNotifications();

  // Accordion active sections
  const [openSection, setOpenSection] = useState<string>("personal");

  // Form State
  const [fullName, setFullName] = useState(user?.name || "Rajan Mehta");
  const [dob, setDob] = useState("1994-06-15");
  const [gender, setGender] = useState("male");
  const [nationality, setNationality] = useState("Indian");
  const [nationalId, setNationalId] = useState("1234 5678 9012");

  const [phone, setPhone] = useState("9876543210");
  const [email, setEmail] = useState(user?.email || "worker@industrialink.com");
  const [street, setStreet] = useState("H.No. 45, Sector 4, Rourkela Steel City");
  const [city, setCity] = useState("Rourkela");
  const [state, setState] = useState("Odisha");
  const [pincode, setPincode] = useState("769001");

  const [primarySector, setPrimarySector] = useState("mining");
  const [jobCategory, setJobCategory] = useState("Heavy Equipment Operator");
  const [exp, setExp] = useState(8);
  const [expectedSalary, setExpectedSalary] = useState(45000);
  const [availability, setAvailability] = useState("immediate");

  const [skills] = useState(["Excavator Operations", "Surface Mining Safety", "HEMM Maintenance"]);
  const [certs] = useState(["DGMS Overman Certificate", "Industrial Crane Operations License"]);

  const [saving, setSaving] = useState(false);

  const toggleSection = (section: string) => {
    setOpenSection(openSection === section ? "" : section);
  };

  const handleSave = (sectionName: string) => {
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      showSuccess(`${sectionName} section updated successfully!`);
    }, 800);
  };

  return (
    <div className="flex flex-col gap-6 max-w-3xl mx-auto">
      {/* Header Profile strength */}
      <Card className="flex flex-col gap-4 border-border/80">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4.5">
            <div className="h-16 w-16 rounded-full bg-primary/20 text-primary border border-primary/30 flex items-center justify-center font-black text-xl select-none">
              {fullName.substring(0, 2).toUpperCase()}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-extrabold text-text-primary tracking-tight leading-none">
                  {fullName}
                </h2>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] tracking-wider uppercase font-black bg-success/10 text-success border border-success/20">
                  <ShieldCheck className="h-3.5 w-3.5" /> Verified
                </span>
              </div>
              <p className="text-xs font-semibold text-text-secondary mt-1.5 uppercase tracking-wide">
                {jobCategory} · {primarySector.toUpperCase()}
              </p>
            </div>
          </div>
          <Link to="/employee/documents" className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-elevated px-3 py-2 text-xs font-bold text-text-secondary transition hover:border-primary/25 hover:text-text-primary focus-ring">
            <FolderOpen className="h-3.5 w-3.5" /> Documents
          </Link>
        </div>

        {/* Profile Strength */}
        <div className="flex flex-col gap-2 mt-2 border-t border-border/40 pt-4">
          <div className="flex justify-between text-xs font-bold text-text-secondary">
            <span>Profile Strength</span>
            <span className="text-primary font-black">95%</span>
          </div>
          <div className="w-full bg-border h-2 rounded-full overflow-hidden">
            <div className="bg-primary h-full rounded-full transition-all duration-300" style={{ width: "95%" }} />
          </div>
        </div>
      </Card>

      {/* Accordion List */}
      <div className="flex flex-col gap-3.5">
        {/* Section 1: Personal Info */}
        <div className="border border-border rounded-xl overflow-hidden bg-surface">
          <button
            onClick={() => toggleSection("personal")}
            className="w-full px-6 py-4.5 flex items-center justify-between font-bold text-text-primary hover:bg-elevated/40 transition"
          >
            <div className="flex items-center gap-3">
              <User className="h-5 w-5 text-text-secondary" />
              <span>Personal Information</span>
            </div>
            {openSection === "personal" ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
          </button>
          {openSection === "personal" && (
            <div className="px-6 pb-6 pt-2.5 border-t border-border/40 flex flex-col gap-5">
              <div className="grid md:grid-cols-2 gap-4">
                <Input label="Full legal name" value={fullName} onChange={(e) => setFullName(e.target.value)} />
                <Input label="Date of birth" type="date" value={dob} onChange={(e) => setDob(e.target.value)} />
                <Select label="Gender" options={GENDER_OPTIONS} value={gender} onChange={(e) => setGender(e.target.value)} />
                <Input label="Nationality" value={nationality} onChange={(e) => setNationality(e.target.value)} />
              </div>
              <Input label="National ID / Aadhaar" value={nationalId} onChange={(e) => setNationalId(e.target.value)} />
              <div className="flex justify-end">
                <Button onClick={() => handleSave("Personal Information")} loading={saving}>
                  Save Changes
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Section 2: Contact & Location */}
        <div className="border border-border rounded-xl overflow-hidden bg-surface">
          <button
            onClick={() => toggleSection("contact")}
            className="w-full px-6 py-4.5 flex items-center justify-between font-bold text-text-primary hover:bg-elevated/40 transition"
          >
            <div className="flex items-center gap-3">
              <MapPin className="h-5 w-5 text-text-secondary" />
              <span>Contact Coordinates</span>
            </div>
            {openSection === "contact" ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
          </button>
          {openSection === "contact" && (
            <div className="px-6 pb-6 pt-2.5 border-t border-border/40 flex flex-col gap-5">
              <div className="grid md:grid-cols-2 gap-4">
                <Input label="Mobile Number" value={phone} onChange={(e) => setPhone(e.target.value)} />
                <Input label="Email address" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
              <Input label="Street address" value={street} onChange={(e) => setStreet(e.target.value)} />
              <div className="grid md:grid-cols-3 gap-4">
                <Input label="City" value={city} onChange={(e) => setCity(e.target.value)} />
                <Select
                  label="State"
                  options={INDIAN_STATES.map((s) => ({ value: s, label: s }))}
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                />
                <Input label="Pincode" value={pincode} onChange={(e) => setPincode(e.target.value)} />
              </div>
              <div className="flex justify-end">
                <Button onClick={() => handleSave("Contact Info")} loading={saving}>
                  Save Changes
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Section 3: Work Profile */}
        <div className="border border-border rounded-xl overflow-hidden bg-surface">
          <button
            onClick={() => toggleSection("work")}
            className="w-full px-6 py-4.5 flex items-center justify-between font-bold text-text-primary hover:bg-elevated/40 transition"
          >
            <div className="flex items-center gap-3">
              <Briefcase className="h-5 w-5 text-text-secondary" />
              <span>Work Profile Settings</span>
            </div>
            {openSection === "work" ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
          </button>
          {openSection === "work" && (
            <div className="px-6 pb-6 pt-2.5 border-t border-border/40 flex flex-col gap-5">
              <div className="grid md:grid-cols-2 gap-4">
                <Select
                  label="Primary Sector"
                  options={sectorsList.map((s) => ({ value: s.key, label: s.label }))}
                  value={primarySector}
                  onChange={(e) => setPrimarySector(e.target.value)}
                />
                <Input label="Job specialty category" value={jobCategory} onChange={(e) => setJobCategory(e.target.value)} />
                <Input label="Years of Experience" type="number" value={exp} onChange={(e) => setExp(Number(e.target.value))} />
                <Input label="Expected Monthly Salary" type="number" value={expectedSalary} onChange={(e) => setExpectedSalary(Number(e.target.value))} />
                <Select label="Availability" options={AVAILABILITY_OPTIONS} value={availability} onChange={(e) => setAvailability(e.target.value)} />
              </div>
              <div className="flex justify-end">
                <Button onClick={() => handleSave("Work Profile")} loading={saving}>
                  Save Changes
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Section 4: Skills & Certifications */}
        <div className="border border-border rounded-xl overflow-hidden bg-surface">
          <button
            onClick={() => toggleSection("skills")}
            className="w-full px-6 py-4.5 flex items-center justify-between font-bold text-text-primary hover:bg-elevated/40 transition"
          >
            <div className="flex items-center gap-3">
              <Award className="h-5 w-5 text-text-secondary" />
              <span>Skills & Certifications</span>
            </div>
            {openSection === "skills" ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
          </button>
          {openSection === "skills" && (
            <div className="px-6 pb-6 pt-2.5 border-t border-border/40 flex flex-col gap-5">
              {/* Skills Tags */}
              <div className="flex flex-col gap-2">
                <span className="text-xs font-semibold text-text-secondary tracking-wide uppercase">Core Skills</span>
                <div className="flex flex-wrap gap-2 border border-border p-3.5 rounded-lg bg-surface">
                  {skills.map((s) => (
                    <span key={s} className="px-3 py-1.5 rounded-lg text-xs font-bold bg-emerald-600/10 text-emerald-400 border border-emerald-500/20">
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              {/* Certifications Tags */}
              <div className="flex flex-col gap-2 mt-2">
                <span className="text-xs font-semibold text-text-secondary tracking-wide uppercase">Certifications</span>
                <div className="grid sm:grid-cols-2 gap-3">
                  {certs.map((c) => (
                    <span key={c} className="px-3.5 py-2 rounded-lg text-xs font-bold bg-accent/15 text-accent border border-accent/20">
                      {c}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex justify-end mt-4">
                <Button onClick={() => handleSave("Skills & Certs")} loading={saving}>
                  Save Changes
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
export default Profile;
