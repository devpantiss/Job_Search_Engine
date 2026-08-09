import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Building2, Check, ExternalLink, MessageCircle, Users } from "lucide-react";
import { getEmployeeCompany } from "../../services/companyService";
import { EmployeeCompany } from "../../types/company.types";
import Spinner from "../../components/ui/Spinner";
import JobCard from "../../components/dashboard/employee/JobCard";
import { SectorBadge } from "../../components/ui/Badge";
import { useApplications } from "../../hooks/useApplications";

export const CompanyDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [company, setCompany] = useState<EmployeeCompany | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedJobId, setSelectedJobId] = useState("");
  const { applications, refresh } = useApplications();

  useEffect(() => {
    if (!id) return;
    getEmployeeCompany(id).then((result) => { setCompany(result); setSelectedJobId(result.openings[0]?.id ?? ""); }).catch(() => setCompany(null)).finally(() => setLoading(false));
  }, [id]);
  if (loading) return <Spinner size="lg" className="h-[65vh]" />;
  if (!company) return <div className="flex min-h-[60vh] flex-col items-center justify-center text-center"><Building2 className="h-8 w-8 text-text-muted" /><p className="mt-3 text-sm font-bold text-text-secondary">Company details are unavailable.</p><Link to="/employee/companies" className="mt-3 text-xs font-black text-primary hover:underline">Back to companies</Link></div>;

  return <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 pb-6">
    <Link to="/employee/companies" className="inline-flex w-fit items-center gap-1.5 text-xs font-bold text-text-muted hover:text-text-primary focus-ring rounded"><ArrowLeft className="h-3.5 w-3.5" /> All companies</Link>
    <header className="rounded-2xl border border-border bg-surface p-6"><div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between"><div className="flex gap-4"><span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary"><Building2 className="h-6 w-6" /></span><div><h1 className="text-2xl font-black text-text-primary">{company.name}</h1><p className="mt-1 text-sm text-text-secondary">{company.companyType} · Established {company.establishedYear}</p><div className="mt-3 flex flex-wrap gap-2">{company.sectors.map((sector) => <SectorBadge key={sector} sector={sector} />)}<span className="inline-flex items-center gap-1 rounded-full border border-border bg-elevated px-2.5 py-1 text-[10px] font-black text-text-secondary"><Users className="h-3 w-3" /> {company.workforceStrength.toLocaleString()} workforce</span></div></div></div>{company.website && <a href={company.website} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline"><ExternalLink className="h-3.5 w-3.5" /> Company website</a>}</div></header>
    <div className="grid gap-6 lg:grid-cols-12"><section className="lg:col-span-8"><div className="mb-4"><p className="text-[10px] font-black uppercase tracking-[0.14em] text-primary">Current opportunities</p><h2 className="mt-1 text-lg font-black text-text-primary">Open roles at {company.name}</h2></div><div className="grid gap-4 md:grid-cols-2">{company.openings.map((job) => <JobCard key={job.id} job={job} alreadyApplied={applications.some((app) => app.jobId === job.id)} onApplySuccess={refresh} />)}</div></section><aside className="lg:col-span-4"><div className="rounded-2xl border border-border bg-surface p-5"><p className="text-[10px] font-black uppercase tracking-[0.14em] text-primary">Hiring SPOC</p><h2 className="mt-2 text-base font-black text-text-primary">{company.spoc.name}</h2><p className="mt-1 text-xs text-text-secondary">{company.spoc.designation} · {company.spoc.department}</p><div className="mt-5 border-t border-border/70 pt-4"><label htmlFor="opening" className="text-[10px] font-black uppercase tracking-[0.12em] text-text-muted">Ask about</label><select id="opening" value={selectedJobId} onChange={(event) => setSelectedJobId(event.target.value)} className="mt-2 w-full rounded-xl border border-border bg-elevated px-3 py-2.5 text-xs text-text-primary outline-none focus:border-primary">{company.openings.map((job) => <option key={job.id} value={job.id}>{job.title}</option>)}</select><Link to={`/employee/messages?jobId=${selectedJobId}&spoc=${encodeURIComponent(company.spoc.name)}&company=${encodeURIComponent(company.name)}`} className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-black text-white transition hover:bg-primary-hover focus-ring"><MessageCircle className="h-3.5 w-3.5" /> Message SPOC</Link><p className="mt-3 text-[11px] leading-5 text-text-muted">Your message is connected to the selected opening so the hiring team has the right context.</p></div></div><div className="mt-4 rounded-2xl border border-border bg-surface p-5"><p className="text-[10px] font-black uppercase tracking-[0.14em] text-primary">What they offer</p><div className="mt-3 space-y-2 text-xs text-text-secondary">{company.providesAccommodation && <p className="flex gap-2"><Check className="h-3.5 w-3.5 text-success" /> Accommodation support</p>}{company.providesTransport && <p className="flex gap-2"><Check className="h-3.5 w-3.5 text-success" /> Transport support</p>}{company.hazardPay && <p className="flex gap-2"><Check className="h-3.5 w-3.5 text-success" /> Hazard-pay roles available</p>}</div></div></aside></div>
  </div>;
};

export default CompanyDetail;
