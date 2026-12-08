import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState, useRef } from "react";
import { Mic, PhoneOff, Volume2 } from "lucide-react";
import { Shell } from "@/components/Shell";
import { Button } from "@/components/ui/button";
import { Mentor, Mascot } from "@/components/Mentor";
import { Celebrate } from "@/components/Celebrate";
import { useLiveVoice, type LiveEvent } from "@/hooks/use-live-voice";
import { defenseResults, prepareDefense } from "@/lib/defense.functions";
import { examDone, useProgress, update } from "@/lib/progress";
import { saveCurrentProgress } from "@/lib/cloud-sync";
import { z } from "zod";
const resultsQuery = queryOptions({
  queryKey: ["defense-results"],
  queryFn: () => defenseResults(),
});
const reportSchema = z.object({
  complete: z.boolean(),
  correct: z.number(),
  total: z.number(),
  passed: z.boolean(),
  feedback: z.string(),
});
export const Route = createFileRoute("/_authenticated/defesa/$level")({
  loader: ({ context }) => context.queryClient.ensureQueryData(resultsQuery),
  head: ({ params }) => ({
    meta: [
      { title: `Defesa oral · Classe ${params.level} — NanoLingo` },
      { name: "description", content: "Defende por voz o que aprendeste na Classe 1." },
      { property: "og:title", content: `Defesa oral da Classe ${params.level} — NanoLingo` },
      {
        property: "og:description",
        content: "Conversa com a professora, tradução e interpretação por voz.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Defense,
  errorComponent: () => (
    <Shell>
      <p>Não foi possível consultar a defesa. Liga a internet e tenta novamente.</p>
      <Link to="/">Voltar</Link>
    </Shell>
  ),
});
function Defense() {
  const n = Number(Route.useParams().level),
    p = useProgress(),
    router = useRouter();
  const { data: results } = useSuspenseQuery(resultsQuery);
  const prepare = useServerFn(prepareDefense);
  const [ticket, setTicket] = useState<string | undefined>(),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [report, setReport] = useState<z.infer<typeof reportSchema> | null>(null);
  const awarded = useRef(false);
  function onEvent(event: LiveEvent) {
    if (event.type !== "app.defense.result") return;
    const r = reportSchema.safeParse(event["plan"]);
    if (!r.success) return;
    setReport(r.data);
    if (r.data.complete && r.data.passed && !awarded.current) {
      awarded.current = true;
      update((q) => ({
        ...q,
        defensesPassed: [...new Set([...(q.defensesPassed ?? []), 1])],
        xp: q.xp + 100,
      }));
      void router.invalidate();
    }
  }
  const call = useLiveVoice({ ...(ticket ? { ticket } : {}), onEvent });
  const active =
    call.status === "connected" || call.status === "connecting" || call.status === "stopping";
  const previous = results.find((r) => r.level === n);
  const waiting = !!previous?.retry_at && Date.parse(previous.retry_at) > Date.now();
  async function prepareCall() {
    setBusy(true);
    setError("");
    try {
      await saveCurrentProgress();
      const ready = await prepare();
      setTicket(ready.ticket);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Não foi possível preparar a defesa.");
    } finally {
      setBusy(false);
    }
  }
  if (n !== 1)
    return (
      <Shell>
        <p>Esta defesa está disponível somente na Classe 1.</p>
        <Link to="/">Voltar</Link>
      </Shell>
    );
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col bg-background px-5 py-5">
      <audio ref={call.audioRef} autoPlay aria-hidden="true" />
      {report?.complete && call.status === "closed" ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-5 text-center">
          {report.passed ? (
            <Celebrate
              title="Defesa aprovada!"
              stats={[
                { label: "nota", value: `${Math.round((report.correct / report.total) * 100)}%` },
              ]}
            >
              <Link to="/">Próxima classe →</Link>
            </Celebrate>
          ) : (
            <>
              <Mentor crop="half" />
              <h1 className="font-display text-3xl font-bold">Defesa concluída</h1>
              <p>{Math.round((report.correct / report.total) * 100)}%</p>
              <p>{report.feedback}</p>
              <p>
                Revê os temas em que tiveste dificuldades e refaz os exercícios. Podes tentar só a
                defesa daqui a duas horas; o exame continua aprovado.
              </p>
              <Link to="/">Voltar à trilha</Link>
            </>
          )}
        </div>
      ) : active ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-8">
          <Mascot crop="full" className="h-60 w-48" listening={call.status === "connected"} />
          <Mic className="size-12 animate-pulse text-primary motion-reduce:animate-none" />
          {call.error && (
            <p role="alert" className="text-destructive">
              {call.error}
            </p>
          )}
          {call.playbackBlocked && (
            <Button onClick={call.resumePlayback} aria-label="Ativar som">
              <Volume2 />
            </Button>
          )}
          <Button
            variant="ghost"
            size="icon"
            onClick={call.stop}
            aria-label="Abandonar defesa"
            title="Abandonar defesa"
          >
            <PhoneOff />
          </Button>
        </div>
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center gap-5 text-center">
          <Mentor crop="half" />
          <h1 className="font-display text-3xl font-bold">Defesa por voz</h1>
          {previous?.passed ? (
            <>
              <p>Defesa já aprovada.</p>
              <Link to="/">Voltar à trilha</Link>
            </>
          ) : !examDone(p, 1) ? (
            <p>Aprova as três fases do exame primeiro.</p>
          ) : waiting ? (
            <p>
              Podes repetir a defesa em {new Date(previous.retry_at ?? "").toLocaleString("pt-PT")}.
              O exame continua aprovado.
            </p>
          ) : (
            <>
              <p>Precisas de 90%. Ao começar, não há pausa, repetição nem salto.</p>
              <Button
                size="lg"
                disabled={busy}
                onClick={ticket ? call.start : () => void prepareCall()}
              >
                {ticket ? "Começar defesa" : busy ? "A preparar…" : "Preparar defesa"}
              </Button>
            </>
          )}
          {(error || call.error) && (
            <p role="alert" className="text-destructive">
              {error || call.error}
            </p>
          )}
          <Link to="/">Voltar</Link>
        </div>
      )}
    </main>
  );
}
