import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { PageFlip } from "page-flip";
import styles from "./Book.module.css";

const PAGE_COUNT = 8; // cover + 6 inner pages + back cover

// page-flip moves its page nodes around and destroy() deletes them, so React
// can't own those nodes directly. We create them by hand and render page
// content into them with portals.
export default function Book() {
    const hostRef = useRef<HTMLDivElement>(null);
    const [pages, setPages] = useState<HTMLElement[]>([]);

    useEffect(() => {
        const block = document.createElement("div");
        hostRef.current!.append(block);

        const els = Array.from({ length: PAGE_COUNT }, (_, i) => {
            const el = document.createElement("div");
            el.className = styles.page;
            if (i === 0 || i === PAGE_COUNT - 1) el.dataset.density = "hard";
            block.append(el);
            return el;
        });

        const book = new PageFlip(block, {
            width: 400, // base size, 2:3 portrait card; "stretch" scales it to the screen
            height: 600,
            size: "stretch",
            minWidth: 280,
            maxWidth: 520,
            minHeight: 420,
            maxHeight: 780,
            showCover: true,
            usePortrait: true,
            mobileScrollSupport: false,
            maxShadowOpacity: 0.4,
            flippingTime: 900,
        });
        book.loadFromHTML(els);
        setPages(els);

        return () => book.destroy();
    }, []);

    return (
        <div className={styles.stage}>
            <div ref={hostRef} className={styles.host} />
            {pages.map((el, i) => createPortal(<span className={styles.number}>{i + 1}</span>, el))}
        </div>
    );
}
