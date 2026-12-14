import { useOutletContext } from "react-router";

export interface RootOutletContext {
  /** Adds a variant through the commerce API. Only vault views call this. */
  addToBag: (variantId: string) => Promise<void>;
  bagCount: number;
}

// shortcut: bag count lives in RootLayout until BagProvider (BUILD_PLAN Phase 3 task 7).
export function useRootContext() {
  return useOutletContext<RootOutletContext>();
}
