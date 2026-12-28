import calendarIcon from "@/assets/icon-calendar.svg";
import mapIcon from "@/assets/icon-map.svg";
import flower from "@/assets/flower.webp";
import dresscode from "@/assets/dresscode.webp";
import { content } from "@/content";
import { icsUrl } from "./calendar";
import NextButton from "./NextButton";
import styles from "./Page.module.css";

const { venue, wedding } = content;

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

            <section className={styles.travel}>
                <h3>{wedding.travel.title}</h3>
                <p>{wedding.travel.parking}</p>
                <p>
                    {wedding.travel.busIntro}
                    <br />
                    <strong>{wedding.travel.bus}</strong>
                    <br />
                    {wedding.travel.stop}
                </p>
                <p>{wedding.travel.driver}</p>
                <a className={styles.action} href={wedding.travel.stopMapUrl} target="_blank" rel="noreferrer">
                    <img src={mapIcon} alt="" />
                    Autobusy na mape
                </a>
            </section>

            <p className={styles.dressCode}>{wedding.dressCode}</p>
            <img className={styles.dressImg} src={dresscode} alt="Oblek a šaty" />

            <NextButton type="button" onClick={onNext}>
                Ďalej
            </NextButton>
        </div>
    );
}
