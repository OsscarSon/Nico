import { labCopy } from "../../content/immersion/labCopy";
import { lazy, Suspense, useEffect, useRef, useState, type FormEvent } from "react";
import { Link, usePath } from "../../app/router";
import { Device, EmptyState } from "../../components/ui";
import { laboratories } from "../../content/academy2/resources";
import { initialSortInput, insertionFrames, parseSortInput, sampleBernoulliDistribution, samplePolynomial } from "../../grading/academy2/labs";
import { BitSwitches } from "../../sims/BitSwitches";
import { PageHeading } from "./Curriculum";
import { englishFoundationWorkbench } from "../../content/immersion/foundationWorkbench";
import { benches, Workbench } from "./P1";
import { benchLink } from "../../content/academy2/p1/navigation";
import { findP1Lesson } from "../../content/academy2/p1";
import { algorithmTopic } from "../../content/academy2/algorithms/registry";
import { knowledgeLink } from "../../content/academy2/knowledgeRegistry";

import { dataTopic } from "../../content/academy2/data/registry";
import LabTutor from "./data/LabTutor";
const Crypto=lazy(()=>import("./advanced/Crypto"));
const Research=lazy(()=>import("./advanced/Research"));
const AdvancedLab=lazy(()=>import("./advanced/Lab"));
const DataStudio=lazy(()=>import("./data/DataStudio"));
const MLPlayground=lazy(()=>import("./data/MLPlayground"));
const Arena=lazy(()=>import("./algorithms/Arena"));
const ExperimentPanel=lazy(()=>import("./study/ExperimentPanel"));

function MathWorkbench() {
  const [a, setA] = useState(1), [b, setB] = useState(0), [c, setC] = useState(0);
  const graph = useRef<HTMLCanvasElement>(null);
  const expression = "y = " + a + "x² " + (b < 0 ? "− " : "+ ") + Math.abs(b) + "x " + (c < 0 ? "− " : "+ ") + Math.abs(c);
  useEffect(() => {
    const canvas = graph.current;
    const ctx = canvas?.getContext("2d");
    if (!ctx || !canvas) return;
    const w = canvas.width, h = canvas.height;
    ctx.fillStyle = "#101b30";
    ctx.fillRect(0, 0, w, h);
    const points = samplePolynomial(a, b, c);
    const extent = Math.max(10, ...points.map(point => Math.abs(point.y)));
    const x = (n: number) => w * (n + 5) / 10;
    const y = (n: number) => h / 2 - n / extent * h * .43;
    ctx.strokeStyle = "#283957";
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = -5; i <= 5; i++) { ctx.moveTo(x(i), 0); ctx.lineTo(x(i), h); }
    for (let i = -4; i <= 4; i++) { ctx.moveTo(0, h / 2 - i * h / 10); ctx.lineTo(w, h / 2 - i * h / 10); }
    ctx.stroke();
    ctx.strokeStyle = "#718bad";
    ctx.beginPath(); ctx.moveTo(0, y(0)); ctx.lineTo(w, y(0)); ctx.moveTo(x(0), 0); ctx.lineTo(x(0), h); ctx.stroke();
    ctx.strokeStyle = "#7ee9be"; ctx.lineWidth = 4;
    ctx.beginPath();
    points.forEach((point, i) => i ? ctx.lineTo(x(point.x), y(point.y)) : ctx.moveTo(x(point.x), y(point.y)));
    ctx.stroke();
  }, [a, b, c]);
  return <section className="a2-panel a2-workbench">
    <div><h2>Linear and quadratic functions</h2><p>Set a to 0 to plot a line. Vary c to see how the y-intercept changes.</p></div>
    <div className="a2-lab-controls">
      <label htmlFor="math-a">Quadratic coefficient a <output>{a}</output><input id="math-a" type="range" min="-3" max="3" step=".5" value={a} onChange={event => setA(Number(event.target.value))} /></label>
      <label htmlFor="math-b">Linear coefficient b <output>{b}</output><input id="math-b" type="range" min="-5" max="5" step=".5" value={b} onChange={event => setB(Number(event.target.value))} /></label>
      <label htmlFor="math-c">Constant c <output>{c}</output><input id="math-c" type="range" min="-5" max="5" step=".5" value={c} onChange={event => setC(Number(event.target.value))} /></label>
    </div>
    <p className="a2-equation" aria-live="polite">{expression}</p>
    <canvas ref={graph} width={720} height={360} role="img" aria-label={expression + "graph, with sample values listed below"} />
    <p className="a2-series" aria-live="polite">{[-2, -1, 0, 1, 2].map(x => <span key={x}>f({x}) = {a*x*x+b*x+c}</span>)}</p>
    <button className="btn secondary" type="button" onClick={() => { setA(1); setB(0); setC(0); }}>Reset coefficients</button>
  </section>;
}

