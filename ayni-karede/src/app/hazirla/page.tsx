import { Live } from "@/components/booth/Live";
import { connection } from "next/server";
import { Studio } from "@/components/booth/Studio";
export default async function Page() {
  await connection();
  if (process.env.BOOTH_MODE === "live")
    return (
      <Live publicBooth={process.env.BOOTH_ACCESS === "public"} role="owner" />
    );
  if (
    process.env.NODE_ENV === "development" &&
    process.env.BOOTH_MODE === "demo"
  )
    return <Studio />;
  return <p>Fotokabin şu an kapalı.</p>;
}
