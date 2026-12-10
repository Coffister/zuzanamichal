import { useState } from "react";
import { content, dateLabel } from "@/content";
import { newGuest, type Rsvp } from "@/features/rsvp/types";
import styles from "./Page.module.css";

interface Props {
    rsvp: Rsvp;
    setRsvp: (update: (r: Rsvp) => Rsvp) => void;
    onNext: () => void;
}

const { venue, wedding } = content;

// Page 1: the day (program, place, dress code) and who is coming.
// Form steps appear one at a time: name → companion? → note + next.
export default function WeddingPage({ rsvp, setRsvp, onNext }: Props) {
    // null = not answered yet; kept here because "no" leaves no trace in the data.
    const [withCompanion, setWithCompanion] = useState<boolean | null>(rsvp.guests.length > 1 || null);

    const [me, ...companions] = rsvp.guests;
    const nameDone = me.name.trim().length >= 2;
    const companionsDone = withCompanion === false || (withCompanion && companions.every((c) => c.name.trim()));

    const setGuestName = (index: number, name: string) =>
        setRsvp((r) => ({ ...r, guests: r.guests.map((g, i) => (i === index ? { ...g, name } : g)) }));

    const chooseCompanion = (yes: boolean) => {
        setWithCompanion(yes);
        setRsvp((r) => ({ ...r, guests: yes ? (r.guests.length > 1 ? r.guests : [...r.guests, newGuest()]) : r.guests.slice(0, 1) }));
    };

    const addCompanion = () => setRsvp((r) => ({ ...r, guests: [...r.guests, newGuest()] }));

    const removeCompanion = (index: number) => {
        if (rsvp.guests.length === 2) return chooseCompanion(false);
        setRsvp((r) => ({ ...r, guests: r.guests.filter((_, i) => i !== index) }));
    };

    return (
        <div className={styles.page}>
            <header className={styles.header}>
                <h2 className={styles.title}>{wedding.title}</h2>
                <p className={styles.date}>{dateLabel} · 16:00</p>
                <p>{wedding.intro}</p>
            </header>

            <section>
                <h3 className={styles.label}>Program</h3>
                <ol className={styles.program}>
                    {wedding.program.map((p) => (
                        <li key={p.time}>
                            <span className={styles.time}>{p.time}</span>
                            {p.title}
                        </li>
                    ))}
                </ol>
            </section>

            <section>
                <h3 className={styles.label}>Miesto</h3>
                <p>
                    <strong>{venue.name}</strong>
                    <br />
                    {venue.address}
                </p>
                <a className={styles.secondary} href={venue.mapUrl} target="_blank" rel="noreferrer">
                    Otvoriť v mapách
                </a>
            </section>

            <section>
                <h3 className={styles.label}>Dress code</h3>
                <p>{wedding.dressCode}</p>
            </section>

            <hr className={styles.divider} />

            <form className={styles.form} onSubmit={(e) => (e.preventDefault(), onNext())}>
                <h3 className={styles.subtitle}>Potvrďte účasť</h3>

                <label className={styles.field}>
                    <span>Vaše meno a priezvisko</span>
                    <input
                        required
                        autoComplete="name"
                        value={me.name}
                        onChange={(e) => setGuestName(0, e.target.value)}
                    />
                </label>

                {nameDone && (
                    <fieldset className={`${styles.field} ${styles.reveal}`}>
                        <legend>Prídete so sprievodom?</legend>
                        <div className={styles.choices}>
                            <button type="button" aria-pressed={withCompanion === true} onClick={() => chooseCompanion(true)}>
                                Áno
                            </button>
                            <button type="button" aria-pressed={withCompanion === false} onClick={() => chooseCompanion(false)}>
                                Nie, prídem sám / sama
                            </button>
                        </div>
                    </fieldset>
                )}

                {nameDone && withCompanion && (
                    <div className={`${styles.companions} ${styles.reveal}`}>
                        {companions.map((c, n) => (
                            <label key={n} className={`${styles.field} ${styles.reveal}`}>
                                <span>Meno sprievodu{companions.length > 1 ? ` ${n + 1}` : ""}</span>
                                <span className={styles.row}>
                                    <input
                                        required
                                        value={c.name}
                                        onChange={(e) => setGuestName(n + 1, e.target.value)}
                                    />
                                    <button
                                        type="button"
                                        className={styles.remove}
                                        aria-label={`Odobrať ${c.name || "sprievod"}`}
                                        onClick={() => removeCompanion(n + 1)}
                                    >
                                        ×
                                    </button>
                                </span>
                            </label>
                        ))}
                        <button type="button" className={styles.add} onClick={addCompanion}>
                            + Pridať ďalšiu osobu
                        </button>
                        <p className={styles.hint}>Deti uvediete na strane Idem s deťmi.</p>
                    </div>
                )}

                {nameDone && companionsDone && (
                    <>
                        <label className={`${styles.field} ${styles.reveal}`}>
                            <span>Odkaz pre nás (nepovinné)</span>
                            <textarea
                                rows={3}
                                value={rsvp.message}
                                onChange={(e) => setRsvp((r) => ({ ...r, message: e.target.value }))}
                            />
                        </label>
                        <button type="submit" className={`${styles.primary} ${styles.reveal}`}>
                            Ďalej
                        </button>
                    </>
                )}
            </form>
        </div>
    );
}
