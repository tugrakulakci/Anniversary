import "@fontsource-variable/inter";
import "@fontsource/barlow-condensed/700.css";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/cormorant-garamond/500-italic.css";
import "./globals.css";
export const metadata = {
  title: "Duet",
  robots: { index: false, follow: false },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr">
      <body>
        <main className="min-h-svh flex flex-col justify-center items-center text-center px-4 py-8">
          {children}
        </main>
      </body>
    </html>
  );
}
