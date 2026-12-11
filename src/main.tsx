import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
// The invitation's fonts (Google Fonts, web licence OK), self-hosted incl. latin-ext for Slovak.
import "@fontsource/imperial-script";
import "@fontsource/gabriela";
import "@fontsource/gloock"; // the time on the Svadba page
import "./styles/reset.css";
import "./ui/foundation/tokens.css";
import "./styles/globals.css";
import App from "./App";

createRoot(document.getElementById("root")!).render(
    <StrictMode>
        <App />
    </StrictMode>,
);
