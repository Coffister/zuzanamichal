import { SUPABASE_KEY, SUPABASE_URL } from "@/features/rsvp/api";
import { dietLabels, type Guest } from "@/features/rsvp/types";
import { ageLabel } from "@/features/invitation/pages/KidsPage";

export interface Row {
    id: string;
    created_at: string;
    updated_at: string;
    attending: boolean;
    signed_name: string;
    message: string;
    guests: Guest[];
    consent: boolean;
}

// Password login against Supabase Auth. Accounts are made by hand in the
// dashboard; only emails listed in public.admins can read the answers (RLS).
const SESSION = "admin-session";

export function savedToken(): string | null {
    const s = JSON.parse(sessionStorage.getItem(SESSION) ?? "null") as { token: string; until: number } | null;
    return s && s.until > Date.now() ? s.token : null;
}

export async function login(email: string, password: string): Promise<string> {
    const res = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=password`, {
        method: "POST",
        headers: { apikey: SUPABASE_KEY, "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
    });
    if (!res.ok) throw new Error("login");
    const { access_token, expires_in } = await res.json();
    sessionStorage.setItem(SESSION, JSON.stringify({ token: access_token, until: Date.now() + (expires_in - 60) * 1000 }));
    return access_token;
}

export const logout = () => sessionStorage.removeItem(SESSION);

const get = async <T,>(path: string, token: string): Promise<T> => {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, { headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${token}` } });
    if (!res.ok) throw new Error(`${path}: ${res.status}`);
    return res.json();
};

// null: signed in, but not on the admins list.
export async function fetchRows(token: string): Promise<Row[] | null> {
    const [me, rows] = await Promise.all([get<unknown[]>("admins?select=email", token), get<Row[]>("rsvp?select=*&order=updated_at.desc", token)]);
    return me.length ? rows : null;
}

// ---------- derived ----------

export const adultsOf = (r: Row) => r.guests.filter((g) => !g.isChild);
export const kidsOf = (r: Row) => r.guests.filter((g) => g.isChild);
export const dietText = (g: Guest) => [...g.diets.map((d) => dietLabels[d].toLowerCase()), g.dietNote.trim()].filter(Boolean).join(", ");
// Each guest with a label; children have no names, so they are numbered among themselves.
export function people(r: Row) {
    let kid = 0;
    return r.guests.map((g) => ({ g, label: g.isChild ? `dieťa ${++kid} (${ageLabel(g.childAge ?? 0)})` : g.name.trim() }));
}
export const dietList = (r: Row) => people(r).filter(({ g }) => dietText(g)).map(({ g, label }) => `${label}: ${dietText(g)}`).join("; ");
export const kidsWord = (n: number) => (n === 1 ? "dieťa" : n > 1 && n < 5 ? "deti" : "detí");
export const fmtDate = (iso: string) => new Date(iso).toLocaleString("sk-SK", { day: "numeric", month: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" });

// The same person answering twice (two devices, or two family members):
// rows sharing an adult's name, compared without case and diacritics.
export function duplicateIds(rows: Row[]): Set<string> {
    const norm = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/\s+/g, " ").trim();
    const seen = new Map<string, string[]>();
    for (const r of rows)
        for (const name of new Set(adultsOf(r).map((g) => norm(g.name)).filter(Boolean))) seen.set(name, [...(seen.get(name) ?? []), r.id]);
    return new Set([...seen.values()].filter((ids) => ids.length > 1).flat());
}

export function totals(rows: Row[]) {
    const coming = rows.filter((r) => r.attending);
    const people = coming.flatMap((r) => r.guests);
    const diets = Object.entries(dietLabels).map(([key, label]) => ({ label, count: people.filter((g) => g.diets.includes(key as Guest["diets"][number])).length }));
    return {
        households: rows.length,
        comingHouseholds: coming.length,
        declined: rows.length - coming.length,
        adults: people.filter((g) => !g.isChild).length,
        kids: people.filter((g) => g.isChild).length,
        diets: [...diets, { label: "Iné", count: people.filter((g) => g.dietNote.trim()).length }],
    };
}
