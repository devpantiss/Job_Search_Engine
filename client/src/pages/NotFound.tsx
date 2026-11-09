import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { app, newTab } from "../lib/links";

export default function NotFound() {
  return (
    <section className="mx-auto flex min-h-[70dvh] max-w-7xl flex-col justify-center px-4 py-24 sm:px-6 lg:px-8">
      <p className="text-sm font-semibold text-primary-light">404</p>
      <h1 className="mt-3 text-4xl font-bold tracking-[-0.03em] text-text-primary sm:text-5xl">This page isn’t here.</h1>
      <p className="mt-4 max-w-md text-base leading-7 text-text-secondary">The link may be old. Jobs, sign-in and applications are in the IndustriaLink app.</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link to="/" className="btn-primary focus-ring">Go to home</Link>
        <a href={app.jobs()} {...newTab(app.jobs())} className="btn-secondary focus-ring">Find jobs <ArrowRight className="h-4 w-4" aria-hidden="true" /></a>
      </div>
    </section>
  );
}
