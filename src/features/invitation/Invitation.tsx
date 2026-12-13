import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import textmark from "@/assets/zm-textmark.svg";
import coverFront from "@/assets/cover-front.webp";
import finger from "@/assets/finger.webp";
import rings from "@/assets/rings.webp";
import letters from "@/assets/zm-letters.svg";
import { emptyRsvp, type Rsvp } from "@/features/rsvp/types";
import AttendancePage from "./pages/AttendancePage";
import ComfortPage from "./pages/ComfortPage";
import DeclinePage from "./pages/DeclinePage";
import DietPage from "./pages/DietPage";
import FoodPage from "./pages/FoodPage";
import KidsPage from "./pages/KidsPage";
import SummaryPage from "./pages/SummaryPage";
import WeddingPage from "./pages/WeddingPage";
import styles from "./Invitation.module.css";

const LEAD = "Pozývame vás na našu svadbu";
// Sparkles around the lead line: [left %, top %, size px, delay s, cycle s].
const SPARKLES = [
    [6, 18, 10, 0.9, 4.2], [14, 82, 7, 1.3, 5.1], [24, 6, 8, 1.8, 4.6], [33, 94, 6, 1.1, 5.8],
    [45, 2, 11, 1.5, 4.9], [52, 96, 8, 2.1, 5.4], [63, 8, 7, 1.0, 5.0], [71, 90, 10, 1.7, 4.4],
    [82, 14, 9, 1.2, 5.6], [92, 70, 7, 1.9, 4.8], [97, 34, 8, 2.3, 5.2], [2, 58, 7, 2.0, 5.9],
    [38, 50, 6, 1.4, 6.2], [66, 46, 6, 2.2, 6.6],
] as const;

