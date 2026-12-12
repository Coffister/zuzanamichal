import type { ReactNode } from "react";
import styles from "./Page.module.css";

// Opens and closes its content by animating the height (grid rows 0fr ↔ 1fr),
// so nothing pops in or vanishes. Closed content stays mounted but inert.
// Once open, it scrolls itself into view: the guest's next step comes to them.
export default function Collapse({
    open,
    reveal = true,
    className = "",
    children,
}: {
    open: boolean;
    reveal?: boolean;
    className?: string;
    children: ReactNode;
}) {
    return (
        <div
            className={`${styles.collapse} ${className}`}
            data-open={open || undefined}
            inert={!open}
            onTransitionEnd={(e) =>
                open && reveal && e.target === e.currentTarget && e.propertyName === "grid-template-rows" &&
                e.currentTarget.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "nearest" })
            }
        >
            <div>
                <div className={styles.collapseBody}>{children}</div>
            </div>
        </div>
    );
}
