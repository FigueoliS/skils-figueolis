import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { Shell } from "@/components/Shell";

export default async function DashboardPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  return (
    <Shell session={session} title="Dashboard" subtitle={`Olá, ${session.user.name}`}>
      <section className="panel p-5">Conteúdo do painel.</section>
    </Shell>
  );
}
