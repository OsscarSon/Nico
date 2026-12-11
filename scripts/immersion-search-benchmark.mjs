import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { performance } from "node:perf_hooks";
import { createServer } from "vite";

const folder = new URL("../public/immersion/", import.meta.url);
const corpus = readdirSync(folder).filter(file => file.endsWith(".v4.json"))
  .flatMap(file => JSON.parse(readFileSync(new URL(file, folder), "utf8")));
const queries = ["PCA", "kernel", "反向传播", "极差", "C++", "eigenvaule", "principal comp",
  "categorical observations", "workload throughput", "no-such-sense", "matrix row", "evaluate"];
function time(run) {
  const timings = [];
  for (let n = 0; n < 20; n++) {
    for (const query of queries) {
      const start = performance.now();
      run(query);
      timings.push(performance.now() - start);
    }
  }
  timings.sort((a, b) => a - b);
  const at = fraction => Number(timings[Math.floor(fraction * timings.length)].toFixed(3));
  return { p50Ms: at(.5), p95Ms: at(.95) };
}
function loadFixture(size) {
  // Stress test only. Artificial IDs preserve source token frequencies and add varied searchable labels.
  return [...corpus, ...Array.from({ length: size - corpus.length }, (_, i) => {
    const source = corpus[i % corpus.length];
    return {
      ...source, id: "benchmark-" + i, term: source.term + " workgroup" + i,
      aliases: [...source.aliases, "Quantitative workgroup " + i],
    };
  })];
}
const vite = await createServer({ configFile: false, optimizeDeps: { noDiscovery: true, include: [] }, server: { middlewareMode: true, watch: null, ws: false } });
try {
  const { indexVocabulary, normalizeVocabulary, searchVocabulary } = await vite.ssrLoadModule("/src/content/immersion/search.ts");
  for (const size of [...new Set([corpus.length, Math.max(corpus.length, 3800), Math.max(corpus.length, 5600)])]) {
    const entries = loadFixture(size);
    const start = performance.now();
    const index = indexVocabulary(entries);
    const exactIndexMs = Number((performance.now() - start).toFixed(2));
    void index.engine;
    const indexBuildMs = Number((performance.now() - start).toFixed(2));
    const miniSearch = time(query => searchVocabulary(index, query));
    assert.equal(searchVocabulary(index, "特征值")[0]?.sense.id, "eigenvalue");
    assert.equal(searchVocabulary(index, "PCa")[0]?.sense.id, "pca");
    const scan = entries.map(sense => normalizeVocabulary([sense.term, sense.abbreviation, sense.meaningZh, ...sense.aliases, sense.definitionEn, sense.exampleEn].join(" ")));
    const linearSubstring = time(query => scan.filter(entry => entry.includes(normalizeVocabulary(query))));
    console.log(JSON.stringify({ size, real: size === corpus.length, exactIndexMs, indexBuildMs, miniSearch, linearSubstring }));
  }
} finally {
  await vite.close();
}
