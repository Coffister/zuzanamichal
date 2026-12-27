import { useEffect, useState, type FormEvent } from "react";
import { Button, Card } from "@/ui";
import { dietList, duplicateIds, fetchRows, fmtDate, kidsWord, login, logout, people, savedToken, totals, type Row } from "./data";
import styles from "./Admin.module.css";

// /admin: the couple's overview of the answers, with an .xlsx export.
export default function Admin() {
    const [token, setToken] = useState(savedToken);
    const [rows, setRows] = useState<Row[] | null | undefined>(); // undefined loading, null not an admin
    const [error, setError] = useState("");

    useEffect(() => {
        if (!token) return;
        fetchRows(token).then(setRows, () => {
            logout(); // expired or revoked: sign in again
            setToken(null);
        });
    }, [token]);

    const signIn = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        try {
            setError("");
            setToken(await login(String(f.get("email")), String(f.get("password"))));
        } catch {
            setError("Nesprávny e-mail alebo heslo.");
        }
    };
    const signOut = () => (logout(), setToken(null), setRows(undefined));

    if (!token)
        return (
            <main className={styles.page}>
                <Card className={styles.login}>
                    <h1 className={styles.title}>Odpovede hostí</h1>
                    <form onSubmit={signIn} className={styles.form}>
                        <label>
                            E-mail
                            <input name="email" type="email" autoComplete="username" required />
                        </label>
                        <label>
                            Heslo
                            <input name="password" type="password" autoComplete="current-password" required />
                        </label>
                        {error && <p className={styles.error}>{error}</p>}
                        <Button type="submit" fullWidth>
                            Prihlásiť sa
                        </Button>
                    </form>
                </Card>
            </main>
        );

    if (rows === undefined) return <main className={styles.page} aria-busy="true" />;

    if (rows === null)
        return (
            <main className={styles.page}>
                <Card className={styles.login}>
                    <p>Tento účet nemá prístup k odpovediam.</p>
                    <Button onClick={signOut}>Odhlásiť sa</Button>
                </Card>
            </main>
        );

    const t = totals(rows);
    const dupes = duplicateIds(rows);
    const exportFile = async () => (await import("./exportXlsx")).exportXlsx(rows);

    return (
        <main className={styles.page}>
            <header className={styles.top}>
                <h1 className={styles.title}>Odpovede hostí</h1>
                <div className={styles.actions}>
                    <Button onClick={exportFile} disabled={!rows.length}>
                        Stiahnuť .xlsx
                    </Button>
                    <Button variant="ghost" onClick={signOut}>
                        Odhlásiť sa
                    </Button>
                </div>
            </header>

            <section className={styles.stats}>
                <Stat value={t.adults + t.kids} label={`osôb príde (${t.adults} dospelých, ${t.kids} ${kidsWord(t.kids)})`} />
                <Stat value={t.comingHouseholds} label="domácností príde" />
                <Stat value={t.declined} label="nepríde" />
                <Stat value={t.households} label="odpovedí spolu" />
            </section>

            <p className={styles.diets}>
                <strong>Strava:</strong> {t.diets.map((d) => `${d.label.toLowerCase()} ${d.count}`).join(" · ")}
            </p>

            {dupes.size > 0 && <p className={styles.warn}>Pozor: {dupes.size} odpovede majú rovnaké meno, môže ísť o duplikát. Sú označené nižšie.</p>}

            <div className={styles.scroll}>
                <table className={styles.table}>
                    <thead>
                        <tr>
                            <th>Podpísal(a)</th>
                            <th>Účasť</th>
                            <th>Hostia</th>
                            <th>Strava</th>
                            <th>Odkaz</th>
                            <th>Zmenené</th>
                        </tr>
                    </thead>
                    <tbody>
                        {rows.map((r) => (
                            <tr key={r.id} data-declined={!r.attending || undefined}>
                                <td>
                                    {r.signed_name}
                                    {dupes.has(r.id) && <span className={styles.badge}>duplikát?</span>}
                                </td>
                                <td>{r.attending ? `príde (${r.guests.length})` : "nepríde"}</td>
                                <td>{r.attending ? people(r).map((p) => p.label).join(", ") : "–"}</td>
                                <td>{(r.attending && dietList(r)) || "–"}</td>
                                <td>{r.message || "–"}</td>
                                <td className={styles.date}>{fmtDate(r.updated_at)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {!rows.length && <p className={styles.empty}>Zatiaľ nikto neodpovedal.</p>}
            </div>
        </main>
    );
}

function Stat({ value, label }: { value: number; label: string }) {
    return (
        <div className={styles.stat}>
            <span>{value}</span>
            {label}
        </div>
    );
}
