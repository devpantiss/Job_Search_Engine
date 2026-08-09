import React from "react";
import LoginForm from "../components/auth/LoginForm";
import { HardHat, Flame, Ship, Droplet, Truck, Zap } from "lucide-react";

export const LoginPage: React.FC = () => {
  const sectors = [
    { name: "Mining", icon: HardHat, color: "text-sector-mining border-sector-mining/30 bg-sector-mining/10" },
    { name: "Aluminium", icon: Flame, color: "text-sector-aluminium border-sector-aluminium/30 bg-sector-aluminium/10" },
    { name: "Shipping", icon: Ship, color: "text-sector-shipping border-sector-shipping/30 bg-sector-shipping/10" },
    { name: "Petroleum", icon: Droplet, color: "text-sector-petroleum border-sector-petroleum/30 bg-sector-petroleum/10" },
    { name: "Logistics", icon: Truck, color: "text-sector-logistics border-sector-logistics/30 bg-sector-logistics/10" },
    { name: "Automotive (EV)", icon: Zap, color: "text-sector-automotive border-sector-automotive/30 bg-sector-automotive/10" },
  ];

  return (
    <div className="min-h-screen bg-[#05070a] flex flex-col justify-between overflow-x-hidden relative">
      <img
        src="/media/login-industrial-background.png"
        alt=""
        aria-hidden="true"
        className="absolute inset-0 h-full w-full object-cover object-[35%_center]"
      />
      <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(90deg,rgba(3,5,8,0.12)_0%,rgba(3,5,8,0.34)_48%,rgba(3,5,8,0.7)_100%)]" />
      <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(180deg,rgba(3,5,8,0.06)_0%,rgba(3,5,8,0.16)_65%,rgba(3,5,8,0.58)_100%)]" />
      {/* Top Banner decoration */}
      <div className="absolute z-20 top-0 left-0 right-0 h-1 bg-gradient-to-r from-sector-mining via-sector-shipping to-sector-automotive" />

      {/* Main Container */}
      <main className="relative z-10 flex flex-1 items-center justify-center px-4 py-12 md:px-8 md:py-16">
        <div className="w-full max-w-6xl grid lg:grid-cols-12 border border-white/10 bg-black/25 rounded-3xl overflow-hidden shadow-[0_32px_100px_rgba(0,0,0,0.72)] backdrop-blur-sm">
          {/* Left panel - branding */}
          <div className="hidden lg:flex lg:col-span-6 flex-col justify-between p-12 border-r border-white/10 relative overflow-hidden">
            {/* Background design */}
            <div className="absolute inset-0 bg-gradient-to-br from-black/15 via-transparent to-black/50" />
            <div className="absolute -bottom-40 -right-40 h-96 w-96 rounded-full bg-accent/10 filter blur-3xl" />

            <div className="flex items-center gap-3.5 z-10">
              <div className="h-10 w-10 rounded-xl bg-primary grid place-items-center">
                <span className="text-xl font-black text-text-primary">I</span>
              </div>
              <div>
                <span className="text-lg font-black tracking-wider text-text-primary block leading-none">IndustriaLink</span>
                <span className="text-[10px] font-bold text-text-muted mt-1.5 block tracking-widest uppercase">Industrial Connect</span>
              </div>
            </div>

            <div className="my-auto py-16 flex flex-col gap-6 z-10">
              <h2 className="text-4xl font-extrabold text-text-primary tracking-tight leading-tight">
                Connecting <span className="text-primary">Blue-Collar Excellence</span> to Industry Giants.
              </h2>
              <p className="text-white/65 leading-relaxed text-sm max-w-md">
                India's premier portal for verified heavy technical experts. From deep pit mining and smelters, to offshore rigs and EV automated production lines.
              </p>
            </div>

            <div className="flex items-center gap-3 text-xs font-bold text-white/45 z-10 border-t border-white/10 pt-6">
              <span>🔒 VERIFIED ACCESS</span>
              <span>•</span>
              <span>⚡ INDUSTRIAL TALENT NETWORK</span>
            </div>
          </div>

          {/* Right panel - Login form */}
          <div className="col-span-12 lg:col-span-6 flex flex-col justify-center bg-[#090c12]/86 p-7 backdrop-blur-xl sm:p-10 md:p-12">
            {/* Mobile branding header */}
            <div className="flex lg:hidden items-center gap-3.5 mb-8">
              <div className="h-9 w-9 rounded-lg bg-primary grid place-items-center">
                <span className="text-base font-black text-text-primary">I</span>
              </div>
              <div>
                <span className="text-base font-black tracking-wider text-text-primary block leading-none">IndustriaLink</span>
                <span className="text-[9px] font-bold text-text-muted mt-1 block tracking-widest uppercase">Industrial Connect</span>
              </div>
            </div>

            <div className="w-full max-w-md mx-auto">
              <LoginForm />
            </div>
          </div>
        </div>
      </main>

      {/* Bottom Sector Strip */}
      <footer className="relative z-10 bg-black/38 border-t border-white/8 py-4 w-full select-none overflow-x-auto backdrop-blur-lg">
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between gap-6 min-w-max">
          {sectors.map((s, idx) => {
            const Icon = s.icon;
            return (
              <div
                key={idx}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-lg border text-xs font-bold ${s.color}`}
              >
                <Icon className="h-4.5 w-4.5 shrink-0" />
                <span>{s.name}</span>
              </div>
            );
          })}
        </div>
      </footer>
    </div>
  );
};
export default LoginPage;
