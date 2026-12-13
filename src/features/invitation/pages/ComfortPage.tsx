import flower from "@/assets/flower.webp";
import { content } from "@/content";
import NextButton from "./NextButton";
import styles from "./Page.module.css";

const { comfort } = content;

// Page 3: what's on besides dancing, as a little programme (time, name, one line).
export default function ComfortPage({ onNext }: { onNext: () => void }) {
    return (
        <div className={`${styles.page} ${styles.compact} ${styles.wedding}`}>
            <header className={styles.header}>
                <h2 className={styles.title}>{comfort.title}</h2>
            </header>
            <p className={styles.intro}>{comfort.intro}</p>
            <img className={styles.ornament} src={flower} alt="" />
            <ul className={styles.agenda}>
                {comfort.activities.map((a) => (
                    <li key={a.title}>
                        <span className={styles.agendaTime}>{a.time}</span>
                        <h3>{a.title}</h3>
                        <p>{a.text}</p>
                    </li>
                ))}
            </ul>
            <NextButton type="button" onClick={onNext}>
                Potvrdiť účasť
            </NextButton>
        </div>
    );
}
