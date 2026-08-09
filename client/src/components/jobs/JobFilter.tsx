import React from "react";
import { SectorKey } from "../../types/sector.types";
import { sectorsList } from "../../utils/sectorConfig";
import { INDIAN_STATES, EMPLOYMENT_TYPES } from "../../utils/constants";
import { JobFilter as FilterType } from "../../types/job.types";
import { Filter, X } from "lucide-react";

interface JobFilterProps {
  filters: FilterType;
  onChange: (filters: FilterType) => void;
  onClear: () => void;
}

export const JobFilter: React.FC<JobFilterProps> = ({ filters, onChange, onClear }) => {
  const handleToggleSector = (sector: SectorKey) => {
    const list = filters.sectors || [];
    const updated = list.includes(sector) ? list.filter((s) => s !== sector) : [...list, sector];
    onChange({ ...filters, sectors: updated });
  };

  const handleToggleEmploymentType = (type: string) => {
    const list = filters.employmentTypes || [];
    const updated = list.includes(type) ? list.filter((t) => t !== type) : [...list, type];
    onChange({ ...filters, employmentTypes: updated });
  };

  const handleToggleState = (state: string) => {
    const list = filters.states || [];
    const updated = list.includes(state) ? list.filter((s) => s !== state) : [...list, state];
    onChange({ ...filters, states: updated });
  };

  const handleCurrencyChange = (curr: "INR" | "USD") => {
    onChange({ ...filters, currency: curr, salaryMin: undefined, salaryMax: undefined });
  };

  return (
    <div className="bg-surface border border-border rounded-xl p-5 select-none flex flex-col gap-5 w-full shrink-0">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-border/60">
        <div className="flex items-center gap-2 font-bold text-text-primary text-sm tracking-wide">
          <Filter className="h-4 w-4" />
          <span>Filters</span>
        </div>
        <button
          onClick={onClear}
          className="text-xs font-black text-primary hover:text-primary-light flex items-center gap-1 hover:underline"
        >
          <X className="h-3.5 w-3.5" />
          <span>Clear All</span>
        </button>
      </div>

      {/* Industrial Sectors */}
      <div className="flex flex-col gap-3">
        <label className="text-[10px] font-black text-text-secondary tracking-widest uppercase">
          Industrial Sectors
        </label>
        <div className="flex flex-col gap-2">
          {sectorsList.map((sector) => {
            const checked = (filters.sectors || []).includes(sector.key);
            return (
              <label
                key={sector.key}
                className="flex items-center gap-2.5 text-xs font-semibold text-text-secondary hover:text-text-primary cursor-pointer select-none"
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => handleToggleSector(sector.key)}
                  className="rounded bg-surface border-border accent-primary h-4.5 w-4.5"
                />
                <span className={`h-2.5 w-2.5 rounded-full ${sector.color}`} />
                <span>{sector.label}</span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Experience slider */}
      <div className="flex flex-col gap-3 border-t border-border/40 pt-4">
        <div className="flex items-center justify-between">
          <label className="text-[10px] font-black text-text-secondary tracking-widest uppercase">
            Min Experience
          </label>
          <span className="text-xs font-bold text-primary">
            {filters.experience !== undefined ? `${filters.experience} Years` : "Any"}
          </span>
        </div>
        <input
          type="range"
          min="0"
          max="20"
          value={filters.experience !== undefined ? filters.experience : 0}
          onChange={(e) => onChange({ ...filters, experience: Number(e.target.value) })}
          className="w-full h-1 bg-border rounded-lg appearance-none cursor-pointer accent-primary"
        />
      </div>

      {/* Currency Switcher */}
      <div className="flex flex-col gap-3 border-t border-border/40 pt-4">
        <label className="text-[10px] font-black text-text-secondary tracking-widest uppercase">
          Salary Currency
        </label>
        <div className="flex bg-elevated p-0.5 rounded-lg border border-border">
          {(["INR", "USD"] as const).map((curr) => (
            <button
              key={curr}
              type="button"
              onClick={() => handleCurrencyChange(curr)}
              className={`flex-1 py-1.5 rounded-md text-[10px] font-black transition ${
                filters.currency === curr || (!filters.currency && curr === "INR")
                  ? "bg-primary text-text-primary shadow"
                  : "text-text-secondary hover:text-text-primary"
              }`}
            >
              {curr} ({curr === "INR" ? "₹" : "$"})
            </button>
          ))}
        </div>
      </div>

      {/* Salary Filter Inputs */}
      <div className="flex flex-col gap-3">
        <label className="text-[10px] font-black text-text-secondary tracking-widest uppercase">
          Expected Salary (Monthly)
        </label>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            placeholder="Min"
            value={filters.salaryMin !== undefined ? filters.salaryMin : ""}
            onChange={(e) =>
              onChange({ ...filters, salaryMin: e.target.value ? Number(e.target.value) : undefined })
            }
            className="w-full bg-surface border border-border rounded-lg px-2.5 py-1.5 text-xs text-text-primary outline-none focus:border-primary"
          />
          <input
            type="number"
            placeholder="Max"
            value={filters.salaryMax !== undefined ? filters.salaryMax : ""}
            onChange={(e) =>
              onChange({ ...filters, salaryMax: e.target.value ? Number(e.target.value) : undefined })
            }
            className="w-full bg-surface border border-border rounded-lg px-2.5 py-1.5 text-xs text-text-primary outline-none focus:border-primary"
          />
        </div>
      </div>

      {/* Employment Types */}
      <div className="flex flex-col gap-3 border-t border-border/40 pt-4">
        <label className="text-[10px] font-black text-text-secondary tracking-widest uppercase">
          Employment Type
        </label>
        <div className="flex flex-col gap-2">
          {EMPLOYMENT_TYPES.map((type) => {
            const checked = (filters.employmentTypes || []).includes(type.value);
            return (
              <label
                key={type.value}
                className="flex items-center gap-2.5 text-xs font-semibold text-text-secondary hover:text-text-primary cursor-pointer select-none"
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => handleToggleEmploymentType(type.value)}
                  className="rounded bg-surface border-border accent-primary h-4.5 w-4.5"
                />
                <span>{type.label}</span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Location / States */}
      <div className="flex flex-col gap-3 border-t border-border/40 pt-4">
        <label className="text-[10px] font-black text-text-secondary tracking-widest uppercase">
          Work Locations
        </label>
        <div className="flex flex-col gap-2 max-h-40 overflow-y-auto border border-border p-2 rounded-lg bg-surface">
          {INDIAN_STATES.map((state) => {
            const checked = (filters.states || []).includes(state);
            return (
              <label
                key={state}
                className="flex items-center gap-2.5 text-xs font-semibold text-text-secondary hover:text-text-primary cursor-pointer select-none py-0.5"
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => handleToggleState(state)}
                  className="rounded bg-surface border-border accent-primary h-4 w-4"
                />
                <span>{state}</span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Age / Posted Date */}
      <div className="flex flex-col gap-3 border-t border-border/40 pt-4">
        <label className="text-[10px] font-black text-text-secondary tracking-widest uppercase">
          Date Posted
        </label>
        <div className="flex flex-col gap-2">
          {[
            { value: "any", label: "Anytime" },
            { value: "24h", label: "Last 24 Hours" },
            { value: "7d", label: "Last 7 Days" },
            { value: "30d", label: "Last 30 Days" },
          ].map((age) => {
            const checked = filters.postedWithin === age.value || (!filters.postedWithin && age.value === "any");
            return (
              <label
                key={age.value}
                className="flex items-center gap-2.5 text-xs font-semibold text-text-secondary hover:text-text-primary cursor-pointer select-none"
              >
                <input
                  type="radio"
                  name="postedWithin"
                  checked={checked}
                  onChange={() => onChange({ ...filters, postedWithin: age.value as any })}
                  className="rounded-full bg-surface border-border accent-primary h-4.5 w-4.5 cursor-pointer"
                />
                <span>{age.label}</span>
              </label>
            );
          })}
        </div>
      </div>
    </div>
  );
};
export default JobFilter;
