/// <reference types="vite/client" />

// page-flip ships no type declarations; only what Book.tsx uses.
declare module "page-flip" {
    export class PageFlip {
        constructor(el: HTMLElement, settings: Record<string, unknown>);
        loadFromHTML(items: HTMLElement[]): void;
        destroy(): void;
    }
}
