import { Preview } from "@/components/gift/Preview";
export default function Page() {
  if (
    process.env.NODE_ENV === "development" &&
    process.env.BOOTH_MODE === "demo"
  )
    return <Preview />;
  return <p>Bu davet artık açık değil.</p>;
}
