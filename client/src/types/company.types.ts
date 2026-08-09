import { Job } from "./job.types";
import { SectorKey } from "./sector.types";

export interface EmployeeCompany {
  id: string;
  name: string;
  companyType: string;
  sectors: SectorKey[];
  location: string;
  website: string;
  legalName: string;
  workforceStrength: number;
  establishedYear: number;
  providesAccommodation: boolean;
  providesTransport: boolean;
  hazardPay: boolean;
  spoc: { name: string; designation: string; department: string };
  openings: Job[];
}
