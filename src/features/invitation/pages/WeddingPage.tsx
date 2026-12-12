import calendarIcon from "@/assets/icon-calendar.svg";
import mapIcon from "@/assets/icon-map.svg";
import flower from "@/assets/flower.webp";
import dresscode from "@/assets/dresscode.webp";
import { content } from "@/content";
import NextButton from "./NextButton";
import styles from "./Page.module.css";

const { venue, wedding } = content;

// .ics as a data URL: phones offer to add it to the calendar, no backend needed.
const icsDate = (iso: string) => new Date(iso).toISOString().replace(/[-:]|\.\d{3}/g, "");
const icsText = (text: string) => text.replace(/([,;\\])/g, "\\$1");
const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Zuzana a Michal//Svadba//SK",
    "BEGIN:VEVENT",
    `UID:svadba-${icsDate(content.date)}@zuzanamichal`,
    `DTSTAMP:${icsDate(content.date)}`,
    `DTSTART:${icsDate(content.date)}`,
    `DTEND:${icsDate(content.end)}`,
    `SUMMARY:${icsText("Svadba Zuzana & Michal")}`,
    `LOCATION:${icsText(venue.name)}`,
    "END:VEVENT",
    "END:VCALENDAR",
].join("\r\n");
const icsUrl = `data:text/calendar;charset=utf-8,${encodeURIComponent(ics)}`;

// Page 1: what kind of wedding it is, when, where, and what to wear.
// Layout: Figma frame "Svadba".
export default function WeddingPage({ onNext }: { onNext: () => void }) {
    return (
        <div className={`${styles.page} ${styles.compact} ${styles.wedding}`}>
            <header className={styles.header}>
                <h2 className={styles.title}>{wedding.title}</h2>
            </header>

            <div className={styles.intro}>
                {wedding.intro.map((p) => (
                    <p key={p}>{p}</p>
                ))}
            </div>

            <img className={styles.ornament} src={flower} alt="" />

            <section className={styles.when}>
                <p>{wedding.whenIntro}</p>
                <p className={styles.day}>{wedding.day}</p>
                <p className={styles.time}>{wedding.time}</p>
                <a className={styles.action} href={icsUrl} download="svadba-zuzana-michal.ics">
                    <img src={calendarIcon} alt="" />
                    Pridať do kalendára
                </a>
            </section>

            <section className={styles.where}>
                <p>{wedding.venueIntro}</p>
                <p className={styles.venue}>{venue.name}</p>
                <a className={styles.action} href={venue.mapUrl} target="_blank" rel="noreferrer">
                    <img src={mapIcon} alt="" />
                    Pozrieť na mape
                </a>
            </section>

            <p className={styles.dressCode}>{wedding.dressCode}</p>
            <img className={styles.dressImg} src={dresscode} alt="Oblek a šaty" />

            <NextButton type="button" onClick={onNext}>
                Potvrdiť účasť
            </NextButton>
        </div>
    );
}
