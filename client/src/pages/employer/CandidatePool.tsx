import React, { useEffect, useState } from "react";
import api from "../../services/api";
import Card from "../../components/ui/Card";
import Select from "../../components/ui/Select";
import Button from "../../components/ui/Button";
import Spinner from "../../components/ui/Spinner";
import SlideOver from "../../components/ui/SlideOver";
import Avatar from "../../components/ui/Avatar";
import { SectorBadge } from "../../components/ui/Badge";
import { useNotifications } from "../../contexts/NotificationContext";
import { EmployeeProfile } from "../../types/user.types";
// SectorKey removed
import { sectorsList } from "../../utils/sectorConfig";
import { Search, UserCheck, MessageSquare, SlidersHorizontal, Award, ShieldAlert, GraduationCap, Clock } from "lucide-react";
import { formatCurrency } from "../../utils/formatters";

export const CandidatePool: React.FC = () => {
  const { showSuccess, showError } = useNotifications();
  const [candidates, setCandidates] = useState<EmployeeProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCandidate, setSelectedCandidate] = useState<EmployeeProfile | null>(null);

  // Filters
  const [sectorFilter, setSectorFilter] = useState<string>("all");
  const [expFilter, setExpFilter] = useState<number>(0);
  const [searchQuery, setSearchQuery] = useState("");

  const loadCandidates = async () => {
    setLoading(true);
    try {
      // Mocking request by fetching users or hitting the mock seed data
      const response = await api.get("/admin/users", { params: { role: "employee" } });
      setCandidates(response.data);
    } catch (err) {
      showError("Failed to fetch candidate pool");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCandidates();
  }, []);

  const handleShortlist = (name: string) => {
    showSuccess(`${name} added to company shortlist database!`);
  };

  const handleMessage = (name: string) => {
    showSuccess(`Message room opened with ${name}!`);
  };

  // Filtering
  const filteredCandidates = candidates.filter((cand) => {
    if (sectorFilter !== "all" && cand.primarySector !== sectorFilter) return false;
    if (expFilter > 0 && cand.experienceYears < expFilter) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        cand.fullName.toLowerCase().includes(q) ||
        cand.jobCategory.toLowerCase().includes(q) ||
        cand.skills.some((s) => s.toLowerCase().includes(q))
      );
    }
    return true;
  });

  return (
    <div className="flex flex-col gap-6">
      {/* Top Search & Filter Panels */}
      <div className="grid md:grid-cols-12 gap-4 select-none">
        <div className="md:col-span-6 relative flex items-center bg-surface border border-border rounded-xl">
          <Search className="absolute left-4 text-text-muted h-5 w-5" />
          <input
            type="text"
            placeholder="Search candidates by name, specialty, or skills..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-transparent pl-12 pr-4 py-3.5 text-sm text-text-primary placeholder:text-text-muted outline-none"
          />
        </div>

        <div className="md:col-span-3">
          <Select
            options={[{ value: "all", label: "All Sectors" }, ...sectorsList.map((s) => ({ value: s.key, label: s.label }))]}
            value={sectorFilter}
            onChange={(e) => setSectorFilter(e.target.value)}
          />
        </div>

        <div className="md:col-span-3">
          <Select
            options={[
              { value: "0", label: "Any Experience" },
              { value: "3", label: "3+ Years Exp" },
              { value: "5", label: "5+ Years Exp" },
              { value: "10", label: "10+ Years Exp" },
            ]}
            value={String(expFilter)}
            onChange={(e) => setExpFilter(Number(e.target.value))}
          />
        </div>
      </div>

      {loading ? (
        <Spinner size="lg" className="h-[50vh]" />
      ) : filteredCandidates.length > 0 ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-2">
          {filteredCandidates.map((cand) => (
            <Card
              key={cand.id}
              className="flex flex-col justify-between gap-5 relative group border-border/80 hover:border-primary/40 select-none transition duration-300"
            >
              {/* Glow decoration */}
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition duration-300 pointer-events-none border border-primary/20 rounded-xl glow-blue" />

              <div className="flex flex-col gap-3">
                {/* Header Info */}
                <div className="flex items-center gap-3">
                  <Avatar name={cand.fullName} size="md" sector={cand.primarySector} />
                  <div className="overflow-hidden">
                    <h4 className="text-sm font-bold text-text-primary truncate">{cand.fullName}</h4>
                    <span className="text-xs text-text-secondary mt-0.5 block truncate">{cand.jobCategory}</span>
                  </div>
                </div>

                {/* Badges */}
                <div className="flex flex-wrap gap-2 mt-1">
                  <SectorBadge sector={cand.primarySector} />
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-surface border border-border text-text-secondary">
                    {cand.experienceYears} Years Exp
                  </span>
                </div>

                {/* Core Skills Chips */}
                <div className="flex flex-wrap gap-1.5 mt-2.5 max-h-16 overflow-hidden">
                  {cand.skills.slice(0, 3).map((s) => (
                    <span
                      key={s}
                      className="px-2 py-0.5 rounded text-[10px] font-bold bg-surface border border-border/60 text-text-secondary"
                    >
                      {s}
                    </span>
                  ))}
                  {cand.skills.length > 3 && (
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold text-text-muted">
                      +{cand.skills.length - 3} more
                    </span>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-between border-t border-border/40 pt-4.5 gap-2">
                <Button variant="ghost" size="sm" onClick={() => setSelectedCandidate(cand)} className="text-xs py-1.5">
                  View Profile
                </Button>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleShortlist(cand.fullName)}
                    className="p-2 border border-border rounded-lg text-text-muted hover:text-emerald-400 hover:border-emerald-500/30 hover:bg-emerald-500/5 transition"
                    title="Shortlist Candidate"
                  >
                    <UserCheck className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => handleMessage(cand.fullName)}
                    className="p-2 border border-border rounded-lg text-text-muted hover:text-primary hover:border-primary/30 hover:bg-primary/5 transition"
                    title="Send Message"
                  >
                    <MessageSquare className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="text-center py-20 border border-border border-dashed rounded-2xl bg-surface flex flex-col gap-3 justify-center">
          <SlidersHorizontal className="h-10 w-10 text-text-muted mx-auto" />
          <span className="text-sm font-semibold text-text-secondary">No matching candidates found.</span>
        </Card>
      )}

      {/* Slide-over Profile Viewer */}
      <SlideOver
        isOpen={!!selectedCandidate}
        onClose={() => setSelectedCandidate(null)}
        title="Candidate Profile Review"
      >
        {selectedCandidate && (
          <div className="flex flex-col gap-6 text-sm leading-relaxed text-text-secondary select-none">
            {/* Header branding */}
            <div className="flex items-center gap-4.5 border-b border-border/40 pb-5">
              <Avatar name={selectedCandidate.fullName} size="lg" sector={selectedCandidate.primarySector} />
              <div>
                <h3 className="text-lg font-black text-text-primary tracking-tight leading-none">
                  {selectedCandidate.fullName}
                </h3>
                <span className="text-sm font-bold text-text-secondary mt-1.5 block">
                  {selectedCandidate.jobCategory}
                </span>
                <span className="text-[10px] text-text-muted block mt-1 uppercase tracking-wider font-mono">
                  {selectedCandidate.id}
                </span>
              </div>
            </div>

            {/* Profile Grid */}
            <div className="grid sm:grid-cols-2 gap-4">
              <Card className="p-4 border-border/80 flex flex-col gap-2">
                <h4 className="text-xs font-black text-text-secondary uppercase tracking-widest flex items-center gap-1.5">
                  <Clock className="h-4 w-4" />
                  <span>Hiring coordinates</span>
                </h4>
                <p>
                  <strong>Years Experience:</strong> {selectedCandidate.experienceYears} Years
                </p>
                <p>
                  <strong>Employment type:</strong> {selectedCandidate.employmentTypeSought?.toUpperCase()}
                </p>
                <p>
                  <strong>Expected Salary:</strong> {formatCurrency(selectedCandidate.expectedSalaryMin, selectedCandidate.currency)} - {formatCurrency(selectedCandidate.expectedSalaryMax, selectedCandidate.currency)}
                </p>
                <p>
                  <strong>Relocation:</strong> {selectedCandidate.willingToRelocate ? "Yes" : "No"}
                </p>
              </Card>

              <Card className="p-4 border-border/80 flex flex-col gap-2">
                <h4 className="text-xs font-black text-text-secondary uppercase tracking-widest flex items-center gap-1.5">
                  <GraduationCap className="h-4 w-4" />
                  <span>Availability & Education</span>
                </h4>
                <p>
                  <strong>Availability:</strong> {selectedCandidate.availability.replace("_", " ")}
                </p>
                <p>
                  <strong>Safety hours logged:</strong> {selectedCandidate.safetyHours} Hours
                </p>
                <p>
                  <strong>Nationality:</strong> {selectedCandidate.nationality}
                </p>
                <p>
                  <strong>State location:</strong> {selectedCandidate.address.state}
                </p>
              </Card>
            </div>

            {/* Core Skills Accordion */}
            <div className="flex flex-col gap-3">
              <h4 className="text-xs font-black text-text-secondary uppercase tracking-widest flex items-center gap-1.5">
                <Award className="h-4 w-4" />
                <span>Skills Inventory</span>
              </h4>
              <div className="flex flex-wrap gap-2 border border-border p-3.5 rounded-xl bg-surface">
                {selectedCandidate.skills.map((s) => (
                  <span
                    key={s}
                    className="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-emerald-600/10 text-emerald-400 border border-emerald-500/20"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>

            {/* Certifications held */}
            <div className="flex flex-col gap-3">
              <h4 className="text-xs font-black text-text-secondary uppercase tracking-widest flex items-center gap-1.5">
                <ShieldAlert className="h-4 w-4" />
                <span>Professional Certifications</span>
              </h4>
              <div className="grid sm:grid-cols-2 gap-3.5 border border-border p-3.5 rounded-xl bg-surface">
                {selectedCandidate.certifications.map((c) => (
                  <span
                    key={c}
                    className="px-3.5 py-2.5 rounded-lg text-xs font-bold bg-accent/15 text-accent border border-accent/20"
                  >
                    {c}
                  </span>
                ))}
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex gap-4 border-t border-border/40 pt-5 mt-3 select-none">
              <Button onClick={() => handleShortlist(selectedCandidate.fullName)} className="flex-1 py-3">
                Shortlist Candidate
              </Button>
              <Button
                variant="secondary"
                onClick={() => handleMessage(selectedCandidate.fullName)}
                className="flex-1 py-3"
              >
                Send Message
              </Button>
            </div>
          </div>
        )}
      </SlideOver>
    </div>
  );
};
export default CandidatePool;
