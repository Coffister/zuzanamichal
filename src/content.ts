
import foodPasta from "@/assets/food-pasta.webp";
import foodPizza from "@/assets/food-pizza.webp";
import foodSalad from "@/assets/food-salad.webp";
import foodStreet from "@/assets/food-street.webp";
import foodTraditional from "@/assets/food-traditional.webp";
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
    food: {
        title: "Občerstvenie",
        intro: "Kuchári budú všetko pripravovať a servírovať priamo pred vami. Tešiť sa môžete na:",
        // wide: spans both columns (the highlight)
        menu: [
            { label: "Cestoviny", icon: foodPasta, detail: "4 druhy cestovín a 4 omáčky" },
            { label: "Tradičná kuchyňa", icon: foodTraditional, detail: "rezne, steaky, mäso, zemiaky, ryža a grilovaná zelenina" },
            { label: "Street food", icon: foodStreet, detail: "mini burgery, wrapy, hot dogy a hranolky" },
            { label: "Šaláty", icon: foodSalad, detail: "10 šalátov s dresingami" },
            { label: "Vlastná pizza", icon: foodPizza, detail: "upečte si ju sami v peci na drevo", wide: true },
        ] as { label: string; icon: string; detail: string; wide?: boolean }[],
    },
    diet: {
        title: "Stravovanie",
        intro: "Aby si každý pochutnal, dajte nám vedieť, čo nesmiete.",
        question: "Má niekto z vás obmedzenia v strave?",
        privacy: "Údaje o strave použijeme len na prípravu jedla a po svadbe ich vymažeme.",
    },
    // PLACEHOLDER pages until their content is decided.
    comfort: {
        title: "Pohoda",
        text: "Ubytovanie, odvoz a všetko, čo vám deň uľahčí, sem čoskoro doplníme.",
    },
    kids: {
        title: "Idem s deťmi",
        text: "Tu nám čoskoro napíšete mená a vek detí, aby sme pre ne pripravili jedlo aj zábavu.",
    },
    decline: {
        title: "Budete nám chýbať",
        text: "Je nám ľúto, že to nevyjde. Ak nám chcete niečo odkázať, napíšte nám pár slov.",
        thanks: "Ďakujeme, že ste nám dali vedieť.",
    },
} as const;
