"use client";

import * as React from "react";
import type { HiringRole } from "@/lib/hiring-lens";

interface HiringLensContextValue {
  activeRole: HiringRole | null;
  setActiveRole: (role: HiringRole | null) => void;
}

const HiringLensContext = React.createContext<HiringLensContextValue | null>(
  null
);

export function HiringLensProvider({
  initialRole,
  children,
}: {
  initialRole: HiringRole | null;
  children: React.ReactNode;
}) {
  const [activeRole, setActiveRoleState] = React.useState<HiringRole | null>(
    initialRole
  );

  const setActiveRole = React.useCallback((role: HiringRole | null) => {
    setActiveRoleState(role);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      if (role) {
        url.searchParams.set("role", role);
      } else {
        url.searchParams.delete("role");
      }
      window.history.replaceState(null, "", url.pathname + url.search + url.hash);
    }
  }, []);

  const value = React.useMemo(
    () => ({ activeRole, setActiveRole }),
    [activeRole, setActiveRole]
  );

  return (
    <HiringLensContext.Provider value={value}>
      {children}
    </HiringLensContext.Provider>
  );
}

export function useOptionalHiringLens() {
  return React.useContext(HiringLensContext);
}
