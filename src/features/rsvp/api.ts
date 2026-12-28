import type { Rsvp } from "./types";

// Supabase, called over plain fetch (no SDK: three calls don't need 50 kB).
// The publishable key is public by design: guests reach the data only through
// the functions in supabase/migrations, never the table itself.
export const SUPABASE_URL = "https://tmsbjaolfaglghveqjpj.supabase.co";
export const SUPABASE_KEY = "sb_publishable_CF0nXOqOfRNxq6T2iypUPA_tRjoRDhY";

const STORE = "rsvp-token";

async function rpc<T>(fn: string, args: object): Promise<T> {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${fn}`, {
        method: "POST",
        headers: { apikey: SUPABASE_KEY, "Content-Type": "application/json" },
        body: JSON.stringify(args),
    });
    if (!res.ok) throw new Error(`${fn}: ${res.status}`);
    return res.json();
}

// The secret that lets a household change its answer: from an edit link
// (?r=...), else remembered on this device from the last send.
export function rsvpToken(): string | null {
    const fromLink = new URLSearchParams(location.search).get("r");
    if (fromLink && /^[0-9a-f-]{36}$/i.test(fromLink)) localStorage.setItem(STORE, fromLink);
    return localStorage.getItem(STORE);
}

export const editLink = (token: string) => `${location.origin}/?r=${token}`;

// Did someone already answer for this name? (Our own answer doesn't count.)
export const nameAnswered = (name: string) => rpc<boolean>("name_answered", { name, token: rsvpToken() });

export const loadRsvp = (token: string) => rpc<Rsvp | null>("get_rsvp", { token });

// First send inserts and remembers the token; later sends update that row.
export async function saveRsvp(rsvp: Rsvp): Promise<string> {
    const token = rsvpToken();
    if (token && (await rpc<boolean>("update_rsvp", { token, p: rsvp }))) return token;
    const created = await rpc<string>("submit_rsvp", { p: rsvp });
    localStorage.setItem(STORE, created);
    return created;
}
