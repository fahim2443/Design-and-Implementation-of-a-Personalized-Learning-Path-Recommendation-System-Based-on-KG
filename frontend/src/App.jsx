import { useEffect, useMemo, useState } from "react";
import ReactECharts from "echarts-for-react";
import { BookOpen, Lightbulb, Layers } from "lucide-react";
import AnalyticsBento from "@/components/ui/analytics-bento";
import RadialOrbitalTimeline from "@/components/ui/radial-orbital-timeline";
import { bentoProps } from "./results";

const API = "http://localhost:8000";
const post = (url, body) =>
  fetch(API + url, { method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body) }).then((r) => r.json());

const iconFor = (type) => (type === "Topic" ? BookOpen : type === "Concept" ? Lightbulb : Layers);
const btn = "rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700 active:scale-95";
const btn2 = "rounded-xl border border-border bg-card px-4 py-2 text-sm font-medium transition hover:bg-muted active:scale-95";
const field = "rounded-xl border border-border bg-card px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring";

export default function App() {
  const [topics, setTopics] = useState([]);
  const [target, setTarget] = useState("");
  const [budget, setBudget] = useState(8);
  const [edgeSet, setEdgeSet] = useState("strong");
  const [quiz, setQuiz] = useState(null);
  const [result, setResult] = useState(null);
  const [graph, setGraph] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(API + "/topics").then((r) => r.json()).then((t) => {
      setTopics(t); if (t.length) setTarget(t[6]?.name ?? t[0].name);
    }).catch(() => setError("Cannot reach the API at localhost:8000. Is uvicorn running?"));
  }, []);
  useEffect(() => {
    fetch(API + "/graph?edge_set=" + edgeSet + "&types=Topic,Concept").then((r) => r.json()).then(setGraph).catch(() => {});
  }, [edgeSet]);

  const handle = (q) => { if (q.done) { setQuiz(null); setResult(q); } else setQuiz(q); };
  const start = async () => { setResult(null); handle(await post("/quiz/start", { target, budget: Number(budget), edge_set: edgeSet })); };
  const answer = async (correct) => handle(await post("/quiz/answer", { session: quiz.session, correct }));
  const skipQuiz = async () => {
    setQuiz(null);
    setResult({ mastered: [], path: await post("/path", { target, mastered: [], edge_set: edgeSet }) });
  };

  const path = result?.path?.path ?? [];
  const orbit = useMemo(() => path.map((p, i) => ({
    id: i + 1,
    title: p.name.length > 12 ? p.name.slice(0, 11) + "…" : p.name,
    date: `${p.minutes} min`,
    content: `${p.name} (${p.type}, difficulty ${p.difficulty}). Step ${i + 1} of ${path.length}.`,
    category: p.type,
    icon: iconFor(p.type),
    relatedIds: [i > 0 ? i : null, i < path.length - 1 ? i + 2 : null].filter(Boolean),
    status: i === 0 ? "in-progress" : "pending",
    energy: p.difficulty * 20,
  })), [result]);

  const pathNames = new Set(path.map((p) => p.name));
  const option = graph && {
    tooltip: {},
    series: [{
      type: "graph", layout: "force", roam: true, draggable: true,
      force: { repulsion: 60, edgeLength: 40 },
      label: { show: true, fontSize: 9 },
      edgeSymbol: ["none", "arrow"], edgeSymbolSize: 6,
      lineStyle: { opacity: 0.4, curveness: 0.1 },
      data: graph.nodes.map((n) => ({
        name: n.name, symbolSize: n.name === target ? 22 : 12,
        itemStyle: { color: n.name === target ? "#d62728" : pathNames.has(n.name) ? "#2ca02c" : "#9aa5b1" },
      })),
      links: graph.edges,
    }],
  };

  return (
    <div className="mx-auto max-w-[1240px] px-4 py-8 sm:px-6">
      <header className="mb-8">
        <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">Bachelor thesis · NJUPT</p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight sm:text-4xl">Personalized Learning Path</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          Pick a target topic, answer a short adaptive quiz, and get a study order built from the course knowledge graph.
        </p>
      </header>

      {error && <div className="mb-4 rounded-xl border border-red-300 bg-red-50 p-3 text-sm text-red-700">{error}</div>}

      <section className="rounded-[28px] border border-border bg-card p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-end gap-3">
          <label className="flex flex-col gap-1 text-xs text-muted-foreground">Target topic
            <select className={field + " max-w-[360px]"} value={target} onChange={(e) => setTarget(e.target.value)}>
              {topics.map((t) => <option key={t.name}>{t.name}</option>)}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-xs text-muted-foreground">Graph
            <select className={field} value={edgeSet} onChange={(e) => setEdgeSet(e.target.value)}>
              <option value="strong">strong (default)</option>
              <option value="reviewed">reviewed (aggressive)</option>
              <option value="all">all edges</option>
            </select>
          </label>
          <label className="flex flex-col gap-1 text-xs text-muted-foreground">Quiz questions
            <input className={field + " w-24"} type="number" min="0" max="20" value={budget} onChange={(e) => setBudget(e.target.value)} />
          </label>
          <button className={btn} onClick={start}>Start quiz</button>
          <button className={btn2} onClick={skipQuiz}>Skip quiz (I know nothing)</button>
        </div>

        {quiz && (
          <div className="mt-6 rounded-2xl border border-border bg-muted/40 p-5">
            <p className="text-xs uppercase tracking-widest text-muted-foreground">Do you know this?</p>
            <h2 className="mt-2 text-2xl font-semibold">{quiz.question.name}</h2>
            <p className="mt-1 text-xs text-muted-foreground">{quiz.question.type} · {quiz.questions_left} questions left after this</p>
            <div className="mt-4 flex gap-3">
              <button className={btn} onClick={() => answer(true)}>I know it</button>
              <button className={btn2} onClick={() => answer(false)}>I don't know it</button>
            </div>
          </div>
        )}

        {result && (
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              ["Your path", `${path.length} items`],
              ["Your time", `${result.path.minutes} min`],
              ["Slide order", `${result.path.slide_order_items} items`],
              ["Slide time", `${result.path.slide_order_minutes} min`],
            ].map(([k, v]) => (
              <div key={k} className="rounded-2xl border border-border bg-muted/40 p-4">
                <div className="text-xs text-muted-foreground">{k}</div>
                <div className="mt-1 text-2xl font-medium tracking-tight" style={{ fontFamily: "'Geist Mono', monospace" }}>{v}</div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="mt-8">
        <h2 className="text-lg font-semibold tracking-tight">Your study path</h2>
        <p className="mb-3 text-sm text-muted-foreground">Each node is one study step. Click a node to see details and its neighbours.</p>
        {orbit.length > 0 ? (
          <div className="overflow-hidden rounded-[28px] border border-border [&>div]:h-[700px]">
            <RadialOrbitalTimeline key={result.path.minutes + target} timelineData={orbit} />
          </div>
        ) : (
          <div className="rounded-[28px] border border-dashed border-border bg-card p-10 text-center text-sm text-muted-foreground">
            Run the quiz (or skip it) to see your path here.
          </div>
        )}
        {result?.mastered?.length > 0 && (
          <p className="mt-3 text-xs text-muted-foreground">Marked as known by the quiz: {result.mastered.join(", ")}</p>
        )}
      </section>

      <section className="mt-10">
        <h2 className="text-lg font-semibold tracking-tight">Experiment results</h2>
        <p className="mb-3 text-sm text-muted-foreground">
          Simulated students, 300 per target, judged by the original strong graph. Reviewed v2 saves more time but skips needed items.
        </p>
        <AnalyticsBento {...bentoProps} />
      </section>

      <section className="mt-10 rounded-[28px] border border-border bg-card p-5 shadow-sm sm:p-6">
        <h2 className="text-lg font-semibold tracking-tight">Course map</h2>
        <p className="text-sm text-muted-foreground">Red = target, green = your path, grey = others. Drag and zoom.</p>
        {option && <ReactECharts option={option} style={{ height: 640 }} />}
      </section>
    </div>
  );
}
