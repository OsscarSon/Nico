import { useEffect, useRef, useState } from "react";
import {
  describeSubnet, formatIPv4, gradeSubnetTask, parseIPv4, subnetTasks, toBinaryDotted,
} from "../grading/ip";
import { Feedback } from "../components/ui";

import { subnetText } from "./networkBasicsCopy";

type Props = { mode: "free" | "challenge"; onSolved?: () => void };

/** 把 32 位二进制分成「网络号」和「主机号」两段着色（同时有文字说明，不只靠颜色）。 */
function Bits({ ip, prefix }: { ip: number; prefix: number }) {
  const dotted = toBinaryDotted(ip);
  let bit = 0;
  return (
    <span className="ipbits mono" aria-hidden="true">
      {[...dotted].map((ch, i) => {
        if (ch === ".") return <span key={i} className="ipdot">.</span>;
        const isNet = bit < prefix;
        bit += 1;
        return <span key={i} className={isNet ? "bit-net" : "bit-host"}>{ch}</span>;
      })}
    </span>
  );
}

function Free() {
  const [text, setText] = useState("192.168.1.10");
  const [prefix, setPrefix] = useState(24);
  const ip = parseIPv4(text);
  const d = ip === null ? null : describeSubnet(ip, prefix);

  return (
    <div>
      <div className="subnet-inputs">
        <label className="field">
          <span>IP address</span>
          <input type="text" inputMode="decimal" value={text} onChange={(e) => setText(e.target.value)} aria-invalid={ip === null} />
        </label>
        <label className="field">
          <span>Prefix length: /{prefix}</span>
          <input type="range" min={8} max={30} value={prefix} onChange={(e) => setPrefix(Number(e.target.value))} aria-label={`Prefix length, currently ${prefix} bits`} />
        </label>
      </div>
      {d === null ? (
        <Feedback ok={false}>Enter four numbers from 0 to 255 separated by dots. Avoid leading zeros and extra characters.</Feedback>
      ) : (
        <>
          <p className="ip-legend">
            <span className="bit-net mono">Bold blue: {prefix} network bits</span>
            <span className="bit-host mono">Gray: {32 - prefix} host bits</span>
          </p>
          <p className="ip-binary"><Bits ip={d.ip} prefix={prefix} /></p>
          <p className="sr-only">The first {prefix} binary bits identify the network. The last {32 - prefix} are host bits.</p>
          <table className="truth ip-table">
            <tbody>
              <tr><th scope="row">Subnet mask</th><td className="mono">{formatIPv4(d.mask)}</td></tr>
              <tr><th scope="row">Network address<small>All host bits are 0</small></th><td className="mono">{formatIPv4(d.network)}</td></tr>
              <tr><th scope="row">Broadcast address<small>All host bits are 1</small></th><td className="mono">{formatIPv4(d.broadcast)}</td></tr>
              <tr><th scope="row">Assignable address range</th><td className="mono">{formatIPv4(d.firstHost)} to {formatIPv4(d.lastHost)}</td></tr>
              <tr><th scope="row">Maximum assignable hosts</th><td className="mono">{d.hosts}</td></tr>
            </tbody>
          </table>
        </>
      )}
    </div>
  );
}

function Challenge({ onSolved }: { onSolved?: () => void }) {
  const [idx, setIdx] = useState(0);
  const [msg, setMsg] = useState<{ ok: boolean; message: string } | null>(null);
  const [done, setDone] = useState(false);
  const fired = useRef(false);
  const task = subnetTasks[idx];
  const all = idx >= subnetTasks.length;

  useEffect(() => {
    if (all && !fired.current) {
      fired.current = true;
      onSolved?.();
    }
  }, [all, onSolved]);

  if (all || !task) return <Feedback ok>You correctly used network addresses to compare all four pairs.</Feedback>;

  const answer = (saysSame: boolean) => {
    if (done) return;
    const r = gradeSubnetTask(task, saysSame);
    setMsg(r);
    if (r.ok) setDone(true);
  };
  const next = () => { setIdx(idx + 1); setMsg(null); setDone(false); };
  const a = parseIPv4(task.a) as number;
  const b = parseIPv4(task.b) as number;

  return (
    <div>
      <p className="qmeta">Pair {idx + 1} / {subnetTasks.length}</p>
      <p className="target">Prefix <span className="mono">/{task.prefix}</span>: Are these devices on the same subnet?</p>
      <div className="ip-pair">
        <div><span className="muted">Device A</span><span className="mono">{task.a}</span><Bits ip={a} prefix={task.prefix} /></div>
        <div><span className="muted">Device B</span><span className="mono">{task.b}</span><Bits ip={b} prefix={task.prefix} /></div>
      </div>
      <div className="row" style={{ marginTop: "var(--s3)" }}>
        <button type="button" className="btn secondary" disabled={done} onClick={() => answer(true)}>Same subnet</button>
        <button type="button" className="btn secondary" disabled={done} onClick={() => answer(false)}>Different subnets</button>
      </div>
      {msg && <Feedback ok={msg.ok}>{subnetText(msg.message)}</Feedback>}
      {done && (
        <div className="row" style={{ marginTop: "var(--s3)" }}>
          <button type="button" className="btn" onClick={next}>{idx + 1 < subnetTasks.length ? "Next pair" : "Finish"}</button>
        </div>
      )}
    </div>
  );
}

export function SubnetSim({ mode, onSolved }: Props) {
  return mode === "free" ? <Free /> : <Challenge onSolved={onSolved} />;
}
