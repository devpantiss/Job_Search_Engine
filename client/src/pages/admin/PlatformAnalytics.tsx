import React, { useState } from "react";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, BarChart, Bar, Legend } from "recharts";
import { BarChart3, Cpu } from "lucide-react";
import { useNotifications } from "../../contexts/NotificationContext";

export const PlatformAnalytics: React.FC = () => {
  const { showSuccess } = useNotifications();
  const [activeTab, setActiveTab] = useState("analytics");

  // System Flags state
  const [salaryVisible, setSalaryVisible] = useState(true);
  const [msgEnabled, setMsgEnabled] = useState(true);
  const [autoVerify, setAutoVerify] = useState(false);

  // Recharts Data mockups
  const activeUsersData = [
    { date: "June 05", mau: 800, dau: 220 },
    { date: "June 10", mau: 950, dau: 290 },
    { date: "June 15", mau: 1200, dau: 410 },
    { date: "June 20", mau: 1450, dau: 520 },
    { date: "June 25", mau: 1800, dau: 650 },
    { date: "June 29", mau: 2150, dau: 780 },
  ];

  const timeToHireData = [
    { sector: "MINING", days: 22 },
    { sector: "ALUMINIUM", days: 19 },
    { sector: "PETROLEUM", days: 25 },
    { sector: "SHIPPING", days: 24 },
    { sector: "LOGISTICS", days: 14 },
    { sector: "AUTOMOTIVE", days: 16 },
  ];

  const handleSaveFlags = () => {
    showSuccess("Platform configuration flags updated successfully!");
  };

  return (
    <div className="flex flex-col gap-6 select-none">
      {/* Tab select header */}
      <div className="flex border-b border-border/80 pb-0.5 w-full gap-2 overflow-x-auto">
        <button
          onClick={() => setActiveTab("analytics")}
          className={`px-4.5 py-3 border-b-2 text-xs font-black uppercase tracking-wider transition ${
            activeTab === "analytics"
              ? "border-primary text-primary"
              : "border-transparent text-text-secondary hover:text-text-primary"
          }`}
        >
          MAU & Performance Reports
        </button>
        <button
          onClick={() => setActiveTab("flags")}
          className={`px-4.5 py-3 border-b-2 text-xs font-black uppercase tracking-wider transition ${
            activeTab === "flags"
              ? "border-primary text-primary"
              : "border-transparent text-text-secondary hover:text-text-primary"
          }`}
        >
          Platform System Settings
        </button>
      </div>

      {activeTab === "analytics" && (
        <div className="grid lg:grid-cols-12 gap-6 mt-2">
          {/* Active Users AreaChart */}
          <div className="lg:col-span-8 flex flex-col gap-4">
            <h3 className="text-base font-black text-text-primary tracking-wide flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-primary" />
              <span>Platform Traffic Trends (MAU / DAU)</span>
            </h3>
            <Card className="h-80 p-4 border-border/80 flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={activeUsersData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#2A2D3A" />
                  <XAxis dataKey="date" stroke="#94A3B8" fontSize={10} tickLine={false} />
                  <YAxis stroke="#94A3B8" fontSize={10} tickLine={false} />
                  <Tooltip contentStyle={{ background: "#1A1D26", borderColor: "#2A2D3A", borderRadius: "8px" }} />
                  <Legend wrapperStyle={{ fontSize: "10px", fontWeight: "bold" }} />
                  <Area type="monotone" dataKey="mau" stroke="#2563EB" fill="rgba(37, 99, 235, 0.15)" strokeWidth={2} />
                  <Area type="monotone" dataKey="dau" stroke="#10B981" fill="rgba(16, 185, 129, 0.15)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </Card>
          </div>

          {/* Indicators column */}
          <div className="lg:col-span-4 flex flex-col gap-4">
            <h3 className="text-base font-black text-text-primary tracking-wide flex items-center gap-2">
              <Cpu className="h-5 w-5 text-accent" />
              <span>Job Fill rate index</span>
            </h3>
            <Card className="flex-1 flex flex-col gap-4.5 p-5 border-border/80">
              <div className="flex flex-col gap-1">
                <span className="text-[10px] font-black text-text-secondary uppercase tracking-widest leading-none">
                  Top Hiring Company
                </span>
                <span className="text-sm font-extrabold text-text-primary mt-1">Vedanta Mining & Aluminium</span>
                <span className="text-[10px] text-text-muted mt-0.5">14 active placements this month</span>
              </div>
              <div className="flex flex-col gap-1 border-t border-border/40 pt-4">
                <span className="text-[10px] font-black text-text-secondary uppercase tracking-widest leading-none">
                  Highest Sought Role
                </span>
                <span className="text-sm font-extrabold text-text-primary mt-1">Heavy Excavator Operator</span>
                <span className="text-[10px] text-text-muted mt-0.5">Mining & Aluminium sectors</span>
              </div>
            </Card>
          </div>

          {/* Time to Hire BarChart */}
          <div className="lg:col-span-12 flex flex-col gap-4">
            <h3 className="text-base font-black text-text-primary tracking-wide flex items-center gap-2">
              <CompassIcon className="h-5 w-5 text-success" />
              <span>Average Time-to-Hire by Sector (Days)</span>
            </h3>
            <Card className="h-80 p-4 border-border/80 flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={timeToHireData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#2A2D3A" />
                  <XAxis dataKey="sector" stroke="#94A3B8" fontSize={10} tickLine={false} />
                  <YAxis stroke="#94A3B8" fontSize={10} tickLine={false} />
                  <Tooltip contentStyle={{ background: "#1A1D26", borderColor: "#2A2D3A", borderRadius: "8px" }} />
                  <Bar dataKey="days" fill="#EA580C" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </Card>
          </div>
        </div>
      )}

      {activeTab === "flags" && (
        <Card className="max-w-2xl border-border/80 p-6 flex flex-col gap-6 select-none">
          <h3 className="text-sm font-bold text-text-secondary uppercase tracking-wider border-b border-border/40 pb-2.5">
            Platform Configuration Flags
          </h3>

          <div className="flex flex-col gap-5.5">
            {/* Flag 1 */}
            <div className="flex items-center justify-between gap-4">
              <div className="flex flex-col gap-0.5">
                <span className="text-sm font-bold text-text-primary">Show salary details to unverified workers</span>
                <p className="text-xs text-text-secondary">
                  If disabled, workers must have verified documents before seeing offered compensations.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSalaryVisible(!salaryVisible)}
                className={`w-12 h-6.5 rounded-full p-1 transition duration-200 ${
                  salaryVisible ? "bg-primary" : "bg-border"
                }`}
              >
                <div
                  className={`h-4.5 w-4.5 rounded-full bg-white transition duration-200 transform ${
                    salaryVisible ? "translate-x-5.5" : "translate-x-0"
                  }`}
                />
              </button>
            </div>

            {/* Flag 2 */}
            <div className="flex items-center justify-between gap-4 border-t border-border/40 pt-5">
              <div className="flex flex-col gap-0.5">
                <span className="text-sm font-bold text-text-primary">Enable in-platform candidate messaging</span>
                <p className="text-xs text-text-secondary">
                  Allows direct chat channels to open between employers and shortlisted workers.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setMsgEnabled(!msgEnabled)}
                className={`w-12 h-6.5 rounded-full p-1 transition duration-200 ${
                  msgEnabled ? "bg-primary" : "bg-border"
                }`}
              >
                <div
                  className={`h-4.5 w-4.5 rounded-full bg-white transition duration-200 transform ${
                    msgEnabled ? "translate-x-5.5" : "translate-x-0"
                  }`}
                />
              </button>
            </div>

            {/* Flag 3 */}
            <div className="flex items-center justify-between gap-4 border-t border-border/40 pt-5">
              <div className="flex flex-col gap-0.5">
                <span className="text-sm font-bold text-text-primary">Auto-verify corporate profiles</span>
                <p className="text-xs text-text-secondary">
                  If enabled, companies registration goes live instantly, bypassing compliance queues.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAutoVerify(!autoVerify)}
                className={`w-12 h-6.5 rounded-full p-1 transition duration-200 ${
                  autoVerify ? "bg-primary" : "bg-border"
                }`}
              >
                <div
                  className={`h-4.5 w-4.5 rounded-full bg-white transition duration-200 transform ${
                    autoVerify ? "translate-x-5.5" : "translate-x-0"
                  }`}
                />
              </button>
            </div>
          </div>

          <div className="flex justify-end border-t border-border/40 pt-5.5 mt-2">
            <Button onClick={handleSaveFlags} className="px-6 py-2.5">
              Save Platform Flags
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
};

// Simple compass icon helper because of name overlap
const CompassIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <circle cx="12" cy="12" r="10" />
    <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" />
  </svg>
);

export default PlatformAnalytics;
