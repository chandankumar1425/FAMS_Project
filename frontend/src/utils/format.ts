export function formatCurrency(
  amount: string | number
): string {
  const value = Number(amount);

  if (!Number.isFinite(value)) {
    return "—";
  }

  return new Intl.NumberFormat(
    "en-IN",
    {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }
  ).format(value);
}

export function formatDate(
  date: string | Date
): string {
  const value = new Date(date);

  if (
    !Number.isFinite(value.getTime())
  ) {
    return "—";
  }

  return new Intl.DateTimeFormat(
    "en-IN",
    {
      day: "2-digit",
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    }
  ).format(value);
}

export function formatRole(
  role: string
): string {
  const roles: Record<string, string> = {
    ADMIN: "Administrator",

    FINANCE_MANAGER:
      "Finance Manager",

    ACCOUNTANT:
      "Finance Executive",
  };

  return roles[role] || role;
}

export function formatStatus(
  status: string
): string {
  return status
    .toLowerCase()
    .replaceAll("_", " ")
    .replace(
      /\b\w/g,
      (char) => char.toUpperCase()
    );
}