import writeXlsxFile from "write-excel-file/browser";
import { adultsOf, dietList, dietText, fmtDate, kidsOf, type Row } from "./data";

const head = (labels: string[]) => labels.map((value) => ({ value, fontWeight: "bold" as const }));

// Two sheets: households (one row per answer) and guests (one row per person,
// for the caterer's seating and diet list). Loaded only when exporting.
export async function exportXlsx(rows: Row[]) {
    const households = [
        head(["Podpísal(a)", "Účasť", "Dospelí", "Deti", "Strava", "Odkaz", "Súhlas so stravou", "Odoslané", "Zmenené"]),
        ...rows.map((r) => [
            r.signed_name,
            r.attending ? "príde" : "nepríde",
            r.attending ? adultsOf(r).map((g) => g.name.trim()).join(", ") : "",
            r.attending ? kidsOf(r).length : 0,
            r.attending ? dietList(r) : "",
            r.message,
            r.consent ? "áno" : "",
            fmtDate(r.created_at),
            fmtDate(r.updated_at),
        ]),
    ];
    const guests = [
        head(["Meno", "Dospelý / dieťa", "Vek", "Strava", "Domácnosť"]),
        ...rows
            .filter((r) => r.attending)
            .flatMap((r) => {
                let kid = 0;
                return r.guests.map((g) => [
                    g.isChild ? `dieťa ${++kid}` : g.name.trim(),
                    g.isChild ? "dieťa" : "dospelý",
                    g.isChild ? (g.childAge ?? 0) : null,
                    dietText(g),
                    r.signed_name,
                ]);
            }),
    ];
    await writeXlsxFile([
        { sheet: "Domácnosti", data: households, columns: [24, 9, 36, 6, 40, 40, 10, 16, 16].map((width) => ({ width })) },
        { sheet: "Hostia", data: guests, columns: [26, 14, 6, 36, 24].map((width) => ({ width })) },
    ]).toFile(`svadba-odpovede-${new Date().toISOString().slice(0, 10)}.xlsx`);
}