function StatisticsWorkbench() {
  const [probability, setProbability] = useState(.5), [size, setSize] = useState(20), [seed, setSeed] = useState(2027);
  const replications = 120;
  const data = sampleBernoulliDistribution(probability, size, replications, seed);
  const tallest = Math.max(...data.bins);
  return <section className="a2-panel a2-workbench">
    <div><h2>Bernoulli sampling and sample proportions</h2><p>Each of the {replications} samples contains {size} independent trials. Observe how sample size changes the variability of the proportions.</p></div>
    <div className="a2-lab-controls">
      <label htmlFor="stats-probability">Probability of success <output>{probability.toFixed(2)}</output><input id="stats-probability" type="range" min="0" max="1" step=".05" value={probability} onChange={event => setProbability(Number(event.target.value))} /></label>
      <label htmlFor="stats-size">Sample size <output>{size}</output><input id="stats-size" type="range" min="5" max="120" step="5" value={size} onChange={event => setSize(Number(event.target.value))} /></label>
    </div>
    <ol className="a2-histogram" aria-label="Distribution of sample proportions">{data.bins.map((count, i) => <li key={i}>
      <div className="a2-histogram-plot" aria-hidden="true"><i style={{ height: count / tallest * 100 + "%" }} /></div>
      <span title={count+ " samples"}>{i / 10}</span><span className="sr-only">{count} samples in this bin</span>
    </li>)}</ol>
    <p className="a2-series" aria-live="polite"><span>Mean of sample proportions {data.mean.toFixed(3)}</span><span>Theoretical standard deviation {data.theoreticalSD.toFixed(3)}</span><span>Random seed {seed}</span></p>
    <button className="btn secondary" type="button" onClick={() => setSeed(seed + 1)}>Resample</button>
  </section>;
}

function AlgorithmWorkbench() {
  const [text, setText] = useState(initialSortInput);
  const [input, setInput] = useState(() => parseSortInput(initialSortInput)!);
  const [step, setStep] = useState(0);
  const [error, setError] = useState("");
  const frames = insertionFrames(input);
  const frame = frames[step]!;
  function load(event: FormEvent) {
    event.preventDefault();
    const result = parseSortInput(text);
    if (!result) { setError("Enter 2–12 integers from −99 to 99, separated by spaces or commas."); return; }
    setInput(result); setStep(0); setError("");
  }
  return <section className="a2-panel a2-workbench">
    <div><h2>Insertion sort visualization</h2><p>Each step compares two values or shifts an element to the right. Try a different order and compare the number of comparisons.</p></div>
    <form className="a2-lab-form" onSubmit={load}><label>Values to sort<input type="text" value={text} onChange={event => setText(event.target.value)} /></label><button className="btn" type="submit">Load values</button></form>
    {error && <p className="feedback bad" role="alert">{error}</p>}
    <ol className="a2-sort" aria-label="Current order">{frame.order.map((value, i) => <li key={i}
      data-compare={frame.left === i || frame.right === i ? "true" : undefined}
      data-sorted={i < frame.sorted ? "true" : undefined}>{value}</li>)}</ol>
    <p aria-live="polite">{frame.message} Comparisons: {frame.comparisons} · Step {step + 1}/{frames.length}</p>
    <div className="row"><button type="button" className="btn secondary" disabled={!step} onClick={() => setStep(step - 1)}>Previous step</button>
      <button type="button" className="btn" disabled={step === frames.length - 1} onClick={() => setStep(step + 1)}>Next step</button>
      <button type="button" className="btn ghost" onClick={() => setStep(0)}>Reset</button></div>
  </section>;
}

