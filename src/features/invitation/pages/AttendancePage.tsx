import { useState, type KeyboardEvent } from "react";
import { newGuest, type Rsvp } from "@/features/rsvp/types";
import styles from "./Page.module.css";

interface Props {
    rsvp: Rsvp;
    setRsvp: (update: (r: Rsvp) => Rsvp) => void;
    onNext: () => void;
    onDecline: () => void;
}

// Page 2: who is coming. Steps appear one at a time:
// name → prídem / neprídem → companion? → companion names → next.
export default function AttendancePage({ rsvp, setRsvp, onNext, onDecline }: Props) {
    // null = not answered yet; kept here because "no" leaves no trace in the data.
    const [withCompanion, setWithCompanion] = useState<boolean | null>(rsvp.guests.length > 1 || null);
    // The companion name being typed; null = no open input. ✓ moves it into the list.
    const [draft, setDraft] = useState<string | null>(null);

    const [me, ...companions] = rsvp.guests;
    const nameDone = me.name.trim().length >= 2;
    const coming = nameDone && rsvp.attending === true;
    const companionsDone = withCompanion === false || (withCompanion && companions.length > 0 && draft === null);

    const update = (patch: Partial<Rsvp>) => setRsvp((r) => ({ ...r, ...patch }));
    const dropCompanions = () => setRsvp((r) => ({ ...r, guests: r.guests.slice(0, 1) }));

    const chooseAttending = (yes: boolean) => {
        update({ attending: yes });
        if (yes) return;
        setWithCompanion(null);
        setDraft(null);
        dropCompanions();
        onDecline();
    };

    const chooseCompanion = (yes: boolean) => {
        setWithCompanion(yes);
        if (yes) return setDraft(companions.length ? null : "");
        setDraft(null);
        dropCompanions();
    };

    const confirmDraft = () => {
        const name = draft?.trim();
        if (!name) return;
        setRsvp((r) => ({ ...r, guests: [...r.guests, { ...newGuest(), name }] }));
        setDraft(null);
    };

    const removeCompanion = (index: number) =>
        setRsvp((r) => ({ ...r, guests: r.guests.filter((_, i) => i !== index) }));

    const onDraftKey = (e: KeyboardEvent) => {
        if (e.key !== "Enter") return;
        e.preventDefault(); // don't submit the form
        confirmDraft();
    };

    return (
        <div className={styles.page}>
            <header className={styles.header}>
                <h2 className={styles.title}>Kto bude pri tom?</h2>
                <p className={styles.subtitle}>Napíšte nám, kto s nami príde osláviť náš veľký deň.</p>
            </header>

            <form className={styles.form} onSubmit={(e) => (e.preventDefault(), onNext())}>
                <div className={styles.brushField}>
                    <input
                        required
                        aria-label="Vaše meno a priezvisko"
                        placeholder="Vaše meno a priezvisko"
                        autoComplete="name"
                        value={me.name}
                        onChange={(e) => setRsvp((r) => ({ ...r, guests: [{ ...r.guests[0], name: e.target.value }, ...r.guests.slice(1)] }))}
                    />
                </div>

                {nameDone && (
                    <fieldset className={`${styles.field} ${styles.reveal}`}>
                        <legend>Prídete na svadbu?</legend>
                        <div className={styles.choices}>
                            <button type="button" aria-pressed={rsvp.attending === true} onClick={() => chooseAttending(true)}>
                                Prídem
                            </button>
                            <button type="button" aria-pressed={rsvp.attending === false} onClick={() => chooseAttending(false)}>
                                Neprídem
                            </button>
                        </div>
                    </fieldset>
                )}

                {coming && (
                    <fieldset className={`${styles.field} ${styles.reveal}`}>
                        <legend>Prídete so sprievodom?</legend>
                        <div className={styles.choices}>
                            <button type="button" aria-pressed={withCompanion === true} onClick={() => chooseCompanion(true)}>
                                Áno
                            </button>
                            <button type="button" aria-pressed={withCompanion === false} onClick={() => chooseCompanion(false)}>
                                Prídem sám/sama
                            </button>
                        </div>
                    </fieldset>
                )}

                {coming && withCompanion && (
                    <div className={`${styles.field} ${styles.reveal}`}>
                        <span>Pridať sprievod</span>
                        <ul className={styles.companions}>
                            {companions.map((c, n) => (
                                <li key={n} className={styles.row}>
                                    <span className={styles.name}>{c.name}</span>
                                    <button type="button" className={styles.remove} aria-label={`Odobrať ${c.name}`} onClick={() => removeCompanion(n + 1)}>
                                        ×
                                    </button>
                                </li>
                            ))}
                            {draft !== null && (
                                <li className={`${styles.row} ${styles.reveal}`}>
                                    <input
                                        autoFocus={companions.length > 0}
                                        aria-label="Meno sprievodu"
                                        value={draft}
                                        onChange={(e) => setDraft(e.target.value)}
                                        onKeyDown={onDraftKey}
                                    />
                                    <button type="button" className={styles.confirm} aria-label="Pridať" disabled={!draft.trim()} onClick={confirmDraft}>
                                        <svg viewBox="0 0 24 24" aria-hidden="true">
                                            <path d="M5 12.5l4.5 4.5L19 7.5" />
                                        </svg>
                                    </button>
                                    <button type="button" className={styles.remove} aria-label="Zrušiť" onClick={() => (companions.length ? setDraft(null) : chooseCompanion(false))}>
                                        ×
                                    </button>
                                </li>
                            )}
                        </ul>
                        {draft === null && (
                            <button type="button" className={styles.add} onClick={() => setDraft("")}>
                                + Pridať ďalšiu osobu
                            </button>
                        )}
                    </div>
                )}

                {coming && companionsDone && (
                    <button type="submit" className={`${styles.primary} ${styles.reveal}`}>
                        Ďalej
                    </button>
                )}
            </form>

            {coming && (
                <p className={styles.footnote}>Ak prídu s vami aj deti, nájdete pre ne samostatný zoznam v liste „Idem s deťmi“.</p>
            )}
        </div>
    );
}
