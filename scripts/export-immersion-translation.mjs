import { createServer } from "vite";

const directory = process.argv[2];
if (!directory) throw Error("Pass a directory for the source text inventories.");
const vite = await createServer({
  configFile: false,
  optimizeDeps: { noDiscovery: true, include: [] },
  server: { middlewareMode: true, watch: null, ws: false },
});
try {
  const { exportInventory } = await vite.ssrLoadModule("/scripts/immersion-translation-inventory.ts");
  exportInventory(directory);
} finally {
  await vite.close();
}
