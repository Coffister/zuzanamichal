import { useEffect, useRef, useState, type ButtonHTMLAttributes } from "react";
import styles from "./Page.module.css";

// The page's continue button: hidden until scrolled fully into view (the end of
// the page), then it pops up from below, once.
export default function NextButton({ className = "", ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
    const ref = useRef<HTMLButtonElement>(null);
    const [shown, setShown] = useState(false);

    useEffect(() => {
        // Ratio, not isIntersecting: a button clipped by a closed Collapse "intersects" at ratio 0.
        const io = new IntersectionObserver(([e]) => e.intersectionRatio >= 0.9 && setShown(true), { threshold: 0.9 });
        io.observe(ref.current!);
        return () => io.disconnect();
    }, []);

    return <button ref={ref} className={`${styles.primary} ${styles.next} ${className}`} data-shown={shown || undefined} {...props} />;
}
