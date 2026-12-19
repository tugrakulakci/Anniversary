import { Live } from "@/components/booth/Live";
import { connection } from "next/server";
import { Preview } from "@/components/demo/Preview";
export default async function Page() {
  await connection();
  if (process.env.BOOTH_MODE === "live")
    return (
      <Live publicBooth={process.env.BOOTH_ACCESS === "public"} role="guest" />
    );
  if (
    process.env.NODE_ENV === "development" &&
    process.env.BOOTH_MODE === "demo"
  )
    return <Preview />;
  return <p>Bu davet artık açık değil.</p>;
}
