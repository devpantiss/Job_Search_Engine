export const formatDate = (dateStr: string | Date): string => {
  if (!dateStr) return "-";
  const date = new Date(dateStr);
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

export const formatCurrency = (amount: number, currency: "INR" | "USD" = "INR"): string => {
  if (amount === undefined || amount === null) return "-";
  const formatter = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: currency,
    maximumFractionDigits: 0,
  });
  return formatter.format(amount);
};

export const formatSalaryRange = (
  min: number,
  max: number,
  currency: "INR" | "USD" = "INR"
): string => {
  if (!min && !max) return "Confidential";
  return `${formatCurrency(min, currency)} - ${formatCurrency(max, currency)} / mo`;
};

export const timeAgo = (dateStr: string | Date): string => {
  if (!dateStr) return "";
  const date = new Date(dateStr);
  const now = new Date();
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (seconds < 60) return "Just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return "Yesterday";
  return `${days} days ago`;
};
