import React, { useState } from "react";
import Card from "../../components/ui/Card";
import Select from "../../components/ui/Select";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { BarChart3, TrendingUp, Compass, Target } from "lucide-react";

export const Analytics: React.FC = () => {
  const [range, setRange] = useState("30d");

  // Recharts Data mockups
  const funnelData = [
    { stage: "Applied", count: 80, fill: "#2563EB" },
    { stage: "Shortlisted", count: 45, fill: "#3B82F6" },
    { stage: "Interviewed", count: 20, fill: "#F59E0B" },
    { stage: "Offered", count: 8, fill: "#10B981" },
    { stage: "Hired", count: 6, fill: "#059669" },
  ];

  const overTimeData = [
    { date: "June 05", volume: 10 },
    { date: "June 10", volume: 18 },
    { date: "June 15", volume: 32 },
    { date: "June 20", volume: 45 },
    { date: "June 25", volume: 60 },
    { date: "June 29", volume: 80 },
  ];

  const distributionData = [
    { name: "Odisha", value: 40, color: "#2563EB" },
    { name: "Gujarat", value: 25, color: "#10B981" },
    { name: "Maharashtra", value: 20, color: "#7C3AED" },
    { name: "Others", value: 15, color: "#EA580C" },
  ];

  return (
    <div className="flex flex-col gap-6 select-none">
      {/* Date range header */}
      <div className="flex items-center justify-between">
        <div className="flex flex-col gap-1">
          <h2 className="text-lg font-black text-text-primary tracking-wide">Recruitment Analytics</h2>
          <p className="text-xs text-text-secondary">Analyze application flow, fill rates, and candidate geographics.</p>
        </div>
        <div className="w-40">
          <Select
            options={[
              { value: "30d", label: "Last 30 Days" },
              { value: "90d", label: "Last 90 Days" },
              { value: "6m", label: "Last 6 Months" },
            ]}
            value={range}
            onChange={(e) => setRange(e.target.value)}
          />
        </div>
      </div>

      {/* Analytics Grid */}
      <div className="grid lg:grid-cols-12 gap-6 items-start mt-2">
        {/* Applications conversion funnel */}
        <div className="lg:col-span-6 flex flex-col gap-4">
          <h3 className="text-base font-black text-text-primary tracking-wide flex items-center gap-2">
            <Target className="h-5 w-5 text-primary" />
            <span>Applications Conversion Funnel</span>
          </h3>
          <Card className="h-80 p-4 border-border/80 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart layout="vertical" data={funnelData} margin={{ left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2A2D3A" />
                <XAxis type="number" stroke="#94A3B8" fontSize={10} tickLine={false} />
                <YAxis dataKey="stage" type="category" stroke="#94A3B8" fontSize={10} tickLine={false} />
                <Tooltip contentStyle={{ background: "#1A1D26", borderColor: "#2A2D3A", borderRadius: "8px" }} />
                <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                  {funnelData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </div>

        {/* Applications volume over time */}
        <div className="lg:col-span-6 flex flex-col gap-4">
          <h3 className="text-base font-black text-text-primary tracking-wide flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-success" />
            <span>Total Applications Over Time</span>
          </h3>
          <Card className="h-80 p-4 border-border/80 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={overTimeData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2A2D3A" />
                <XAxis dataKey="date" stroke="#94A3B8" fontSize={10} tickLine={false} />
                <YAxis stroke="#94A3B8" fontSize={10} tickLine={false} />
                <Tooltip contentStyle={{ background: "#1A1D26", borderColor: "#2A2D3A", borderRadius: "8px" }} />
                <Area type="monotone" dataKey="volume" stroke="#10B981" fill="rgba(16, 185, 129, 0.15)" strokeWidth={2.5} />
              </AreaChart>
            </ResponsiveContainer>
          </Card>
        </div>

        {/* Candidate geographical distribution */}
        <div className="lg:col-span-6 flex flex-col gap-4">
          <h3 className="text-base font-black text-text-primary tracking-wide flex items-center gap-2">
            <Compass className="h-5 w-5 text-accent" />
            <span>Geographical Applicant Share</span>
          </h3>
          <Card className="h-80 p-4 border-border/80 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={distributionData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {distributionData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ background: "#1A1D26", borderColor: "#2A2D3A", borderRadius: "8px" }} />
                <Legend wrapperStyle={{ fontSize: "10px", fontWeight: "bold" }} />
              </PieChart>
            </ResponsiveContainer>
          </Card>
        </div>

        {/* Stats card indicators */}
        <div className="lg:col-span-6 flex flex-col gap-4">
          <h3 className="text-base font-black text-text-primary tracking-wide flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-indigo-400" />
            <span>Recruitment Indicators</span>
          </h3>
          <div className="grid grid-cols-2 gap-4">
            <Card className="p-5 flex flex-col gap-1.5 border-border/80">
              <span className="text-[10px] font-black text-text-secondary uppercase tracking-widest leading-none">
                Avg Time-to-Hire
              </span>
              <span className="text-2xl font-black text-text-primary mt-1">18 Days</span>
              <span className="text-[10px] font-bold text-success mt-1">↓ 2 days faster than avg</span>
            </Card>

            <Card className="p-5 flex flex-col gap-1.5 border-border/80">
              <span className="text-[10px] font-black text-text-secondary uppercase tracking-widest leading-none">
                Post-Offer Accept Rate
              </span>
              <span className="text-2xl font-black text-text-primary mt-1">87.5%</span>
              <span className="text-[10px] font-bold text-text-muted mt-1">Average 8 out of 10 accepts</span>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};
export default Analytics;
