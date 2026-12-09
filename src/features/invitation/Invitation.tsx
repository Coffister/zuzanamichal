import { useState } from "react";
import { content, type TabId } from "@/content";
import { Button, Card, Container, Stack, Text } from "@/ui";
import styles from "./Invitation.module.css";

const tabIds = Object.keys(content.tabs) as TabId[];

const dateLabel = new Intl.DateTimeFormat("sk-SK", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
}).format(new Date(content.date));

// Static skeleton of the guest flow. Phase 3 adds the form into each tab,
// phase 6 replaces the swaps below with the 3D page turn.
export default function Invitation() {
    const [open, setOpen] = useState(false);
    const [tab, setTab] = useState<TabId>("wedding");
    const { bride, groom } = content.couple;

    if (!open) {
        return (
            <Container className={styles.page}>
                <Card className={styles.sheet}>
                    <Stack gap="md" align="center" style={{ textAlign: "center" }}>
                        <Text as="h1" variant="names">
                            {bride} <span className={styles.amp}>&amp;</span> {groom}
                        </Text>
                        <Text variant="body">{dateLabel} · 16:00</Text>
                        <Text variant="body">{content.venue.name}</Text>
                        <Button onClick={() => setOpen(true)}>Otvoriť pozvánku</Button>
                    </Stack>
                </Card>
            </Container>
        );
    }

    return (
        <Container className={styles.page}>
            <div className={styles.open}>
                <nav className={styles.tabs} aria-label="Časti pozvánky">
                    {tabIds.map((id) => (
                        <button
                            key={id}
                            className={styles.tab}
                            aria-current={id === tab ? "page" : undefined}
                            onClick={() => setTab(id)}
                        >
                            {content.tabs[id].label}
                        </button>
                    ))}
                </nav>
                <Card className={styles.sheet}>
                    <Stack gap="md">
                        <Text as="h2" variant="title">{content.tabs[tab].label}</Text>
                        <TabBody id={tab} />
                    </Stack>
                </Card>
            </div>
        </Container>
    );
}

function TabBody({ id }: { id: TabId }) {
    switch (id) {
        case "wedding": {
            const t = content.tabs.wedding;
            return (
                <>
                    <Text as="p">{t.intro}</Text>
                    <ul className={styles.list}>
                        {t.program.map((p) => (
                            <li key={p.time}><Text variant="number">{p.time}</Text> {p.title}</li>
                        ))}
                    </ul>
                    <Text as="p">
                        <a href={content.venue.mapUrl}>{content.venue.address}</a>
                    </Text>
                    <Text as="p"><strong>Dress code:</strong> {t.dressCode}</Text>
                </>
            );
        }
        case "food": {
            const t = content.tabs.food;
            return (
                <>
                    {t.courses.map((c) => (
                        <div key={c.form}>
                            <Text as="h3" variant="label">{c.form}</Text>
                            <Text as="p">{c.items.join(" · ")}</Text>
                        </div>
                    ))}
                    <Text as="h3" variant="label">Nápoje</Text>
                    <Text as="p">{[...t.drinks.alcoholic, ...t.drinks.nonAlcoholic].join(" · ")}</Text>
                </>
            );
        }
        case "fun":
            return content.tabs.fun.activities.map((a) => (
                <div key={a.title}>
                    <Text as="h3" variant="subtitle">{a.time} · {a.title}</Text>
                    <Text as="p">{a.text}</Text>
                </div>
            ));
        case "kids": {
            const t = content.tabs.kids;
            return (
                <>
                    <Text as="p">{t.text}</Text>
                    <ul className={styles.list}>{t.highlights.map((h) => <li key={h}>{h}</li>)}</ul>
                </>
            );
        }
    }
}
