import { APP_TIMEZONE } from "@/constants/app.constants";

const dayFormat = new Intl.DateTimeFormat("sv-SE", {
  timeZone: APP_TIMEZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});
const clockFormat = new Intl.DateTimeFormat("en-GB", {
  timeZone: APP_TIMEZONE,
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});
const fullDateFormat = new Intl.DateTimeFormat("en-GB", {
  timeZone: APP_TIMEZONE,
  day: "numeric",
  month: "short",
  year: "numeric",
});

export function businessDate(value: string | Date = new Date()) {
  return dayFormat.format(new Date(value));
}

export function formatBusinessTime(value: string | Date) {
  return clockFormat.format(new Date(value));
}

export function formatBusinessDay(date: string) {
  return fullDateFormat.format(new Date(`${date}T12:00:00+07:00`));
}

export function formatAppointmentTime(value: string) {
  return `${formatBusinessDay(businessDate(value))}, ${formatBusinessTime(value)}`;
}

export function toBusinessInput(value: string) {
  const instant = new Date(value);
  const seconds = instant
    .toISOString()
    .slice(16, 23)
    .replace(/0+$/, "")
    .replace(/\.$/, "");
  return `${businessDate(instant)}T${formatBusinessTime(instant)}${seconds === ":00" ? "" : seconds}`;
}

export function businessInputToUtc(value: string) {
  // The scheduling API uses Vietnam's business offset for date boundaries.
  return new Date(`${value}+07:00`).toISOString();
}
