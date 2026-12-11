import type { ReactNode } from "react";
import styles from "./Page.module.css";

// Opens and closes its content by animating the height (grid rows 0fr ↔ 1fr),
// so nothing pops in or vanishes. Closed content stays mounted but inert.
export default function Collapse({ open, className = "", children }: { open: boolean; className?: string; children: ReactNode }) {
    return (
        <div className={`${styles.collapse} ${className}`} data-open={open || undefined} inert={!open}>
            <div>
                <div className={styles.collapseBody}>{children}</div>
            </div>
        </div>
    );
}
