import flower from "@/assets/flower.webp";
import { content } from "@/content";
import NextButton from "./NextButton";
import styles from "./Page.module.css";

const { food } = content;

// Page 3: what we serve.
export default function FoodPage({ onNext }: { onNext: () => void }) {
    return (
        <div className={`${styles.page} ${styles.compact} ${styles.wedding}`}>
            <header className={styles.header}>
                <h2 className={styles.title}>{food.title}</h2>
            </header>

            <p className={styles.intro}>{food.intro}</p>
            <ul className={styles.menu}>
                {food.menu.map(({ label, detail, icon, wide }) => (
                    <li key={label} className={wide ? styles.wide : undefined}>
                        <img src={icon} alt="" />
                        {label}
                        <small>{detail}</small>
                    </li>
                ))}
            </ul>

            <img className={styles.ornament} src={flower} alt="" />

            <NextButton type="button" className={styles.foodForm} onClick={onNext}>
                Ďalej
            </NextButton>
        </div>
    );
}
