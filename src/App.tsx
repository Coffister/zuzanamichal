import Admin from "@/features/admin/Admin";
import Invitation from "@/features/invitation/Invitation";

// Two routes don't need a router.
export default function App() {
    return location.pathname.startsWith("/admin") ? <Admin /> : <Invitation />;
}
