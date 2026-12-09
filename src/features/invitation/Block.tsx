import styles from "./Block.module.css";

// Placeholder for a form section: names the fields that will live here.
export default function Block({ title, fields }: { title: string; fields: string[] }) {
    return (
        <div className={styles.block}>
            <strong>{title}</strong>
            <ul>{fields.map((f) => <li key={f}>{f}</li>)}</ul>
        </div>
    );
}
