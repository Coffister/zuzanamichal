// PLACEHOLDER content. Zuzana & Michal will send final texts; only this file changes.
export const content = {
    couple: { bride: "Zuzana", groom: "Michal" },

    // TODO: real date. Drives the countdown and the calendar export.
    date: "2027-06-12T16:00:00+02:00",
    endDate: "2027-06-13T02:00:00+02:00",
    rsvpDeadline: "2027-05-01",

    venue: {
        name: "Statok pri jazere",
        address: "Lúčna 12, 900 01 Modra",
        mapUrl: "https://maps.google.com/?q=Modra",
    },

    tabs: {
        wedding: {
            label: "Svadba",
            intro: "Tešíme sa, že tento deň oslávite s nami.",
            dressCode: "Pohodlne, športovo elegantne. Opätky nechajte doma, budeme na tráve.",
            program: [
                { time: "16:00", title: "Obrad v záhrade" },
                { time: "17:00", title: "Gratulácie a prípitok" },
                { time: "18:00", title: "Večera" },
                { time: "20:00", title: "Prvý tanec" },
                { time: "24:00", title: "Polnočné prekvapenie" },
            ],
        },

        food: {
            label: "Občerstvenie",
            courses: [
                { form: "Servírované", items: ["Hovädzí vývar", "Kuracie supreme, zemiakové pyré"] },
                { form: "Raut", items: ["Grilovaná zelenina", "Studená misa", "Šaláty"] },
                { form: "Sladký bar", items: ["Svadobná torta", "Koláčiky od babky"] },
                { form: "Polnočné jedlo", items: ["Guláš"] },
            ],
            drinks: {
                alcoholic: ["Víno z Modry", "Pivo", "Prosecco", "Domáca slivovica"],
                nonAlcoholic: ["Limonády", "Džúsy", "Káva a čaj", "Voda"],
            },
        },

        fun: {
            label: "Pohoda",
            activities: [
                { time: "19:00", title: "Svadobné kasíno", text: "Ruleta o drobné ceny, žetóny dostanete pri vstupe." },
                { time: "20:30", title: "Pánsky kútik", text: "Whisky, cigary a futbal na plátne." },
                { time: "20:30", title: "Dámsky kútik", text: "Fotokútik, prosecco a nechtové štúdio." },
            ],
        },

        kids: {
            label: "Idem s deťmi",
            text: "Deti sú vítané. Od 17:00 do 22:00 sa o ne postarajú animátori.",
            highlights: ["Animátori a maskoti", "Skákacie hrady", "Maľovanie na tvár", "Detské menu"],
        },
    },
} as const;

export type TabId = keyof typeof content.tabs;
