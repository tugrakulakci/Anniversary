import "./globals.css";
export const metadata = {
  title: "Aynı Karede",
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
