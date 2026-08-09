/**
 * AuditLog.tsx
 *
 * Admin-only view of the platform audit trail.
 * Shows all admin actions (verify, suspend, flag) in chronological order,
 * newest first. Paginated in batches of 20.
 */
import React, { useCallback, useEffect, useState } from "react";
import { getAuditLog } from "../../services/adminService";
import Spinner from "../../components/ui/Spinner";
import Card from "../../components/ui/Card";
import { formatDate } from "../../utils/formatters";
import {
  AlertCircle,
  BadgeCheck,
  Briefcase,
  ChevronLeft,
  ChevronRight,
  FileText,
  ShieldAlert,
  ShieldOff,
  Users,
} from "lucide-react";

interface AuditEntry {
  id: string;
  adminId: string;
  adminName: string;
  action: string;
  targetType: string;
  targetId: string;
  detail: string;
  timestamp: string;
}

interface Pagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

const ACTION_META: Record<string, { label: string; Icon: React.ElementType; color: string }> = {
  verify_employee:  { label: "Verified Employee",  Icon: BadgeCheck,  color: "text-emerald-400 bg-emerald-400/10 border-emerald-400/25" },
  verify_employer:  { label: "Verified Employer",  Icon: BadgeCheck,  color: "text-blue-400 bg-blue-400/10 border-blue-400/25" },
  suspend_user:     { label: "Suspended User",     Icon: ShieldOff,   color: "text-red-400 bg-red-400/10 border-red-400/25" },
  restore_user:     { label: "Restored User",      Icon: ShieldAlert, color: "text-amber-400 bg-amber-400/10 border-amber-400/25" },
  delete_job:       { label: "Deleted Job",        Icon: Briefcase,   color: "text-red-400 bg-red-400/10 border-red-400/25" },
  flag_job:         { label: "Flagged Job",        Icon: ShieldAlert, color: "text-amber-400 bg-amber-400/10 border-amber-400/25" },
  admin_login:      { label: "Admin Login",        Icon: Users,       color: "text-primary bg-primary/10 border-primary/25" },
};

