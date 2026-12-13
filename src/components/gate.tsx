"use client";
import { usePathname } from "next/navigation";
import { useCore } from "@/lib/store";
import { Loading } from "./ui";

/** Mostra o ecrã de arranque até a sessão e os dados estarem prontos. */
export function Gate({ children }: { children: React.ReactNode }) {
  const { ready, session, profile } = useCore();
  const path = usePathname();
  if (!ready) return <Loading />;
  if (!session && path !== "/login") return <Loading />;
  if (session && !profile?.onboarded && path !== "/onboarding") return <Loading />;
  return <>{children}</>;
}
