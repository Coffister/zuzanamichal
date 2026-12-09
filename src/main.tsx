import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
// Placeholder Google Fonts (web licence OK), self-hosted incl. latin-ext for Slovak.
// Swap for the invitation's real fonts once taken from the source file.
import "@fontsource-variable/cormorant-garamond";
import "@fontsource-variable/lora";
import "@fontsource/great-vibes";
import "./styles/reset.css";
import "./ui/foundation/tokens.css";
import "./styles/globals.css";
import App from "./App";

createRoot(document.getElementById("root")!).render(
    <StrictMode>
        <App />
    </StrictMode>,
);
