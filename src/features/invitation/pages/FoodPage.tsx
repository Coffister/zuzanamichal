import flower from "@/assets/flower.webp";
import { content } from "@/content";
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
                        {icon ? <img src={icon} alt="" /> : <span className={styles.iconSlot} aria-hidden="true" />}
                        {label}
                        <small>{detail}</small>
                    </li>
                ))}
            </ul>

            <img className={styles.ornament} src={flower} alt="" />

            <button type="button" className={`${styles.primary} ${styles.foodForm}`} onClick={onNext}>
                Ďalej
            </button>
        </div>
    );
}
