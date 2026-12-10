import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import textmark from "@/assets/zm-textmark.svg";
import mark from "@/assets/zm-mark.svg";
import styles from "./Invitation.module.css";

const PANELS = 5; // Svadba, Občerstvenie, Pohoda, Deti, Potvrdenie (blank for now)

// The invitation is one strip of paper. The cover hangs on the left edge of
// page 2 and opens to the left like a book; its inside is page 1. Pages 3+ hang
// on the right edge of the previous page, folded behind it as an accordion
// (alternating mountain / valley), and unfold to the right one after another.
// Hinges are nested elements, so unfolding is just each one rotating back to 0°.
// Once open, the strip is a native scroll-snap row: the "camera" is the scroll.
export default function Invitation() {
    const [open, setOpen] = useState(false);
    // Scrolling (the camera) switches on only once unfolding is done; with
    // snapping live, the browser chases the moving panels and scrolls on its own.
    const [ready, setReady] = useState(false);

    useEffect(() => {
        if (open && matchMedia("(prefers-reduced-motion: reduce)").matches) setReady(true);
    }, [open]);

    // Swipe sideways (or wheel / trackpad) opens it; the button covers keyboard and click.
    useEffect(() => {
        if (open) return;
        let x = 0;
        let y = 0;
        const onWheel = (e: WheelEvent) => Math.abs(e.deltaX) + Math.abs(e.deltaY) > 10 && setOpen(true);
        const onStart = (e: TouchEvent) => ({ clientX: x, clientY: y } = e.touches[0]);
        const onEnd = (e: TouchEvent) => {
            const dx = e.changedTouches[0].clientX - x;
            if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(e.changedTouches[0].clientY - y)) setOpen(true);
        };
        addEventListener("wheel", onWheel);
        addEventListener("touchstart", onStart);
        addEventListener("touchend", onEnd);
        return () => {
            removeEventListener("wheel", onWheel);
            removeEventListener("touchstart", onStart);
            removeEventListener("touchend", onEnd);
        };
    }, [open]);

    return (
        <main
            className={styles.page}
            data-open={open || undefined}
            data-ready={ready || undefined}
            onTransitionEnd={(e) => {
                const el = e.target as HTMLElement;
                if (e.propertyName === "transform" && el.style.getPropertyValue("--i") === String(PANELS - 1)) setReady(true);
            }}
        >
            <h1 className={styles.heading}>
                <img src={textmark} alt="Zuzana & Michal" />
            </h1>

            <div className={styles.stage}>
                <div className={styles.strip} style={{ "--n": PANELS } as CSSProperties}>
                    <Panel i={1} />
                </div>
            </div>

            <footer className={styles.footer} aria-hidden={open}>
                <p className={styles.lead}>Pozývame vás na našu svadbu</p>
                <button className={styles.cta} onClick={() => setOpen(true)} tabIndex={open ? -1 : 0}>
                    <span className={styles.swipe} aria-hidden />
                    Posuňte pre otvorenie
                </button>
            </footer>
        </main>
    );
}

// Accordion page `i` (1 = page 2, the one the cover is hinged to).
function Panel({ i }: { i: number }) {
    return (
        <div
            className={styles.panel}
            // --s: fold direction, alternating like an accordion (page 3 folds back, page 4 forward, ...)
            style={{ "--i": i, "--s": i % 2 ? -1 : 1 } as CSSProperties}
        >
            <Faces label={`Strana ${i + 1}`} />
            {i === 1 && (
                <div className={`${styles.panel} ${styles.cover}`}>
                    <Faces label="Strana 1">
                        <img className={styles.mark} src={mark} alt="" />
                    </Faces>
                </div>
            )}
            {i < PANELS - 1 && <Panel i={i + 1} />}
        </div>
    );
}

function Faces({ label, children }: { label: string; children?: ReactNode }) {
    return (
        <>
            <section className={styles.front} aria-label={label}>
                <div className={styles.frame} />
            </section>
            <div className={styles.back} aria-hidden>
                {children}
            </div>
        </>
    );
}
