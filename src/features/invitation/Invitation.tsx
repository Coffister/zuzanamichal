import { content } from "@/content";
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import inviteRings from "@/assets/invite-rings.webp";
import textmark from "@/assets/zm-textmark.svg";
import coverFront from "@/assets/cover-front.webp";
import finger from "@/assets/finger.webp";
import rings from "@/assets/rings.webp";
import letters from "@/assets/zm-letters.svg";
import wash1 from "@/assets/wash-1.webp";
import wash2 from "@/assets/wash-2.webp";
import wash3 from "@/assets/wash-3.webp";
import { loadRsvp, rsvpToken } from "@/features/rsvp/api";
import { emptyRsvp, type Rsvp } from "@/features/rsvp/types";
import AttendancePage from "./pages/AttendancePage";
import ComfortPage from "./pages/ComfortPage";
import DeclinePage from "./pages/DeclinePage";
import DietPage from "./pages/DietPage";
import FoodPage from "./pages/FoodPage";
import KidsPage from "./pages/KidsPage";
import RearPage from "./pages/RearPage";
import SummaryPage from "./pages/SummaryPage";
import WeddingPage from "./pages/WeddingPage";
import styles from "./Invitation.module.css";


const PANELS = 7; // Svadba, Občerstvenie, Pohoda, Účasť, Stravovanie, Deti, Súhrn / odmietnutie
const LOGO_SCALE = 1.4; // closed logo size relative to the open one
const GAP = 12; // closed card's distance from the logo
const K_MAX = 0.86; // closed card at most this size of the open page: tilted, it must keep clear of the screen edges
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
    // A household that already answered (edit link, or this device) gets its
    // answer back and lands on the back of the closed invitation.
    const [initial, setInitial] = useState<Rsvp | null | undefined>(() => (rsvpToken() ? undefined : null));
    useEffect(() => {
        const token = rsvpToken();
        if (token) loadRsvp(token).then(setInitial, () => setInitial(null));
    }, []);
    return initial === undefined ? <main className={styles.page} aria-busy="true" /> : <InvitationView initial={initial} />;
}

