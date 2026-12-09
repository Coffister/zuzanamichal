import Admin from "@/features/admin/Admin";
import Book from "@/features/invitation/Book";

// Two routes don't need a router.
export default function App() {
    return location.pathname.startsWith("/admin") ? <Admin /> : <Book />;
}
