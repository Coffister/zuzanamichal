import type { ReactNode } from "react";
import { content } from "@/content";
import Block from "./Block";

interface Page {
    title: string;
    tab?: string; // shown as a side tab
    next?: string; // label of the forward button
    body: ReactNode;
}

const { couple, venue, tabs } = content;

const dateLabel = new Intl.DateTimeFormat("sk-SK", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
}).format(new Date(content.date));

export const pages: Page[] = [
    {
        title: "Pozvánka",
        next: "Otvoriť pozvánku",
        body: (
            <div style={{ margin: "auto 0", textAlign: "center", display: "grid", gap: 16 }}>
                <h1>{couple.bride} &amp; {couple.groom}</h1>
                <p>{dateLabel} · 16:00</p>
                <p>{venue.name}</p>
            </div>
        ),
    },
    {
        title: tabs.wedding.label,
        tab: tabs.wedding.label,
        body: (
            <>
                <h2>{tabs.wedding.label}</h2>
                <p>{tabs.wedding.intro}</p>
                <ul>{tabs.wedding.program.map((p) => <li key={p.time}>{p.time} – {p.title}</li>)}</ul>
                <p>{venue.name}, {venue.address}</p>
                <Block title="Mapa" fields={["Vložená mapa miesta"]} />
                <p>Dress code: {tabs.wedding.dressCode}</p>
                <Block
                    title="Formulár: účasť"
                    fields={["Meno", "Prídem / neprídem", "+ Pridať sprievod (meno)", "Poznámka pre pár"]}
                />
            </>
        ),
    },
    {
        title: tabs.food.label,
        tab: tabs.food.label,
        body: (
            <>
                <h2>{tabs.food.label}</h2>
                {tabs.food.courses.map((c) => (
                    <p key={c.form}><strong>{c.form}:</strong> {c.items.join(", ")}</p>
                ))}
                <p><strong>Alko:</strong> {tabs.food.drinks.alcoholic.join(", ")}</p>
                <p><strong>Nealko:</strong> {tabs.food.drinks.nonAlcoholic.join(", ")}</p>
                <Block
                    title="Formulár: strava (pre každú osobu zvlášť)"
                    fields={["Bezlepkové", "Bezlaktózové", "Vegetariánske", "Vegánske", "Iné (text)"]}
                />
            </>
        ),
    },
    {
        title: tabs.fun.label,
        tab: tabs.fun.label,
        body: (
            <>
                <h2>{tabs.fun.label}</h2>
                {tabs.fun.activities.map((a) => (
                    <Block key={a.title} title={`${a.time} · ${a.title}`} fields={[a.text]} />
                ))}
            </>
        ),
    },
    {
        title: tabs.kids.label,
        tab: tabs.kids.label,
        body: (
            <>
                <h2>{tabs.kids.label}</h2>
                <p>{tabs.kids.text}</p>
                <ul>{tabs.kids.highlights.map((h) => <li key={h}>{h}</li>)}</ul>
                <Block
                    title="Formulár: deti"
                    fields={["Počet detí", "Vek každého dieťaťa", "Diétne obmedzenia detí"]}
                />
            </>
        ),
    },
    {
        title: "Súhrn",
        next: "Potvrdiť",
        body: (
            <>
                <h2>Súhrn</h2>
                <Block title="Prehľad odpovede" fields={["Účasť a osoby", "Strava", "Deti", "Poznámka"]} />
                <Block title="Súhlas" fields={["Súhlas so spracovaním údajov o strave"]} />
                <Block title="Podpis" fields={["Meno hosťa vykreslené script fontom"]} />
            </>
        ),
    },
    {
        title: "Ďakujeme",
        body: (
            <>
                <h2>Ďakujeme</h2>
                <Block title="Odpočet do svadby" fields={["dni · hodiny · minúty"]} />
                <Block title="Pridať do kalendára" fields={["Google Calendar", ".ics (iPhone / Outlook)"]} />
                <Block title="Úprava odpovede" fields={["Odkaz na úpravu"]} />
            </>
        ),
    },
];