const PANELS = 7; // Svadba, Občerstvenie, Pohoda, Účasť, Stravovanie, Deti, Súhrn / odmietnutie
const LOGO_SCALE = 1.4; // closed logo size relative to the open one
const GAP = 12; // closed card's minimum distance from the logo
const TUCK = 0.35; // share of the footer's height the closed card reaches under
const DRAG_OPEN = 0.1; // let go past this progress and it opens, else it falls shut
// Specks of light rising behind the card: [left %, size px, delay s, duration s, sway px, opacity].
const MOTES = [
    [8, 10, 0, 19, 14, 0.5], [21, 6, 6, 23, -10, 0.6], [34, 14, 11, 27, 18, 0.35], [47, 7, 3, 21, -16, 0.55],
    [58, 11, 14, 25, 12, 0.4], [69, 5, 8, 18, -8, 0.6], [81, 12, 1, 24, -14, 0.4], [92, 8, 16, 22, 10, 0.5],
] as const;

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
    const [rsvp, setRsvp] = useState<Rsvp>(emptyRsvp);
    // The page is laid out for the open state. The closed card is the same panel
    // scaled down (--k) and shifted (--ty) into the gap between the enlarged logo
    // and the footer overlay; opening animates only transforms back to none.
    const mainRef = useRef<HTMLElement>(null);
    useLayoutEffect(() => {
        const main = mainRef.current!;
        const logo = main.querySelector("h1 img") as HTMLElement;
        const footer = main.querySelector("footer") as HTMLElement;
        const panel = main.querySelector(`.${styles.strip} > .${styles.panel}`) as HTMLElement;
        // offset* ignore transforms, so these are the untransformed (open) positions.
        // Summed up to <main>: an animated (translated) ancestor becomes an offsetParent.
        const topIn = (el: HTMLElement) => {
            let t = 0;
            for (let e: HTMLElement | null = el; e && e !== main; e = e.offsetParent as HTMLElement | null) t += e.offsetTop;
            return t;
        };
        const fit = () => {
            const top = topIn(logo) + logo.offsetHeight * LOGO_SCALE + GAP;
            const bottom = topIn(footer) + footer.offsetHeight * TUCK;
            const h = panel.offsetHeight;
            const k = Math.min(1, (bottom - top) / h);
            main.style.setProperty("--logo-s", String(LOGO_SCALE));
            main.style.setProperty("--k", String(k));
            main.style.setProperty("--ty", `${(top + bottom) / 2 - (topIn(panel) + h / 2)}px`);
        };
        fit();
        const ro = new ResizeObserver(fit);
        [main, footer, logo].forEach((el) => ro.observe(el));
        return () => ro.disconnect();
    }, []);

    useEffect(() => {
        if (!open) return;
        if (matchMedia("(prefers-reduced-motion: reduce)").matches) return setReady(true);
        // Safety net: if the last panel's transitionend never arrives (some in-app
        // browsers drop it), pages would stay 3D, unclipped and untouchable.
        const t = setTimeout(() => setReady(true), 3000);
        return () => clearTimeout(t);
    }, [open]);

    // A wheel / trackpad gesture opens it; the button covers keyboard and click.
    useEffect(() => {
        if (open) return;
        const onWheel = (e: WheelEvent) => Math.abs(e.deltaX) + Math.abs(e.deltaY) > 10 && setOpen(true);
        addEventListener("wheel", onWheel);
        return () => removeEventListener("wheel", onWheel);
    }, [open]);

    // Dragging leftwards anywhere on the closed screen opens the invitation as far
    // as the finger has gone (--p, see the CSS); letting go finishes the move one
    // way or the other. A tap without movement opens it too (stage onClick).
    const [dragging, setDragging] = useState(false);
    const drag = useRef<{ x: number; width: number; p: number; moved: boolean } | null>(null);
    const dragged = useRef(false); // swallows the click that follows a drag

    const onPointerDown = (e: PointerEvent<HTMLElement>) => {
        if (open || !e.isPrimary) return;
        const card = mainRef.current!.querySelector(`.${styles.cover}`)!.getBoundingClientRect();
        drag.current = { x: e.clientX, width: card.width, p: 0, moved: false };
        dragged.current = false;
    };
    const onPointerMove = (e: PointerEvent<HTMLElement>) => {
        const d = drag.current;
        if (!d) return;
        const dx = e.clientX - d.x;
        if (!d.moved) {
            if (Math.abs(dx) < 6) return;
            d.moved = dragged.current = true;
            e.currentTarget.setPointerCapture(e.pointerId);
            setDragging(true);
        }
        // A full card's width of travel opens the cover; further goes on into the pages.
        d.p = Math.min(1, Math.max(0, (-dx / d.width) * 0.45));
        mainRef.current!.style.setProperty("--p", String(d.p));
    };
    const onPointerUp = () => {
        const d = drag.current;
        drag.current = null;
        if (!d?.moved) return;
        setDragging(false);
        if (d.p > DRAG_OPEN) setOpen(true);
    };
    // Hand --p back to the stylesheet in the same commit that drops data-dragging,
    // so the transition starts from where the finger left it.
    useLayoutEffect(() => {
        if (!dragging) mainRef.current!.style.removeProperty("--p");
    }, [dragging]);

    // Each page's content glimmers in the first time it's looked at: page 1 as the
    // cover swings open, the rest once unfolded and swiped to.
    useEffect(() => {
        if (!open) return;
        const all = [...mainRef.current!.querySelectorAll<HTMLElement>(`.${styles.content}`)];
        const first = mainRef.current!.querySelector<HTMLElement>(`.${styles.cover} .${styles.content}`);
        const rest = all.filter((el) => el !== first);
        first?.style.setProperty("--lag", "550ms");
        first?.setAttribute("data-seen", "");
        if (!ready) return;
        const io = new IntersectionObserver(
            (entries) =>
                entries.forEach((e) => {
                    if (!e.isIntersecting) return;
                    e.target.setAttribute("data-seen", "");
                    io.unobserve(e.target);
                }),
            { threshold: 0.6 },
        );
        rest.forEach((el) => io.observe(el));
        return () => io.disconnect();
    }, [open, ready]);

    // Camera to page `n` (1-based); free swiping still works alongside.
    const goTo = (n: number) =>
        mainRef.current
            ?.querySelector(`[aria-label="Strana ${n}"]`)
            ?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });

    // Page contents by index (0 = page 1, the inside of the cover).
    // Information first, then the forms: guests read about the day before they answer.
    const pages: ReactNode[] = [
        <WeddingPage onNext={() => goTo(2)} />,
        <FoodPage onNext={() => goTo(3)} />,
        <ComfortPage onNext={() => goTo(4)} />,
        <AttendancePage rsvp={rsvp} setRsvp={setRsvp} onNext={() => goTo(5)} onDecline={() => goTo(PANELS)} />,
        <DietPage rsvp={rsvp} setRsvp={setRsvp} onNext={() => goTo(6)} />,
        <KidsPage rsvp={rsvp} setRsvp={setRsvp} onNext={() => goTo(7)} />,
    ];
    pages[PANELS - 1] =
        rsvp.attending === false ? (
            <DeclinePage rsvp={rsvp} setRsvp={setRsvp} />
        ) : (
            <SummaryPage rsvp={rsvp} setRsvp={setRsvp} edit={{ attendance: () => goTo(4), diet: () => goTo(5), kids: () => goTo(6) }} />
        );

    return (
        <main
            ref={mainRef}
            className={styles.page}
            data-open={open || undefined}
            data-ready={ready || undefined}
            data-dragging={dragging || undefined}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            onTransitionEnd={(e) => open && e.target === e.currentTarget && e.propertyName === "--p" && setReady(true)}
        >
            {MOTES.map(([x, size, delay, dur, sway, alpha], i) => (
                <i
                    key={i}
                    className={styles.mote}
                    aria-hidden="true"
                    style={{ left: `${x}%`, "--size": `${size}px`, "--delay": `${delay}s`, "--dur": `${dur}s`, "--sway": `${sway}px`, "--alpha": alpha } as CSSProperties}
                />
            ))}
            <h1 className={styles.heading}>
                <img src={textmark} alt="Zuzana & Michal" />
            </h1>

            <div className={styles.stage} onClick={() => !dragged.current && setOpen(true)}>
                <div className={styles.strip} style={{ "--n": PANELS } as CSSProperties} inert={!open}>
                    <Panel i={1} pages={pages} />
                </div>
            </div>

            <footer className={styles.footer} aria-hidden={open}>
                {/* Letters appear one by one with a soft glow, white sparkles twinkle around. */}
                <p className={styles.lead} aria-label={LEAD}>
                    <span aria-hidden="true">
                        {[...LEAD].map((c, i) => (
                            <span key={i} className={styles.char} style={{ "--ch": i } as CSSProperties}>
                                {c}
                            </span>
                        ))}
                    </span>
                    {SPARKLES.map(([x, y, size, delay, cycle], i) => (
                        <i
                            key={i}
                            className={styles.sparkle}
                            aria-hidden="true"
                            style={{ left: `${x}%`, top: `${y}%`, "--size": `${size}px`, "--delay": `${delay}s`, "--cycle": `${cycle}s` } as CSSProperties}
                        />
                    ))}
                </p>
                {/* Visible only on keyboard focus; touch and mouse users swipe or click the card. */}
                <button className={styles.srOnly} onClick={() => setOpen(true)} tabIndex={open ? -1 : 0}>
                    Otvoriť pozvánku
                </button>
            </footer>
        </main>
    );
}