function InvitationView({ initial }: { initial: Rsvp | null }) {
    const [open, setOpen] = useState(false);
    // Scrolling (the camera) switches on only once unfolding is done; with
    // snapping live, the browser chases the moving panels and scrolls on its own.
    const [ready, setReady] = useState(false);
    const [rsvp, setRsvp] = useState<Rsvp>(initial ?? emptyRsvp);
    const [dragging, setDragging] = useState(false); // a finger holds the opening (--p inline)
    // Answer signed: the invitation folds shut and turns over to its back (RearPage).
    const [finale, setFinale] = useState(initial !== null);
    // Once turned over, the back lies flat and grows to full page size: crisp text
    // (a scaled, 3D-turned layer blurs) and readable. A timer, not transitionend,
    // so it also happens with reduced motion.
    const [turned, setTurned] = useState(initial !== null);
    const reopen = () => {
        setTurned(false); // shrink back onto the card first, then turn it over
        setTimeout(() => (setFinale(false), setRound((n) => n + 1)), 800);
    };
    // Bumped on reopening, so the last page mounts fresh (unsigned) for a new answer.
    const [round, setRound] = useState(0);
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
            const bottom = topIn(footer);
            const h = panel.offsetHeight;
            const k = Math.min(K_MAX, (bottom - top) / h);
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
        if (!open || ready || dragging) return;
        if (matchMedia("(prefers-reduced-motion: reduce)").matches) return setReady(true);
        // Safety net: if the transitionend of --p never arrives (some in-app
        // browsers drop it), pages would stay 3D, unclipped and untouchable.
        const t = setTimeout(() => setReady(true), 3000);
        return () => clearTimeout(t);
    }, [open, ready, dragging]);

    // A wheel / trackpad gesture opens it; the button covers keyboard and click.
    useEffect(() => {
        if (open || finale) return;
        const onWheel = (e: WheelEvent) => Math.abs(e.deltaX) + Math.abs(e.deltaY) > 10 && setOpen(true);
        addEventListener("wheel", onWheel);
        return () => removeEventListener("wheel", onWheel);
    }, [open, finale]);

    // Dragging leftwards anywhere on the closed screen opens the invitation as far
    // as the finger has gone (--p, see the CSS); letting go finishes the move one
    // way or the other. A tap without movement opens it too (stage onClick).
    const drag = useRef<{ x: number; width: number; p: number; moved: boolean } | null>(null);
    const dragged = useRef(false); // swallows the click that follows a drag

    const onPointerDown = (e: PointerEvent<HTMLElement>) => {
        if (open || finale || !e.isPrimary) return;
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
    // On page 1, a swipe to the right folds the invitation back up, following the
    // finger the same way. Touch events, not pointer events: the strip is a native
    // scroller, and a pan it claims would cancel the pointer stream.
    useEffect(() => {
        if (!open) return;
        const main = mainRef.current!;
        const strip = main.querySelector<HTMLElement>(`.${styles.strip}`)!;
        let start: { x: number; y: number; width: number } | null = null;
        let p = -1; // -1: not (yet) closing

        const begin = (x: number, y: number) => {
            p = -1;
            // Only unfolded and with page 1 in view (the strip scrolled to its start).
            const onFirst = main.hasAttribute("data-ready") && strip.scrollLeft < 4;
            start = onFirst ? { x, y, width: main.querySelector(`.${styles.cover}`)!.getBoundingClientRect().width } : null;
        };
        const move = (x: number, y: number, e: Event) => {
            if (!start) return;
            const dx = x - start.x;
            const dy = y - start.y;
            if (p < 0) {
                if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return;
                // Anything but a rightward swipe stays a normal scroll.
                if (dx <= 0 || Math.abs(dx) < Math.abs(dy) * 1.2) return void (start = null);
                dragged.current = true;
                getSelection()?.removeAllRanges(); // else the next mouse drag grabs the selected text
                setReady(false);
                setDragging(true);
            }
            if (e.cancelable) e.preventDefault();
            p = 0.45 * Math.min(1, Math.max(0, 1 - dx / start.width));
            main.style.setProperty("--p", String(p));
        };
        const end = () => {
            if (start && p >= 0) {
                setDragging(false);
                if (p < 0.45 - DRAG_OPEN) setOpen(false); // else it springs back open
            }
            start = null;
        };

        const onTouchStart = (e: TouchEvent) => begin(e.touches[0].clientX, e.touches[0].clientY);
        const onTouchMove = (e: TouchEvent) => move(e.touches[0].clientX, e.touches[0].clientY, e);
        const onMouseDown = (e: globalThis.PointerEvent) => e.pointerType === "mouse" && begin(e.clientX, e.clientY);
        const onMouseMove = (e: globalThis.PointerEvent) => e.pointerType === "mouse" && move(e.clientX, e.clientY, e);
        strip.addEventListener("touchstart", onTouchStart, { passive: true });
        strip.addEventListener("pointerdown", onMouseDown);
        addEventListener("touchmove", onTouchMove, { passive: false });
        addEventListener("pointermove", onMouseMove);
        addEventListener("touchend", end);
        addEventListener("touchcancel", end);
        addEventListener("pointerup", end);
        return () => {
            strip.removeEventListener("touchstart", onTouchStart);
            strip.removeEventListener("pointerdown", onMouseDown);
            removeEventListener("touchmove", onTouchMove);
            removeEventListener("pointermove", onMouseMove);
            removeEventListener("touchend", end);
            removeEventListener("touchcancel", end);
            removeEventListener("pointerup", end);
        };
    }, [open]);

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

    // After signing: let the pen finish, glide the camera back to page 1, then fold
    // the invitation shut; the CSS turns it over once folded (data-finale).
    const finish = () =>
        setTimeout(() => {
            goTo(1);
            const strip = mainRef.current!.querySelector<HTMLElement>(`.${styles.strip}`)!;
            const t0 = performance.now();
            const close = () => {
                if (strip.scrollLeft > 2 && performance.now() - t0 < 1500) return void requestAnimationFrame(close);
                setReady(false);
                setOpen(false);
                setFinale(true);
                setTimeout(() => setTurned(true), 3600); // fold 2.2 s, then the 1.4 s turn
            };
            requestAnimationFrame(close);
        }, 1900);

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
            <DeclinePage key={round} rsvp={rsvp} setRsvp={setRsvp} onDone={finish} />
        ) : (
            <SummaryPage key={round} rsvp={rsvp} setRsvp={setRsvp} edit={{ attendance: () => goTo(4), diet: () => goTo(5), kids: () => goTo(6) }}
                onDone={finish}
            />
        );

    return (
        <main
            ref={mainRef}
            className={styles.page}
            data-open={open || undefined}
            data-ready={ready || undefined}
            data-dragging={dragging || undefined}
            data-finale={finale || undefined}
            data-turned={turned || undefined}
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

            <div className={styles.stage} onClick={() => !dragged.current && !finale && setOpen(true)}>
                <div className={styles.strip} style={{ "--n": PANELS } as CSSProperties} inert={!open && !finale}>
                    <Panel i={1} pages={pages} rear={
                            // inert until shown; data-seen lets its lines haze in as it turns over (--lag)
                            <div className={`${styles.content} ${styles.rear}`} data-seen={finale || undefined} inert={!finale}>
                                <RearPage attending={rsvp.attending === true} onReopen={reopen} />
                            </div>
                        }
                    />
                </div>
            </div>

            <footer className={styles.footer} aria-hidden={open}>
                <div className={styles.tag}>
                    <img className={styles.tagRings} src={inviteRings} alt="" />
                    <p className={styles.invite}>{content.cover.invite}</p>
                    <p className={styles.when}>{content.cover.when}</p>
                </div>
                {/* Visible only on keyboard focus; touch and mouse users swipe or click the card. */}
                <button className={styles.srOnly} onClick={() => setOpen(true)} tabIndex={open ? -1 : 0}>
                    Otvoriť pozvánku
                </button>
            </footer>
        </main>
    );
}

