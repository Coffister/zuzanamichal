import { useState } from "react";
import calendarIcon from "@/assets/icon-calendar.svg";
import flower from "@/assets/flower.webp";
import { content } from "@/content";
import { dietLabels, type Guest, type Rsvp } from "@/features/rsvp/types";
import { icsUrl } from "./calendar";
import Collapse from "./Collapse";
import { ageLabel } from "./KidsPage";
import NextButton from "./NextButton";
import Signature from "./Signature";
import styles from "./Page.module.css";

interface Props {
    rsvp: Rsvp;
    setRsvp: (update: (r: Rsvp) => Rsvp) => void;
    edit: { attendance: () => void; diet: () => void; kids: () => void };
}

const { summary } = content;

const dietText = (g: Guest) => [...g.diets.map((d) => dietLabels[d].toLowerCase()), g.dietNote.trim()].filter(Boolean).join(", ");
const days = Math.ceil((new Date(content.date).getTime() - Date.now()) / 864e5);
const countdown = days === 1 ? "Do svadby zostáva 1 deň" : days < 5 ? `Do svadby zostávajú ${days} dni` : `Do svadby zostáva ${days} dní`;

// Last page for guests who are coming: everything at a glance with a way back to
// each part, consent when diets were given, then the name signs itself and thanks.
export default function SummaryPage({ rsvp, setRsvp, edit }: Props) {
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

                {/* Waits for the pen to finish before saying thanks. */}
                <Collapse open={sent} className={styles.thanks}>
                    <p className={styles.venue}>{summary.thanks}</p>
                    <p>{countdown}</p>
                    <a className={styles.action} href={icsUrl} download="svadba-zuzana-michal.ics">
                        <img src={calendarIcon} alt="" />
                        Pridať do kalendára
                    </a>
                </Collapse>

                {!sent && (
                    <NextButton type="submit" show={withDiets.length === 0 || rsvp.consent}>
                        {summary.confirm}
                    </NextButton>
                )}
            </form>
        </div>
    );
}
