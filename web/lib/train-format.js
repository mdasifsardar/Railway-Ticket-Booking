export function formatTrainDateTime(value, { longDate = false } = {}) {
  const options = {
    timeZone: "Asia/Dhaka",
    weekday: longDate ? "long" : "short",
    day: "numeric",
    month: longDate ? "long" : "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }

  if (longDate) options.year = "numeric"

  return new Intl.DateTimeFormat("en-GB", options).format(new Date(value))
}

export function formatTrainFare(value) {
  return `BDT ${Number(value).toLocaleString("en-BD")}`
}

export function formatTrainDuration(minutes) {
  const hours = Math.floor(minutes / 60)
  const remainingMinutes = minutes % 60

  return hours > 0 ? `${hours}h ${remainingMinutes}m` : `${remainingMinutes}m`
}
