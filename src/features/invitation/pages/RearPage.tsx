import { useState } from "react";
import calendarIcon from "@/assets/icon-calendar.svg";
import flower from "@/assets/flower.webp";
import { content } from "@/content";
import { editLink, rsvpToken } from "@/features/rsvp/api";
import { daysLeft, daysWord, icsUrl } from "./calendar";
import styles from "./Page.module.css";

const { rear, decline } = content;

// Back of the closed invitation, turned to once the answer is signed: thanks,
// for guests who come the days left and the calendar link, and a way to change
// the answer (here, or by the edit link on another device).
export default function RearPage({ attending, onReopen }: { attending: boolean; onReopen: () => void }) {
    const days = daysLeft();
    const [copied, setCopied] = useState(false);
    const token = rsvpToken();
    const copy = async () => {
        await navigator.clipboard.writeText(editLink(token!));
        setCopied(true);
    };
    return (
        <div className={`${styles.page} ${styles.compact} ${styles.wedding} ${styles.rear}`}>
            <h2 className={styles.title}>{rear.title}</h2>
            <p className={styles.intro}>{attending ? rear.coming : decline.thanks}</p>
            <img className={styles.ornament} src={flower} alt="" />
            {attending && (
                <section className={styles.when}>
                    <p className={styles.countdown}>{days}</p>
                    <p>{daysWord(days)} do svadby</p>
                    <a className={styles.action} href={icsUrl} download="svadba-zuzana-michal.ics">
                        <img src={calendarIcon} alt="" />
                        Pridať do kalendára
                    </a>
                </section>
            )}
            <button type="button" className={styles.edit} onClick={onReopen}>
                {rear.reopen}
            </button>
            {token && (
                <>
                    <p className={styles.linkNote}>{rear.linkIntro}</p>
                    <button type="button" className={`${styles.edit} ${styles.copy}`} onClick={copy}>
                        {copied ? rear.copied : rear.copyLink}
                    </button>
                </>
            )}
        </div>
    );
}
