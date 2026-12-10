import { useEffect, useState } from "react";
import { flushSync } from "react-dom";
import styles from "./Invitation.module.css";

const PANELS = 5; // Svadba, Občerstvenie, Pohoda, Deti, Potvrdenie (blank for now)

// Closed card → open strip. The browser's View Transition morphs the closed
// card into the first panel; panels are a native scroll-snap strip, so the
// "camera" glides to each panel on swipe and the next one peeks in on the right.
export default function Invitation() {
    const [open, setOpen] = useState(false);

    const openInvitation = () => {
        if (!document.startViewTransition) return setOpen(true);
        document.startViewTransition(() => flushSync(() => setOpen(true)));
    };

    // "Posuňte pre otvorenie": wheel down or swipe up opens it, as does the button.
    useEffect(() => {
        if (open) return;
        let startY = 0;
        const onWheel = (e: WheelEvent) => e.deltaY > 10 && openInvitation();
        const onTouchStart = (e: TouchEvent) => (startY = e.touches[0].clientY);
        const onTouchEnd = (e: TouchEvent) => startY - e.changedTouches[0].clientY > 40 && openInvitation();
        addEventListener("wheel", onWheel);
        addEventListener("touchstart", onTouchStart);
        addEventListener("touchend", onTouchEnd);
        return () => {
            removeEventListener("wheel", onWheel);
            removeEventListener("touchstart", onTouchStart);
            removeEventListener("touchend", onTouchEnd);
        };
    }, [open]);

    if (!open) {
        return (
            <main className={styles.page}>
                <div className={styles.intro}>
                    <h1 className={styles.logo}>Zuzana a Michal</h1>
                    <div className={`${styles.panel} ${styles.closed}`}>
                        <div className={styles.frame} />
                    </div>
                    <p className={styles.lead}>Pozývame vás na našu svadbu</p>
                    <button className={styles.cta} onClick={openInvitation}>
                        Posuňte pre otvorenie
                        <span aria-hidden>↓</span>
                    </button>
                </div>
            </main>
        );
    }

    return (
        <main className={styles.page}>
            <div className={styles.strip}>
                {Array.from({ length: PANELS }, (_, i) => (
                    <section key={i} className={styles.panel} aria-label={`Strana ${i + 1}`}>
                        <div className={styles.frame} />
                    </section>
                ))}
            </div>
        </main>
    );
}