export function AcademyLabPage({ id }: { id: string }) {
  const params=new URLSearchParams(usePath().split("?")[1]);
  const bench=params.get("bench");
  const advanced=params.get("advanced");
  const from=params.get("from");
  const experiment=params.get("experiment");
  const subject=id==="math" ? "-mathematics/" : id==="statistics" ? "-statistics/" : null;
  const labs=subject ? Object.entries(benches).filter(([key])=>key.includes(subject)) : [];
  const selected=labs.find(([key])=>key===bench);
  const english = selected?.[0].startsWith("foundation-mathematics/") ?? false;
  const lab = laboratories.find(item => item.id === id);
  const copy = labCopy[id];
  if (!lab) return <EmptyState title="Lab not found" action={<Link to="/lab" className="btn">Browse labs</Link>}>Choose an experiment from the catalogue.</EmptyState>;
  return <div className="a2-page">
    <div className="a2-crumbs"><Link to="/lab">Labs</Link><span>/</span><span>{lab.english}</span></div>
    <PageHeading title={lab.english} english={english ? "Foundation Mathematics" : lab.english} intro={english ? "Change the inputs and compare the calculation with the graph or data." : lab.intro} />
    {selected&&<>
      {from&&findP1Lesson(from)&&<Link to={knowledgeLink(from)}>← Return to lesson</Link>}
      <Workbench key={selected[0]} bench={englishFoundationWorkbench(selected[0], selected[1])} english={english} />
    </>}
    {!advanced&&(id==="math"||id==="statistics")&&<Suspense fallback={<p role="status">Loading experiment…</p>}><ExperimentPanel domain={id} value={experiment} from={from}/></Suspense>}
    {!advanced&&!experiment&&!selected&&id === "math" && <MathWorkbench />}
    {!advanced&&!experiment&&!selected&&id === "statistics" && <StatisticsWorkbench />}
    {labs.length>0&&<section className="a2-panel"><h2>Course workbenches</h2><ul className="a2-link-list">{labs.map(([key,work])=><li key={key}><Link to={benchLink(key)}>{work.title} ↗</Link></li>)}</ul></section>}
    {!advanced&&id === "algorithms" && <>
      {from&&algorithmTopic(from)&&<Link to={knowledgeLink(from)}>← Return to lesson</Link>}
      <Suspense fallback={<p role="status">Loading Algorithm Arena…</p>}><Arena key={params.get("model")} initial={params.get("model")??undefined} compare topic={from&&algorithmTopic(from)?from:undefined}/></Suspense>
      {!params.has("model")&&<AlgorithmWorkbench />}
    </>}
    {!advanced&&id === "data" && <Suspense fallback={<p role="status">Loading Data Studio…</p>}>
      <DataStudio key={experiment} scenario={experiment??undefined} topic={from&&dataTopic(from)?from:undefined}/>
    </Suspense>}
    {!advanced&&id === "ml" && <Suspense fallback={<p role="status">Loading ML Playground…</p>}>
      <MLPlayground key={experiment} scenario={experiment??undefined} topic={from&&dataTopic(from)?from:undefined}/>
    </Suspense>}
    {!advanced&&(id==="data"||id==="ml")&&<LabTutor key={from??experiment} kind={id} scenario={experiment??undefined}
      topic={from&&dataTopic(from)?from:undefined}/>}
    {!advanced&&id === "systems" && <Device title="Bit switches" label="Simulation"><p>Toggle each bit and compare its binary and decimal representations.</p><BitSwitches mode="free" language="en" /></Device>}
    {id==="research"&&(params.has("crypto")||!advanced)&&<Suspense fallback={<p role="status">Loading Cryptographic Integrity Lab…</p>}><Crypto/></Suspense>}
    {id==="research"&&!advanced&&!params.has("crypto")&&<Suspense fallback={<p role="status">Loading Research Hub…</p>}><Research/></Suspense>}
    <Suspense fallback={<p role="status">Loading advanced experiments…</p>}><AdvancedLab area={lab.id} active={advanced??undefined} from={advanced || params.has("crypto") ?from??undefined:undefined}/></Suspense>
    {lab.links.length > 0 && <section className="a2-panel a2-lab-links"><h2>{lab.available ? "Keep experimenting" : copy?.primary ?? lab.primary}</h2><ul className="a2-link-list">
      {lab.links.map(([title, path]) => <li key={path}><Link to={path}>{copy?.links?.[path] ?? title} ↗</Link></li>)}
    </ul></section>}

  </div>;
}
