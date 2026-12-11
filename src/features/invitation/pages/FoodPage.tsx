import { useState } from "react";
import flower from "@/assets/flower.webp";
import { content } from "@/content";
import { dietLabels, type Diet, type Guest, type Rsvp } from "@/features/rsvp/types";
import Collapse from "./Collapse";
import styles from "./Page.module.css";

interface Props {
    rsvp: Rsvp;
    setRsvp: (update: (r: Rsvp) => Rsvp) => void;
    onNext: () => void;
}

const { food } = content;
const diets = Object.keys(dietLabels) as Diet[];
const hasRestriction = (g: Guest) => g.diets.length > 0 || g.dietNote.trim() !== "";

// Page 3: what we serve, then diets per adult (children's are on the kids' page).
// Steps: any restrictions? → per person: diet chips, "Iné" opens a note → next.
export default function FoodPage({ rsvp, setRsvp, onNext }: Props) {
    const adults = rsvp.guests.map((g, i) => ({ g, i })).filter(({ g }) => !g.isChild);
    const [restricted, setRestricted] = useState<boolean | null>(adults.some(({ g }) => hasRestriction(g)) || null);
    // "Iné" is open for these guest indexes (also when the note is still empty).
    const [otherOpen, setOtherOpen] = useState<Set<number>>(() => new Set(adults.filter(({ g }) => g.dietNote).map(({ i }) => i)));

    const updateGuest = (index: number, patch: Partial<Guest>) =>
        setRsvp((r) => ({ ...r, guests: r.guests.map((g, i) => (i === index ? { ...g, ...patch } : g)) }));

    const chooseRestricted = (yes: boolean) => {
        setRestricted(yes);
        if (yes) return;
        setOtherOpen(new Set());
        setRsvp((r) => ({ ...r, guests: r.guests.map((g) => (g.isChild ? g : { ...g, diets: [], dietNote: "" })) }));
    };

    const toggleDiet = (index: number, diet: Diet) => {
        const current = rsvp.guests[index].diets;
        updateGuest(index, { diets: current.includes(diet) ? current.filter((d) => d !== diet) : [...current, diet] });
    };

    const toggleOther = (index: number) => {
        const next = new Set(otherOpen);
        if (next.delete(index)) updateGuest(index, { dietNote: "" });
        else next.add(index);
        setOtherOpen(next);
    };

    const done = restricted === false || (restricted === true && adults.some(({ g }) => hasRestriction(g)));

    return (
        <div className={`${styles.page} ${styles.compact} ${styles.wedding}`}>
            <header className={styles.header}>
                <h2 className={styles.title}>{food.title}</h2>
            </header>

            <p className={styles.intro}>{food.intro}</p>
            <ul className={styles.menu}>
                {food.menu.map(({ label, detail, icon, wide }) => (
                    <li key={label} className={wide ? styles.wide : undefined}>
                        {icon ? <img src={icon} alt="" /> : <span className={styles.iconSlot} aria-hidden="true" />}
                        {label}
                        <small>{detail}</small>
                    </li>
                ))}
            </ul>

            <img className={styles.ornament} src={flower} alt="" />

            <form className={`${styles.form} ${styles.foodForm}`} onSubmit={(e) => (e.preventDefault(), onNext())}>
                <fieldset className={styles.field}>
                    <legend>{food.question}</legend>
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
                                <div className={styles.chips}>
                                    {diets.map((d) => (
                                        <button key={d} type="button" aria-pressed={g.diets.includes(d)} onClick={() => toggleDiet(i, d)}>
                                            {dietLabels[d]}
                                        </button>
                                    ))}
                                    <button type="button" aria-pressed={otherOpen.has(i)} onClick={() => toggleOther(i)}>
                                        Iné
                                    </button>
                                </div>
                                <Collapse open={otherOpen.has(i)}>
                                    <input
                                        className={styles.note}
                                        aria-label={`Iné obmedzenie${adults.length > 1 ? `: ${g.name}` : ""}`}
                                        placeholder="Napr. alergia na orechy"
                                        value={g.dietNote}
                                        onChange={(e) => updateGuest(i, { dietNote: e.target.value })}
                                    />
                                </Collapse>
                            </fieldset>
                        ))}
                    </div>
                </Collapse>

                <Collapse open={done}>
                    <button type="submit" className={styles.primary}>
                        Ďalej
                    </button>
                </Collapse>
            </form>

            <Collapse open={restricted === true} className={styles.footnote}>
                <p>{food.privacy}</p>
            </Collapse>
        </div>
    );
}
