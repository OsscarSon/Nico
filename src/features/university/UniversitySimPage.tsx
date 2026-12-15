import { useState, type CSSProperties } from "react";
import { Link } from "../../app/router";
import { EmptyState } from "../../components/ui";
import { chaptersForCourse, getUniversityCourse } from "../../content/university";
import {
  analyzeMatrix2x2,
  evaluateAttentionMatrix,
  evaluateBetaAndPower,
  evaluateGraphCut,
  evaluateSimpsonAndSeeds,
  fitOlsAndRidge,
  getUniversitySimulator,
  simulateCltHistogram,
  simulateGradientDescent,
  type UniversitySimulatorSpec,
} from "../../grading/university/simulators";
import {
  markUniversitySimComplete,
  useUniversityProgress,
} from "../../progress/university";
import "./university.css";

const controlRowStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
  gap: "12px",
  alignItems: "end",
};

const fieldStyle: CSSProperties = {
  display: "grid",
  gap: "6px",
  minWidth: 0,
};

const rangeStyle: CSSProperties = {
  width: "100%",
  minHeight: "44px",
  accentColor: "var(--trace)",
  cursor: "pointer",
};

const buttonMinStyle: CSSProperties = {
  minHeight: "44px",
};

const metricGridStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(135px, 1fr))",
  gap: "10px",
};

const metricBoxStyle: CSSProperties = {
  padding: "10px 12px",
  borderRadius: "10px",
  border: "1px solid var(--a2-edge)",
  background: "var(--a2-inset)",
  display: "grid",
  gap: "4px",
  minWidth: 0,
};

const svgFrameStyle: CSSProperties = {
  width: "100%",
  height: "auto",
  display: "block",
  borderRadius: "10px",
  border: "1px solid var(--a2-edge)",
  background: "var(--a2-inset)",
};

