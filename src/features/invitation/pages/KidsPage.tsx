import { useState } from "react";
import flower from "@/assets/flower.webp";
import { content } from "@/content";
import { newGuest, type Guest, type Rsvp } from "@/features/rsvp/types";
import Collapse from "./Collapse";
import DietPicker from "./DietPicker";
import NextButton from "./NextButton";
import styles from "./Page.module.css";

interface Props {
    rsvp: Rsvp;
    setRsvp: (update: (r: Rsvp) => Rsvp) => void;
    onNext: () => void;
}

const { kids } = content;
const AGES = Array.from({ length: 16 }, (_, n) => n); // 0 = under one
export const ageLabel = (n: number) => (n === 0 ? "do 1 roka" : `${n} ${n === 1 ? "rok" : n < 5 ? "roky" : "rokov"}`);

// Page 6: the kids' programme, then children without names: age and diets each.
// Children are guests with isChild, kept after the adults.
export default function KidsPage({ rsvp, setRsvp, onNext }: Props) {
    const children = rsvp.guests.map((g, i) => ({ g, i })).filter(({ g }) => g.isChild);
    const [withKids, setWithKids] = useState<boolean | null>(children.length > 0 || null);

    const update = (index: number, patch: Partial<Guest>) =>
        setRsvp((r) => ({ ...r, guests: r.guests.map((g, i) => (i === index ? { ...g, ...patch } : g)) }));
    const addChild = () => setRsvp((r) => ({ ...r, guests: [...r.guests, newGuest(true)] }));
    const removeChild = (index: number) => setRsvp((r) => ({ ...r, guests: r.guests.filter((_, i) => i !== index) }));

    const choose = (yes: boolean) => {
        setWithKids(yes);
        setRsvp((r) => {
            const adults = r.guests.filter((g) => !g.isChild);
            if (!yes) return { ...r, guests: adults };
            return r.guests.length > adults.length ? r : { ...r, guests: [...adults, newGuest(true)] };
        });
    };

    const done = withKids === false || (withKids === true && children.length > 0 && children.every(({ g }) => g.childAge !== undefined));

    return (
        <div className={`${styles.page} ${styles.compact} ${styles.wedding}`}>
            <header className={styles.header}>
                <h2 className={styles.title}>{kids.title}</h2>
            </header>
            <p className={styles.intro}>{kids.intro}</p>
            <ul className={`${styles.menu} ${styles.big}`}>
                {kids.activities.map(({ label, icon, detail }) => (
                    <li key={label}>
                        <img src={icon} alt="" />
                        {label}
                        <small>{detail}</small>
                    </li>
                ))}
            </ul>
            <img className={styles.ornament} src={flower} alt="" />

            <form className={`${styles.form} ${styles.foodForm}`} onSubmit={(e) => (e.preventDefault(), onNext())}>
                <fieldset className={styles.field}>
                    <legend>{kids.question}</legend>
                    <div className={styles.choices}>
                        <button type="button" aria-pressed={withKids === true} onClick={() => choose(true)}>
                            Áno
                        </button>
                        <button type="button" aria-pressed={withKids === false} onClick={() => choose(false)}>
                            Bez detí
                        </button>
                    </div>
                </fieldset>

                <Collapse open={withKids === true}>
                    <div className={styles.people}>
                        {children.map(({ g, i }, n) => (
                            <div key={i} className={styles.field} role="group" aria-label={`${n + 1}. dieťa`}>
                                <div className={styles.row}>
                                    <span className={styles.kidLabel}>{n + 1}. dieťa</span>
                                    {children.length > 1 && (
                                        <button type="button" className={styles.remove} aria-label={`Odobrať ${n + 1}. dieťa`} onClick={() => removeChild(i)}>
                                            x
                                        </button>
                                    )}
                                </div>
                                <select
                                    className={styles.note}
                                    aria-label={`Vek: ${n + 1}. dieťa`}
                                    value={g.childAge ?? ""}
                                    onChange={(e) => update(i, { childAge: Number(e.target.value) })}
                                >
                                    <option value="" disabled>
                                        Vek
                                    </option>
                                    {AGES.map((a) => (
                                        <option key={a} value={a}>
                                            {ageLabel(a)}
                                        </option>
                                    ))}
                                </select>
                                <DietPicker guest={g} label={`${n + 1}. dieťa`} onChange={(patch) => update(i, patch)} />
                            </div>
                        ))}
                        <button type="button" className={styles.addKid} onClick={addChild}>
                            + Pridať ďalšie dieťa
                        </button>
                    </div>
                </Collapse>
                <Collapse open={withKids === true} className={styles.footnote} reveal={false}>
                    <p>{kids.why}</p>
                </Collapse>
                <NextButton type="submit" show={done}>
                    Ďalej
                </NextButton>
            </form>
        </div>
    );
}
