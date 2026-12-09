import type { ButtonHTMLAttributes } from "react";
import styles from "./Button.module.css";

// Ported from CoffisterUI without the custom-cursor and squircle coupling:
// a wedding invitation has no custom cursor and its corners are not squircles.
interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: "primary" | "secondary" | "ghost";
    fullWidth?: boolean;
}

export default function Button({
    variant = "primary",
    fullWidth,
    className,
    type = "button",
    ...rest
}: ButtonProps) {
    return (
        <button
            type={type}
            className={[styles.button, styles[variant], fullWidth && styles.fullWidth, className]
                .filter(Boolean)
                .join(" ")}
            {...rest}
        />
    );
}
