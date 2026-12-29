import "../globals.css";
import type { Metadata, Viewport } from "next";
import { onest } from "@/lib/fonts";

export const metadata: Metadata = {
  title: "Personali leht",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { viewportFit: "cover" };

/** Pages for the hospital: Estonian, no public navigation. */
export default function DeskLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="et" className={onest.variable}>
      <body>{children}</body>
    </html>
  );
}
