import api from "./api";
import { EmployeeCompany } from "../types/company.types";

export const getEmployeeCompanies = async (): Promise<EmployeeCompany[]> => {
  const response = await api.get("/companies");
  return response.data.companies;
};

export const getEmployeeCompany = async (id: string): Promise<EmployeeCompany> => {
  const response = await api.get(`/companies/${id}`);
  return response.data.company;
};
