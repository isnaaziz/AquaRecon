import { redirect } from "next/navigation";
import { requireEditor } from "@/lib/auth";

export default async function MasterIndexPage() {
  await requireEditor();
  redirect("/master/farms");
}
