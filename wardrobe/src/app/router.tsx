import { createBrowserRouter } from "react-router";
import { routes } from "@/app/routes";

if (typeof window !== "undefined") {
  if ("scrollRestoration" in window.history) {
    window.history.scrollRestoration = "manual";
  }
  const navEntry = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
  if (
    navEntry?.type === "reload" &&
    (window.location.pathname !== "/" || window.location.search !== "" || window.location.hash !== "")
  ) {
    window.history.replaceState(null, "", "/");
  }
  window.scrollTo(0, 0);
}

export const router = createBrowserRouter(routes);
