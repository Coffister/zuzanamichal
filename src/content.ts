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
        intro: "Budeme radi, ak tento deň oslávite s nami.",
        program: [
            { time: "16:00", title: "Obrad v záhrade" },
            { time: "17:00", title: "Gratulácie a prípitok" },
            { time: "18:00", title: "Večera" },
            { time: "20:00", title: "Prvý tanec" },
            { time: "24:00", title: "Polnočné prekvapenie" },
        ],
        dressCode: "Pohodlne, športovo elegantne. Opätky nechajte doma, budeme na tráve.",
    },
} as const;

export const dateLabel = new Intl.DateTimeFormat("sk-SK", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
}).format(new Date(content.date));
