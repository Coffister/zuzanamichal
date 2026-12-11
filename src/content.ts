// PLACEHOLDER content. Zuzana & Michal will send the final texts; only this file changes.
export const content = {
    date: "2027-06-12T16:00:00+02:00",

    venue: {
        name: "Statok pri jazere",
        address: "Lúčna 12, 900 01 Modra",
        mapUrl: "https://www.google.com/maps/search/?api=1&query=Modra",
    },

    wedding: {
        title: "Svadba",
        intro: "Bude to neformálna, priateľská svadba. Žiadne prísne pravidlá, len dobrí ľudia, jedlo a tanec. Oblečte sa tak, aby vám bolo pohodlne.",
        time: "16:00",
        transport: "Ak nemáte ako prísť alebo sa vrátiť domov, radi vám zariadime odvoz. Stačí nám dať vedieť.",
    },
    decline: {
        title: "Budete nám chýbať",
        text: "Je nám ľúto, že to nevyjde. Ak nám chcete niečo odkázať, napíšte nám pár slov.",
        thanks: "Ďakujeme, že ste nám dali vedieť.",
    },
} as const;

export const dateLabel = new Intl.DateTimeFormat("sk-SK", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
}).format(new Date(content.date));
