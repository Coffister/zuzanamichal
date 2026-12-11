// PLACEHOLDER content. Zuzana & Michal will send the final texts; only this file changes.
export const content = {
    date: "2027-07-24T16:00:00+02:00",
    end: "2027-07-25T02:00:00+02:00", // only for the calendar entry; placeholder

    venue: {
        name: "Vinum Vivo Nevidzany",
        mapUrl: "https://www.google.com/maps/search/?api=1&query=Vinum+Vivo+Nevidzany",
    },

    wedding: {
        title: "Milí svadobčania",
        intro: [
            "Náš veľký deň sa už blíži a my sa nevieme dočkať, kedy ho oslávime spolu s vami!",
            "Pripravili sme pre vás pár informácií, aby ste si ho mohli užiť bez starostí.",
        ],
        whenIntro: "Tento jedinečný moment bude",
        day: "v sobotu, 24.7.2027",
        time: "od 16:00",
        venueIntro: "v krásnych vinárskych priestoroch",
        dressCode: "Nejdeme sa hrať na formality a tento deň si chceme užiť, preto sa oblečte pohodlne, športovo-elegantne.",
    },
    // PLACEHOLDER until the couple sends the menu.
    food: {
        title: "Občerstvenie",
        intro: "Hladní ani smädní neodídete. Tešiť sa môžete na:",
        // icon: an image from src/assets (import it here); without one a placeholder circle shows
        menu: [
            { label: "Slávnostná večera" },
            { label: "Sladký stôl a torta" },
            { label: "Polnočné občerstvenie" },
            { label: "Víno z vinárstva" },
        ] as { label: string; icon?: string }[],
        question: "Má niekto z vás obmedzenia v strave?",
        privacy: "Údaje o strave použijeme len na prípravu jedla a po svadbe ich vymažeme.",
    },
    decline: {
        title: "Budete nám chýbať",
        text: "Je nám ľúto, že to nevyjde. Ak nám chcete niečo odkázať, napíšte nám pár slov.",
        thanks: "Ďakujeme, že ste nám dali vedieť.",
    },
} as const;
