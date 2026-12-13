import calendarIcon from "@/assets/icon-calendar.svg";
import flower from "@/assets/flower.webp";
import { content } from "@/content";
import { daysLeft, daysWord, icsUrl } from "./calendar";
import styles from "./Page.module.css";

const { rear, decline } = content;

// Back of the closed invitation, turned to once the answer is signed: thanks,
// and for guests who come the days left and the calendar link.
export default function RearPage({ attending, onReopen }: { attending: boolean; onReopen: () => void }) {
    const days = daysLeft();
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
        </div>
    );
}
