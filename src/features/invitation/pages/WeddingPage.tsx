import { content, dateLabel } from "@/content";
import styles from "./Page.module.css";

const { venue, wedding } = content;

// Page 1: what kind of wedding it is, where, when, and the offer of a ride.
export default function WeddingPage({ onNext }: { onNext: () => void }) {
    return (
        <div className={styles.page}>
            <header className={styles.header}>
                <h2 className={styles.title}>{wedding.title}</h2>
            </header>

            <p className={styles.lead}>{wedding.intro}</p>

            <section>
                <h3 className={styles.label}>Kedy</h3>
                <p className={styles.date}>
                    {dateLabel}, {wedding.time}
                </p>
            </section>

            <section>
                <h3 className={styles.label}>Kde</h3>
                <p>
                    <strong>{venue.name}</strong>
                    <br />
                    {venue.address}
                </p>
                <a className={styles.secondary} href={venue.mapUrl} target="_blank" rel="noreferrer">
                    Otvoriť v mapách
                </a>
            </section>

            <section>
                <h3 className={styles.label}>Odvoz</h3>
                <p>{wedding.transport}</p>
            </section>

            <button type="button" className={styles.primary} onClick={onNext}>
                Potvrdiť účasť
            </button>
        </div>
    );
}
