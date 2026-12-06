import { useState } from "react";
import {
  authenticatedPair,
  verifySignature,
} from "../../../grading/academy2/advanced/crypto";

export default function Crypto() {
  const [mode, setMode] = useState<"signature" | "encryption">("signature");
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [rows, setRows] = useState<[string, string][]>([]);
  return (
    <section className="a2-panel p3-card p3-lab">
      <h2>Cryptographic Integrity Lab</h2>
      <p>
        Run the browser’s Web Crypto API locally with fixed synthetic messages and temporary keys.
      </p>
      <form
        onSubmit={async (event) => {
          event.preventDefault();
          if (busy) return;
          setBusy(true);
          setError("");
          setRows([]);
          try {
            if (!globalThis.crypto?.subtle)
              throw Error("Web Crypto is unavailable here. A secure context is required.");
            if (mode === "signature") {
              const out = await verifySignature();
              setRows([
                ["Original message verification", out.original ? "Passed" : "Failed"],
                ["Modified message verification", out.changed ? "Passed" : "Rejected"],
                ["Signature size in bytes", String(out.byteCount)],
              ]);
            } else {
              const out = await authenticatedPair();
              setRows([
                ["Valid ciphertext decryption", out.match ? "Passed" : "Failed"],
                ["Mismatched associated data", out.rejectsModified ? "Rejected" : "Passed"],
                ["Random nonce size in bytes", String(out.nonceSize)],
              ]);
            }
          } catch (error) {
            setError(
              error instanceof Error
                ? error.message
                : "The cryptographic operation did not complete.",
            );
          } finally {
            setBusy(false);
          }
        }}
      >
        <label>
          Cryptographic operation
          <select
            value={mode}
            disabled={busy}
            onChange={(event) => {
              setMode(
                event.target.value === "signature" ? "signature" : "encryption",
              );
              setRows([]);
            }}
          >
            <option value="signature">ECDSA signing and verification</option>
            <option value="encryption">AES-GCM authenticated encryption</option>
          </select>
        </label>
        <button className="btn" type="submit" disabled={busy}>
          Run Web Crypto check
        </button>
      </form>
      {error && (
        <p className="feedback bad" role="alert">
          {error}
        </p>
      )}
      {rows.length > 0 && (
        <dl className="p3-values" aria-live="polite">
          {rows.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  );
}
