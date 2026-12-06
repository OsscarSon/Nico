import { createServer } from "vite";

const vite = await createServer({
  configFile: false,
  optimizeDeps: { noDiscovery: true, include: [] },
  server: { middlewareMode: true, watch: null, ws: false },
});
try {
  const { coverage, snapshot } = await vite.ssrLoadModule("/scripts/immersion-baseline.ts");
  if (process.argv.includes("--record")) snapshot(true);
  else snapshot(false);
  if (process.argv.includes("--coverage")) coverage();
  if (process.argv.includes("--editorial")) {
    const { auditEditorial } = await vite.ssrLoadModule("/scripts/immersion-editorial-audit.ts");
    auditEditorial(process.argv.includes("--coverage"));
  }
  if (process.argv.includes("--backlog")) {
    const { writeBacklog } = await vite.ssrLoadModule("/scripts/immersion-backlog.ts");
    writeBacklog();
    const { writeA01Parity } = await vite.ssrLoadModule("/scripts/immersion-a01-parity.ts");
    writeA01Parity();
  }
} finally {
  await vite.close();
}
