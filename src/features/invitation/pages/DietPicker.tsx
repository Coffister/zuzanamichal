import { useState } from "react";
import { dietLabels, type Diet, type Guest } from "@/features/rsvp/types";
import Collapse from "./Collapse";
import styles from "./Page.module.css";

const diets = Object.keys(dietLabels) as Diet[];

// One person's diet chips; "Iné" opens a free-text note (closing it clears the note).
export default function DietPicker({ guest, label, onChange }: { guest: Guest; label: string; onChange: (patch: Partial<Guest>) => void }) {
    const [other, setOther] = useState(!!guest.dietNote);

    const toggleDiet = (d: Diet) => onChange({ diets: guest.diets.includes(d) ? guest.diets.filter((x) => x !== d) : [...guest.diets, d] });
    const toggleOther = () => {
        if (other) onChange({ dietNote: "" });
        setOther(!other);
    };

    return (
        <>
            <div className={styles.chips}>
                {diets.map((d) => (
                    <button key={d} type="button" aria-pressed={guest.diets.includes(d)} onClick={() => toggleDiet(d)}>
                        {dietLabels[d]}
                    </button>
                ))}
                <button type="button" aria-pressed={other} onClick={toggleOther}>
                    Iné
                </button>
            </div>
            <Collapse open={other}>
                <input
                    className={styles.note}
                    aria-label={`Iné obmedzenie: ${label}`}
                    placeholder="Napr. alergia na orechy"
                    value={guest.dietNote}
                    onChange={(e) => onChange({ dietNote: e.target.value })}
                />
            </Collapse>
        </>
    );
}
