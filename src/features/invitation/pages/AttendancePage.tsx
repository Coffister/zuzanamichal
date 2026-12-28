import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import check from "@/assets/check.svg";
import { content } from "@/content";
import { nameAnswered } from "@/features/rsvp/api";
import { newGuest, type Rsvp } from "@/features/rsvp/types";
import Collapse from "./Collapse";
import NextButton from "./NextButton";
import styles from "./Page.module.css";

const NAME_PAUSE_MS = 900; // Prídem / Neprídem wait until the guest stops typing
const HOLD_MS = 3000; // Neprídem must be held this long
const HINT_MS = 1500; // the "hold 3 s" hint waits this long into a hold

interface Props {
    rsvp: Rsvp;
    setRsvp: (update: (r: Rsvp) => Rsvp) => void;
    onNext: () => void;
    onDecline: () => void;
}

// Page 4: who is coming. Steps open one after another and close smoothly:
// name → prídem / neprídem → companion? → companion names → next.
// Layout: Figma frame "Účasť".
export default function AttendancePage({ rsvp, setRsvp, onNext, onDecline }: Props) {
    // null = not answered yet; kept here because "no" leaves no trace in the data.
    // Guests: me, then companions, then children (KidsPage); this page touches only the adults.
    const [me, ...others] = rsvp.guests;
    const companions = others.filter((g) => !g.isChild);
    const [withCompanion, setWithCompanion] = useState<boolean | null>(companions.length > 0 || null);
    // The companion name being typed; ✓ (or Enter) moves it into the list below.
    const [draft, setDraft] = useState("");

    const nameDone = me.name.trim().length >= 2;

    // Next step appears after a pause in typing (or on leaving the field), not on the first letters.
    const [nameSettled, setNameSettled] = useState(nameDone);
    useEffect(() => {
        if (!nameDone) return setNameSettled(false);
        const t = setTimeout(() => setNameSettled(true), NAME_PAUSE_MS);
        return () => clearTimeout(t);
    }, [me.name, nameDone]);
    // A name someone already answered for stops here (unless it's a namesake).
    // A failed check lets the guest through: better a duplicate than a stuck guest.
    const [taken, setTaken] = useState<string | null>(null);
    const [notMe, setNotMe] = useState<string | null>(null);
    const typed = me.name.trim();
    useEffect(() => {
        if (!nameDone || !nameSettled) return;
        let live = true;
        nameAnswered(typed).then((yes) => live && setTaken(yes ? typed : null), () => live && setTaken(null));
        return () => void (live = false);
    }, [typed, nameDone, nameSettled]);
    const duplicate = nameSettled && taken === typed && notMe !== typed;
    const askAttending = nameDone && nameSettled && !duplicate;

    const coming = askAttending && rsvp.attending === true;
    const companionsDone = withCompanion === false || (withCompanion === true && (companions.length > 0 || !!draft.trim()));

    const dropCompanions = () => setRsvp((r) => ({ ...r, guests: [r.guests[0], ...r.guests.filter((g) => g.isChild)] }));

    const chooseAttending = (yes: boolean) => {
        setRsvp((r) => ({ ...r, attending: yes }));
        if (yes) return;
        setWithCompanion(null);
        setDraft("");
        setRsvp((r) => ({ ...r, guests: r.guests.slice(0, 1) })); // nobody comes: companions and children go
        onDecline();
    };

    const chooseCompanion = (yes: boolean) => {
        setWithCompanion(yes);
        if (yes) return;
        setDraft("");
        dropCompanions();
    };

    const confirmDraft = () => {
        const name = draft.trim();
        if (!name) return;
        setRsvp((r) => ({ ...r, guests: [...r.guests.filter((g) => !g.isChild), { ...newGuest(), name }, ...r.guests.filter((g) => g.isChild)] }));
        setDraft("");
    };

    const removeCompanion = (index: number) =>
        setRsvp((r) => ({ ...r, guests: r.guests.filter((_, i) => i !== index) }));

    const onDraftKey = (e: KeyboardEvent) => {
        if (e.key !== "Enter") return;
        e.preventDefault(); // don't submit the form
        confirmDraft();
    };

    return (
        <div className={`${styles.page} ${styles.compact}`}>
            <header className={styles.header}>
                <h2 className={styles.title}>Kto bude pri tom?</h2>
                <p className={styles.subtitle}>Napíšte nám, kto s nami príde osláviť náš veľký deň.</p>
            </header>

            {/* A name typed but not yet ✓-ed still counts on "Ďalej". */}
            <form className={styles.form} onSubmit={(e) => (e.preventDefault(), confirmDraft(), onNext())}>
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

                <Collapse open={duplicate}>
                    <div className={styles.duplicate} role="status">
                        <p className={styles.duplicateTitle}>{content.duplicate.title}</p>
                        <p>{content.duplicate.text}</p>
                        <button type="button" className={styles.linkButton} onClick={() => setNotMe(typed)}>
                            {content.duplicate.notMe}
                        </button>
                    </div>
                </Collapse>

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
                        <label htmlFor="companion">Môj sprievod je...</label>
                        <div className={styles.row}>
                            <input
                                id="companion"
                                placeholder="Meno a priezvisko"
                                value={draft}
                                onChange={(e) => setDraft(e.target.value)}
                                onKeyDown={onDraftKey}
                            />
                            <button type="button" className={styles.confirm} aria-label="Pridať" disabled={!draft.trim()} onClick={confirmDraft}>
                                <img src={check} alt="" />
                            </button>
                        </div>
                    </div>
                    {companions.length > 0 && (
                        <ul className={styles.companions}>
                            {companions.map((c, n) => (
                                <li key={n} className={`${styles.row} ${styles.reveal}`}>
                                    <span className={styles.name}>{c.name}</span>
                                    <button type="button" className={styles.remove} aria-label={`Odobrať ${c.name}`} onClick={() => removeCompanion(n + 1)}>
                                        x
                                    </button>
                                </li>
                            ))}
                        </ul>
                    )}
                </Collapse>
                {/* Only once they say they bring company: children have their own page. */}
                <Collapse open={coming && withCompanion === true} className={styles.footnote} reveal={false}>
                    <p>Ak prídu s vami aj detičky, nájdete pre ne samostatný zoznam v liste „Idem s deťmi“.</p>
                </Collapse>
                <NextButton type="submit" show={coming && !!companionsDone}>
                    Ďalej
                </NextButton>
            </form>
        </div>
    );
}

// A button that acts only after being held for HOLD_MS: it fills up while held,
// drains if let go early. Guards "Neprídem" against a stray tap. The hint shows
// only after HINT_MS of holding, so a brush while scrolling doesn't flash it
// (and nobody reads it as applying to "Prídem" too).
function HoldButton({ pressed, onConfirm, children }: { pressed: boolean; onConfirm: () => void; children: ReactNode }) {
    const [holding, setHolding] = useState(false);
    const [hint, setHint] = useState(false);
    const timer = useRef<number | undefined>(undefined);
    const hintTimer = useRef<number | undefined>(undefined);

    const start = () => {
        if (timer.current) return;
        setHolding(true);
        hintTimer.current = window.setTimeout(() => setHint(true), HINT_MS);
        timer.current = window.setTimeout(() => {
            timer.current = undefined;
            setHolding(false);
            setHint(false);
            onConfirm();
        }, HOLD_MS);
    };

    const stop = () => {
        if (!timer.current) return;
        clearTimeout(timer.current);
        clearTimeout(hintTimer.current);
        timer.current = undefined;
        setHolding(false);
    };

    useEffect(() => () => (clearTimeout(timer.current), clearTimeout(hintTimer.current)), []);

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
