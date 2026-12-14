import { Link } from "react-router";
import { useRootContext } from "@/app/root-context";

// Stub until BUILD_PLAN Phase 3 (bag lines, removal, checkout hand-off).
export default function BagPage() {
  const { bagCount } = useRootContext();
  return (
    <main className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-start justify-center gap-4 px-6 py-24">
      <title>Bag · Roar &amp; Ridge</title>
      <h1 className="text-4xl font-semibold tracking-tight">Your bag</h1>
      <p className="text-muted-foreground">
        {bagCount === 0 ? "Nothing reserved yet." : `${bagCount} ${bagCount === 1 ? "piece" : "pieces"} reserved.`}
      </p>
      <Link to="/" className="border-b border-foreground pb-0.5 text-sm font-medium">
        Continue the ascent
      </Link>
    </main>
  );
}
