import { useRef, useState } from "react";
import { z } from "zod";
import { modelFeedbackText } from "../../../content/immersion/modelFeedbackCopy";
import {
  irisTable,
  airTable,
  irisSource,
  airSource,
} from "../../../content/academy2/data/datasets";
import {
  initialOptions,
  modelNames,
  models,
  type Metrics,
  type Mode,
  type MLResult,
  type SplitOptions,
} from "../../../grading/academy2/data/ml";
import {
  parseCSV,
  parseJSON,
  maxImport,
  tableCSV,
  type Table,
} from "../../../grading/academy2/data/table";
import type { ModelKind } from "../../../grading/academy2/data/ml-models";
import { compareOnHoldout } from "../../../grading/academy2/data/projects";
import { runML } from "./mlClient";
import { XYChart } from "./Plots";
import Reasoning from "./Reasoning";
import { LabReturn, saveReport, saveWorkspace, Workspaces } from "./workspaces";
import { downloadText } from "../study/files";
import "./data.css";

type DatasetKind = "iris" | "air" | "local";
const numerical = (table: Table) =>
  table.columns.filter(
    (_, i) =>
      table.rows.some((row) => typeof row[i] === "number") &&
      table.rows.every((row) => row[i] === null || typeof row[i] === "number"),
  );
const settingsSchema = z.object({
  model: z.string(),
  mode: z.enum(["classification", "multiclass", "regression", "clustering"]),
  features: z.array(z.string()).max(8),
  target: z.string(),
  positive: z.string(),
  standard: z.boolean(),
  pca: z.boolean(),
  trainPercent: z.number(),
  validationPercent: z.number(),
  query: z.array(z.number()).max(8).optional(),
  threshold: z.number(),
  folds: z.number(),
  balance: z.boolean(),
  selfTrain: z.boolean(),
  leakDemo: z.boolean(),
  epochs: z.number(),
  rate: z.number(),
  lambda: z.number(),
  k: z.number(),
  depth: z.number(),
  seed: z.number(),
  epsilon: z.number(),
});
const storeSchema = z.object({
  version: z.literal(1),
  source: z.enum(["iris", "air", "local"]),
  input: z.string().max(maxImport),
  format: z.enum(["csv", "json"]),
  options: settingsSchema,
});
const scenarioModel: Record<string, ModelKind> = {
  linear: "linear",
  ridge: "ridge",
  logistic: "logistic",
  softmax: "softmax",
  knn: "knn",
  bayes: "bayes",
  tree: "tree",
  forest: "forest",
  svm: "svm",
  boosting: "boosting",
  kmeans: "kmeans",
  hierarchy: "hierarchy",
  dbscan: "dbscan",
  neural: "neural",
};
const relevantModes: Mode[] = [
  "classification",
  "multiclass",
  "regression",
  "clustering",
];
const modelTitles: Record<ModelKind, string> = {
  linear: "Linear regression",
  ridge: "Ridge regression",
  logistic: "Logistic regression",
  softmax: "Softmax multinomial logistic regression",
  knn: "K-nearest neighbors",
  bayes: "Gaussian naive Bayes",
  tree: "CART decision tree",
  forest: "Random forest",
  svm: "Linear SVM",
  boosting: "Gradient-boosted trees",
  neural: "Two-layer neural network",
  kmeans: "K-means",
  hierarchy: "Agglomerative hierarchical clustering",
  dbscan: "DBSCAN",
};

const modeLabels: Record<Mode, string> = {
  classification: "Binary classification",
  multiclass: "Multiclass classification",
  regression: "Regression",
  clustering: "Unsupervised clustering",
};
const format = (value: number | null | undefined) =>
  value == null ? "—" : Number(value.toPrecision(5)).toString();
