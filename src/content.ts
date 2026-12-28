
import comfortCasino from "@/assets/comfort-casino.webp";
import comfortDarts from "@/assets/comfort-darts.webp";
import comfortPhoto from "@/assets/comfort-photo.webp";
import comfortGents from "@/assets/comfort-gents.webp";
import comfortLadies from "@/assets/comfort-ladies.webp";
import kidsAnimators from "@/assets/kids-animators.webp";
import kidsCinema from "@/assets/kids-cinema.webp";
import kidsCastle from "@/assets/kids-castle.webp";
import kidsFacepaint from "@/assets/kids-facepaint.webp";
import kidsMascots from "@/assets/kids-mascots.webp";
import foodBarman from "@/assets/food-barman.webp";
import foodCandy from "@/assets/food-candy.webp";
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

    // Under the closed invitation on the first screen.
    cover: {
        invite: "Pozývame Vás",
        when: "na našu svadbu",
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
        // Getting there: few parking places, buses for everyone else.
        travel: {
            title: "Ako sa k nám dostanete",
            parking: "Pre veľký počet áut nie je možné parkovať všetkým. Parkovanie je zabezpečené pre hostí, ktorí prichádzajú z ďaleka a zo zahraničia.",
            busIntro: "Pre ostatných budú pripravené 2 autobusy",
            bus: "s odchodom o 15:00",
            stop: "z parkoviska pri Bille, Nádražný rad, Levice",
            driver: "K dispozícii bude aj šofér.",
            stopMapUrl: "https://www.google.com/maps/search/?api=1&query=Billa+N%C3%A1dra%C5%BEn%C3%BD+rad+Levice",
        },
        dressCode: "Nejdeme sa hrať na formality a tento deň si chceme užiť, preto sa oblečte pohodlne, športovo-elegantne.",
    },
    food: {
        title: "Občerstvenie",
        intro: "Kuchári budú všetko pripravovať a servírovať priamo pred vami. Tešiť sa môžete na:",
        // wide: spans both columns (the highlight). An item without an icon shows without one.
        menu: [
            { label: "Cestoviny", icon: foodPasta, detail: "4 druhy cestovín a 4 druhy omáčok" },
            { label: "Tradičná kuchyňa", icon: foodTraditional, detail: "rezne, steaky, mäso, zemiaky, ryža a grilovaná zelenina" },
            { label: "Streetfood", icon: foodStreet, detail: "mini burgery, hranolky, wrapy a hotdogy" },
            { label: "Šaláty", icon: foodSalad, detail: "rôzne šaláty aj pre tých najnáročnejších gurmánov" },
            { label: "Barman", icon: foodBarman, detail: "miešané drinky celý večer" },
            { label: "Candy bar", icon: foodCandy, detail: "sladkosti pre veľkých aj malých" },
            { label: "Vlastná pizza", icon: foodPizza, detail: "upečte si ju sami v peci na drevo", wide: true },
        ] as { label: string; icon?: string; detail?: string; wide?: boolean }[],
    },
    diet: {
        title: "Stravovanie",
        intro: "Aby si každý pochutnal, dajte nám vedieť, čo nesmiete.",
        question: "Má niekto z vás obmedzenia v strave?",
        privacy: "Údaje o strave použijeme len na prípravu jedla a po svadbe ich vymažeme.",
    },
    // PLACEHOLDER: activities, times and texts are a draft until the couple confirms them.
    comfort: {
        title: "Pohoda",
        intro: "Okrem tanca sme pre vás pripravili miesta na oddych aj spoločenskú zábavu.",
        // Same layout as the food menu; wide: spans both columns.
        activities: [
            { time: "od 19:00", label: "Pánsky kútik", icon: comfortGents, detail: "ochutnávka whisky a rumu, cigary na terase" },
            { time: "od 19:00", label: "Dámsky kútik", icon: comfortLadies, detail: "Aperol, drinky podľa vlastnej chuti a krásna výzdoba" },
            { time: "od 19:00", label: "Šípky", icon: comfortDarts, detail: "turnaj pre odvážnych aj náhodných strelcov" },
            { time: "od 19:00", label: "Fotokútik", icon: comfortPhoto, detail: "rekvizity a fotky na pamiatku" },
            { time: "od 19:00", label: "Svadobné kasíno", icon: comfortCasino, detail: "ruleta a blackjack o žetóny, hrá sa (možno) len pre radosť", wide: true },
        ] as { time: string; label: string; icon?: string; detail: string; wide?: boolean }[],
    },
    // PLACEHOLDER: the kids' programme is a draft until the couple confirms it.
    kids: {
        title: "Idem s deťmi",
        intro: "Aj najmenší si svadbu užijú. Kým sa vy bavíte, o deti sa postarajú animátori.",
        activities: [
            { label: "Animátori", icon: kidsAnimators, detail: "hry a program celé popoludnie" },
            { label: "Maskoti", icon: kidsMascots, detail: "rozprávkové postavičky na fotky aj objatie" },
            { label: "Skákací hrad", icon: kidsCastle, detail: "pre malých aj trochu väčších" },
            { label: "Maľovanie na tvár", icon: kidsFacepaint, detail: "motýle, tigre aj superhrdinovia" },
            { label: "Letné kino", icon: kidsCinema, detail: "rozprávky pod holým nebom", wide: true },
        ] as { label: string; icon?: string; detail: string; wide?: boolean }[],
        question: "Prídete s deťmi?",
        why: "Vek potrebujeme kvôli animátorom a detskému menu. Mená detí netreba.",
    },
    summary: {
        title: "Súhrn",
        intro: "Skontrolujte, či všetko sedí, a potvrďte to podpisom.",
        consent: "Súhlasím, aby ste údaje o strave použili na prípravu jedla. Po svadbe ich vymažeme.",
        confirm: "Potvrdiť a podpísať",
        unanswered: "Najprv nám povedzte, či prídete.",
    },
    // Page 4, when the typed name already has an answer.
    duplicate: {
        title: "Vašu odpoveď už máme",
        text: "Pre toto meno nám už odpoveď prišla, takže nemusíte nič vypĺňať znova. Ak ju chcete zmeniť, otvorte pozvánku na zariadení, kde ste odpovedali, alebo cez odkaz, ktorý ste si skopírovali.",
        notMe: "Nie som to ja, pokračovať",
    },
    // Back of the closed invitation, shown once the answer is sent.
    sendFailed: "Odpoveď sa nepodarilo odoslať. Skontrolujte pripojenie a skúste to znova.",
    rear: {
        title: "Ďakujeme!",
        coming: "Tešíme sa na vás.",
        reopen: "Upraviť odpoveď",
        // the edit link, for changing the answer from another device
        linkIntro: "Odpoveď môžete kedykoľvek zmeniť aj z iného zariadenia cez tento odkaz:",
        copyLink: "Skopírovať odkaz",
        copied: "Skopírované",
    },
    decline: {
        title: "Budete chýbať",
        text: "Je nám ľúto, že to nevyjde. Ak nám chcete niečo odkázať, napíšte nám pár slov.",
        thanks: "Ďakujeme, že ste nám dali vedieť. Budeme na vás myslieť.",
    },
} as const;
