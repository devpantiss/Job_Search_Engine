import { Response } from "express";
import { AuthenticatedRequest } from "../middleware/authMiddleware";
import { db } from "../config/db";

const serializeCompany = (company: (typeof db.companies extends Map<string, infer T> ? T : never)) => {
  const openings = Array.from(db.jobs.values()).filter(
    (job) => job.companyId === company.id && job.status === "active"
  );
  return {
    id: company.id,
    name: company.brandName || company.legalName,
    legalName: company.legalName,
    companyType: company.companyType,
    sectors: company.sectors,
    location: `${company.hqAddress.city}, ${company.hqAddress.state}`,
    website: company.website,
    workforceStrength: company.workforceStrength,
    establishedYear: company.establishedYear,
    providesAccommodation: company.providesAccommodation,
    providesTransport: company.providesTransport,
    hazardPay: company.hazardPay,
    spoc: {
      name: company.hrContact.name,
      designation: company.hrContact.designation,
      department: company.hrContact.department,
    },
    openings,
  };
};

export const getEmployeeCompanies = async (req: AuthenticatedRequest, res: Response) => {
  const companies = Array.from(db.companies.values())
    .map(serializeCompany)
    .filter((company) => company.openings.length > 0);

  return res.json({ companies });
};

export const getEmployeeCompanyById = async (req: AuthenticatedRequest, res: Response) => {
  const company = db.companies.get(req.params.id);
  if (!company) return res.status(404).json({ message: "Company not found" });
  const result = serializeCompany(company);
  if (!result.openings.length) return res.status(404).json({ message: "Company has no active openings" });
  return res.json({ company: result });
};