export const AuditLog: React.FC = () => {
  const [entries, setEntries] = useState<AuditEntry[]>([]);
  const [pagination, setPagination] = useState<Pagination>({ total: 0, page: 1, limit: 20, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (page: number) => {
    setLoading(true);
    setError(null);
    try {
      const data = await getAuditLog(page, 20);
      setEntries(data.entries);
      setPagination(data.pagination);
    } catch {
      setError("Failed to load audit log. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(1); }, [load]);

  return (
    <div className="flex flex-col gap-6">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-black text-text-primary">Audit Log</h1>
        <p className="text-sm text-text-secondary mt-1">
          Complete record of all admin actions — newest first. Total: {pagination.total} entries.
        </p>
      </div>

      {loading ? (
        <Spinner size="lg" className="h-64" />
      ) : error ? (
        <Card className="flex flex-col items-center gap-3 py-16 text-center">
          <AlertCircle className="h-10 w-10 text-danger" aria-hidden="true" />
          <p className="text-sm font-semibold text-text-secondary">{error}</p>
          <button
            type="button"
            onClick={() => load(pagination.page)}
            className="text-xs font-bold text-primary hover:underline"
          >
            Retry
          </button>
        </Card>
      ) : entries.length === 0 ? (
        <Card className="flex flex-col items-center gap-3 py-16 text-center border-dashed">
          <FileText className="h-10 w-10 text-text-muted" aria-hidden="true" />
          <p className="text-sm font-semibold text-text-secondary">
            No audit entries yet. Admin actions will appear here once they occur.
          </p>
        </Card>
      ) : (
        <>
          <ol className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:hidden" aria-label="Admin audit log entries">
            {entries.map((entry) => {
              const meta = ACTION_META[entry.action] ?? {
                label: entry.action,
                Icon: ShieldAlert,
                color: "text-text-secondary bg-surface border-border",
              };
              return (
                <li key={entry.id}>
                  <Card className="flex flex-col gap-3">
                    <div className="flex items-start justify-between gap-3">
                      <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-black ${meta.color}`}>
                        <meta.Icon className="h-3 w-3" aria-hidden="true" />
                        {meta.label}
                      </span>
                      <time className="text-[10px] text-text-muted" dateTime={entry.timestamp}>{formatDate(entry.timestamp)}</time>
                    </div>
                    <p className="text-xs leading-relaxed text-text-secondary">{entry.detail}</p>
                    <div className="flex items-end justify-between gap-3 border-t border-border/50 pt-3">
                      <div>
                        <p className="text-[10px] font-black uppercase tracking-wider text-text-muted">Admin</p>
                        <p className="text-xs font-bold text-text-primary">{entry.adminName}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-[10px] font-black uppercase tracking-wider text-text-muted">Target</p>
                        <p className="text-xs font-bold capitalize text-text-secondary">{entry.targetType}</p>
                        <p className="text-[9px] font-mono text-text-muted">{entry.targetId}</p>
                      </div>
                    </div>
                  </Card>
                </li>
              );
            })}
          </ol>

          <Card className="hidden overflow-hidden p-0 lg:block">
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <caption className="sr-only">Admin audit log entries</caption>
                <thead>
                  <tr className="border-b border-border bg-elevated">
                    <th scope="col" className="px-4 py-3 text-left font-black uppercase tracking-wider text-text-muted">Timestamp</th>
                    <th scope="col" className="px-4 py-3 text-left font-black uppercase tracking-wider text-text-muted">Admin</th>
                    <th scope="col" className="px-4 py-3 text-left font-black uppercase tracking-wider text-text-muted">Action</th>
                    <th scope="col" className="px-4 py-3 text-left font-black uppercase tracking-wider text-text-muted">Target</th>
                    <th scope="col" className="px-4 py-3 text-left font-black uppercase tracking-wider text-text-muted">Detail</th>
                  </tr>
                </thead>
                <tbody>
                  {entries.map((entry, index) => {
                    const meta = ACTION_META[entry.action] ?? {
                      label: entry.action,
                      Icon: ShieldAlert,
                      color: "text-text-secondary bg-surface border-border",
                    };
                    return (
                      <tr key={entry.id} className={`border-b border-border/50 transition hover:bg-elevated/50 ${index % 2 ? "bg-elevated/20" : ""}`}>
                        <td className="whitespace-nowrap px-4 py-3 text-text-muted">
                          <time dateTime={entry.timestamp}>{formatDate(entry.timestamp)}</time>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 font-bold text-text-secondary">
                          {entry.adminName}
                          <span className="block text-[10px] font-normal text-text-muted">{entry.adminId}</span>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-[10px] font-black ${meta.color}`}>
                            <meta.Icon className="h-3 w-3" aria-hidden="true" />
                            {meta.label}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-text-muted">
                          <span className="font-bold capitalize text-text-secondary">{entry.targetType}</span>
                          <span className="block font-mono text-[10px] text-text-muted">{entry.targetId}</span>
                        </td>
                        <td className="max-w-xs px-4 py-3 text-text-secondary">
                          <span className="line-clamp-2">{entry.detail}</span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <nav
              aria-label="Audit log pagination"
              className="flex items-center justify-between text-xs"
            >
              <p className="text-text-muted">
                Page {pagination.page} of {pagination.totalPages} · {pagination.total} entries
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => load(pagination.page - 1)}
                  disabled={pagination.page <= 1}
                  aria-label="Previous page"
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-elevated text-text-secondary transition hover:text-text-primary disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => load(pagination.page + 1)}
                  disabled={pagination.page >= pagination.totalPages}
                  aria-label="Next page"
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-elevated text-text-secondary transition hover:text-text-primary disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </nav>
          )}
        </>
      )}
    </div>
  );
};

export default AuditLog;
