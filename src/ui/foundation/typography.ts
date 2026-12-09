// Single source of truth is tokens.css; these only map variants to its variables.
export const typography = {
    names: {
        fontFamily: "var(--font-script)",
        fontSize: "var(--font-size-names)",
        color: "var(--color-lavender)",
        lineHeight: 1.1,
    },
    title: {
        fontFamily: "var(--font-display)",
        fontSize: "var(--font-size-title)",
        fontWeight: 500,
        lineHeight: 1.15,
    },
    subtitle: {
        fontFamily: "var(--font-display)",
        fontSize: "var(--font-size-subtitle)",
        fontWeight: 500,
        lineHeight: 1.3,
    },
    number: {
        fontFamily: "var(--font-display)",
        fontSize: "var(--font-size-number)",
        fontWeight: 600,
        color: "var(--color-lavender)",
        lineHeight: 1,
    },
    body: {
        fontFamily: "var(--font-body)",
        fontSize: "var(--font-size-body)",
        lineHeight: 1.6,
    },
    caption: {
        fontFamily: "var(--font-body)",
        fontSize: "var(--font-size-caption)",
        lineHeight: 1.4,
    },
    label: {
        fontFamily: "var(--font-body)",
        fontSize: "var(--font-size-caption)",
        fontWeight: 600,
        letterSpacing: "0.12em",
        textTransform: "uppercase",
        lineHeight: 1.2,
    },
} as const;

export type Typography = keyof typeof typography;
