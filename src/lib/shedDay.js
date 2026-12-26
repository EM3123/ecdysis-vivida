// Shed day: one day a year to check that what an ID says is still true. This
// makes the calendar entry for it. Shared by the store page, api/shed-day.js and
// the tests. Nothing about the visitor is needed or kept, only a month and a day.

export const MONTHS = [
  "January", "February", "March", "April", "May", "June", "July",
  "August", "September", "October", "November", "December",
];

/** Days to offer in a month. February stops at 28, or most years would be skipped. */
export const daysIn = (month) =>
  month === 2 ? 28 : [4, 6, 9, 11].includes(month) ? 30 : 31;

export const isDay = (month, day) =>
  Number.isInteger(month) && month >= 1 && month <= 12 &&
  Number.isInteger(day) && day >= 1 && day <= daysIn(month);

const two = (n) => String(n).padStart(2, "0");

/** The next time this day comes round, as YYYYMMDD. Today counts as next year. */
export function nextDate(month, day, now = new Date()) {
  const today = (now.getMonth() + 1) * 100 + now.getDate();
  const year = now.getFullYear() + (month * 100 + day > today ? 0 : 1);
  return `${year}${two(month)}${two(day)}`;
}

const dayAfter = (ymd) => {
  const d = new Date(Date.UTC(+ymd.slice(0, 4), +ymd.slice(4, 6) - 1, +ymd.slice(6) + 1));
  return d.toISOString().slice(0, 10).replaceAll("-", "");
};

export const TITLE = "Shed day: check the medical ID";
export const CHECKS = [
  "Call every phone number on it. Does the right person pick up?",
  "Read the allergies, medicines and conditions out loud. Is anything new, or gone?",
  "Look at the ID itself. Can a stranger still read it?",
];

export const icsHref = (month, day) => `/api/shed-day?month=${month}&day=${day}`;

export function googleHref(month, day, now) {
  const start = nextDate(month, day, now);
  const url = new URL("https://calendar.google.com/calendar/render");
  url.search = new URLSearchParams({
    action: "TEMPLATE",
    text: TITLE,
    dates: `${start}/${dayAfter(start)}`,
    details: CHECKS.join("\n"),
    recur: "RRULE:FREQ=YEARLY",
  }).toString();
  return url.toString();
}

const escape = (t) => t.replace(/[\\;,]/g, "\\$&").replaceAll("\n", "\\n");

// A calendar line may be 75 bytes long at most. Every character here is one byte.
const fold = (line) => line.match(/.{1,73}/g).join("\r\n ");

/** The calendar file: an all-day event every year, with an alert at 9 that morning. */
export function shedDayIcs(month, day, now = new Date()) {
  const start = nextDate(month, day, now);
  const stamp = `${now.toISOString().slice(0, 19).replace(/[-:]/g, "")}Z`;
  return `${[
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Vivida//Shed day//EN",
    "BEGIN:VEVENT",
    `UID:shed-day-${two(month)}${two(day)}@vivida`,
    `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${start}`,
    `DTEND;VALUE=DATE:${dayAfter(start)}`,
    "RRULE:FREQ=YEARLY",
    `SUMMARY:${escape(TITLE)}`,
    `DESCRIPTION:${escape(CHECKS.join("\n"))}`,
    "TRANSP:TRANSPARENT",
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    `DESCRIPTION:${escape(TITLE)}`,
    "TRIGGER:PT9H",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ].map(fold).join("\r\n")}\r\n`;
}
