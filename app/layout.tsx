import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { LocaleProvider } from "@/lib/i18n/LocaleContext";
import "./globals.css";

const inter = Inter({
  variable: "--font-humanist",
  subsets: ["latin", "cyrillic"],
  weight: ["400", "500", "600", "700"],
});

// Estonian, matching the default interface language (see LocaleProvider —
// first visit is always ET, with a RU/EN switcher).
export const metadata: Metadata = {
  title: "Tervishoiujärjekord",
  description:
    "Tallinna EMOde koormus reaalajas — seisu uuendavad külastajad ja kohapealne personal",
};

// Runs before first paint: if the visitor has explicitly chosen a theme,
// stamp it on <html> so the correct palette is in place immediately and
// there's no light-mode flash. No stored choice → the CSS falls back to
// prefers-color-scheme on its own.
const themeInit = `(function(){try{var t=localStorage.getItem("theme");if(t==="dark"||t==="light")document.documentElement.setAttribute("data-theme",t);}catch(e){}})();`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // suppressHydrationWarning: the pre-paint script below sets data-theme
    // on <html> before React hydrates, which is a deliberate server/client
    // difference on this one element.
    <html
      lang="et"
      className={`${inter.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="h-full flex flex-col">
        <script dangerouslySetInnerHTML={{ __html: themeInit }} />
        <LocaleProvider>{children}</LocaleProvider>
      </body>
    </html>
  );
}
