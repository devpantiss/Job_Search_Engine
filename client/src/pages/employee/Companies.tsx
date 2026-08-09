import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Building2, MapPin, Users } from "lucide-react";
import Spinner from "../../components/ui/Spinner";
import { getEmployeeCompanies } from "../../services/companyService";
import { EmployeeCompany } from "../../types/company.types";
import { SectorBadge } from "../../components/ui/Badge";

export const Companies: React.FC = () => {
  const [companies, setCompanies] = useState<EmployeeCompany[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { getEmployeeCompanies().then(setCompanies).catch(() => setCompanies([])).finally(() => setLoading(false)); }, []);
  if (loading) return <Spinner size="lg" className="h-[65vh]" />;

  return <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 pb-6">
    <header><p className="text-[10px] font-black uppercase tracking-[0.14em] text-primary">Employer directory</p><h1 className="mt-1 text-2xl font-black text-text-primary">Explore companies</h1><p className="mt-2 text-sm text-text-secondary">Open a company profile to review roles, apply, or contact its hiring SPOC.</p></header>
    {companies.length ? <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{companies.map((company) => <Link key={company.id} to={`/employee/companies/${company.id}`} className="group rounded-2xl border border-border bg-surface p-5 transition hover:-translate-y-0.5 hover:border-primary/35 hover:shadow-card focus-ring"><div className="flex items-start gap-3"><span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary"><Building2 className="h-5 w-5" /></span><div className="min-w-0 flex-1"><h2 className="truncate text-sm font-black text-text-primary group-hover:text-primary">{company.name}</h2><p className="mt-0.5 text-xs text-text-secondary">{company.companyType}</p><p className="mt-1 flex items-center gap-1 text-[11px] text-text-muted"><MapPin className="h-3 w-3" /> {company.location}</p></div></div><div className="mt-4 flex flex-wrap gap-1.5">{company.sectors.map((sector) => <SectorBadge key={sector} sector={sector} />)}</div><div className="mt-5 flex items-center justify-between border-t border-border/70 pt-4"><span className="flex items-center gap-1.5 text-xs font-bold text-text-secondary"><Users className="h-3.5 w-3.5 text-primary" /> {company.openings.length} open roles</span><span className="flex items-center gap-1 text-xs font-black text-primary">View <ArrowRight className="h-3.5 w-3.5" /></span></div></Link>)}</div> : <div className="flex min-h-64 flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-surface text-center"><Building2 className="h-8 w-8 text-text-muted" /><p className="mt-3 text-sm font-bold text-text-secondary">No companies have active openings right now.</p></div>}
  </div>;
};

export default Companies;
