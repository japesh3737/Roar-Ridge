import { isRouteErrorResponse, Link, useRouteError } from "react-router";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-start justify-center gap-4 px-6 py-24">
      <title>Off the map · Roar &amp; Ridge</title>
      <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">404</p>
      <h1 className="text-4xl font-semibold tracking-tight">Off the map.</h1>
      <p className="text-muted-foreground">There is no trail here.</p>
      <Link to="/" className="border-b border-foreground pb-0.5 text-sm font-medium">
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
      <h1 className="text-3xl font-semibold tracking-tight">The path is blocked.</h1>
      <p className="text-muted-foreground">Something went wrong loading this page.</p>
      <button
        type="button"
        onClick={() => window.location.reload()}
        className="border-b border-foreground pb-0.5 text-sm font-medium"
      >
        Try again
      </button>
    </main>
  );
}
