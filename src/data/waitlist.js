// Where waitlist signups go.
//
// The form posts { email, species, source } to api/waitlist.js, which saves each
// signup in the project's private Vercel Blob store (vivida-waitlist). To read
// the list, open the project in Vercel, then Storage > vivida-waitlist > signups.
//
// Set this to null to switch the form off. It then renders in a visibly disabled
// state rather than silently swallowing addresses.
//
// The conversion rate on this form is the "waitlist conversion from strangers"
// evidence the pitch deck names as the biggest Round 1 gap.

export const WAITLIST_ENDPOINT = "/api/waitlist";

export const isWaitlistLive = () =>
  typeof WAITLIST_ENDPOINT === "string" && WAITLIST_ENDPOINT.length > 0;
