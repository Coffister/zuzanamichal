import { useState } from "react";
import { content } from "@/content";
import type { Rsvp } from "@/features/rsvp/types";
import NextButton from "./NextButton";
import styles from "./Page.module.css";

interface Props {
    rsvp: Rsvp;
    setRsvp: (update: (r: Rsvp) => Rsvp) => void;
}

// Last page for guests who answered "Neprídem": a note and send.
export default function DeclinePage({ rsvp, setRsvp }: Props) {
    // ponytail: no backend yet, "sent" is local; wire to Supabase with the summary page.
    const [sent, setSent] = useState(false);
    const { title, text, thanks } = content.decline;

    return (
        <div className={styles.page}>
            <header className={styles.header}>
                <h2 className={styles.title}>{title}</h2>
                <p className={styles.subtitle}>{sent ? thanks : text}</p>
            </header>

            {!sent && (
                <form className={styles.form} onSubmit={(e) => (e.preventDefault(), setSent(true))}>
                    <label className={styles.field}>
                        <span>Odkaz pre nás (nepovinné)</span>
                        <textarea rows={4} value={rsvp.message} onChange={(e) => setRsvp((r) => ({ ...r, message: e.target.value }))} />
                    </label>
                    <NextButton type="submit" show>
                        Odoslať
                    </NextButton>
                </form>
            )}
        </div>
    );
}