// Accordion page `i` (1 = page 2, the one the cover is hinged to).
function Panel({ i, pages }: { i: number; pages: ReactNode[] }) {
    return (
        <div
            className={styles.panel}
            // --s: fold direction, alternating like an accordion (page 3 folds back, page 4 forward, ...)
            style={{ "--i": i, "--s": i % 2 ? -1 : 1 } as CSSProperties}
        >
            <Faces label={`Strana ${i + 1}`} front={pages[i]} />
            {i === 1 && (
                <div className={`${styles.panel} ${styles.cover}`}>
                    <Faces label="Strana 1" front={pages[0]} back={
                            <>
                                <img className={styles.coverArt} src={coverFront} alt="" />
                                {/* Swipe hint on the closed card; goes with the cover as it opens. */}
                                <img className={styles.finger} src={finger} alt="" />
                            </>
                        } />
                </div>
            )}
            {i < PANELS - 1 && <Panel i={i + 1} pages={pages} />}
        </div>
    );
}

function Faces({ label, front, back }: { label: string; front?: ReactNode; back?: ReactNode }) {
    return (
        <>
            <section className={styles.front} aria-label={label}>
                <Frame />
                <span className={styles.seal}>
                    <img className={styles.rings} src={rings} alt="" />
                    <img className={styles.letters} src={letters} alt="" />
                </span>
                {front && <div className={styles.content}>{front}</div>}
            </section>
            <div className={styles.back} aria-hidden>
                {back}
            </div>
        </>
    );
}

// Thin brown frame with scooped corners (the Figma "Vector", 330 × 591), drawn
// inline: as a border-image its masked SVG went missing on page 1 in Safari.
const FRAME_PATH =
    "M22.9063 591C22.9063 577.298 12.6508 566.19 0 566.19V24.8099C12.6508 24.8099 22.9063 13.7021 22.9063 0H307.094C307.094 13.7021 317.349 24.8099 330 24.8099V566.19C317.349 566.19 307.094 577.298 307.094 591H22.9063Z";

function Frame() {
    return (
        <svg className={styles.frame} viewBox="0 0 330 591" preserveAspectRatio="none" aria-hidden="true">
            <path d={FRAME_PATH} vectorEffect="non-scaling-stroke" />
        </svg>
    );
}
