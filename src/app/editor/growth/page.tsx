import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { isOwnerSessionValid } from "@/lib/storefront-config";
import GrowthClient from "./GrowthClient";

export default async function GrowthPage() {
  const cookieStore = await cookies();
  if (!isOwnerSessionValid(cookieStore.get("lisa_owner_session")?.value)) {
    redirect("/editor");
  }

  return <GrowthClient />;
}
