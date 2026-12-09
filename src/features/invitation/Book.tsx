import { useState } from "react";
import { pages } from "./pages";
import styles from "./Book.module.css";

const tabPages = pages.flatMap((p, i) => (p.tab ? [{ label: p.tab, index: i }] : []));

// Flip-book: every page is a sheet turning around its left edge (CSS 3D rotateY).
// Pages go strictly one after another; tabs only jump back to pages already read.
export default function Book() {
    const [current, setCurrent] = useState(0);
    const [furthest, setFurthest] = useState(0);
    const n = pages.length;

    const go = (i: number) => {
        setCurrent(i);
        setFurthest((f) => Math.max(f, i));
    };

    return (
        <div className={styles.stage}>
            <div className={styles.book}>
                {pages.map((page, i) => (
                    <div
                        key={i}
                        className={styles.sheet}
                        // Turned sheets sit above (hidden by backface), unturned ones below the current.
                        style={{ zIndex: i < current ? n + i : n - i }}
                        data-turned={i < current || undefined}
                        inert={i !== current}
                    >
                        <section className={styles.front} aria-label={page.tab ?? page.title}>
                            {page.body}
                            <nav className={styles.pager}>
                                {i > 0 && <button onClick={() => go(i - 1)}>← Späť</button>}
                                {i < n - 1 && (
                                    <button onClick={() => go(i + 1)}>{page.next ?? "Ďalej →"}</button>
                                )}
                            </nav>
                        </section>
                        <div className={styles.back} aria-hidden />
                    </div>
                ))}

                {current > 0 && (
                    <nav className={styles.tabs} aria-label="Časti pozvánky">
                        {tabPages.map((t) => (
                            <button
                                key={t.index}
                                className={styles.tab}
                                aria-current={t.index === current ? "page" : undefined}
                                disabled={t.index > furthest}
                                onClick={() => go(t.index)}
                            >
                                {t.label}
                            </button>
                        ))}
                    </nav>
                )}
            </div>
        </div>
    );
}
