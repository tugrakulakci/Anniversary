import Link from "next/link";
export default function Home() {
  return (
    <>
      <h1>Aynı Karede</h1>
      {process.env.NODE_ENV === "development" &&
        process.env.BOOTH_MODE === "demo" && (
          <Link href="/hazirla">Provaya başla</Link>
        )}
    </>
  );
}
