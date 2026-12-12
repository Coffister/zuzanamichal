import { useState } from "react";
import flower from "@/assets/flower.webp";
import { content } from "@/content";
import type { Guest, Rsvp } from "@/features/rsvp/types";
import Collapse from "./Collapse";
import DietPicker from "./DietPicker";
import NextButton from "./NextButton";
import styles from "./Page.module.css";

interface Props {
    rsvp: Rsvp;
    setRsvp: (update: (r: Rsvp) => Rsvp) => void;
    onNext: () => void;
}

const { diet } = content;
const hasRestriction = (g: Guest) => g.diets.length > 0 || g.dietNote.trim() !== "";

// Page 4: diets per adult (children's are on the kids' page).
// Steps: any restrictions? → per person: diet chips (DietPicker) → next.
export default function DietPage({ rsvp, setRsvp, onNext }: Props) {
    const adults = rsvp.guests.map((g, i) => ({ g, i })).filter(({ g }) => !g.isChild);
    const [restricted, setRestricted] = useState<boolean | null>(adults.some(({ g }) => hasRestriction(g)) || null);

    const updateGuest = (index: number, patch: Partial<Guest>) =>
        setRsvp((r) => ({ ...r, guests: r.guests.map((g, i) => (i === index ? { ...g, ...patch } : g)) }));

    const chooseRestricted = (yes: boolean) => {
        setRestricted(yes);
        if (yes) return;
        setRsvp((r) => ({ ...r, guests: r.guests.map((g) => (g.isChild ? g : { ...g, diets: [], dietNote: "" })) }));
    };

    const done = restricted === false || (restricted === true && adults.some(({ g }) => hasRestriction(g)));

    return (
        <div className={`${styles.page} ${styles.compact} ${styles.wedding}`}>
            <header className={styles.header}>
                <h2 className={styles.title}>{diet.title}</h2>
            </header>

            <p className={styles.intro}>{diet.intro}</p>
            <img className={styles.ornament} src={flower} alt="" />

            <form className={`${styles.form} ${styles.foodForm}`} onSubmit={(e) => (e.preventDefault(), onNext())}>
                <fieldset className={styles.field}>
                    <legend>{diet.question}</legend>
                    <div className={styles.choices}>
                        <button type="button" aria-pressed={restricted === true} onClick={() => chooseRestricted(true)}>
                            Áno
                        </button>
                        <button type="button" aria-pressed={restricted === false} onClick={() => chooseRestricted(false)}>
                            Nie, jeme všetko
                        </button>
                    </div>
                </fieldset>

                <Collapse open={restricted === true}>
                    <div className={styles.people}>
                        {adults.map(({ g, i }) => (
                            <fieldset key={i} className={styles.field}>
                                {/* One person: no need to repeat their own name. */}
                                {adults.length > 1 && <legend>{g.name.trim() || (i === 0 ? "Vy" : `Sprievod ${i}`)}</legend>}
                                <DietPicker
                                    key={String(restricted)}
                                    guest={g}
                                    label={g.name.trim() || "Vy"}
                                    onChange={(patch) => updateGuest(i, patch)}
                                />
                            </fieldset>
                        ))}
                    </div>
                </Collapse>
                <Collapse open={restricted === true} className={styles.footnote} reveal={false}>
                    <p>{diet.privacy}</p>
                </Collapse>
                <NextButton type="submit" show={done}>
                    Ďalej
                </NextButton>
            </form>
        </div>
    );
}
