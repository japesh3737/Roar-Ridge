import { Link, useNavigate, useSearchParams } from "react-router";
import { AuthUI } from "@/components/ui/auth-ui";
import { safeRedirectTarget, setAuthenticated } from "@/state/auth";

/**
 * Full-viewport editorial authentication route (/login).
 * Redirects back to the requested product preview or vault after authentication.
 */
export default function LoginPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectTarget = safeRedirectTarget(searchParams.get("redirect"));

  const handleAuthenticated = () => {
    setAuthenticated(true);
    navigate(redirectTarget, { replace: true });
  };

  return (
    <div data-auth-theme="" className="relative min-h-screen bg-background text-foreground">
      <div className="px-6 pt-6 sm:px-10 md:absolute md:left-12 md:top-8 md:z-20 md:p-0 lg:left-16">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground transition-colors hover:text-foreground"
        >
          <span aria-hidden="true">←</span>
          Roar &amp; Ridge
        </Link>
      </div>
      <AuthUI onAuthenticated={handleAuthenticated} />
    </div>
  );
}
