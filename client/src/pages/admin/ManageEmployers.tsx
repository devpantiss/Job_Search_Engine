import React, { useEffect, useState } from "react";
import { getAdminEmployersList, toggleUserSuspension } from "../../services/adminService";
import { DataTable, Column } from "../../components/ui/DataTable";
import { StatusBadge } from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import Spinner from "../../components/ui/Spinner";
import Card from "../../components/ui/Card";
import SlideOver from "../../components/ui/SlideOver";
import { useNotifications } from "../../contexts/NotificationContext";
import { Search, ToggleLeft, ToggleRight, Eye } from "lucide-react";

export const ManageEmployers: React.FC = () => {
  const { showSuccess, showError } = useNotifications();
  const [employers, setEmployers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedEmployer, setSelectedEmployer] = useState<any | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  const loadEmployers = async () => {
    setLoading(true);
    try {
      const data = await getAdminEmployersList();
      setEmployers(data);
    } catch (err) {
      showError("Failed to load corporate database");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEmployers();
  }, []);

  const handleToggleSuspend = async (userId: string, name: string, isSuspended: boolean) => {
    try {
      await toggleUserSuspension(userId, !isSuspended);
      showSuccess(`${name}'s corporate login has been ${isSuspended ? "REACTIVATED" : "SUSPENDED"}!`);
      // Reload
      const data = await getAdminEmployersList();
      setEmployers(data);
    } catch (err) {
      showError("Failed to toggle suspension status");
    }
  };

  if (loading) return <Spinner size="lg" className="h-[70vh]" />;

  const filteredEmployers = searchQuery
    ? employers.filter(
        (e) =>
          e.legalName.toLowerCase().includes(searchQuery.toLowerCase()) ||
          e.brandName.toLowerCase().includes(searchQuery.toLowerCase()) ||
          e.id.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : employers;

  const columns: Column<any>[] = [
    {
      header: "Employer ID",
      accessor: (e) => <span className="font-mono text-xs font-black text-text-primary">{e.id}</span>,
    },
    {
      header: "Company Legal Name",
      accessor: (e) => <span className="font-bold text-text-primary">{e.legalName}</span>,
    },
    {
      header: "Company Type",
      accessor: (e) => <span className="text-xs font-semibold text-text-secondary">{e.companyType}</span>,
    },
    {
      header: "Active Jobs",
      accessor: (e) => (
        <span className="text-xs font-black text-primary select-none">{e.activeJobs || 0}</span>
      ),
    },
    {
      header: "GST Check",
      accessor: (e) => <span className="text-xs font-mono text-text-secondary">{e.gst}</span>,
    },
    {
      header: "Status",
      accessor: (e) => <StatusBadge status={e.verificationStatus} />,
    },
    {
      header: "Actions",
      accessor: (e) => (
        <div className="flex items-center gap-2.5">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setSelectedEmployer(e)}
            icon={Eye}
            className="text-xs font-bold"
          />
          <button
            onClick={() => handleToggleSuspend(e.userId, e.legalName, e.isSuspended)}
            className={`p-1.5 border rounded-lg transition ${
              e.isSuspended
                ? "border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10"
                : "border-red-500/30 text-red-400 hover:bg-red-500/10"
            }`}
            title={e.isSuspended ? "Reactivate Company" : "Suspend Company"}
          >
            {e.isSuspended ? <ToggleRight className="h-4.5 w-4.5" /> : <ToggleLeft className="h-4.5 w-4.5" />}
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-6 select-none">
      {/* Search Filter Bar */}
      <div className="relative max-w-sm flex items-center">
        <Search className="absolute left-3.5 text-text-muted h-4.5 w-4.5" />
        <input
          type="text"
          placeholder="Search company by name or ID..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full bg-surface border border-border rounded-lg pl-11 pr-4 py-2.5 text-sm text-text-primary placeholder:text-text-muted outline-none focus:border-primary focus:glow-blue"
        />
      </div>

      {/* Table grid */}
      {filteredEmployers.length > 0 ? (
        <DataTable columns={columns} data={filteredEmployers} pagination={true} pageSize={10} />
      ) : (
        <Card className="text-center py-16 flex flex-col gap-3 justify-center border-dashed">
          <Search className="h-10 w-10 text-text-muted mx-auto" />
          <span className="text-sm font-semibold text-text-secondary">No employers found.</span>
        </Card>
      )}

      {/* SlideOver audit logs */}
      <SlideOver
        isOpen={!!selectedEmployer}
        onClose={() => setSelectedEmployer(null)}
        title="Corporate File Audit"
      >
        {selectedEmployer && (
          <div className="flex flex-col gap-6 text-sm leading-relaxed text-text-secondary select-none">
            <div className="flex items-center gap-4.5 border-b border-border/40 pb-5">
              <div className="h-14 w-14 rounded-xl bg-surface border border-border flex items-center justify-center font-black text-xl text-primary uppercase">
                {selectedEmployer.legalName.substring(0, 2)}
              </div>
              <div>
                <h3 className="text-lg font-black text-text-primary leading-none">{selectedEmployer.legalName}</h3>
                <span className="text-xs font-semibold text-text-secondary mt-1.5 block">
                  Trade brand: {selectedEmployer.brandName}
                </span>
                <span className="text-[10px] text-text-muted block mt-1 uppercase tracking-wider font-mono">
                  Company ID: {selectedEmployer.id}
                </span>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <Card className="p-4 border-border/80 flex flex-col gap-1.5">
                <h4 className="text-xs font-black text-text-secondary uppercase tracking-widest leading-none mb-1.5">
                  Corporate profiles
                </h4>
                <p>
                  <strong>established:</strong> {selectedEmployer.establishedYear}
                </p>
                <p>
                  <strong>Company Type:</strong> {selectedEmployer.companyType}
                </p>
                <p>
                  <strong>Workforce:</strong> {selectedEmployer.workforceStrength} Employees
                </p>
                <p>
                  <strong>Website:</strong>{" "}
                  <a
                    href={selectedEmployer.website}
                    target="_blank"
                    rel="noreferrer"
                    className="text-primary hover:underline"
                  >
                    Link
                  </a>
                </p>
              </Card>

              <Card className="p-4 border-border/80 flex flex-col gap-1.5">
                <h4 className="text-xs font-black text-text-secondary uppercase tracking-widest leading-none mb-1.5">
                  Tax Compliance
                </h4>
                <p>
                  <strong>CIN:</strong> {selectedEmployer.cin}
                </p>
                <p>
                  <strong>GSTIN:</strong> {selectedEmployer.gst}
                </p>
                <p>
                  <strong>PAN Card:</strong> {selectedEmployer.pan}
                </p>
                <p>
                  <strong>EPFO Code:</strong> {selectedEmployer.epfoCode}
                </p>
              </Card>
            </div>

            {/* HQ Address */}
            <div className="flex flex-col gap-3">
              <h4 className="text-xs font-black text-text-secondary uppercase tracking-widest leading-none">
                Corporate headquarters
              </h4>
              <Card className="p-4 border-border/80 bg-surface">
                <p>{`${selectedEmployer.hqAddress?.street}, ${selectedEmployer.hqAddress?.city}, ${selectedEmployer.hqAddress?.state} - ${selectedEmployer.hqAddress?.pincode}, ${selectedEmployer.hqAddress?.country}`}</p>
              </Card>
            </div>

            {/* HR coordinator */}
            <div className="flex flex-col gap-3">
              <h4 className="text-xs font-black text-text-secondary uppercase tracking-widest leading-none">
                HR Recruiting Liaison
              </h4>
              <Card className="p-4 border-border/80 flex flex-col gap-1.5 bg-surface">
                <p>
                  <strong>Manager Name:</strong> {selectedEmployer.hrContact?.name}
                </p>
                <p>
                  <strong>Designation:</strong> {selectedEmployer.hrContact?.designation}
                </p>
                <p>
                  <strong>Direct Email:</strong> {selectedEmployer.hrContact?.email}
                </p>
                <p>
                  <strong>Direct Phone:</strong> {selectedEmployer.hrContact?.phone}
                </p>
              </Card>
            </div>
          </div>
        )}
      </SlideOver>
    </div>
  );
};
export default ManageEmployers;
