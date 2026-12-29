// Lists every line the app can speak: {key, text, voice}. Keys match voiceKey() in index.html.
import fs from "node:fs";
const html = fs.readFileSync("index.html", "utf8");
const cut = (a, b) => { const i = html.indexOf(a), j = html.indexOf(b, i); if (i < 0 || j < 0) throw Error("can't find " + a); return html.slice(i, j); };
const { STARTERS, CLIPS, hash } = new Function(
  cut("const STARTERS = [", "const FORMAT_SPEC") + cut("function hash(s)", "\nconst sceneText") + "return {STARTERS,CLIPS,hash}")();
const NARRATOR = "af_heart", CALLERS = { "Big Mike, warehouse": "am_michael", "Renee, audit manager": "af_bella" };
// Accounting abbreviations are said letter by letter.
const spoken = t => t.replace(/[’‘]/g, "'").replace(/[“”]/g, '"').replace(/\n+/g, " ")
  .replace(/\$([\d,]+) (?=bond\b|gap\b|police car\b)/g, "$1 dollar ") // "a 100,000 dollar bond", not "dollars"
  .replace(/\bFOB\b/g, "[FOB](/ˌɛfˌOˈbi/)").replace(/\bEPS\b/g, "[EPS](/ˌiˌpiˈɛs/)");
const lines = new Map();
const add = (raw, voice) => lines.set(hash(raw), { key: hash(raw), text: spoken(raw), voice });
for (const c of CLIPS) for (const b of c.beats) add(b.say, NARRATOR);
for (const c of STARTERS) if (c.format === "voicemail") add(c.scenario, CALLERS[c.from] || "am_michael");
console.log(JSON.stringify([...lines.values()], null, 1));
