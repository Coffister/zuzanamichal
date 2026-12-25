import { content } from "@/content";
import type { Rsvp } from "@/features/rsvp/types";
import NextButton from "./NextButton";
import Signature from "./Signature";
import { useSend } from "./useSend";
import styles from "./Page.module.css";

interface Props {
    rsvp: Rsvp;
    setRsvp: (update: (r: Rsvp) => Rsvp) => void;
    onDone: () => void; // after signing: the invitation closes and turns to its back
}

const { title, text } = content.decline;

// Last page for guests who answered "Neprídem": an optional note, then the name
// signs itself.
export default function DeclinePage({ rsvp, setRsvp, onDone }: Props) {
    const { name, send, busy, sent, failed } = useSend(rsvp, setRsvp, onDone);

    return (
        <div className={`${styles.page} ${styles.compact} ${styles.wedding}`}>
            <header className={styles.header}>
                <h2 className={styles.title}>{title}</h2>
            </header>
            <p className={styles.intro}>{text}</p>

            <form className={`${styles.form} ${styles.foodForm}`} onSubmit={(e) => (e.preventDefault(), send())}>
                <label className={styles.field}>
                    <span>Odkaz pre nás (nepovinné)</span>
                    <textarea rows={4} readOnly={sent} value={rsvp.message} onChange={(e) => setRsvp((r) => ({ ...r, message: e.target.value }))} />
                </label>

                <Signature name={name} signed={sent} />

                {failed && <p className={styles.error}>{content.sendFailed}</p>}
                <NextButton type="submit" disabled={busy} show={!sent}>
                    {busy ? "Odosielam…" : "Odoslať a podpísať"}
                </NextButton>
            </form>
        </div>
    );
}
