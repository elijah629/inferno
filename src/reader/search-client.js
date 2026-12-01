import { prepareIndex, search } from "./search-core.js";
let worker;
let serial = 0;
const pending = new Map();
let fallbackIndex;
let useWorker = typeof Worker !== "undefined";

function stopWorker(error) {
  useWorker = false;
  worker?.terminate();
  worker = undefined;
  for (const request of pending.values()) {
    clearTimeout(request.timeout);
    request.reject(error);
  }
  pending.clear();
}

function getWorker() {
  if (!worker) {
    worker = new Worker("/assets/search-worker.js", { type:"module" });
    worker.onmessage = ({ data }) => {
      const request = pending.get(data.id);
      if (!request) return;
      pending.delete(data.id);
      clearTimeout(request.timeout);
      if (data.error) request.reject(new Error(data.error));
      else request.resolve(data.result);
    };
    worker.onerror = () => stopWorker(new Error("Search worker unavailable"));
  }
  return worker;
}

export async function querySearch(query, scope) {
  if (useWorker) {
    try {
      return await new Promise((resolve, reject) => {
        const id = ++serial;
        const instance = getWorker();
        const timeout = setTimeout(() => stopWorker(new Error("Search worker timed out")), 15000);
        pending.set(id, { resolve, reject, timeout });
        instance.postMessage({ id, query, scope });
      });
    } catch (error) { stopWorker(error); }
  }
  fallbackIndex ??= fetch("/data/search.json").then(r => {
    if (!r.ok) throw new Error("Search index unavailable");
    return r.json();
  }).then(prepareIndex).catch(error => { fallbackIndex = undefined; throw error; });
  return search(await fallbackIndex, query, scope);
}
