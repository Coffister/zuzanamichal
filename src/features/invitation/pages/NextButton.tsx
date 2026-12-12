import { useEffect, useRef, useState, type ButtonHTMLAttributes } from "react";
import styles from "./Page.module.css";

// The page's continue button, pinned to the bottom of the card. It pops up when
// `show` turns true (form pages: once filled in), or without `show`, once the
// page is scrolled to its end. The span before it is a spring that pushes it to
// the bottom under short content, and the mark the scroll check watches.
export default function NextButton({ show, className = "", ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { show?: boolean }) {
    const end = useRef<HTMLSpanElement>(null);
    const [reached, setReached] = useState(false);

    useEffect(() => {
        if (show !== undefined) return;
        // Only once unfolded: mid-unfold the 3D panels sweep through the viewport.
        const io = new IntersectionObserver(
            ([e]) => e.intersectionRatio >= 0.9 && e.target.closest("[data-ready]") && setReached(true),
            { threshold: 0.9 },
        );
        io.observe(end.current!);
        return () => io.disconnect();
    }, [show]);

    const shown = show ?? reached;
    return (
        <>
            <span ref={end} className={styles.endMark} aria-hidden="true" />
            <button className={`${styles.primary} ${styles.next} ${className}`} data-shown={shown || undefined} inert={!shown} {...props} />
        </>
    );
}
