import { prepareIndex, search } from "./search-core.js";
let indexPromise;
function index() {
  return indexPromise ??= fetch("/data/search.json").then(r => {
    if (!r.ok) throw new Error("Search index unavailable");
    return r.json();
  }).then(prepareIndex).catch(error => { indexPromise = undefined; throw error; });
}
self.onmessage = async ({ data }) => {
  try { self.postMessage({ id:data.id, result:search(await index(), data.query, data.scope) }); }
  catch { self.postMessage({ id:data.id, error:"Search index unavailable" }); }
};
