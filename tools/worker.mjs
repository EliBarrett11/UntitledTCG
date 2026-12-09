// Stage BP2: the worker thread behind tools/parallel.mjs. Imports the job's module and answers each job with fn(...args).
// (A file of its own, outside the tools' import graph, so a module that uses parallel.mjs can't wait on itself.)
import { parentPort, workerData } from 'node:worker_threads';

const mod = await import(workerData.moduleUrl);
parentPort.on('message', async ({ k, args }) => {
  try { parentPort.postMessage({ k, result: await mod[workerData.fn](...args) }); } catch (e) { parentPort.postMessage({ k, error: e.stack ?? String(e) }); }
});
