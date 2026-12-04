import { createServer } from "vite";

const vite = await createServer({
  configFile: false,
  optimizeDeps: { noDiscovery: true, include: [] },
  server: { middlewareMode: true, watch: null, ws: false },
});
try {
  const { snapshot } = await vite.ssrLoadModule("/scripts/immersion-baseline.ts");
  if (process.argv.includes("--record")) snapshot(true);
  else snapshot(false);
} finally {
  await vite.close();
}
