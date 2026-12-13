import { content } from "@/content";

const { venue } = content;

// .ics as a data URL: phones offer to add it to the calendar, no backend needed.
const icsDate = (iso: string) => new Date(iso).toISOString().replace(/[-:]|\.\d{3}/g, "");
const icsText = (text: string) => text.replace(/([,;\\])/g, "\\$1");
const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Zuzana a Michal//Svadba//SK",
    "BEGIN:VEVENT",
    `UID:svadba-${icsDate(content.date)}@zuzanamichal`,
    `DTSTAMP:${icsDate(content.date)}`,
    `DTSTART:${icsDate(content.date)}`,
    `DTEND:${icsDate(content.end)}`,
    `SUMMARY:${icsText("Svadba Zuzana & Michal")}`,
    `LOCATION:${icsText(venue.name)}`,
    "END:VEVENT",
    "END:VCALENDAR",
].join("\r\n");
export const icsUrl = `data:text/calendar;charset=utf-8,${encodeURIComponent(ics)}`;

// Whole days until the wedding, and the Slovak word that goes after the number.
export const daysLeft = () => Math.max(0, Math.ceil((new Date(content.date).getTime() - Date.now()) / 864e5));
export const daysWord = (n: number) => (n === 1 ? "deň" : n >= 2 && n <= 4 ? "dni" : "dní");
