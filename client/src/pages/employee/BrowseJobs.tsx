import React, { useState } from "react";
import { useJobs } from "../../hooks/useJobs";
import { useApplications } from "../../hooks/useApplications";
import JobFilter from "../../components/jobs/JobFilter";
import JobCard from "../../components/dashboard/employee/JobCard";
import Spinner from "../../components/ui/Spinner";
import { ChevronDown, Search, SlidersHorizontal } from "lucide-react";

export const BrowseJobs: React.FC = () => {
  const [filtersOpen, setFiltersOpen] = useState(false);
  const {
    jobs,
    loading,
    page,
    setPage,
    totalPages,
    totalJobs,
    filters,
    setFilters,
    refresh,
  } = useJobs();

  const { applications, refresh: refreshApps } = useApplications();

  const handleClearFilters = () => {
    setFilters({
      search: "",
      sectors: [],
      category: undefined,
      experience: undefined,
      salaryMin: undefined,
      salaryMax: undefined,
      currency: "INR",
      states: [],
      employmentTypes: [],
      postedWithin: "any",
    });
    setPage(1);
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFilters({ ...filters, search: e.target.value });
    setPage(1);
  };

  const appliedJobIds = applications.map((app) => app.jobId);

  return (
    <div className="flex flex-col gap-6">
      {/* Top Search & Filter Bar */}
      <div className="flex flex-col md:flex-row gap-4 w-full select-none">
        <div className="relative flex-1 flex items-center bg-surface border border-border rounded-xl">
          <Search className="absolute left-4 text-text-muted h-5 w-5" />
          <input
            type="text"
            placeholder="Search by job title, company name, or keywords..."
            value={filters.search || ""}
            onChange={handleSearchChange}
            className="w-full bg-transparent pl-12 pr-4 py-3.5 text-sm text-text-primary placeholder:text-text-muted outline-none"
          />
        </div>
        <button
          type="button"
          onClick={() => setFiltersOpen((open) => !open)}
          aria-expanded={filtersOpen}
          className="flex min-h-12 items-center justify-between gap-2 rounded-xl border border-border bg-surface px-4 text-xs font-black text-text-secondary transition active:scale-[0.98] lg:hidden"
        >
          <span className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-primary" />
            Filters
          </span>
          <ChevronDown className={`h-4 w-4 transition ${filtersOpen ? "rotate-180" : ""}`} />
        </button>
      </div>

      {filtersOpen && (
        <div className="animate-fade-in-down lg:hidden">
          <JobFilter
            filters={filters}
            onChange={(updated) => {
              setFilters(updated);
              setPage(1);
            }}
            onClear={handleClearFilters}
          />
        </div>
      )}

      {/* Main Grid Content */}
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Left Sidebar Filter Panel */}
        <aside className="hidden lg:col-span-3 lg:block shrink-0">
          <JobFilter
            filters={filters}
            onChange={(updated) => {
              setFilters(updated);
              setPage(1);
            }}
            onClear={handleClearFilters}
          />
        </aside>

        {/* Right Job Grid List */}
        <div className="lg:col-span-9 flex flex-col gap-6">
          {/* Header metadata */}
          <div className="flex items-center justify-between text-sm select-none">
            <span className="text-text-secondary font-semibold">
              We found <strong className="text-text-primary">{totalJobs}</strong> jobs matching your criteria
            </span>
          </div>

          {loading ? (
            <Spinner size="lg" className="h-[40vh]" />
          ) : jobs.length > 0 ? (
            <div className="grid md:grid-cols-2 gap-4">
              {jobs.map((job) => (
                <JobCard
                  key={job.id}
                  job={job}
                  onApplySuccess={() => {
                    refresh();
                    refreshApps();
                  }}
                  alreadyApplied={appliedJobIds.includes(job.id)}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-20 border border-border border-dashed rounded-2xl bg-surface flex flex-col gap-3">
              <SlidersHorizontal className="h-10 w-10 text-text-muted mx-auto" />
              <span className="text-sm font-semibold text-text-secondary">
                No matching jobs found. Try adjusting or clearing your filters.
              </span>
              <button
                onClick={handleClearFilters}
                className="text-xs font-black text-primary hover:underline hover:text-primary-light"
              >
                Reset Filter Settings
              </button>
            </div>
          )}

          {/* Simple Pagination controls */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between text-sm select-none border-t border-border/40 pt-4">
              <span className="text-text-secondary font-semibold">
                Page {page} of {totalPages}
              </span>
              <div className="flex gap-2">
                <button
                  onClick={() => setPage(Math.max(1, page - 1))}
                  disabled={page === 1}
                  className="px-4 py-2 border border-border bg-surface rounded-lg text-xs font-bold text-text-secondary hover:text-text-primary disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  Previous
                </button>
                <button
                  onClick={() => setPage(Math.min(totalPages, page + 1))}
                  disabled={page === totalPages}
                  className="px-4 py-2 border border-border bg-surface rounded-lg text-xs font-bold text-text-secondary hover:text-text-primary disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
export default BrowseJobs;
