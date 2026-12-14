import { isRouteErrorResponse, Link, useRouteError } from "react-router";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-start justify-center gap-4 px-6 py-24">
      <title>Off the map · Roar &amp; Ridge</title>
      <p className="text-xs uppercase tracking-[0.2em] text-ink-muted">404</p>
      <h1 className="font-display text-4xl font-semibold tracking-tight">Off the map.</h1>
      <p className="text-ink-muted">There is no trail here.</p>
      <Link to="/" className="border-b border-ink pb-0.5 text-sm font-medium">
        Return to base camp
      </Link>
    </main>
  );
}

export function RouteError() {
  const error = useRouteError();
  if (isRouteErrorResponse(error) && error.status === 404) return <NotFound />;
  return (
    <main className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-start justify-center gap-4 px-6 py-24">
      <h1 className="font-display text-3xl font-semibold tracking-tight">The path is blocked.</h1>
      <p className="text-ink-muted">Something went wrong loading this page.</p>
      <button
        type="button"
        onClick={() => window.location.reload()}
        className="border-b border-ink pb-0.5 text-sm font-medium"
      >
        Try again
      </button>
    </main>
  );
}
