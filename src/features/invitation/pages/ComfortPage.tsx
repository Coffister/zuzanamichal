import { content } from "@/content";
import NextButton from "./NextButton";
import styles from "./Page.module.css";

const { comfort } = content;

// Page 3: what's on besides dancing, laid out like the food menu, with times.
export default function ComfortPage({ onNext }: { onNext: () => void }) {
    return (
        <div className={`${styles.page} ${styles.compact} ${styles.wedding}`}>
            <header className={styles.header}>
                <h2 className={styles.title}>{comfort.title}</h2>
            </header>
            <p className={styles.intro}>{comfort.intro}</p>
            <ul className={`${styles.menu} ${styles.big}`}>
                {comfort.activities.map(({ time, label, icon, detail, wide }) => (
                    <li key={label} className={wide ? styles.wide : undefined}>
                        {icon && <img src={icon} alt="" />}
                        <span className={styles.time}>{time}</span>
                        {label}
                        <small>{detail}</small>
                    </li>
                ))}
            </ul>
            <NextButton type="button" onClick={onNext}>
                Potvrdiť účasť
            </NextButton>
        </div>
    );
}