const pick = (mode: Mode, options: SplitOptions) => ({
  ...options,
  mode,
  model: models(mode)[0]!,
  balance: mode === "classification" && options.balance,
  selfTrain: mode === "classification" && options.selfTrain,
});
function settings(scenario: string) {
  const model = scenarioModel[scenario] ?? "logistic";
  const mode: Mode =
    model === "softmax"
      ? "multiclass"
      : model === "linear" || model === "ridge"
        ? "regression"
        : models("clustering").includes(model)
          ? "clustering"
          : "classification";
  return {
    ...initialOptions,
    model,
    mode,
    features:
      mode === "regression"
        ? ["petal_length", "petal_width"]
        : initialOptions.features,
    target: mode === "regression" ? "sepal_length" : "species",
    pca: scenario === "pca",
    selfTrain: scenario === "semi",
    folds: scenario === "cv" ? 4 : 0,
  };
}
export type MLEvidence = {
  source: DatasetKind;
  result?: MLResult;
  comparison?: MLResult;
  final?: MLResult;
};
function metricRows(m: Metrics) {
  if (m.kind === "multiclass")
    return [
      ["Accuracy", m.accuracy],
      ["Macro F1", m.macroF1],
      ["Micro F1", m.microF1],
      ["Weighted F1", m.weightedF1],
    ] as const;
  return m.kind === "classification"
    ? ([
        ["Accuracy", m.accuracy],
        ["Precision", m.precision],
        ["Recall", m.recall],
        ["F1", m.f1],
        ["ROC–AUC", m.auc],
      ] as const)
    : ([
        ["MAE", m.mae],
        ["MSE", m.mse],
        ["RMSE", m.rmse],
        ["R²", m.r2],
      ] as const);
}
function Measure({ title, result }: { title: string; result: Metrics }) {
  return (
    <div className="p3-measure">
      <h3>{title}</h3>
      <dl className="p3-values">
        {metricRows(result).map(([name, value]) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd>{format(value)}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
function summarize(result: MLResult) {
  const { options: h } = result;
  return [
    "# " + modelTitles[result.model] + " · Training report",
    "Dataset fingerprint: " + result.fingerprint,
    result.evaluation === "final"
      ? "Final evaluation"
      : "Development · Validation tuning",
    "Task: " +
      modeLabels[h.mode] +
      ", split seed: " +
      h.seed +
      ", threshold: " +
      h.threshold +
      ".",
    "Features: " +
      h.features.join(", ") +
      " · Target: " +
      (h.mode !== "clustering" ? h.target : "None") +
      (h.mode === "classification" ? " · Positive class: " + h.positive : "") +
      ".",
    "Train: " +
      result.trainSize +
      " · Validation: " +
      result.validationSize +
      " · Test: " +
      result.testSize +
      " · Fitted rows: " +
      result.fittedSize +
      ".",
    "Observed runtime: " + result.elapsed.toFixed(3) + " ms.",
    h.leakDemo
      ? "The leakage comparison fits preprocessing with access to the full dataset. Its metrics are unsuitable for final evaluation."
      : "Supervised models fit their preprocessors using training records only.",
    modelFeedbackText(result.details),
    "Hyperparameters: " + JSON.stringify(h),
    ...(result.validation
      ? [
          "## Validation",
          ...metricRows(result.validation).map(
            ([name, value]) => "- " + name + " " + format(value),
          ),
        ]
      : []),
    ...(result.test
      ? [
          "## Final test",
          ...metricRows(result.test).map(
            ([name, value]) => "- " + name + " " + format(value),
          ),
        ]
      : []),
    ...(result.cv.length
      ? ["## Cross-validation within the training set", result.cv.map(format).join(", ")]
      : []),
  ].join("\n\n");
}
export default function MLPlayground({
  scenario = "logistic",
  topic,
  onEvidence,
  modelOnly = false,
}: {
  scenario?: string;
  topic?: string;
  onEvidence?: (value: MLEvidence) => void;
  modelOnly?: boolean;
}) {
  const [data, setData] = useState<Table>(irisTable),
    [source, setSource] = useState<DatasetKind>("iris");
  const [text, setText] = useState(""),
    [fileText, setFileText] = useState(""),
    [formatType, setFormatType] = useState<"csv" | "json">("csv");
  const [options, setOptions] = useState<SplitOptions>(() =>
      settings(scenario),
    ),
    [other, setOther] = useState<ModelKind>(
      scenario === "softmax" ? "knn" : "tree",
    );
  const [result, setResult] = useState<MLResult>(),
    [comparison, setComparison] = useState<MLResult>();
  const [finalResult, setFinalResult] = useState<MLResult>();
  const finalized = useRef(new Set<string>());
  const configurationVersion = useRef(0);
  const [query, setQuery] = useState(""),
    [error, setError] = useState(""),
    [notice, setNotice] = useState(""),
    [busy, setBusy] = useState(false);
  const [leak, setLeak] = useState<MLResult>(),
    [showTest, setShowTest] = useState(false);
  const [contrast, setContrast] = useState<{
    title: string;
    value: MLResult;
  }>();
  const numeric = numerical(data);
  const possible =
    options.mode === "clustering"
      ? []
      : [
          ...new Set(
            data.rows
              .map((row) => row[data.columns.indexOf(options.target)])
              .filter((cell) => cell != null)
              .map(String),
          ),
        ];
  const reasoning = [
    "temperature",
    "retrieve",
    "rules",
    "astar",
    "minimax",
  ].includes(scenario);
  function clear(nextSource = source) {
    configurationVersion.current++;
    setError("");
    setNotice("");
    setResult(undefined);
    setFinalResult(undefined);
    setComparison(undefined);
    setLeak(undefined);
    setContrast(undefined);
    setShowTest(false);
    onEvidence?.({ source: nextSource });
  }
  function load(table: Table, origin: DatasetKind) {
    clear(origin);
    setSource(origin);
    setData(table);
    const numeric = numerical(table),
      categories = table.columns.filter((key) => !numeric.includes(key)),
      defaultMode =
        origin === "iris"
          ? "classification"
          : categories.length
            ? "classification"
            : "regression";
    const label =
      defaultMode === "classification"
        ? (categories[0] ?? table.columns.at(-1)!)
        : (numeric.at(-1) ?? "");
    const first = table.rows.find(
      (row) => row[table.columns.indexOf(label)] != null,
    )?.[table.columns.indexOf(label)];
    setOptions({
      ...initialOptions,
      mode: defaultMode,
      model: models(defaultMode)[0]!,
      target: label,
      positive: String(first ?? "1"),
      features: numeric.filter((key) => key !== label).slice(-2),
    });
    setOther(defaultMode === "classification" ? "tree" : "ridge");
  }
  function update<K extends keyof SplitOptions>(
    key: K,
    value: SplitOptions[K],
  ) {
    clear();
    setOptions((current) => ({ ...current, [key]: value }));
  }
  async function train(
    type: "fit" | "compare" | "leak" | "contrast" | "final",
  ) {
    const version = configurationVersion.current;
    const current = () => version === configurationVersion.current;
    setError("");
    setNotice("");
    setBusy(true);
    try {
      const inputs: SplitOptions = {
        ...options,
        query: query.trim()
          ? query
              .trim()
              .split(/[，,\s]+/)
              .map(Number)
          : undefined,
      };
      if (type === "compare") {
        if (!result) throw Error("Train a baseline model first.");
        const next = await runML(data, {
          ...result.options,
          model: other,
          query: undefined,
          leakDemo: false,
        });
        if (!current()) return;
        if (!compareOnHoldout(result, next))
          throw Error("The data or evaluation configuration changed. The results are not comparable.");
        setComparison(next);
        onEvidence?.({ source, result, comparison: next, final: finalResult });
      } else if (type === "final") {
        if (!result || finalized.current.has(result.fingerprint))
          throw Error(
            "The holdout test for this dataset has already been released in this session. Continue tuning on the validation set only.",
          );
        const next = await runML(data, result.options, "final");
        if (!current()) return;
        if (next.fingerprint !== result.fingerprint || !next.test)
          throw Error("The data changed or the final evaluation could not be verified.");
        finalized.current.add(next.fingerprint);
        setFinalResult(next);
        setShowTest(true);
        onEvidence?.({ source, result, comparison, final: next });
      } else if (type === "leak") {
        if (!result) throw Error("Fit a model on the training set first.");
        const next = await runML(data, { ...inputs, leakDemo: true });
        if (current()) setLeak(next);
      } else if (type === "contrast") {
        if (!result) throw Error("Obtain the baseline result first.");
        const h = result.options;
        let next: SplitOptions = { ...h, query: undefined };
        let title: string;
        if (["tree", "forest", "boosting"].includes(h.model)) {
          const depth = h.depth <= 2 ? 6 : 1;
          next = { ...next, depth };
          title = "Same model with depth " + depth;
        } else if (h.model === "knn") {
          const k = h.k === 1 ? 11 : 1;
          next = { ...next, k };
          title = "Same model with neighbor count " + k;
        } else if (h.model === "bayes") {
          const standard = !h.standard;
          next = { ...next, standard };
          title = standard ? "Gaussian model · standardized" : "Gaussian model · original scale";
        } else {
          const lambda = h.lambda < 0.25 ? 0.6 : 0;
          next = {
            ...next,
            lambda,
            model: h.model === "linear" ? "ridge" : h.model,
          };
          title = "L2 coefficient " + lambda;
        }
        const value = await runML(data, next);
        if (current()) setContrast({ title, value });
      } else {
        setComparison(undefined);
        setLeak(undefined);
        setContrast(undefined);
        setResult(undefined);
        setFinalResult(undefined);
        setShowTest(false);
        onEvidence?.({ source });
        const next = await runML(data, inputs);
        if (!current()) return;
        setResult(next);
        onEvidence?.({ source, result: next });
      }
    } catch (e) {
      if (current())
        setError(e instanceof Error ? modelFeedbackText(e.message) : "Training could not complete.");
    } finally {
      setBusy(false);
    }
  }
  const numberSetting = (
    key: keyof Pick<
      SplitOptions,
      | "seed"
      | "epochs"
      | "rate"
      | "lambda"
      | "threshold"
      | "k"
      | "depth"
      | "epsilon"
      | "trainPercent"
      | "validationPercent"
      | "folds"
    >,
    label: string,
    min: number,
    max: number,
    step = 1,
  ) => (
    <label>
      {label}
      <input
        type="number"
        value={options[key]}
        min={min}
        max={max}
        step={step}
        onChange={(e) => update(key, Number(e.target.value))}
      />
    </label>
  );
  const booleanSetting = (
    key: keyof Pick<SplitOptions, "balance" | "standard" | "pca" | "selfTrain">,
    label: string,
  ) => (
    <label className="p3-check">
      <input
        type="checkbox"
        checked={options[key]}
        onChange={(e) => update(key, e.target.checked)}
      />
      {label}
    </label>
  );
  return (
    <div className="p3-lab">
      <LabReturn topic={topic} />
      {reasoning && !modelOnly && (
        <Reasoning key={scenario} initial={scenario} topic={topic} />
      )}
      <div className="p3-grid p3-ml-grid">
        <section className="a2-panel p3-card">
          <h2>Training configuration</h2>
          <p>
            {source === "iris"
              ? "UCI Iris · Flower measurements"
              : source === "air"
                ? "New York Air Quality · Field measurements"
                : "Local dataset"}{" "}
            · {data.rows.length} rows
            {source !== "local" && (
              <>
                {" "}
                ·{" "}
                <a
                  href={source === "iris" ? irisSource : airSource}
                  target="_blank"
                  rel="noreferrer"
                >
                  Data source ↗
                </a>
              </>
            )}
          </p>
          <fieldset disabled={busy}>
            <div className="row">
              <button
                type="button"
                className="btn secondary"
                onClick={() => {
                  load(irisTable, "iris");
                  setFileText("");
                }}
              >
                Use Iris
              </button>
              <button
                type="button"
                className="btn secondary"
                onClick={() => {
                  load(airTable, "air");
                  setFileText("");
                }}
              >
                Use Air Quality
              </button>
            </div>
            <details>
              <summary>Choose custom data</summary>
              <label>
                Data format
                <select
                  value={formatType}
                  onChange={(e) =>
                    setFormatType(e.target.value as typeof formatType)
                  }
                >
                  <option value="csv">CSV</option>
                  <option value="json">JSON</option>
                </select>
              </label>
              <label>
                Paste training data
                <textarea
                  rows={3}
                  maxLength={maxImport}
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                />
              </label>
              <button
                type="button"
                className="btn secondary"
                onClick={() => {
                  try {
                    load(
                      formatType === "csv" ? parseCSV(text) : parseJSON(text),
                      "local",
                    );
                    setFileText(text);
                  } catch (e) {
                    setError(e instanceof Error ? e.message : "The data could not be read.");
                  }
                }}
              >
                Import training data
              </button>
              <label>
                Choose a CSV or JSON file
                <input
                  type="file"
                  accept=".csv,.json"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    try {
                      if (file.size > maxImport * 4) throw Error("The file is too large.");
                      const kind = file.name.toLowerCase().endsWith(".json")
                          ? "json"
                          : "csv",
                        input = await file.text();
                      load(
                        kind === "csv" ? parseCSV(input) : parseJSON(input),
                        "local",
                      );
                      setFormatType(kind);
                      setFileText(input);
                    } catch (e) {
                      setError(
                        e instanceof Error ? e.message : "The file could not be read.",
                      );
                    }
                  }}
                />
              </label>
            </details>
            <div className="p3-fields">
              <label>
                Machine learning task
                <select
                  value={options.mode}
                  onChange={(e) => {
                    clear();
                    const mode = e.target.value as Mode;
                    setOptions((current) => {
                      const next = pick(mode, current),
                        target =
                          mode === "regression"
                            ? numeric.includes(next.target)
                              ? next.target
                              : (numeric.at(-1) ?? "")
                            : next.target;
                      return {
                        ...next,
                        target,
                        features: next.features.filter(
                          (name) => name !== target,
                        ),
                      };
                    });
                    setOther(
                      mode === "regression"
                        ? "ridge"
                        : mode === "classification"
                          ? "tree"
                          : mode === "multiclass"
                            ? "knn"
                            : "hierarchy",
                    );
                  }}
                >
                  {relevantModes.map((mode) => (
                    <option key={mode} value={mode}>
                      {modeLabels[mode]}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Model
                <select
                  value={options.model}
                  onChange={(e) => update("model", e.target.value as ModelKind)}
                >
                  {models(options.mode).map((model) => (
                    <option key={model} value={model}>
                      {modelTitles[model]}
                    </option>
                  ))}
                </select>
              </label>
              {options.mode !== "clustering" && (
                <label>
                  Label column
                  <select
                    value={options.target}
                    onChange={(e) => {
                      const target = e.target.value;
                      clear();
                      setOptions((current) => ({
                        ...current,
                        target,
                        features: current.features.filter(
                          (name) => name !== target,
                        ),
                        positive: String(
                          data.rows.find(
                            (row) => row[data.columns.indexOf(target)] != null,
                          )?.[data.columns.indexOf(target)] ?? "",
                        ),
                      }));
                    }}
                  >
                    {(options.mode === "regression"
                      ? numeric
                      : data.columns
                    ).map((key) => (
                      <option key={key}>{key}</option>
                    ))}
                  </select>
                </label>
              )}
              {options.mode === "classification" && (
                <label>
                  Positive class (all other labels become negative)
                  <select
                    value={options.positive}
                    onChange={(e) => update("positive", e.target.value)}
                  >
                    {possible.map((value) => (
                      <option key={value}>{value}</option>
                    ))}
                  </select>
                </label>
              )}
            </div>
            <fieldset className="p3-feature-list">
              <legend>Input features</legend>
              {numeric
                .filter(
                  (key) =>
                    options.mode === "clustering" || key !== options.target,
                )
                .map((key) => (
                  <label className="p3-check" key={key}>
                    <input
                      type="checkbox"
                      checked={options.features.includes(key)}
                      onChange={(e) =>
                        update(
                          "features",
                          e.target.checked
                            ? [...options.features, key]
                            : options.features.filter((name) => name !== key),
                        )
                      }
                    />
                    {key}
                  </label>
                ))}
            </fieldset>
            <div className="p3-fields">
              {booleanSetting("standard", "Standardize numeric features")}
              {booleanSetting("pca", "Reduce to two principal components")}
            </div>
            <details>
              <summary>Data splits and hyperparameters</summary>
              <div className="p3-fields">
                {numberSetting("seed", "Random seed", 0, 2147483647)}
                {options.mode !== "clustering" && (
                  <>
                    {numberSetting("trainPercent", "Training share (%)", 40, 80)}
                    {numberSetting("validationPercent", "Validation share (%)", 10, 30)}
                    {numberSetting(
                      "folds",
                      "Cross-validation folds on the training set (0 to disable)",
                      0,
                      8,
                    )}
                  </>
                )}
                {numberSetting("epochs", "Epochs or trees", 1, 500)}
                {numberSetting("rate", "Learning rate", 0.0001, 1, 0.01)}
                {numberSetting("lambda", "L2 regularization coefficient", 0, 2, 0.01)}
                {numberSetting("k", "Neighbors, clusters, or hidden layer size", 1, 32)}
                {numberSetting("depth", "Maximum tree depth", 1, 8)}
                {options.model === "dbscan" &&
                  numberSetting("epsilon", "DBSCAN neighborhood radius", 0.01, 20, 0.05)}
                {options.mode === "classification" && (
                  <>
                    {numberSetting("threshold", "Positive class threshold", 0, 1, 0.01)}
                    {booleanSetting("balance", "Resample only the training set to balance the classes")}
                    {booleanSetting(
                      "selfTrain",
                      "Hide some training labels and self-train at a 90% confidence threshold",
                    )}
                  </>
                )}
              </div>
            </details>
            {options.mode !== "clustering" && (
              <label>
                Custom prediction input, comma-separated in selected feature order
                <input
                  value={query}
                  onChange={(e) => {
                    clear();
                    setQuery(e.target.value);
                  }}
                  maxLength={400}
                />
              </label>
            )}
          </fieldset>
          <button
            type="button"
            className="btn"
            disabled={busy || !options.features.length}
            onClick={() => void train("fit")}
          >
            Train and predict
          </button>
          {busy && <p role="status">Computing in a worker…</p>}
          {error && (
            <p role="alert" className="feedback bad">
              {error}
            </p>
          )}
        </section>
        <section className="a2-panel p3-card">
          <h2>Results</h2>
          {!result && (
            <p>
              Select a dataset and features, then train a model. Compare models on the validation set before opening the holdout results.
            </p>
          )}
          {result && (
            <>
              <p>
                {modelTitles[result.model]} · Runtime {result.elapsed.toFixed(1)} ms
              </p>
              <p>{modelFeedbackText(result.details)}</p>
              <dl className="p3-values">
                <div>
                  <dt>Train</dt>
                  <dd>{result.trainSize}</dd>
                </div>
                <div>
                  <dt>Validation</dt>
                  <dd>{result.validationSize}</dd>
                </div>
                <div>
                  <dt>Test</dt>
                  <dd>{result.testSize}</dd>
                </div>
                <div>
                  <dt>Fitted rows</dt>
                  <dd>{result.fittedSize}</dd>
                </div>
                <div>
                  <dt>Dropped for missing label</dt>
                  <dd>{result.dropped}</dd>
                </div>
              </dl>
              {result.pseudo !== undefined && (
                <p>
                  This run included {result.pseudo}{" "}
                  pseudo-labels. Validation and test use the original labels.
                </p>
              )}
              {result.queryPrediction !== undefined && (
                <p role="status">
                  Prediction for custom input{" "}
                  {result.classNames?.[result.queryPrediction] ??
                    format(result.queryPrediction)}
                </p>
              )}
              {result.queryProbabilities && (
                <p>
                  {result.queryProbabilities
                    .map((p, i) => result.classNames?.[i] + " " + format(p))
                    .join(" · ")}
                </p>
              )}
              {result.validation && (
                <Measure title="Validation metrics" result={result.validation} />
              )}
              {result.cv.length > 0 && (
                <p>Training-fold scores: {result.cv.map(format).join(" · ")}</p>
              )}
              {result.gap !== undefined && (
                <p>Training minus validation accuracy: {format(result.gap)}</p>
              )}
              {result.variances && (
                <p>
                  PCA component sample variances: {result.variances.map(format).join(" · ")}
                </p>
              )}
              {result.labels && (
                <p>
                  Cluster membership counts{" "}
                  {[...new Set(result.labels)]
                    .sort((a, b) => a - b)
                    .map(
                      (n) =>
                        (n < 0 ? "Noise" : "Cluster " + n) +
                        " " +
                        result.labels!.filter((v) => v === n).length,
                    )
                    .join(" · ")}
                </p>
              )}
              {result.losses.length > 0 && (
                <XYChart
                  title={
                    result.options.mode === "clustering"
                      ? "Clustering objective by iteration"
                      : "Training loss curve"
                  }
                  points={result.losses.map((y, i) => ({ x: i + 1, y }))}
                  xLabel="Iteration"
                  yLabel="Training objective"
                  line
                />
              )}
              {result.labels && (
                <XYChart
                  title="Clusters and noise"
                  points={result.points.map((row) => ({
                    ...row,
                    group: row.label,
                  }))}
                  xLabel={result.features[0]}
                  yLabel={result.features[1]}
                />
              )}
              {result.options.mode !== "clustering" && (
                <section aria-label="Final evaluation">
                  <h3>Final evaluation</h3>
                  <p>
                    Select the model and parameters on the validation set. Run final evaluation once you settle on a configuration. Each dataset’s test results can be unlocked once per session. Any later tuning is exploratory.
                  </p>
                  <button
                    type="button"
                    className="btn secondary"
                    disabled={
                      busy ||
                      (!finalResult &&
                        finalized.current.has(result.fingerprint))
                    }
                    onClick={() =>
                      finalResult
                        ? setShowTest((value) => !value)
                        : void train("final")
                    }
                  >
                    {showTest ? "Hide test results" : "Show holdout test results"}
                  </button>
                </section>
              )}
              {showTest && finalResult?.test && (
                <>
                  <Measure title="Test metrics" result={finalResult.test} />
                  {finalResult.test.kind === "classification" && (
                    <>
                      <table className="p3-confusion" aria-label="Confusion matrix">
                        <caption>Confusion matrix (rows are actual labels)</caption>
                        <thead>
                          <tr>
                            <th scope="col">Actual / predicted</th>
                            <th scope="col">Negative</th>
                            <th scope="col">Positive</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr>
                            <th scope="row">Negative</th>
                            <td>{finalResult.test.tn}</td>
                            <td>{finalResult.test.fp}</td>
                          </tr>
                          <tr>
                            <th scope="row">Positive</th>
                            <td>{finalResult.test.fn}</td>
                            <td>{finalResult.test.tp}</td>
                          </tr>
                        </tbody>
                      </table>
                      {!!finalResult.test.roc.length && (
                        <XYChart
                          title="ROC curve"
                          points={finalResult.test.roc.map(([x, y]) => ({
                            x,
                            y,
                          }))}
                          xLabel="FPR"
                          yLabel="TPR"
                          line
                        />
                      )}
                      {!!finalResult.boundary && (
                        <XYChart
                          title="Decision boundary and test observations"
                          points={finalResult.points.map((row) => ({
                            ...row,
                            group: row.label,
                          }))}
                          boundary={finalResult.boundary}
                          xLabel={result.features[0]}
                          yLabel={result.features[1]}
                          caption="The background shows predictions at the selected threshold. Points show actual labels (blue for negative and orange for positive). Other features are fixed at the fitted medians."
                        />
                      )}
                    </>
                  )}
                  {finalResult.test.kind === "multiclass" && (
                    <div
                      className="p3-table-scroll"
                      tabIndex={0}
                      role="region"
                      aria-label="Multiclass confusion matrix, scrollable horizontally"
                    >
                      <table aria-label="Multiclass confusion matrix">
                        <caption>
                          Confusion matrix. Rows are actual classes and columns are predictions.
                        </caption>
                        <thead>
                          <tr>
                            <th scope="col">Actual / predicted</th>
                            {finalResult.test.perClass.map(({ label }) => (
                              <th scope="col" key={label}>
                                {label}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {finalResult.test.matrix.map((row, i) => (
                            <tr key={i}>
                              <th scope="row">{finalResult.classNames?.[i]}</th>
                              {row.map((count, j) => (
                                <td key={j}>{count}</td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                  {finalResult.test.kind === "regression" && (
                    <XYChart
                      title="Actual values and model predictions"
                      xLabel="Actual"
                      yLabel="Predicted"
                      points={(finalResult.values ?? [])
                        .filter((row) => row.subset === "test")
                        .map((row) => ({ x: row.label, y: row.prediction }))}
                    />
                  )}
                </>
              )}
            </>
          )}
        </section>
      </div>
      {result && options.mode !== "clustering" && (
        <section className="a2-panel p3-card">
          <h2>Compare models on the same split</h2>
          <div className="p3-fields">
            <label>
              Comparison model
              <select
                value={
                  models(options.mode).includes(other)
                    ? other
                    : (models(options.mode)[1] ?? modelNames[options.model])
                }
                onChange={(e) => setOther(e.target.value as ModelKind)}
              >
                {models(options.mode).map((model) => (
                  <option key={model} value={model}>
                    {modelTitles[model]}
                  </option>
                ))}
              </select>
            </label>
            <button
              className="btn secondary"
              type="button"
              disabled={busy || other === result.model}
              onClick={() => void train("compare")}
            >
              Train comparison model
            </button>
            <button
              className="btn secondary"
              type="button"
              disabled={busy}
              onClick={() => void train("leak")}
            >
              Run preprocessing leakage comparison
            </button>
            <button
              className="btn secondary"
              type="button"
              disabled={busy}
              onClick={() => void train("contrast")}
            >
              Compare model complexity
            </button>
          </div>
          {comparison?.validation && (
            <Measure
              title={modelTitles[comparison.model] + " · Same validation set"}
              result={comparison.validation}
            />
          )}
          {contrast?.value.validation && (
            <>
              <Measure
                title={contrast.title + " · Same validation set"}
                result={contrast.value.validation}
              />
              {contrast.value.gap !== undefined && (
                <p>Comparison run’s training minus validation accuracy: {format(contrast.value.gap)}.</p>
              )}
            </>
          )}
          {leak?.validation && (
            <>
              <Measure
                title="Preprocess on the full table · Leakage comparison"
                result={leak.validation}
              />
              <p>
                Preprocessing used statistics from the validation and test sets, which violates the holdout design regardless of whether accuracy improves.
              </p>
            </>
          )}
        </section>
      )}
      <Workspaces
        kind="ml"
        save={(title) =>
          saveWorkspace("ml", title, {
            version: 1,
            source,
            input: fileText,
            format: formatType,
            options: {
              ...options,
              query: query.trim()
                ? query
                    .trim()
                    .split(/[，,\s]+/)
                    .map(Number)
                : undefined,
            },
          })
        }
        restore={(raw) => {
          const saved = storeSchema.parse(raw),
            h = saved.options as SplitOptions;
          if (!models(h.mode).includes(h.model))
            throw Error("The restore file contains an unknown model.");
          const table =
            saved.source === "iris"
              ? irisTable
              : saved.source === "air"
                ? airTable
                : saved.format === "csv"
                  ? parseCSV(saved.input)
                  : parseJSON(saved.input);
          load(table, saved.source);
          setFileText(saved.input);
          setText(saved.input);
          setFormatType(saved.format);
          setOptions(h);
          setQuery(h.query?.join(",") ?? "");
        }}
      />
      {result && (
        <div className="row">
          <button
            className="btn secondary"
            type="button"
            onClick={() => {
              const text =
                summarize(result) +
                (comparison ? "\n\n" + summarize(comparison) : "") +
                (finalResult ? "\n\n" + summarize(finalResult) : "");
              setNotice(
                saveReport(
                  "experiment",
                  topic ?? "ml",
                  modelTitles[result.model] + " · Training record",
                  text,
                )
                  ? "Report saved and downloaded."
                  : "Report downloaded. Browser storage is unavailable.",
              );
            }}
          >
            Save and download training report
          </button>
          {!!result.values?.length && (
            <button
              className="btn secondary"
              type="button"
              onClick={() =>
                downloadText(
                  "nico-predictions.csv",
                  tableCSV({
                    columns: ["subset", "row", "label", "prediction"],
                    rows: (finalResult?.values ?? result.values!).map((row) => [
                      row.subset,
                      row.row,
                      row.label,
                      row.prediction,
                    ]),
                  }),
                  "text/csv;charset=utf-8",
                )
              }
            >
              Export predictions as CSV
            </button>
          )}
          {notice && <p role="status">{notice}</p>}
        </div>
      )}
      {!reasoning && !modelOnly && <Reasoning topic={topic} />}
    </div>
  );
}
