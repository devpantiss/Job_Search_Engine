import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Job } from "../../../types/job.types";
import { SectorBadge } from "../../ui/Badge";
import { Card } from "../../ui/Card";
import { MapPin, Briefcase, DollarSign, Calendar, Heart, ShieldCheck } from "lucide-react";
import { formatSalaryRange, timeAgo } from "../../../utils/formatters";
import { useNotifications } from "../../../contexts/NotificationContext";
import { submitApplication } from "../../../services/applicationService";
import { getSavedJobIds, removeSavedJob, saveJob } from "../../../services/jobService";

interface JobCardProps {
  job: Job;
  compact?: boolean;
  onApplySuccess?: () => void;
  alreadyApplied?: boolean;
  onSaveChange?: () => void;
}

export const JobCard: React.FC<JobCardProps> = ({
  job,
  onApplySuccess,
  alreadyApplied = false,
  onSaveChange,
}) => {
  const { showSuccess, showError } = useNotifications();
  const navigate = useNavigate();
  const [saved, setSaved] = useState(false);
  const [applying, setApplying] = useState(false);
  const [applied, setApplied] = useState(alreadyApplied);

  useEffect(() => {
    getSavedJobIds()
      .then((savedIds) => setSaved(savedIds.includes(job.id)))
      .catch(() => setSaved(false));
  }, [job.id]);

  const toggleSave = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      if (saved) {
        await removeSavedJob(job.id);
        showSuccess("Job removed from saved list");
      } else {
        await saveJob(job.id);
        showSuccess("Job saved successfully!");
      }
      setSaved(!saved);
      onSaveChange?.();
    } catch (err) {
      showError("Failed to save job");
    }
  };

  const handleApply = async (event: React.MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    setApplying(true);
    try {
      await submitApplication(job.id);
      setApplied(true);
      showSuccess(`Applied successfully to ${job.title}!`);
      if (onApplySuccess) onApplySuccess();
    } catch (err: any) {
      const msg = err.response?.data?.message || "Failed to submit application";
      showError(msg);
    } finally {
      setApplying(false);
    }
  };

  const openDetails = () => navigate(`/jobs/${job.id}`);

  const handleCardKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openDetails();
    }
  };

  return (
    <Card
      role="link"
      tabIndex={0}
      aria-label={`View details for ${job.title} at ${job.companyName}`}
      onClick={openDetails}
      onKeyDown={handleCardKeyDown}
      className="hover:border-primary/40 focus-within:border-primary flex cursor-pointer flex-col gap-4 select-none relative h-full justify-between overflow-hidden group focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
    >
      {/* Decorative hover glow */}
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition duration-300 pointer-events-none border border-primary/20 rounded-xl glow-blue" />

      {/* Top section - Header */}
      <div className="flex flex-col gap-2.5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            {/* Initials Avatar for company */}
            <div className="h-10 w-10 rounded-lg bg-surface border border-border flex items-center justify-center font-bold text-text-secondary uppercase">
              {job.companyName.substring(0, 2)}
            </div>
            <div>
              <h4 className="text-sm font-bold text-text-primary group-hover:text-primary transition duration-150 leading-tight">
                {job.title}
              </h4>
              <span className="text-xs text-text-secondary mt-0.5 block">{job.companyName}</span>
            </div>
          </div>

          {/* Bookmark Trigger */}
          <button
            onClick={toggleSave}
            className={`p-2 rounded-lg hover:bg-surface border transition shrink-0 ${
              saved
                ? "text-accent border-accent/20 bg-accent/5"
                : "text-text-muted border-border hover:text-text-secondary"
            }`}
            aria-label={saved ? "Remove bookmark" : "Save job"}
          >
            <Heart className={`h-4 w-4 ${saved ? "fill-accent" : ""}`} />
          </button>
        </div>

        {/* Sector Badge */}
        <div className="flex flex-wrap gap-2 mt-1">
          <SectorBadge sector={job.sector} />
          {job.hazardPay && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] tracking-wider uppercase font-black bg-danger/10 text-danger border border-danger/20">
              Hazard Pay
            </span>
          )}
          {job.providesAccommodation && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] tracking-wider uppercase font-black bg-success/10 text-success border border-success/20">
              Free Stay
            </span>
          )}
        </div>
      </div>

      {/* Mid section - Specs */}
      <div className="grid grid-cols-2 gap-3.5 py-2 border-t border-b border-border/40 text-xs text-text-secondary">
        <div className="flex items-center gap-2">
          <MapPin className="h-3.5 w-3.5 text-text-muted shrink-0" />
          <span className="truncate">{`${job.location}, ${job.state}`}</span>
        </div>
        <div className="flex items-center gap-2">
          <Briefcase className="h-3.5 w-3.5 text-text-muted shrink-0" />
          <span className="truncate">{`${job.experienceMin}-${job.experienceMax} Years Exp`}</span>
        </div>
        <div className="flex items-center gap-2 col-span-2">
          <DollarSign className="h-3.5 w-3.5 text-text-muted shrink-0" />
          <span className="font-semibold text-text-primary">
            {formatSalaryRange(job.salaryMin, job.salaryMax, job.currency)}
          </span>
        </div>
      </div>

      {/* Bottom section - Action */}
      <div className="flex items-center justify-between gap-3 mt-1.5">
        <span className="text-[10px] font-semibold text-text-muted flex items-center gap-1.5 uppercase">
          <Calendar className="h-3.5 w-3.5 shrink-0" />
          {timeAgo(job.postedAt)}
        </span>

        {applied ? (
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-success select-none px-3.5 py-2 rounded-lg bg-success/15 border border-success/20">
            <ShieldCheck className="h-4 w-4" /> Applied
          </span>
        ) : (
          <button
            type="button"
            onClick={handleApply}
            disabled={applying || job.status !== "active"}
            className="inline-flex min-w-[76px] items-center justify-center rounded-lg bg-primary px-3 py-1.5 text-xs font-bold text-white transition hover:bg-primary-hover focus-ring disabled:cursor-not-allowed disabled:opacity-50"
          >
            {applying ? "Applying…" : "Apply"}
          </button>
        )}
      </div>
    </Card>
  );
};
export default JobCard;
