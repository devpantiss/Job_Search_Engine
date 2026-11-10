import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Compass, HardHat, Home } from "lucide-react";
import { app, newTab } from "../lib/links";
import { t } from "../lib/i18n";

export default function NotFound() {
  return (
    <section className="relative mx-auto flex min-h-[76dvh] max-w-7xl flex-col justify-center overflow-hidden px-4 py-24 sm:px-6 lg:px-8">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/4 top-1/3 h-96 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/10 blur-[120px]"
      />
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="relative max-w-xl"
      >
        <div className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.14em] text-primary-light">
          <Compass className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t("Error 404 · Off-site route")}</span>
        </div>
        <h1 className="mt-5 text-4xl font-extrabold tracking-[-0.03em] text-text-primary sm:text-6xl">
          {t("This worksite page isn’t here.")}
        </h1>
        <p className="mt-5 max-w-md text-base leading-7 text-text-secondary sm:text-lg">
          {t("The link may have moved or been mistyped. Live job openings, worker profiles, and employer dashboards are ready for you below.")}
        </p>
        <div className="mt-9 flex flex-wrap gap-3">
          <Link to="/" className="btn-primary focus-ring">
            <Home className="h-4 w-4" aria-hidden="true" />
            <span>{t("Back to Home")}</span>
          </Link>
          <a href={app.jobs()} {...newTab(app.jobs())} className="btn-secondary focus-ring">
            <span>{t("Browse live jobs")}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
        <div className="mt-10 flex flex-wrap items-center gap-4 border-t border-white/[0.08] pt-6 text-sm text-text-secondary">
          <span className="flex items-center gap-1.5 text-white/60">
            <HardHat className="h-4 w-4 text-primary-light" aria-hidden="true" />
            {t("Looking for a specific guide?")}
          </span>
          <Link to="/for-employees" className="font-semibold text-primary-light hover:underline focus-ring">
            {t("For Workers →")}
          </Link>
          <Link to="/for-employers" className="font-semibold text-amber-300 hover:underline focus-ring">
            {t("For Employers →")}
          </Link>
        </div>
      </motion.div>
    </section>
  );
}
