export type SectorKey = "mining" | "aluminium" | "shipping" | "petroleum" | "logistics" | "automotive";

export interface SectorConfig {
  key: SectorKey;
  label: string;
  icon: string; // lucide icon name
  color: string; // tailwind text/bg class configuration
  textColor: string;
  certifications: string[];
  jobCategories: string[];
}
