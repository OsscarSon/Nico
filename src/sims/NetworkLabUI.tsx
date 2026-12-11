import { Feedback } from "../components/ui";
import { networkLabText } from "./networkLabCopy";
import "../styles/network-labs.css";
export type LabProps = { mode: "free" | "challenge"; onSolved?: () => void };
export type LabGrade = { ok: boolean; message: string };
export function LabTasks({ index, total, grade, done, onCheck, onNext, onReset, english = false, englishFeedback = false }: { index: number; total: number; grade: LabGrade | null; done: boolean; onCheck: () => void; onNext: () => void; onReset: () => void; english?: boolean; englishFeedback?: boolean }) {
  return <div className="net-task-controls">
    <p>{english ? "Task" : "操作任务"} {Math.min(index + 1, total)} / {total} · {english ? "Complete each task in the simulator." : "每项须有真实状态与结果"}</p>
    <div className="row">
      <button className="btn" disabled={done || grade?.ok === true} onClick={onCheck}>{english ? "Check task" : "检查当前任务"}</button>
      <button className="btn secondary" disabled={done || !grade?.ok} onClick={onNext}>
        {index + 1 === total ? (english ? "Finish challenge" : "完成挑战") : (english ? "Next task" : "下一任务")}
      </button>
      <button className="btn ghost" disabled={done} onClick={onReset}>{english ? "Reset task" : "重置当前任务"}</button>
    </div>
    {done ? <Feedback english={englishFeedback} ok>{english ? "All tasks passed. Continue to the quiz." : "全部操作任务通过，可以进入检查题。"}</Feedback> : grade && <Feedback english={englishFeedback} ok={grade.ok}>{english ? networkLabText(grade.message) : grade.message}</Feedback>}
  </div>;
}
export function LabTrace({ events, english = false }: { events: string[]; english?: boolean }) {
  return <details className="net-trace"><summary>{english ? `View event log (${events.length})` : `查看操作记录（${events.length}）`}</summary><ol>{events.map((t, i) => <li key={i}>{english ? networkLabText(t) : t}</li>)}</ol></details>;
}
