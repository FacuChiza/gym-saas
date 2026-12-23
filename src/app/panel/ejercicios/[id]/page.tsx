import { ArrowLeft, Dumbbell } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExerciseMedia } from "@/components/exercise-media";
import { buttonClass } from "@/components/ui";
import { getSession } from "@/lib/auth";
import { youtubeEmbed } from "@/lib/exercises";
import { createClient } from "@/lib/supabase/server";
import { MemberPage } from "../../_member/member-page";

export const metadata: Metadata = { title: "Ejercicio" };

export default async function ExercisePage({
  params,
}: PageProps<"/panel/ejercicios/[id]">) {
  const { id } = await params;
  const session = await getSession();
  const supabase = await createClient();
  const { data: e } = await supabase
    .from("exercises")
    .select(
      "id, gym_id, name, muscle_group, equipment, level, instructions, images, video_url",
    )
    .eq("id", id)
    .maybeSingle();
  if (!e) notFound();

  const facts = [
    ["Grupo muscular", e.muscle_group],
    ["Equipo", e.equipment],
    ["Nivel", e.level],
  ].filter((f): f is [string, string] => Boolean(f[1]));
  const embed = youtubeEmbed(e.video_url);

  const body = (
    <div className="mx-auto grid max-w-2xl gap-5">
      <ExerciseMedia
        images={e.images}
        name={e.name}
        className="rounded-3xl border border-border"
      />
      <div>
        <h2 className="text-2xl font-bold">{e.name}</h2>
        <dl className="mt-3 flex flex-wrap gap-2">
          {facts.map(([k, v]) => (
            <div
              key={k}
              className="rounded-full bg-surface px-3 py-1 text-sm shadow-1"
            >
              <dt className="sr-only">{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      </div>
      {e.instructions ? (
        <section className="rounded-3xl bg-surface p-5 shadow-1">
          <h3 className="font-semibold">Cómo se hace</h3>
          <p className="mt-1 text-pretty">{e.instructions}</p>
        </section>
      ) : null}
      {embed ? (
        <iframe
          src={embed}
          title={`Video: ${e.name}`}
          className="aspect-video w-full rounded-3xl border border-border"
          allow="encrypted-media; picture-in-picture"
          allowFullScreen
          loading="lazy"
        />
      ) : e.video_url ? (
        <a
          href={e.video_url}
          target="_blank"
          rel="noreferrer"
          className="text-sm font-medium underline"
        >
          Ver video
        </a>
      ) : null}
    </div>
  );

  if (session.role === "member") {
    return (
      <MemberPage title="Ejercicio" icon={Dumbbell}>
        {body}
      </MemberPage>
    );
  }
  return (
    <div className="grid gap-4">
      <Link
        href="/panel/ejercicios"
        className="inline-flex items-center gap-1 text-sm text-muted hover:text-fg"
      >
        <ArrowLeft aria-hidden className="size-4" /> Ejercicios
      </Link>
      {e.gym_id && (session.role === "owner" || session.role === "trainer") ? (
        <Link
          href={`/panel/ejercicios/${e.id}/editar`}
          className={buttonClass("secondary", "w-fit")}
        >
          Editar
        </Link>
      ) : null}
      {body}
    </div>
  );
}
