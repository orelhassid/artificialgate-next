import { redirect } from "next/navigation";
export default function PromptDetailPage({ params }: { params: { id: string } }) {
  redirect(`/builder?id=${params.id}`);
}
