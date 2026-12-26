// Hands back a yearly calendar reminder for the day in the address, such as
// /api/shed-day?month=3&day=14. Served as a real calendar file, because phones
// open that straight into their calendar. It stores nothing.

import { isDay, shedDayIcs } from "../src/lib/shedDay.js";

export function GET(request) {
  const { searchParams } = new URL(request.url, "https://vivida.invalid");
  const [month, day] = ["month", "day"].map((k) => Number(searchParams.get(k)));
  if (!isDay(month, day))
    return Response.json({ error: "bad_day" }, { status: 400 });
  return new Response(shedDayIcs(month, day), {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'inline; filename="shed-day.ics"',
      "Cache-Control": "no-store",
    },
  });
}
