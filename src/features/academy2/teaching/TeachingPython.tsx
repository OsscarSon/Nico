import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { CodeEditor } from "../../../sims/code/CodeEditor";
import { getPythonRunner, type RunResult } from "../../../runtime/python";
import {
  createNotebookPythonRunner,
  type TeachingPackage,
} from "../../../runtime/notebookPython";

let runningExample = false;
export default function TeachingPython({
  initial,
  transform,
  onResult,
  button = "Run Python",
  onChangeCode,
  packages,
  onCode,
}: {
  initial: string;
  transform?: (code: string) => string;
  onResult?: (result: RunResult) => void;
  button?: string;
  onChangeCode?: () => void;
  packages?: readonly TeachingPackage[];
  onCode?: (code: string) => void;
}) {
  const [code, setCode] = useState(initial),
    [running, setRunning] = useState(false);
  const [result, setResult] = useState<RunResult>();
  const [notice, setNotice] = useState("");
  const packageKey = [...new Set(packages)].sort().join(",");
  const runner = useMemo(
    () =>
      packageKey ? createNotebookPythonRunner(packageKey) : getPythonRunner(),
    [packageKey],
  );
  useEffect(
    () => () => {
      if (packageKey) runner.dispose();
    },
    [runner, packageKey],
  );
  const canStop = useSyncExternalStore(runner.subscribe, () => runner.running);
  async function run() {
    if (runningExample || runner.running || runner.status === "loading") {
      setNotice("A teaching example is running. Wait for it to finish.");
      return;
    }
    runningExample = true;
    setNotice("");
    setRunning(true);
    setResult(undefined);
    try {
      const run = await runner.run(transform?.(code) ?? code);
      setResult(run);
      onResult?.(run);
    } finally {
      runningExample = false;
      setRunning(false);
    }
  }
  return (
    <div className="teaching-python">
      <CodeEditor
        value={code}
        onChange={(value) => {
          setCode(value);
          onCode?.(value);
          onChangeCode?.();
        }}
        label="Python teaching example"
        language="python"
      />
      <div className="row">
        <button
          type="button"
          className="btn"
          disabled={running}
          onClick={() => void run()}
        >
          {button}
        </button>
        <button
          type="button"
          className="btn secondary"
          disabled={!running || !canStop}
          onClick={() => runner.stop()}
        >
          Stop execution
        </button>
        <button
          type="button"
          className="btn secondary"
          disabled={running}
          onClick={() => {
            setCode(initial);
            onCode?.(initial);
            onChangeCode?.();
            setResult(undefined);
          }}
        >
          Reset example
        </button>
      </div>
      {notice && <p role="status">{notice}</p>}
      {running && <p role="status">Preparing or running Python…</p>}
      {result && (
        <pre role="status" tabIndex={0}>
          {[
            result.loadError && "Python could not load: " + result.loadError,
            result.error,
            result.stdout,
            result.stderr,
            result.timedOut && "Execution timed out",
            result.stopped && "Stopped",
            result.truncated && "Output was truncated",
          ]
            .filter(Boolean)
            .join("\n") || "Execution completed with no text output."}
        </pre>
      )}
    </div>
  );
}
