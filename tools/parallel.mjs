// Stage BP2: run a tool's pure function over many jobs on worker threads (one module import per worker). Each job is an
// argument list; the results come back in the jobs' order. Used by tools/card-stats.mjs and tools/deck-evolve.mjs.
import { Worker } from 'node:worker_threads';
import { availableParallelism } from 'node:os';

export const cores = () => (availableParallelism?.() ?? 4);

export function runInWorkers(moduleUrl, fn, jobs, { workers = cores(), onResult = () => {} } = {}) {
  if (!jobs.length) return Promise.resolve([]);
  return new Promise((resolve, reject) => {
    const results = new Array(jobs.length);
    let next = 0; let done = 0; let failed = false;
    const pool = [];
    const feed = (w) => {
      if (next >= jobs.length) { w.terminate(); return; }
      const k = next++;
      w.job = k;
      w.postMessage({ k, args: jobs[k] });
    };
    for (let i = 0; i < Math.min(workers, jobs.length); i++) {
      const w = new Worker(new URL('./worker.mjs', import.meta.url), { workerData: { moduleUrl, fn } });
      pool.push(w);
      w.on('message', (m) => {
        if (failed) return;
        if (m.error) { failed = true; pool.forEach((x) => x.terminate()); reject(new Error(`job ${m.k}: ${m.error}`)); return; }
        results[m.k] = m.result; done += 1; onResult(m.result, m.k);
        if (done === jobs.length) { pool.forEach((x) => x.terminate()); resolve(results); } else feed(w);
      });
      w.on('error', (e) => { if (!failed) { failed = true; pool.forEach((x) => x.terminate()); reject(e); } });
      feed(w);
    }
  });
}

