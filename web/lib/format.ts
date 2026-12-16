export function formatMoney(amount: { amountMinor: number; currency: string } | null | undefined) {
  if (!amount) return "Data unavailable"
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: amount.currency,
    }).format(amount.amountMinor / 100)
  } catch {
    return `${amount.currency} ${(amount.amountMinor / 100).toFixed(2)}`
  }
}

export function formatDateTime(value: string | Date | null | undefined, timeZone?: string) {
  if (!value) return "Data unavailable"
  const date = value instanceof Date ? value : new Date(value)
  if (Number.isNaN(date.getTime())) return "Data unavailable"

  try {
    return new Intl.DateTimeFormat("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      timeZoneName: "short",
      ...(timeZone ? { timeZone } : {}),
    }).format(date)
  } catch {
    return new Intl.DateTimeFormat("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      timeZoneName: "short",
    }).format(date)
  }
}

export function formatDate(value: string | Date | null | undefined) {
  if (!value) return "Data unavailable"
  const date = value instanceof Date ? value : new Date(value)
  if (Number.isNaN(date.getTime())) return "Data unavailable"
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date)
}
