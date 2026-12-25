import { useState } from "react";
import { saveRsvp } from "@/features/rsvp/api";
import type { Rsvp } from "@/features/rsvp/types";

// Signing a last page: save the answer, and only once it is stored let the
// name sign itself and the invitation close (onDone). On failure the button
// stays, with an error under it.
export function useSend(rsvp: Rsvp, setRsvp: (update: (r: Rsvp) => Rsvp) => void, onDone: () => void) {
    const [state, setState] = useState<"idle" | "busy" | "sent" | "failed">("idle");
    const name = rsvp.guests[0].name.trim();
    const send = async () => {
        if (state === "busy") return;
        setState("busy");
        try {
            await saveRsvp({ ...rsvp, signedName: name });
            setRsvp((r) => ({ ...r, signedName: name }));
            setState("sent");
            onDone();
        } catch {
            setState("failed");
        }
    };
    return { name, send, busy: state === "busy", sent: state === "sent", failed: state === "failed" };
}
