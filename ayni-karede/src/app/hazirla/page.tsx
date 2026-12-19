import { Studio } from "@/components/booth/Studio";
export default function Page() {
  if (
    process.env.NODE_ENV === "development" &&
    process.env.BOOTH_MODE === "demo"
  )
    return <Studio />;
  return <p>Fotokabin şu an kapalı.</p>;
}
