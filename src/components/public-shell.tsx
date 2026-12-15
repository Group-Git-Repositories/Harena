import { useSuspenseQuery } from "@tanstack/react-query";
import type { ReactNode } from "react";

import { PublicHeader } from "@/components/public-header";
import { PublicFooter } from "@/components/public-footer";
import { publicContentQuery } from "@/lib/public-content.functions";

export function PublicShell({ children, overHero = false }: { children: ReactNode; overHero?: boolean }) {
  const { data } = useSuspenseQuery(publicContentQuery);
  return (
    <div className="min-h-screen overflow-x-clip bg-background">
      <PublicHeader overHero={overHero} />
      {children}
      <PublicFooter settings={data.settings} />
    </div>
  );
}