// Accordion page `i` (1 = page 2, the one the cover is hinged to).
function Panel({ i, pages, rear }: { i: number; pages: ReactNode[]; rear: ReactNode }) {
    return (
        <div
            className={styles.panel}
            // --s: fold direction, alternating like an accordion (page 3 folds back, page 4 forward, ...)
            style={{ "--i": i, "--s": i % 2 ? -1 : 1 } as CSSProperties}
        >
            {/* Page 2's back is the back of the folded invitation. */}
            <Faces
                n={i + 1}
                front={pages[i]}
                back={
                    i === 1 && (
                        <>
                            <Wash n={2} />
                            <Frame />
                            {rear}
                        </>
                    )
                }
            />
            {i === 1 && (
                <div className={`${styles.panel} ${styles.cover}`}>
                    <Faces n={1} front={pages[0]} back={
                            <>
                                <img className={styles.coverArt} src={coverFront} alt="" />
                                {/* Swipe hint on the closed card; goes with the cover as it opens. */}
                                <img className={styles.finger} src={finger} alt="" />
                            </>
                        } />
                </div>
            )}
            {i < PANELS - 1 && <Panel i={i + 1} pages={pages} rear={rear} />}
        </div>
    );
}

const WASHES = [wash1, wash2, wash3];

// Two pale blue watercolour washes per page, as on the printed cover: diagonal
// corners, alternating page to page, each slowly breathing so its edge shifts.
function Wash({ n }: { n: number }) {
    return (
        <div className={styles.wash} data-flip={n % 2 === 0 || undefined} aria-hidden="true">
            <i style={{ backgroundImage: `url(${WASHES[n % 3]})` }} />
            <i style={{ backgroundImage: `url(${WASHES[(n + 1) % 3]})` }} />
        </div>
    );
}

function Faces({ n, front, back }: { n: number; front?: ReactNode; back?: ReactNode }) {
    return (
        <>
            <section className={styles.front} aria-label={`Strana ${n}`}>
                <Wash n={n} />
                <Frame />
                <span className={styles.seal}>
                    <img className={styles.rings} src={rings} alt="" />
                    <img className={styles.letters} src={letters} alt="" />
                </span>
                {front && <Content>{front}</Content>}
            </section>
            <div className={styles.back} aria-hidden={!back || undefined}>
                {back}
            </div>
        </>
    );
}

// A page's scrolling content, with a "scroll down" hint at the bottom of the
// card while there is more below (it watches scrolling and the content's size,
// which changes as answers open new questions).
function Content({ children }: { children: ReactNode }) {
    const ref = useRef<HTMLDivElement>(null);
    const [more, setMore] = useState(false);
    useEffect(() => {
        const el = ref.current!;
        const check = () => setMore(el.scrollHeight - el.scrollTop - el.clientHeight > 40);
        const ro = new ResizeObserver(check);
        ro.observe(el);
        ro.observe(el.firstElementChild!);
        el.addEventListener("scroll", check, { passive: true });
        return () => (ro.disconnect(), el.removeEventListener("scroll", check));
    }, []);
    return (
        <>
            <div ref={ref} className={styles.content}>
                {children}
            </div>
            <button
                type="button"
                className={styles.more}
                data-shown={more || undefined}
                tabIndex={-1}
                aria-hidden="true"
                onClick={() => ref.current!.scrollBy({ top: ref.current!.clientHeight * 0.7, behavior: "smooth" })}
            >
                Posuňte nižšie
                <svg viewBox="0 0 24 24" width="18" height="18">
                    <path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
            </button>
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
