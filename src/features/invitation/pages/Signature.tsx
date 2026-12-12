import styles from "./Page.module.css";

// The guest's name in the script font on a signature line. `signed` writes it
// in from left to right, like a pen; before that the line is empty.
export default function Signature({ name, signed }: { name: string; signed: boolean }) {
    return (
        <p className={styles.signature} data-signed={signed || undefined} aria-label={signed ? `Podpísané: ${name}` : undefined}>
            <span aria-hidden="true">{name}</span>
        </p>
    );
}
