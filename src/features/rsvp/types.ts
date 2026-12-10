// Mirrors the `rsvp` table: one row per household, guests as JSON.
export type Diet = "glutenFree" | "lactoseFree" | "vegetarian" | "vegan";

export interface Guest {
    name: string; // empty for children: names are not collected
    isChild: boolean;
    childAge?: number;
    diets: Diet[];
    dietNote: string; // "iné"
}

export interface Rsvp {
    // No "attending" yet: the "neprídem" option is on hold until the couple decides.
    message: string;
    signedName: string;
    guests: Guest[]; // guests[0] is the person filling the form
    consent: boolean; // GDPR: diets are health data
}

export const dietLabels: Record<Diet, string> = {
    glutenFree: "Bezlepkové",
    lactoseFree: "Bezlaktózové",
    vegetarian: "Vegetariánske",
    vegan: "Vegánske",
};

export const newGuest = (isChild = false): Guest => ({ name: "", isChild, diets: [], dietNote: "" });

export const emptyRsvp = (): Rsvp => ({
    message: "",
    signedName: "",
    guests: [newGuest()],
    consent: false,
});
