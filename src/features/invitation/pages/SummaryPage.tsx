import { useState } from "react";
import flower from "@/assets/flower.webp";
import { content } from "@/content";
import { dietLabels, type Guest, type Rsvp } from "@/features/rsvp/types";
import { ageLabel } from "./KidsPage";
import NextButton from "./NextButton";
import Signature from "./Signature";
import styles from "./Page.module.css";

interface Props {
    rsvp: Rsvp;
    setRsvp: (update: (r: Rsvp) => Rsvp) => void;
    edit: { attendance: () => void; diet: () => void; kids: () => void };
    onDone: () => void; // after signing: the invitation closes and turns to its back
}

const { summary } = content;

const dietText = (g: Guest) => [...g.diets.map((d) => dietLabels[d].toLowerCase()), g.dietNote.trim()].filter(Boolean).join(", ");

// Last page for guests who are coming: everything at a glance with a way back to
// each part, consent when diets were given, then the name signs itself.
export default function SummaryPage({ rsvp, setRsvp, edit, onDone }: Props) {
    // ponytail: no backend yet, "sent" is local; Supabase insert goes in confirm().
    const [sent, setSent] = useState(false);
    const adults = rsvp.guests.filter((g) => !g.isChild);
    const kids = rsvp.guests.filter((g) => g.isChild);
    const withDiets = rsvp.guests.filter((g) => dietText(g));
    const name = rsvp.guests[0].name.trim();

    if (rsvp.attending !== true)
        return (
            <div className={`${styles.page} ${styles.compact} ${styles.wedding}`}>
                <header className={styles.header}>
                    <h2 className={styles.title}>{summary.title}</h2>
                </header>
                <p className={styles.intro}>{summary.unanswered}</p>
                <NextButton type="button" show onClick={edit.attendance}>
                    Vyplniť účasť
                </NextButton>
            </div>
        );

    const rows = [
        { label: "Prídu", value: adults.map((g) => g.name.trim()).join(", "), onEdit: edit.attendance },
        { label: "Deti", value: kids.length ? `${kids.length} (${kids.map((k) => ageLabel(k.childAge ?? 0)).join(", ")})` : "bez detí", onEdit: edit.kids },
        { label: "Strava", value: withDiets.length ? withDiets.map((g, n) => `${g.name.trim() || `${n + 1}. dieťa`}: ${dietText(g)}`).join("; ") : "bez obmedzení", onEdit: edit.diet },
    ];

    const confirm = () => {
        setRsvp((r) => ({ ...r, signedName: name }));
        setSent(true);
        onDone();
    };

    return (
        <div className={`${styles.page} ${styles.compact} ${styles.wedding}`}>
            <header className={styles.header}>
                <h2 className={styles.title}>{summary.title}</h2>
            </header>
            <p className={styles.intro}>{summary.intro}</p>
            <img className={styles.ornament} src={flower} alt="" />

            <dl className={styles.summary}>
                {rows.map((r) => (
                    <div key={r.label}>
                        <dt>{r.label}</dt>
                        <dd>{r.value}</dd>
                        {!sent && (
                            <button type="button" className={styles.edit} onClick={r.onEdit} aria-label={`Upraviť: ${r.label}`}>
                                Upraviť
                            </button>
                        )}
                    </div>
                ))}
            </dl>

            <form className={`${styles.form} ${styles.foodForm}`} onSubmit={(e) => (e.preventDefault(), confirm())}>
                {withDiets.length > 0 && !sent && (
                    <label className={styles.consent}>
                        <input type="checkbox" required checked={rsvp.consent} onChange={(e) => setRsvp((r) => ({ ...r, consent: e.target.checked }))} />
                        <span>{summary.consent}</span>
                    </label>
                )}

                <Signature name={name} signed={sent} />


                {/* Stays mounted once sent: hidden, it keeps the signature clear of the bottom fade. */}
                <NextButton type="submit" show={!sent && (withDiets.length === 0 || rsvp.consent)}>
                    {summary.confirm}
                </NextButton>
            </form>
        </div>
    );
}