export default function UniversitySimPage({ simId }: { simId: string }) {
  // All React hooks MUST be declared before any early return.
  const { data } = useUniversityProgress();

  // SIM 01: Gradient Descent
  const [gdLr, setGdLr] = useState<number>(0.15);
  const [gdX0, setGdX0] = useState<number>(5.0);
  const [gdSteps, setGdSteps] = useState<number>(10);

  // SIM 02: 2x2 Matrix
  const [matA, setMatA] = useState<number>(2.0);
  const [matB, setMatB] = useState<number>(1.0);
  const [matC, setMatC] = useState<number>(0.0);
  const [matD, setMatD] = useState<number>(2.0);

  // SIM 03: Graph 2-Coloring Max-Cut
  const [graphColors, setGraphColors] = useState<(0 | 1)[]>([0, 0, 0, 0, 0, 0]);

  // SIM 04: CLT Histogram
  const [cltDist, setCltDist] = useState<"uniform" | "exponential">("exponential");
  const [cltN, setCltN] = useState<number>(1);

  // SIM 05: Beta-Binomial & Power
  const [betaAlpha0, setBetaAlpha0] = useState<number>(2);
  const [betaBeta0, setBetaBeta0] = useState<number>(2);
  const [betaK, setBetaK] = useState<number>(14);
  const [betaN, setBetaN] = useState<number>(20);
  const [powerMde, setPowerMde] = useState<number>(0.05);
  const [powerPerArmN, setPowerPerArmN] = useState<number>(1000);

  // SIM 06: OLS vs Ridge
  const [ridgeOutlier, setRidgeOutlier] = useState<boolean>(true);
  const [ridgeLambda, setRidgeLambda] = useState<number>(0);

  // SIM 07: Transformer Attention
  const [attnDk, setAttnDk] = useState<number>(64);
  const [attnScaled, setAttnScaled] = useState<boolean>(false);
  const [attnCausal, setAttnCausal] = useState<boolean>(false);

  // SIM 08: Simpson's Paradox
  const [severeShare, setSevereShare] = useState<number>(0.2);
  const [stratified, setStratified] = useState<boolean>(false);

  const sim: UniversitySimulatorSpec | undefined = getUniversitySimulator(simId);

  if (!sim) {
    return (
      <EmptyState
        title="Simulator not found"
        action={
          <Link to="/university" className="btn">
            Back to University DS &amp; AI Track
          </Link>
        }
      >
        Choose one of the 8 interactive theory simulators from a University course page.
      </EmptyState>
    );
  }

  const course = getUniversityCourse(sim.courseId);
  const courseChapters = chaptersForCourse(sim.courseId);
  const completedAt = data.completedSims?.[sim.id];

  // Compute deterministic simulation state for the active simulator
  const gdResult = simulateGradientDescent(gdLr, gdX0, gdSteps);
  const matResult = analyzeMatrix2x2(matA, matB, matC, matD);
  const graphResult = evaluateGraphCut(graphColors);
  const cltResult = simulateCltHistogram(cltDist, cltN);
  const betaResult = evaluateBetaAndPower(
    betaAlpha0,
    betaBeta0,
    Math.min(betaK, betaN),
    betaN,
    powerMde,
    powerPerArmN,
  );
  const ridgeResult = fitOlsAndRidge(ridgeOutlier, ridgeLambda);
  const attnResult = evaluateAttentionMatrix(attnDk, attnScaled, attnCausal);
  const simpsonResult = evaluateSimpsonAndSeeds(severeShare, stratified);

  const passesChallenge = (() => {
    switch (sim.id) {
      case "sim-math101":
        return gdResult.passesChallenge;
      case "sim-math102":
        return matResult.passesChallenge;
      case "sim-math103":
        return graphResult.passesChallenge;
      case "sim-stat101":
        return cltResult.passesChallenge;
      case "sim-stat201":
        return betaResult.passesChallenge;
      case "sim-stat202":
        return ridgeResult.passesChallenge;
      case "sim-dl301":
        return attnResult.passesChallenge;
      case "sim-tool103":
        return simpsonResult.passesChallenge;
    }
  })();

  const toggleGraphNode = (idx: number) => {
    setGraphColors((prev) =>
      prev.map((c, i) => (i === idx ? (c === 0 ? 1 : 0) : c)),
    );
  };

  return (
    <div className="a2-page uni-page" lang="en">
      <div className="a2-crumbs">
        <Link to="/university">University DS &amp; AI</Link>
        <span>/</span>
        {course ? (
          <Link to={`/university/course/${course.id}`}>{course.code}</Link>
        ) : (
          <span>{sim.courseId}</span>
        )}
        <span>/</span>
        <span>{sim.code}</span>
      </div>

      <header className="a2-heading">
        <p className="a2-kicker">
          {course?.code ?? sim.courseId} · {sim.code} · ~{sim.estimatedMinutes} MIN
        </p>
        <h1>{sim.english}</h1>
        <p>{sim.title}</p>
      </header>

      <div className="row" style={{ flexWrap: "wrap", gap: "8px" }}>
        <span className="uni-badge core">模拟 · Interactive Simulator</span>
        {completedAt ? (
          <span className="uni-badge practical">
            Done · {new Date(completedAt).toLocaleDateString()}
          </span>
        ) : (
          <span className="uni-badge bridge">In Progress</span>
        )}
      </div>

      {/* Card 1: Intuition */}
      <section className="uni-card" aria-labelledby="sim-card-intuition">
        <div className="uni-card-top">
          <span className="uni-step-badge">1. INTUITION</span>
        </div>
        <h2 id="sim-card-intuition" style={{ margin: 0, fontSize: "1.125rem" }}>
          Why This Mechanism Matters
        </h2>
        <p data-immersion-block="sim-intuition" tabIndex={-1} style={{ margin: 0 }}>{sim.intuition}</p>
        <p data-immersion-block="sim-summary" tabIndex={-1} className="uni-meta" style={{ margin: 0 }}>
          {sim.summary}
        </p>
      </section>

      {/* Card 2: Interactive Sandbox + Live Visual SVG */}
      <section className="uni-card" aria-labelledby="sim-card-sandbox">
        <div className="uni-card-top">
          <span className="uni-step-badge">2. INTERACTIVE SANDBOX + LIVE VISUAL</span>
        </div>
        <h2 id="sim-card-sandbox" style={{ margin: 0, fontSize: "1.125rem" }}>
          Experiment &amp; Inspect Live Geometry
        </h2>

        {sim.id === "sim-math101" && (
          <>
            <div style={controlRowStyle}>
              <label style={fieldStyle}>
                <span>Learning Rate (lr): {gdLr.toFixed(2)}</span>
                <input
                  type="range"
                  min={0.02}
                  max={0.4}
                  step={0.01}
                  value={gdLr}
                  style={rangeStyle}
                  onChange={(e) => setGdLr(Number(e.target.value))}
                />
              </label>
              <label style={fieldStyle}>
                <span>Initial x0: {gdX0.toFixed(1)}</span>
                <input
                  type="range"
                  min={-4}
                  max={6}
                  step={0.5}
                  value={gdX0}
                  style={rangeStyle}
                  onChange={(e) => setGdX0(Number(e.target.value))}
                />
              </label>
              <label style={fieldStyle}>
                <span>Steps: {gdSteps}</span>
                <input
                  type="range"
                  min={1}
                  max={25}
                  step={1}
                  value={gdSteps}
                  style={rangeStyle}
                  onChange={(e) => setGdSteps(Number(e.target.value))}
                />
              </label>
            </div>
            <div className="row" style={{ flexWrap: "wrap", gap: "8px" }}>
              <button
                type="button"
                className="btn secondary"
                style={buttonMinStyle}
                onClick={() => setGdLr(0.16)}
              >
                Optimal (0.16)
              </button>
              <button
                type="button"
                className="btn secondary"
                style={buttonMinStyle}
                onClick={() => setGdLr(0.28)}
              >
                Oscillating (0.28)
              </button>
              <button
                type="button"
                className="btn secondary"
                style={buttonMinStyle}
                onClick={() => setGdLr(0.36)}
              >
                Diverging (0.36)
              </button>
            </div>
            <div style={metricGridStyle}>
              <div style={metricBoxStyle}>
                <small>Stability Limit 2/L</small>
                <strong>0.333</strong>
              </div>
              <div style={metricBoxStyle}>
                <small>Final x</small>
                <strong>
                  {Number.isFinite(gdResult.finalX)
                    ? gdResult.finalX.toFixed(3)
                    : "Inf"}
                </strong>
              </div>
              <div style={metricBoxStyle}>
                <small>Final |grad|</small>
                <strong>
                  {Number.isFinite(gdResult.finalGrad)
                    ? Math.abs(gdResult.finalGrad).toFixed(4)
                    : "Inf"}
                </strong>
              </div>
              <div style={metricBoxStyle}>
                <small>Regime</small>
                <strong>
                  {gdResult.diverged
                    ? "Diverged"
                    : gdLr > 1 / 6
                      ? "Oscillating"
                      : "Monotonic"}
                </strong>
              </div>
            </div>
            <GradientDescentSvg trajectory={gdResult.trajectory} diverged={gdResult.diverged} />
          </>
        )}

        {sim.id === "sim-math102" && (
          <>
            <div style={controlRowStyle}>
              <label style={fieldStyle}>
                <span>a (top-left): {matA.toFixed(1)}</span>
                <input
                  type="range"
                  min={-3}
                  max={4}
                  step={0.5}
                  value={matA}
                  style={rangeStyle}
                  onChange={(e) => setMatA(Number(e.target.value))}
                />
              </label>
              <label style={fieldStyle}>
                <span>b (top-right): {matB.toFixed(1)}</span>
                <input
                  type="range"
                  min={-3}
                  max={4}
                  step={0.5}
                  value={matB}
                  style={rangeStyle}
                  onChange={(e) => setMatB(Number(e.target.value))}
                />
              </label>
              <label style={fieldStyle}>
                <span>c (bottom-left): {matC.toFixed(1)}</span>
                <input
                  type="range"
                  min={-3}
                  max={4}
                  step={0.5}
                  value={matC}
                  style={rangeStyle}
                  onChange={(e) => setMatC(Number(e.target.value))}
                />
              </label>
              <label style={fieldStyle}>
                <span>d (bottom-right): {matD.toFixed(1)}</span>
                <input
                  type="range"
                  min={-3}
                  max={4}
                  step={0.5}
                  value={matD}
                  style={rangeStyle}
                  onChange={(e) => setMatD(Number(e.target.value))}
                />
              </label>
            </div>
            <div className="row" style={{ flexWrap: "wrap", gap: "8px" }}>
              <button
                type="button"
                className="btn secondary"
                style={buttonMinStyle}
                onClick={() => {
                  setMatA(3);
                  setMatB(1);
                  setMatC(1);
                  setMatD(3);
                }}
              >
                SPD [3,1;1,3]
              </button>
              <button
                type="button"
                className="btn secondary"
                style={buttonMinStyle}
                onClick={() => {
                  setMatA(4);
                  setMatB(0);
                  setMatC(0);
                  setMatD(0.5);
                }}
              >
                Ill-Conditioned
              </button>
              <button
                type="button"
                className="btn secondary"
                style={buttonMinStyle}
                onClick={() => {
                  setMatA(2);
                  setMatB(1);
                  setMatC(0);
                  setMatD(2);
                }}
              >
                Shear [2,1;0,2]
              </button>
            </div>
            <div style={metricGridStyle}>
              <div style={metricBoxStyle}>
                <small>det(M) / Trace</small>
                <strong>
                  {matResult.det.toFixed(2)} / {matResult.trace.toFixed(2)}
                </strong>
              </div>
              <div style={metricBoxStyle}>
                <small>Symmetric / SPD</small>
                <strong>
                  {matResult.symmetric ? "Yes" : "No"} / {matResult.spd ? "SPD" : "Not SPD"}
                </strong>
              </div>
              <div style={metricBoxStyle}>
                <small>Eigenvalues</small>
                <strong>
                  {matResult.realEigenvalues
                    ? `${matResult.realEigenvalues[0].toFixed(2)}, ${matResult.realEigenvalues[1].toFixed(2)}`
                    : "Complex"}
                </strong>
              </div>
              <div style={metricBoxStyle}>
                <small>Condition Number</small>
                <strong>
                  {Number.isFinite(matResult.conditionNumber)
                    ? matResult.conditionNumber.toFixed(2)
                    : "Inf"}
                </strong>
              </div>
            </div>
            <Matrix2x2Svg a={matA} b={matB} c={matC} d={matD} />
          </>
        )}

        {sim.id === "sim-math103" && (
          <>
            <div className="row" style={{ flexWrap: "wrap", gap: "8px" }}>
              {[0, 1, 2, 3, 4, 5].map((idx) => (
                <button
                  key={idx}
                  type="button"
                  className={graphColors[idx] === 1 ? "btn" : "btn secondary"}
                  style={buttonMinStyle}
                  onClick={() => toggleGraphNode(idx)}
                >
                  Node {idx}: Color {graphColors[idx]}
                </button>
              ))}
              <button
                type="button"
                className="btn secondary"
                style={buttonMinStyle}
                onClick={() => setGraphColors([0, 0, 0, 0, 0, 0])}
              >
                Reset All 0
              </button>
            </div>
            <div style={metricGridStyle}>
              <div style={metricBoxStyle}>
                <small>Cut Edges</small>
                <strong>
                  {graphResult.cutEdges} / {graphResult.totalEdges}
                </strong>
              </div>
              <div style={metricBoxStyle}>
                <small>Sum of Degrees</small>
                <strong>
                  {graphResult.degreeSum} (= 2×{graphResult.totalEdges})
                </strong>
              </div>
              <div style={metricBoxStyle}>
                <small>Odd-Degree Nodes</small>
                <strong>{graphResult.oddDegreeNodes} (even!)</strong>
              </div>
            </div>
            <GraphCutSvg
              colors={graphResult.colors}
              edges={graphResult.edges}
              degrees={graphResult.degrees}
              onToggleNode={toggleGraphNode}
            />
          </>
        )}

        {sim.id === "sim-stat101" && (
          <>
            <div style={controlRowStyle}>
              <div style={fieldStyle}>
                <span>Population Distribution</span>
                <div className="row" style={{ flexWrap: "wrap", gap: "8px" }}>
                  <button
                    type="button"
                    className={cltDist === "uniform" ? "btn" : "btn secondary"}
                    style={buttonMinStyle}
                    onClick={() => setCltDist("uniform")}
                  >
                    Uniform [0, 1]
                  </button>
                  <button
                    type="button"
                    className={cltDist === "exponential" ? "btn" : "btn secondary"}
                    style={buttonMinStyle}
                    onClick={() => setCltDist("exponential")}
                  >
                    Exponential (rate=1)
                  </button>
                </div>
              </div>
              <label style={fieldStyle}>
                <span>Sample Size n: {cltN} (240 trials)</span>
                <input
                  type="range"
                  min={1}
                  max={50}
                  step={1}
                  value={cltN}
                  style={rangeStyle}
                  onChange={(e) => setCltN(Number(e.target.value))}
                />
              </label>
            </div>
            <div style={metricGridStyle}>
              <div style={metricBoxStyle}>
                <small>Empirical Mean</small>
                <strong>{cltResult.empiricalMean.toFixed(3)}</strong>
              </div>
              <div style={metricBoxStyle}>
                <small>Empirical SD</small>
                <strong>{cltResult.empiricalSD.toFixed(3)}</strong>
              </div>
              <div style={metricBoxStyle}>
                <small>Theoretical SE</small>
                <strong>{cltResult.theoreticalSE.toFixed(3)}</strong>
              </div>
            </div>
            <CltHistogramSvg
              bins={cltResult.bins}
              dist={cltResult.dist}
              empiricalMean={cltResult.empiricalMean}
            />
          </>
        )}

        {sim.id === "sim-stat201" && (
          <>
            <div style={controlRowStyle}>
              <label style={fieldStyle}>
                <span>Prior alpha_0: {betaAlpha0}</span>
                <input
                  type="range"
                  min={1}
                  max={10}
                  step={1}
                  value={betaAlpha0}
                  style={rangeStyle}
                  onChange={(e) => setBetaAlpha0(Number(e.target.value))}
                />
              </label>
              <label style={fieldStyle}>
                <span>Prior beta_0: {betaBeta0}</span>
                <input
                  type="range"
                  min={1}
                  max={10}
                  step={1}
                  value={betaBeta0}
                  style={rangeStyle}
                  onChange={(e) => setBetaBeta0(Number(e.target.value))}
                />
              </label>
              <label style={fieldStyle}>
                <span>Observed n: {betaN}</span>
                <input
                  type="range"
                  min={5}
                  max={50}
                  step={1}
                  value={betaN}
                  style={rangeStyle}
                  onChange={(e) => {
                    const nextN = Number(e.target.value);
                    setBetaN(nextN);
                    if (betaK > nextN) setBetaK(nextN);
                  }}
                />
              </label>
              <label style={fieldStyle}>
                <span>Successes k: {Math.min(betaK, betaN)}</span>
                <input
                  type="range"
                  min={0}
                  max={betaN}
                  step={1}
                  value={Math.min(betaK, betaN)}
                  style={rangeStyle}
                  onChange={(e) => setBetaK(Number(e.target.value))}
                />
              </label>
              <label style={fieldStyle}>
                <span>Target MDE: {powerMde.toFixed(2)}</span>
                <input
                  type="range"
                  min={0.02}
                  max={0.15}
                  step={0.01}
                  value={powerMde}
                  style={rangeStyle}
                  onChange={(e) => setPowerMde(Number(e.target.value))}
                />
              </label>
              <label style={fieldStyle}>
                <span>Per-Arm N: {powerPerArmN}</span>
                <input
                  type="range"
                  min={200}
                  max={5000}
                  step={100}
                  value={powerPerArmN}
                  style={rangeStyle}
                  onChange={(e) => setPowerPerArmN(Number(e.target.value))}
                />
              </label>
            </div>
            <div style={metricGridStyle}>
              <div style={metricBoxStyle}>
                <small>Posterior Beta(a, b)</small>
                <strong>
                  ({betaResult.postAlpha.toFixed(1)}, {betaResult.postBeta.toFixed(1)})
                </strong>
              </div>
              <div style={metricBoxStyle}>
                <small>Posterior Mean</small>
                <strong>{betaResult.postMean.toFixed(3)}</strong>
              </div>
              <div style={metricBoxStyle}>
                <small>Approx Power</small>
                <strong>{(betaResult.approxPower * 100).toFixed(1)}%</strong>
              </div>
            </div>
            <BetaCurveSvg
              curvePoints={betaResult.curvePoints}
              postMean={betaResult.postMean}
            />
          </>
        )}

        {sim.id === "sim-stat202" && (
          <>
            <div style={controlRowStyle}>
              <div style={fieldStyle}>
                <span>Leverage Outlier (x=9, y=28)</span>
                <button
                  type="button"
                  className={ridgeOutlier ? "btn" : "btn secondary"}
                  style={buttonMinStyle}
                  aria-pressed={ridgeOutlier}
                  onClick={() => setRidgeOutlier((v) => !v)}
                >
                  {ridgeOutlier ? "Outlier Included" : "Clean Points Only"}
                </button>
              </div>
              <label style={fieldStyle}>
                <span>Ridge Penalty lambda: {ridgeLambda}</span>
                <input
                  type="range"
                  min={0}
                  max={80}
                  step={1}
                  value={ridgeLambda}
                  style={rangeStyle}
                  onChange={(e) => setRidgeLambda(Number(e.target.value))}
                />
              </label>
            </div>
            <div style={metricGridStyle}>
              <div style={metricBoxStyle}>
                <small>True Slope</small>
                <strong>{ridgeResult.trueSlope.toFixed(2)}</strong>
              </div>
              <div style={metricBoxStyle}>
                <small>OLS Slope</small>
                <strong>{ridgeResult.olsSlope.toFixed(3)}</strong>
              </div>
              <div style={metricBoxStyle}>
                <small>Ridge Slope</small>
                <strong>{ridgeResult.ridgeSlope.toFixed(3)}</strong>
              </div>
              <div style={metricBoxStyle}>
                <small>|Ridge - 2.0|</small>
                <strong>{ridgeResult.ridgeSlopeError.toFixed(3)}</strong>
              </div>
            </div>
            <OlsRidgeSvg result={ridgeResult} />
          </>
        )}

        {sim.id === "sim-dl301" && (
          <>
            <div style={controlRowStyle}>
              <div style={fieldStyle}>
                <span>Head Dimension d_k: {attnDk}</span>
                <div className="row" style={{ flexWrap: "wrap", gap: "8px" }}>
                  {[4, 16, 64, 256].map((val) => (
                    <button
                      key={val}
                      type="button"
                      className={attnDk === val ? "btn" : "btn secondary"}
                      style={buttonMinStyle}
                      onClick={() => setAttnDk(val)}
                    >
                      d_k={val}
                    </button>
                  ))}
                </div>
              </div>
              <div style={fieldStyle}>
                <span>Scaling &amp; Masking</span>
                <div className="row" style={{ flexWrap: "wrap", gap: "8px" }}>
                  <button
                    type="button"
                    className={attnScaled ? "btn" : "btn secondary"}
                    style={buttonMinStyle}
                    aria-pressed={attnScaled}
                    onClick={() => setAttnScaled((v) => !v)}
                  >
                    {attnScaled ? "1/√d_k Scaled: ON" : "1/√d_k Scaled: OFF"}
                  </button>
                  <button
                    type="button"
                    className={attnCausal ? "btn" : "btn secondary"}
                    style={buttonMinStyle}
                    aria-pressed={attnCausal}
                    onClick={() => setAttnCausal((v) => !v)}
                  >
                    {attnCausal ? "Causal Mask: ON" : "Causal Mask: OFF"}
                  </button>
                </div>
              </div>
            </div>
            <div style={metricGridStyle}>
              <div style={metricBoxStyle}>
                <small>Scale Factor</small>
                <strong>
                  {attnScaled ? `1 / ${Math.sqrt(attnDk).toFixed(1)}` : "1.0 (Unscaled)"}
                </strong>
              </div>
              <div style={metricBoxStyle}>
                <small>Avg Row Entropy</small>
                <strong>{attnResult.avgEntropy.toFixed(3)} nats</strong>
              </div>
              <div style={metricBoxStyle}>
                <small>Max Weight (rows 1..3)</small>
                <strong>{attnResult.maxNonFirstWeight.toFixed(3)}</strong>
              </div>
            </div>
            <AttentionHeatmapSvg
              weights={attnResult.weights}
              causal={attnResult.causal}
            />
          </>
        )}

        {sim.id === "sim-tool103" && (
          <>
            <div style={controlRowStyle}>
              <label style={fieldStyle}>
                <span>Treatment B Severe Share: {Math.round(severeShare * 100)}%</span>
                <input
                  type="range"
                  min={0.1}
                  max={0.9}
                  step={0.05}
                  value={severeShare}
                  style={rangeStyle}
                  onChange={(e) => setSevereShare(Number(e.target.value))}
                />
              </label>
              <div style={fieldStyle}>
                <span>Confounding Audit</span>
                <button
                  type="button"
                  className={stratified ? "btn" : "btn secondary"}
                  style={buttonMinStyle}
                  aria-pressed={stratified}
                  onClick={() => setStratified((v) => !v)}
                >
                  {stratified ? "Stratified Audit: ON" : "Pooled Only (Confounded)"}
                </button>
              </div>
            </div>
            <div style={metricGridStyle}>
              <div style={metricBoxStyle}>
                <small>Pooled Rate (A vs B)</small>
                <strong>
                  {(simpsonResult.pooledRateA * 100).toFixed(1)}% vs{" "}
                  {(simpsonResult.pooledRateB * 100).toFixed(1)}%
                </strong>
              </div>
              <div style={metricBoxStyle}>
                <small>Paradox Status</small>
                <strong>
                  {simpsonResult.paradoxActive ? "Paradox Active!" : "Aligned"}
                </strong>
              </div>
              <div style={metricBoxStyle}>
                <small>Subgroup Winner</small>
                <strong>
                  {stratified
                    ? "B wins Mild (95%>90%) & Severe (75%>65%)"
                    : "Hidden until Stratified"}
                </strong>
              </div>
            </div>
            <SimpsonBarsSvg result={simpsonResult} />
          </>
        )}
      </section>

      {/* Card 3: Guided Challenge */}
      <section className="uni-card" aria-labelledby="sim-card-challenge">
        <div className="uni-card-top">
          <span className="uni-step-badge">3. GUIDED CHALLENGE</span>
          <span className={`uni-badge ${passesChallenge ? "practical" : "bridge"}`}>
            {passesChallenge ? "Criteria Met" : "Not Yet Met"}
          </span>
        </div>
        <h2 id="sim-card-challenge" style={{ margin: 0, fontSize: "1.125rem" }}>
          Target Verification
        </h2>
        <p data-immersion-block="sim-challenge" tabIndex={-1} style={{ margin: 0 }}>{sim.challengePrompt}</p>
        <div
          className="uni-summary-strip"
          role="status"
          style={{
            borderColor: passesChallenge ? "var(--pass)" : "var(--a2-edge)",
          }}
        >
          <div>
            <strong>
              {passesChallenge
                ? "Challenge conditions satisfied! Save completion to your local progress."
                : "Adjust the sandbox parameters above until all target thresholds turn green."}
            </strong>
          </div>
          <button
            type="button"
            className="btn"
            style={buttonMinStyle}
            disabled={!passesChallenge}
            onClick={() => markUniversitySimComplete(sim.id, Date.now())}
          >
            {completedAt ? "Completed · Update Timestamp" : "Verify & Complete Challenge"}
          </button>
        </div>
      </section>

      {/* Card 4: Key Takeaways */}
      <section className="uni-card" aria-labelledby="sim-card-takeaways">
        <div className="uni-card-top">
          <span className="uni-step-badge">4. KEY TAKEAWAYS</span>
        </div>
        <h2 id="sim-card-takeaways" style={{ margin: 0, fontSize: "1.125rem" }}>
          Core Principles to Remember
        </h2>
        <ul style={{ margin: 0, paddingInlineStart: "1.25rem", display: "grid", gap: "8px" }}>
          {sim.takeaways.map((item, idx) => (
            <li key={item} data-immersion-block={`sim-takeaway-${idx + 1}`} tabIndex={-1}>{item}</li>
          ))}
        </ul>
        <div className="row" style={{ flexWrap: "wrap", gap: "8px", marginTop: "6px" }}>
          {course && (
            <Link to={`/university/course/${course.id}`} className="btn secondary" style={buttonMinStyle}>
              Back to {course.code}
            </Link>
          )}
          {courseChapters[0] && (
            <Link
              to={`/university/chapter/${courseChapters[0].id}`}
              className="btn secondary"
              style={buttonMinStyle}
            >
              Read Chapter 1
            </Link>
          )}
        </div>
      </section>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* SVG Visualizers (All viewBox-based & responsive at 390px)                  */
/* -------------------------------------------------------------------------- */

function GradientDescentSvg({
  trajectory,
  diverged,
}: {
  trajectory: { step: number; x: number; fx: number }[];
  diverged: boolean;
}) {
  const w = 520;
  const h = 250;
  const pad = 34;
  const minX = -5;
  const maxX = 7;
  const maxY = 85;

  const toSx = (x: number) =>
    pad + ((Math.max(minX, Math.min(maxX, x)) - minX) / (maxX - minX)) * (w - pad * 2);
  const toSy = (y: number) =>
    h - pad - (Math.max(0, Math.min(maxY, y)) / maxY) * (h - pad * 2);

  const curvePts: string[] = [];
  for (let i = 0; i <= 60; i++) {
    const x = minX + (i / 60) * (maxX - minX);
    const fx = 3 * (x - 1) * (x - 1) + 1;
    curvePts.push(`${toSx(x).toFixed(1)},${toSy(fx).toFixed(1)}`);
  }

  const trajPts = trajectory
    .filter((pt) => Number.isFinite(pt.x) && Number.isFinite(pt.fx))
    .map((pt) => `${toSx(pt.x).toFixed(1)},${toSy(pt.fx).toFixed(1)}`);

  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      style={svgFrameStyle}
      role="img"
      aria-label="Quadratic objective curve and gradient descent trajectory"
    >
      <line x1={pad} y1={h - pad} x2={w - pad} y2={h - pad} stroke="var(--a2-edge)" strokeWidth={1} />
      <line x1={toSx(1)} y1={pad} x2={toSx(1)} y2={h - pad} stroke="var(--a2-edge)" strokeDasharray="4 4" />
      <polyline
        fill="none"
        stroke="var(--trace)"
        strokeWidth={2.5}
        points={curvePts.join(" ")}
      />
      {trajPts.length > 1 && (
        <polyline
          fill="none"
          stroke={diverged ? "var(--fail)" : "var(--pass)"}
          strokeWidth={2}
          points={trajPts.join(" ")}
        />
      )}
      {trajectory.slice(0, 26).map((pt) =>
        Number.isFinite(pt.x) && Number.isFinite(pt.fx) ? (
          <circle
            key={pt.step}
            cx={toSx(pt.x)}
            cy={toSy(pt.fx)}
            r={pt.step === 0 || pt.step === trajectory.length - 1 ? 5 : 3.2}
            fill={diverged ? "var(--fail)" : "var(--pass)"}
          />
        ) : null,
      )}
      <circle cx={toSx(1)} cy={toSy(1)} r={4.5} fill="var(--warn)" />
      <text x={toSx(1) + 8} y={toSy(1) - 6} fill="var(--ink)" fontSize={12}>
        x*=1
      </text>
      {diverged && (
        <text x={pad + 8} y={pad + 16} fill="var(--fail)" fontSize={13} fontWeight={700}>
          Trajectory diverged outside window (|x| &gt; 100)
        </text>
      )}
    </svg>
  );
}

function Matrix2x2Svg({ a, b, c, d }: { a: number; b: number; c: number; d: number }) {
  const w = 520;
  const h = 260;
  const cx = 260;
  const cy = 135;
  const scale = 28;

  const sx = (x: number) => cx + x * scale;
  const sy = (y: number) => cy - y * scale;

  const polyPoints = [
    `${sx(0)},${sy(0)}`,
    `${sx(a)},${sy(c)}`,
    `${sx(a + b)},${sy(c + d)}`,
    `${sx(b)},${sy(d)}`,
  ].join(" ");

  const unitSquare = [
    `${sx(0)},${sy(0)}`,
    `${sx(1)},${sy(0)}`,
    `${sx(1)},${sy(1)}`,
    `${sx(0)},${sy(1)}`,
  ].join(" ");

  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      style={svgFrameStyle}
      role="img"
      aria-label="2x2 matrix transformation of unit square"
    >
      <line x1={20} y1={cy} x2={w - 20} y2={cy} stroke="var(--a2-edge)" strokeWidth={1} />
      <line x1={cx} y1={16} x2={cx} y2={h - 16} stroke="var(--a2-edge)" strokeWidth={1} />
      <polygon
        points={unitSquare}
        fill="none"
        stroke="var(--muted)"
        strokeWidth={1.5}
        strokeDasharray="4 4"
      />
      <polygon
        points={polyPoints}
        fill="var(--trace-soft)"
        stroke="var(--trace)"
        strokeWidth={2}
      />
      <line x1={cx} y1={cy} x2={sx(a)} y2={sy(c)} stroke="var(--pass)" strokeWidth={3} />
      <line x1={cx} y1={cy} x2={sx(b)} y2={sy(d)} stroke="var(--warn)" strokeWidth={3} />
      <circle cx={sx(a)} cy={sy(c)} r={4.5} fill="var(--pass)" />
      <circle cx={sx(b)} cy={sy(d)} r={4.5} fill="var(--warn)" />
      <text x={sx(a) + 6} y={sy(c) - 6} fill="var(--ink)" fontSize={12}>
        e1→({a},{c})
      </text>
      <text x={sx(b) + 6} y={sy(d) + 14} fill="var(--ink)" fontSize={12}>
        e2→({b},{d})
      </text>
    </svg>
  );
}

