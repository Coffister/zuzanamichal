import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import { newGuest, type Rsvp } from "@/features/rsvp/types";
import styles from "./Page.module.css";

const NAME_PAUSE_MS = 900; // Prídem / Neprídem wait until the guest stops typing
const HOLD_MS = 3000; // Neprídem must be held this long

interface Props {
    rsvp: Rsvp;
    setRsvp: (update: (r: Rsvp) => Rsvp) => void;
    onNext: () => void;
    onDecline: () => void;
}

// Page 2: who is coming. Steps open one after another and close smoothly:
// name → prídem / neprídem → companion? → companion names → next.
export default function AttendancePage({ rsvp, setRsvp, onNext, onDecline }: Props) {
    // null = not answered yet; kept here because "no" leaves no trace in the data.
    const [withCompanion, setWithCompanion] = useState<boolean | null>(rsvp.guests.length > 1 || null);
    // The companion name being typed; null = no open input. ✓ moves it into the list.
    const [draft, setDraft] = useState<string | null>(null);

    const [me, ...companions] = rsvp.guests;
    const nameDone = me.name.trim().length >= 2;

    // Next step appears after a pause in typing (or on leaving the field), not on the first letters.
    const [nameSettled, setNameSettled] = useState(nameDone);
    useEffect(() => {
        if (!nameDone) return setNameSettled(false);
        const t = setTimeout(() => setNameSettled(true), NAME_PAUSE_MS);
        return () => clearTimeout(t);
    }, [me.name, nameDone]);
    const askAttending = nameDone && nameSettled;

    const coming = askAttending && rsvp.attending === true;
    const companionsDone = withCompanion === false || (withCompanion && companions.length > 0 && draft === null);

    const dropCompanions = () => setRsvp((r) => ({ ...r, guests: r.guests.slice(0, 1) }));

    const chooseAttending = (yes: boolean) => {
        setRsvp((r) => ({ ...r, attending: yes }));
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
                        onBlur={() => setNameSettled(nameDone)}
                    />
                </div>

                <Collapse open={askAttending}>
                    <fieldset className={styles.field}>
                        <legend>Prídete na svadbu?</legend>
                        <div className={styles.choices}>
                            <button type="button" aria-pressed={rsvp.attending === true} onClick={() => chooseAttending(true)}>
                                Prídem
                            </button>
                            <HoldButton pressed={rsvp.attending === false} onConfirm={() => chooseAttending(false)}>
                                Neprídem
                            </HoldButton>
                        </div>
                    </fieldset>
                </Collapse>

                <Collapse open={coming}>
                    <fieldset className={styles.field}>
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
                </Collapse>

                <Collapse open={coming && withCompanion === true}>
                    <div className={styles.field}>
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
                            <button type="button" className={`${styles.add} ${styles.reveal}`} onClick={() => setDraft("")}>
                                + Pridať ďalšiu osobu
                            </button>
                        )}
                    </div>
                </Collapse>

                <Collapse open={coming && !!companionsDone}>
                    <button type="submit" className={styles.primary}>
                        Ďalej
                    </button>
                </Collapse>
            </form>

            {/* Children have their own page; no need to mention them to someone coming alone. */}
            <Collapse open={coming && withCompanion !== false} className={styles.footnote}>
                <p>Ak prídu s vami aj deti, nájdete pre ne samostatný zoznam v liste „Idem s deťmi“.</p>
            </Collapse>
        </div>
    );
}

// Opens and closes its content by animating the height (grid rows 0fr ↔ 1fr),
// so nothing pops in or vanishes. Closed content stays mounted but inert.
function Collapse({ open, className = "", children }: { open: boolean; className?: string; children: ReactNode }) {
    return (
        <div className={`${styles.collapse} ${className}`} data-open={open || undefined} inert={!open}>
            <div>{children}</div>
        </div>
    );
}

// A button that acts only after being held for HOLD_MS: it fills up while held,
// drains if let go early. Guards "Neprídem" against a stray tap.
function HoldButton({ pressed, onConfirm, children }: { pressed: boolean; onConfirm: () => void; children: ReactNode }) {
    const [holding, setHolding] = useState(false);
    const [hint, setHint] = useState(false); // shown after a press that was too short
    const timer = useRef<number | undefined>(undefined);

    const start = () => {
        if (timer.current) return;
        setHolding(true);
        setHint(false);
        timer.current = window.setTimeout(() => {
            timer.current = undefined;
            setHolding(false);
            onConfirm();
        }, HOLD_MS);
    };

    const stop = () => {
        if (!timer.current) return;
        clearTimeout(timer.current);
        timer.current = undefined;
        setHolding(false);
        setHint(true);
    };

    useEffect(() => () => clearTimeout(timer.current), []);

    const isKey = (e: KeyboardEvent) => e.key === " " || e.key === "Enter";

    return (
        <>
            <button
                type="button"
                className={styles.hold}
                style={{ "--hold": `${HOLD_MS}ms` } as CSSProperties}
                aria-pressed={pressed}
                aria-describedby="hold-hint"
                data-holding={holding || undefined}
                onPointerDown={start}
                onPointerUp={stop}
                onPointerLeave={stop}
                onPointerCancel={stop}
                onContextMenu={(e) => e.preventDefault()}
                onKeyDown={(e) => isKey(e) && (e.preventDefault(), !e.repeat && start())}
                onKeyUp={(e) => isKey(e) && stop()}
                onClick={(e) => e.preventDefault()}
            >
                <span>{children}</span>
            </button>
            <Collapse open={hint} className={styles.holdHint}>
                <p id="hold-hint" aria-live="polite">
                    Podržte tlačidlo 3 sekundy
                </p>
            </Collapse>
        </>
    );
}
