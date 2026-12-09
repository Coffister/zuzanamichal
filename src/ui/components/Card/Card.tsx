import type { HTMLAttributes } from "react";
import styles from "./Card.module.css";

// A sheet of invitation paper with the thin brown frame.
export default function Card({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
    return <div className={[styles.card, className].filter(Boolean).join(" ")} {...rest} />;
}