function GraphCutSvg({
  colors,
  edges,
  degrees,
  onToggleNode,
}: {
  colors: (0 | 1)[];
  edges: { u: number; v: number; isCut: boolean }[];
  degrees: number[];
  onToggleNode: (idx: number) => void;
}) {
  const coords: readonly [number, number][] = [
    [130, 62],
    [130, 194],
    [260, 194],
    [390, 194],
    [260, 62],
    [390, 62],
  ];

  return (
    <svg
      viewBox="0 0 520 256"
      style={svgFrameStyle}
      role="img"
      aria-label="6-node K3,3 graph coloring and cut edges"
    >
      {edges.map((edge, idx) => {
        const p1 = coords[edge.u]!;
        const p2 = coords[edge.v]!;
        return (
          <line
            key={idx}
            x1={p1[0]}
            y1={p1[1]}
            x2={p2[0]}
            y2={p2[1]}
            stroke={edge.isCut ? "var(--pass)" : "var(--muted)"}
            strokeWidth={edge.isCut ? 3 : 1.5}
            strokeDasharray={edge.isCut ? undefined : "5 4"}
            opacity={edge.isCut ? 1 : 0.6}
          />
        );
      })}
      {coords.map(([cx, cy], idx) => {
        const col = colors[idx] ?? 0;
        return (
          <g
            key={idx}
            onClick={() => onToggleNode(idx)}
            style={{ cursor: "pointer" }}
          >
            <circle
              cx={cx}
              cy={cy}
              r={22}
              fill={col === 1 ? "var(--trace)" : "var(--a2-surface)"}
              stroke={col === 1 ? "var(--ink)" : "var(--trace)"}
              strokeWidth={2.5}
            />
            <text
              x={cx}
              y={cy + 4}
              textAnchor="middle"
              fill={col === 1 ? "#ffffff" : "var(--ink)"}
              fontSize={13}
              fontWeight={700}
            >
              {idx} (d={degrees[idx]})
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function CltHistogramSvg({
  bins,
  dist,
  empiricalMean,
}: {
  bins: { label: string; count: number }[];
  dist: "uniform" | "exponential";
  empiricalMean: number;
}) {
  const w = 520;
  const h = 230;
  const padL = 34;
  const padR = 16;
  const padT = 22;
  const padB = 34;
  const maxCount = Math.max(25, ...bins.map((b) => b.count));
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;
  const barW = plotW / bins.length;
  const maxDomain = dist === "uniform" ? 1.0 : 2.5;
  const meanX = padL + (Math.min(maxDomain, Math.max(0, empiricalMean)) / maxDomain) * plotW;

  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      style={svgFrameStyle}
      role="img"
      aria-label="Sampling distribution histogram of 240 sample means"
    >
      <line x1={padL} y1={h - padB} x2={w - padR} y2={h - padB} stroke="var(--a2-edge)" />
      {bins.map((bin, i) => {
        const bh = (bin.count / maxCount) * plotH;
        const x = padL + i * barW + 3;
        const y = h - padB - bh;
        return (
          <g key={bin.label}>
            <rect
              x={x}
              y={y}
              width={Math.max(4, barW - 6)}
              height={bh}
              rx={3}
              fill="var(--trace)"
              opacity={0.85}
            />
            <text
              x={x + Math.max(4, barW - 6) / 2}
              y={Math.max(padT + 10, y - 4)}
              textAnchor="middle"
              fill="var(--muted)"
              fontSize={10}
            >
              {bin.count}
            </text>
            {i % 2 === 0 && (
              <text
                x={x + Math.max(4, barW - 6) / 2}
                y={h - 12}
                textAnchor="middle"
                fill="var(--muted)"
                fontSize={10}
              >
                {bin.label.split("-")[0]}
              </text>
            )}
          </g>
        );
      })}
      <line
        x1={meanX}
        y1={padT}
        x2={meanX}
        y2={h - padB}
        stroke="var(--warn)"
        strokeWidth={2}
        strokeDasharray="4 4"
      />
      <text x={Math.min(w - 90, meanX + 6)} y={padT + 12} fill="var(--warn)" fontSize={11} fontWeight={700}>
        mean={empiricalMean.toFixed(2)}
      </text>
    </svg>
  );
}

function BetaCurveSvg({
  curvePoints,
  postMean,
}: {
  curvePoints: { p: number; y: number }[];
  postMean: number;
}) {
  const w = 520;
  const h = 230;
  const pad = 30;
  const toSx = (p: number) => pad + p * (w - pad * 2);
  const toSy = (y: number) => h - pad - y * (h - pad * 2);

  const linePts = curvePoints.map((pt) => `${toSx(pt.p).toFixed(1)},${toSy(pt.y).toFixed(1)}`);
  const areaPts = [
    `${toSx(0).toFixed(1)},${toSy(0).toFixed(1)}`,
    ...linePts,
    `${toSx(1).toFixed(1)},${toSy(0).toFixed(1)}`,
  ].join(" ");

  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      style={svgFrameStyle}
      role="img"
      aria-label="Beta posterior probability density curve"
    >
      <line x1={pad} y1={h - pad} x2={w - pad} y2={h - pad} stroke="var(--a2-edge)" />
      <polygon points={areaPts} fill="var(--trace-soft)" />
      <polyline fill="none" stroke="var(--trace)" strokeWidth={2.5} points={linePts.join(" ")} />
      <line
        x1={toSx(postMean)}
        y1={pad}
        x2={toSx(postMean)}
        y2={h - pad}
        stroke="var(--pass)"
        strokeWidth={2}
        strokeDasharray="4 4"
      />
      <text x={toSx(postMean) + 6} y={pad + 14} fill="var(--pass)" fontSize={12} fontWeight={700}>
        E[p]={postMean.toFixed(3)}
      </text>
      <text x={pad} y={h - 10} fill="var(--muted)" fontSize={11}>
        0.0
      </text>
      <text x={w - pad - 18} y={h - 10} fill="var(--muted)" fontSize={11}>
        1.0
      </text>
    </svg>
  );
}

function OlsRidgeSvg({
  result,
}: {
  result: ReturnType<typeof fitOlsAndRidge>;
}) {
  const w = 520;
  const h = 250;
  const pad = 34;
  const maxX = 10;
  const maxY = 32;
  const toSx = (x: number) => pad + (x / maxX) * (w - pad * 2);
  const toSy = (y: number) => h - pad - (Math.max(0, Math.min(maxY, y)) / maxY) * (h - pad * 2);

  const lineSegment = (slope: number, intercept: number) => ({
    x1: toSx(0),
    y1: toSy(intercept),
    x2: toSx(10),
    y2: toSy(slope * 10 + intercept),
  });

  const trueLine = lineSegment(result.trueSlope, 0);
  const olsLine = lineSegment(result.olsSlope, result.olsIntercept);
  const ridgeLine = lineSegment(result.ridgeSlope, result.ridgeIntercept);

  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      style={svgFrameStyle}
      role="img"
      aria-label="Scatter plot comparing true line, OLS line, and Ridge regression line"
    >
      <line x1={pad} y1={h - pad} x2={w - pad} y2={h - pad} stroke="var(--a2-edge)" />
      <line x1={pad} y1={pad} x2={pad} y2={h - pad} stroke="var(--a2-edge)" />
      <line {...trueLine} stroke="var(--muted)" strokeWidth={1.8} strokeDasharray="5 4" />
      <line {...olsLine} stroke="var(--fail)" strokeWidth={2.2} />
      <line {...ridgeLine} stroke="var(--pass)" strokeWidth={2.5} />
      {result.points.map((pt, i) => (
        <circle
          key={i}
          cx={toSx(pt.x)}
          cy={toSy(pt.y)}
          r={pt.isOutlier ? 6.5 : 4.5}
          fill={pt.isOutlier ? "var(--warn)" : "var(--trace)"}
        />
      ))}
      <text x={pad + 8} y={pad + 14} fill="var(--muted)" fontSize={11}>
        --- True (slope 2.0)
      </text>
      <text x={pad + 8} y={pad + 30} fill="var(--fail)" fontSize={11}>
        — OLS ({result.olsSlope.toFixed(2)})
      </text>
      <text x={pad + 8} y={pad + 46} fill="var(--pass)" fontSize={11}>
        — Ridge ({result.ridgeSlope.toFixed(2)})
      </text>
    </svg>
  );
}

function AttentionHeatmapSvg({
  weights,
  causal,
}: {
  weights: number[][];
  causal: boolean;
}) {
  const w = 420;
  const h = 230;
  const startX = 95;
  const startY = 34;
  const cellW = 68;
  const cellH = 42;

  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      style={svgFrameStyle}
      role="img"
      aria-label="4x4 attention weight heatmap"
    >
      {[0, 1, 2, 3].map((j) => (
        <text
          key={`col-${j}`}
          x={startX + j * cellW + cellW / 2}
          y={22}
          textAnchor="middle"
          fill="var(--muted)"
          fontSize={12}
          fontWeight={700}
        >
          K{j}
        </text>
      ))}
      {weights.map((row, i) => (
        <g key={`row-${i}`}>
          <text
            x={startX - 14}
            y={startY + i * cellH + cellH / 2 + 4}
            textAnchor="end"
            fill="var(--muted)"
            fontSize={12}
            fontWeight={700}
          >
            Q{i}
          </text>
          {row.map((val, j) => {
            const masked = causal && j > i;
            const x = startX + j * cellW;
            const y = startY + i * cellH;
            return (
              <g key={`${i}-${j}`}>
                <rect
                  x={x + 2}
                  y={y + 2}
                  width={cellW - 4}
                  height={cellH - 4}
                  rx={6}
                  fill={masked ? "var(--a2-surface)" : "var(--trace)"}
                  fillOpacity={masked ? 1 : 0.12 + val * 0.85}
                  stroke="var(--a2-edge)"
                />
                <text
                  x={x + cellW / 2}
                  y={y + cellH / 2 + 4}
                  textAnchor="middle"
                  fill={masked ? "var(--muted)" : val > 0.5 ? "#ffffff" : "var(--ink)"}
                  fontSize={12}
                  fontWeight={700}
                >
                  {masked ? "masked" : val.toFixed(2)}
                </text>
              </g>
            );
          })}
        </g>
      ))}
    </svg>
  );
}

function SimpsonBarsSvg({
  result,
}: {
  result: ReturnType<typeof evaluateSimpsonAndSeeds>;
}) {
  const w = 520;
  const h = 230;
  const padL = 36;
  const padB = 34;
  const maxBarH = 140;

  const groups = result.stratified
    ? [
        { label: "Pooled", a: result.pooledRateA, b: result.pooledRateB },
        { label: "Mild", a: result.mildRateA, b: result.mildRateB },
        { label: "Severe", a: result.severeRateA, b: result.severeRateB },
      ]
    : [{ label: "Pooled (All Patients)", a: result.pooledRateA, b: result.pooledRateB }];

  const groupW = (w - padL * 2) / groups.length;

  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      style={svgFrameStyle}
      role="img"
      aria-label="Comparison of Treatment A and Treatment B recovery rates"
    >
      <line x1={padL} y1={h - padB} x2={w - padL} y2={h - padB} stroke="var(--a2-edge)" />
      {groups.map((g, idx) => {
        const cx = padL + idx * groupW + groupW / 2;
        const barW = Math.min(48, groupW * 0.28);
        const hA = g.a * maxBarH;
        const hB = g.b * maxBarH;
        return (
          <g key={g.label}>
            <rect
              x={cx - barW - 4}
              y={h - padB - hA}
              width={barW}
              height={hA}
              rx={4}
              fill="var(--trace)"
            />
            <text
              x={cx - barW / 2 - 4}
              y={h - padB - hA - 6}
              textAnchor="middle"
              fill="var(--ink)"
              fontSize={11}
            >
              A {(g.a * 100).toFixed(0)}%
            </text>
            <rect
              x={cx + 4}
              y={h - padB - hB}
              width={barW}
              height={hB}
              rx={4}
              fill="var(--pass)"
            />
            <text
              x={cx + barW / 2 + 4}
              y={h - padB - hB - 6}
              textAnchor="middle"
              fill="var(--ink)"
              fontSize={11}
            >
              B {(g.b * 100).toFixed(0)}%
            </text>
            <text
              x={cx}
              y={h - 12}
              textAnchor="middle"
              fill="var(--muted)"
              fontSize={12}
              fontWeight={700}
            >
              {g.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
