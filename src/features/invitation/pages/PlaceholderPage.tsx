import flower from "@/assets/flower.webp";
import NextButton from "./NextButton";
import styles from "./Page.module.css";

// Stand-in for a page whose content isn't decided yet: heading, one line, next.
export default function PlaceholderPage({ title, text, onNext }: { title: string; text: string; onNext: () => void }) {
    return (
        <div className={`${styles.page} ${styles.compact} ${styles.wedding}`}>
            <header className={styles.header}>
                <h2 className={styles.title}>{title}</h2>
            </header>
            <p className={styles.intro}>{text}</p>
            <img className={styles.ornament} src={flower} alt="" />
            <NextButton type="button" onClick={onNext}>
                Ďalej
            </NextButton>
        </div>
    );
}
