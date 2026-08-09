import React, { useState } from "react";
import Card from "../../components/ui/Card";
import Input from "../../components/ui/Input";
import Select from "../../components/ui/Select";
import Button from "../../components/ui/Button";
import { useNotifications } from "../../contexts/NotificationContext";
import { createNewJob } from "../../services/jobService";
import { useNavigate } from "react-router-dom";
import { sectorsList, sectorsConfig } from "../../utils/sectorConfig";
import { SectorKey } from "../../types/sector.types";
import { INDIAN_STATES, EMPLOYMENT_TYPES } from "../../utils/constants";
import { Plus } from "lucide-react";

export const PostJob: React.FC = () => {
  const { showSuccess, showError } = useNotifications();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  // Form State
  const [title, setTitle] = useState("");
  const [selectedSector, setSelectedSector] = useState<SectorKey>("mining");
  const [category, setCategory] = useState("");
  const [empType, setEmpType] = useState("full-time");
  const [openings, setOpenings] = useState(5);
  const [deadline, setDeadline] = useState("2026-12-31");

  const [salaryMin, setSalaryMin] = useState(25000);
  const [salaryMax, setSalaryMax] = useState(40000);
  const [currency, setCurrency] = useState<"INR" | "USD">("INR");
  const [expMin, setExpMin] = useState(2);
  const [expMax, setExpMax] = useState(5);
  const [tier, setTier] = useState<"state" | "national" | "global">("national");

  const [location, setLocation] = useState("");
  const [state, setState] = useState("Odisha");
  const [description, setDescription] = useState("");

  const [acc, setAcc] = useState(false);
  const [trans, setTrans] = useState(false);
  const [hazard, setHazard] = useState(false);

  // Dynamic Bullet Point Responsibilities
  const [resps, setResps] = useState<string[]>([""]);

  const handleAddResp = () => setResps([...resps, ""]);
  const handleUpdateResp = (idx: number, val: string) => {
    const updated = [...resps];
    updated[idx] = val;
    setResps(updated);
  };
  const handleRemoveResp = (idx: number) => {
    setResps(resps.filter((_, i) => i !== idx));
  };

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !category || !description || !location) {
      showError("Please fill in all mandatory fields");
      return;
    }

    setLoading(true);
    try {
      const activeResps = resps.filter((r) => r.trim() !== "");
      const jobData = {
        title,
        sector: selectedSector,
        category,
        description,
        responsibilities: activeResps,
        experienceMin: expMin,
        experienceMax: expMax,
        salaryMin,
        salaryMax,
        currency,
        location,
        state,
        tier,
        employmentType: empType as any,
        openings,
        deadline,
        providesAccommodation: acc,
        providesTransport: trans,
        hazardPay: hazard,
      };

      const response = await createNewJob(jobData);
      showSuccess(`Job published! Job ID is ${response.job.id}`);
      navigate("/employer/jobs");
    } catch (err) {
      showError("Failed to publish job posting");
    } finally {
      setLoading(false);
    }
  };

  const activeSectorConfig = sectorsConfig[selectedSector];

  return (
    <div className="max-w-4xl mx-auto flex flex-col gap-6">
      <div className="flex flex-col gap-1 select-none">
        <h2 className="text-lg font-black text-text-primary tracking-wide">Publish a New Position</h2>
        <p className="text-xs text-text-secondary">Provide precise heavy industrial spec coordinates below.</p>
      </div>

      <form onSubmit={handlePublish} className="grid md:grid-cols-12 gap-6 items-start">
        {/* Left Column - Core Info */}
        <div className="md:col-span-7 flex flex-col gap-5">
          <Card className="flex flex-col gap-5 border-border/80">
            <h3 className="text-sm font-bold text-text-secondary uppercase tracking-wider">Primary Scope</h3>

            <Input
              label="Position Title *"
              placeholder="e.g. Surface Miner / Drill Operator"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />

            {/* Sector Selector Badges */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-text-secondary uppercase tracking-wider">
                Industrial Sector *
              </label>
              <div className="grid grid-cols-3 gap-2">
                {sectorsList.map((s) => (
                  <button
                    key={s.key}
                    type="button"
                    onClick={() => {
                      setSelectedSector(s.key);
                      setCategory("");
                    }}
                    className={`py-2 rounded-lg text-[10px] font-black uppercase tracking-wider border flex flex-col items-center gap-1.5 transition ${
                      selectedSector === s.key
                        ? "bg-primary border-primary text-text-primary"
                        : "bg-surface border-border text-text-secondary hover:border-text-muted"
                    }`}
                  >
                    <span className={`h-2 w-2 rounded-full ${s.color}`} />
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <Select
                label="Job Category *"
                options={[
                  { value: "", label: "Select Category" },
                  ...(activeSectorConfig?.jobCategories.map((c) => ({ value: c, label: c })) || []),
                ]}
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                required
              />

              <Select
                label="Employment Type"
                options={EMPLOYMENT_TYPES}
                value={empType}
                onChange={(e) => setEmpType(e.target.value)}
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <Input
                label="Active Openings"
                type="number"
                value={openings}
                onChange={(e) => setOpenings(Number(e.target.value))}
              />
              <Input
                label="Application Deadline"
                type="date"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
              />
            </div>

            {/* Geographic Tier Selector */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-text-secondary uppercase tracking-wider">
                Job Reach / Geographic Tier *
              </label>
              <div className="grid grid-cols-3 gap-2">
                {([
                  { value: "state",    label: "Odisha",   sub: "State only" },
                  { value: "national", label: "National", sub: "All India"  },
                  { value: "global",   label: "Global",   sub: "Overseas"   },
                ] as const).map((t) => (
                  <button
                    key={t.value}
                    type="button"
                    onClick={() => setTier(t.value)}
                    className={`flex flex-col items-center justify-center gap-0.5 rounded-lg border py-2.5 text-[11px] font-black uppercase tracking-wider transition ${
                      tier === t.value
                        ? "bg-primary border-primary text-white"
                        : "bg-surface border-border text-text-secondary hover:border-text-muted"
                    }`}
                  >
                    {t.label}
                    <span className={`text-[9px] font-bold normal-case tracking-normal ${
                      tier === t.value ? "text-white/70" : "text-text-muted"
                    }`}>{t.sub}</span>
                  </button>
                ))}
              </div>
            </div>
          </Card>

          {/* Bullet Point Responsibilities */}
          <Card className="flex flex-col gap-4 border-border/80">
            <div className="flex items-center justify-between border-b border-border/40 pb-2 mb-1">
              <h3 className="text-sm font-bold text-text-secondary uppercase tracking-wider">
                Key Responsibilities
              </h3>
              <button
                type="button"
                onClick={handleAddResp}
                className="text-xs font-black text-primary hover:text-primary-light flex items-center gap-1 hover:underline"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add row</span>
              </button>
            </div>

            <div className="flex flex-col gap-3">
              {resps.map((resp, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <span className="text-xs font-mono text-text-muted">{idx + 1}.</span>
                  <input
                    type="text"
                    placeholder="Perform daily engine diagnostics..."
                    value={resp}
                    onChange={(e) => handleUpdateResp(idx, e.target.value)}
                    className="flex-1 bg-surface border border-border rounded-lg px-3 py-2 text-sm text-text-primary outline-none focus:border-primary"
                  />
                  {resps.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveResp(idx)}
                      className="text-xs text-text-muted hover:text-danger p-1"
                    >
                      ✕
                    </button>
                  )}
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Right Column - Secondary Specs */}
        <div className="md:col-span-5 flex flex-col gap-5">
          <Card className="flex flex-col gap-5 border-border/80">
            <h3 className="text-sm font-bold text-text-secondary uppercase tracking-wider">Hiring Specs</h3>

            <div className="flex flex-col gap-4">
              <label className="text-xs font-semibold text-text-secondary uppercase tracking-wider">
                Experience range (Years)
              </label>
              <div className="grid grid-cols-2 gap-3">
                <Input label="Minimum" type="number" value={expMin} onChange={(e) => setExpMin(Number(e.target.value))} />
                <Input label="Maximum" type="number" value={expMax} onChange={(e) => setExpMax(Number(e.target.value))} />
              </div>
            </div>

            <div className="flex flex-col gap-4 border-t border-border/40 pt-4">
              <label className="text-xs font-semibold text-text-secondary uppercase tracking-wider">
                Offered Monthly Salary
              </label>
              <div className="grid grid-cols-3 gap-2">
                <Input label="Min" type="number" value={salaryMin} onChange={(e) => setSalaryMin(Number(e.target.value))} />
                <Input label="Max" type="number" value={salaryMax} onChange={(e) => setSalaryMax(Number(e.target.value))} />
                <Select
                  label="Currency"
                  options={[
                    { value: "INR", label: "INR (₹)" },
                    { value: "USD", label: "USD ($)" },
                  ]}
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value as any)}
                />
              </div>
            </div>

            <div className="flex flex-col gap-4 border-t border-border/40 pt-4">
              <h4 className="text-xs font-semibold text-text-secondary uppercase tracking-wider">Location coordinates</h4>
              <Input
                label="Site / Plant Name *"
                placeholder="Pune EV Plant"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                required
              />
              <Select
                label="State *"
                options={INDIAN_STATES.map((s) => ({ value: s, label: s }))}
                value={state}
                onChange={(e) => setState(e.target.value)}
                required
              />
            </div>
          </Card>

          {/* Perks & hazard flags */}
          <Card className="flex flex-col gap-4.5 border-border/80">
            <h3 className="text-sm font-bold text-text-secondary uppercase tracking-wider">Worker Benefits</h3>
            <div className="flex flex-col gap-3.5">
              <label className="flex items-center gap-3 cursor-pointer hover:text-text-primary text-xs font-bold text-text-secondary select-none">
                <input
                  type="checkbox"
                  checked={acc}
                  onChange={() => setAcc(!acc)}
                  className="rounded bg-surface border-border accent-primary h-4.5 w-4.5"
                />
                <span>Free housing / Accommodation provided</span>
              </label>
              <label className="flex items-center gap-3 cursor-pointer hover:text-text-primary text-xs font-bold text-text-secondary select-none">
                <input
                  type="checkbox"
                  checked={trans}
                  onChange={() => setTrans(!trans)}
                  className="rounded bg-surface border-border accent-primary h-4.5 w-4.5"
                />
                <span>Free site transit / transport provided</span>
              </label>
              <label className="flex items-center gap-3 cursor-pointer hover:text-text-primary text-xs font-bold text-text-secondary select-none bg-danger/5 border border-danger/20 p-3 rounded-lg">
                <input
                  type="checkbox"
                  checked={hazard}
                  onChange={() => setHazard(!hazard)}
                  className="rounded bg-surface border-danger accent-danger h-4.5 w-4.5"
                />
                <div className="flex flex-col gap-0.5">
                  <span className="text-danger font-black">Hazardous pay applicable</span>
                  <p className="text-[10px] text-text-muted leading-tight font-medium mt-0.5">
                    Profiles require special hazard safety allowances
                  </p>
                </div>
              </label>
            </div>
          </Card>
        </div>

        {/* Full width job description */}
        <Card className="col-span-12 flex flex-col gap-2.5 border-border/80">
          <label className="text-xs font-semibold text-text-secondary uppercase tracking-wider">
            Detailed Job Description *
          </label>
          <textarea
            placeholder="Write details about plant machinery specifications, shifts, daily checklists, PPE requirements..."
            rows={5}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full bg-surface border border-border rounded-xl px-4 py-3 text-sm text-text-primary outline-none focus:border-primary focus:glow-blue resize-none"
          />
          <div className="flex justify-end mt-4">
            <Button type="submit" loading={loading} className="px-8 py-3">
              Publish Position Listing
            </Button>
          </div>
        </Card>
      </form>
    </div>
  );
};
export default PostJob;
