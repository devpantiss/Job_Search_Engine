/**
 * Every link into the dashboard app goes through here, so the address
 * lives in one place (VITE_APP_URL). The dashboard is a separate app.
 */
const APP = (import.meta.env.VITE_APP_URL || "https://app.industrialink.in").replace(/\/$/, "");

const withParams = (path: string, params: Record<string, string | undefined> = {}) => {
  const url = new URL(APP + path);
  for (const [k, v] of Object.entries(params)) if (v) url.searchParams.set(k, v);
  return url.toString();
};

export const app = {
  signIn: () => withParams("/login"),
  workerSignUp: () => withParams("/register/employee"),
  employerSignUp: () => withParams("/register/employer"),
  jobs: (params: { q?: string; loc?: string; sector?: string } = {}) => withParams("/jobs", params),
};

export const SUPPORT_EMAIL = import.meta.env.VITE_SUPPORT_EMAIL || "support@industrialink.in";
const WHATSAPP = (import.meta.env.VITE_WHATSAPP_NUMBER || "").replace(/\D/g, "");

/** Talk to the team: WhatsApp when a number is set, email otherwise. */
export const contactLink = (message: string) =>
  WHATSAPP
    ? `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(message)}`
    : `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(message)}`;
