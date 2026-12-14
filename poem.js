// Common Ground poem page.
// The visitor finishes a first line ("I __ you", "I am __", "You are __") by
// picking a symbol, presses Generate, and an AI model writes the rest of the
// poem in symbols, which is then read aloud in Common Ground sounds, each
// symbol lighting up as it is heard. Any symbol can be swapped from the
// palette, and the poem can be saved as an image.
// Depends on app.js (entries, meaning, fold, saveImage) and data/sounds.js.

// ---- the symbols ----

const byTyped = new Map();
for (const e of entries) for (const w of e.typed) byTyped.set(w, e);
const nameOf = e => e.typed[0];
// the poems speak only as me, you and we
const LEFT_OUT = new Set(["s.she", "s.he"]);
const usable = entries.filter(e => !LEFT_OUT.has(e.name));
const soundOf = e => (window.SOUNDS && SOUNDS[nameOf(e)]) || "";

// ---- the first line ----

const TEMPLATES = [
  { id: "i-you", label: "I __ you", before: ["me"], after: ["you"], en: w => `I ${w} you.` },
  { id: "i-am", label: "I am __", before: ["me"], after: [], en: w => `I am ${w}.` },
  { id: "you-are", label: "You are __", before: ["you"], after: [], en: w => `You are ${w}.` },
];

// ---- examples the model learns the voice from (the poems written so far) ----

const EXAMPLES = [
  { title: "Same Heart", lines: [
    ["me come far .", "I came from far away."],
    ["me not speak you word .", "I do not speak your words."],
    ["me open mouth . word not come .", "I open my mouth. No word comes."],
    ["me give you hand .", "I give you my hand."],
    ["you take .", "You take it."],
    ["us not same word . us same heart .", "We do not share a word. We share a heart."],
    ["night . me remember house .", "At night, I remember home."],
    ["me sad . you come near .", "I am sad. You come close."],
    ["you not understand me . you not go .", "You do not understand me. You do not leave."],
    ["today me learn one word .", "Today I learn one word."],
    ["tomorrow me learn more .", "Tomorrow I will learn more."],
    ["me want say love . me not know word .", "I want to say love. I do not know the word."],
    ["me write love .", "So I write it."],
    ["you read . you happy .", "You read it. You are happy."],
    ["us live here . here new house .", "We live here. Here is a new home."],
    ["me very happy me have you love .", "I am very happy that I have your love."],
    ["me not want lose you .", "I do not want to lose you."],
  ] },
  { title: "Same Earth", lines: [
    ["me live here . you live here .", "I live here. You live here."],
    ["us walk same earth .", "We walk the same earth."],
    ["you see me . you see [opposite-of] same .", "You look at me. You see difference."],
    ["you not see heart .", "You do not see the heart."],
    ["me have body . me more .", "I have a body. I am more."],
    ["me have heart . you have heart .", "I have a heart. You have a heart."],
    ["us heart same .", "Our hearts are the same."],
  ] },
  { title: "Day Comes", lines: [
    ["night long . me sad . me fear .", "The night is long. I am sad. I am afraid."],
    ["me see one fire far .", "I see one fire, far away."],
    ["someone come . someone have fire .", "Someone comes. Someone has fire."],
    ["someone give me fire .", "Someone gives me fire."],
    ["now us have fire [many] .", "Now we have many fires."],
    ["now us not fear .", "Now we are not afraid."],
    ["day come [future] .", "Day will come."],
    ["day come .", "Day comes."],
  ] },
  { title: "Be Water, My Friend", lines: [
    ["you empty mind .", "Empty your mind."],
    ["you not have one body . you same water .", "Have no one shape. Be like water."],
    ["water go inside container . water same container .", "Water goes into a cup. It becomes the cup."],
    ["water go inside hand . water have hand .", "Water goes into a hand. It holds the hand."],
    ["water go inside long water . water one long water .", "Water goes into a river. It blends with the river."],
    ["be water . me friend .", "Be water, my friend."],
  ] },
];

// ---- asking the model ----

function systemPrompt() {
  const kinds = { w: "words", s: "roots", m: "grammar markers" };
  const vocab = ["w", "s", "m"].map(c =>
    `${kinds[c]}: ${usable.filter(e => e.cat === c).map(nameOf).join(", ")}`).join("\n");
  const examples = EXAMPLES.map(p => `${p.title}\n` + p.lines.map(([s, e]) => `${s}  |  ${e}`).join("\n")).join("\n\n");
  return `You write short poems in Common Ground, a language of pictogram symbols. You may use ONLY these symbol words, spelled exactly as listed:

${vocab}

How the language works:
- Write each line as symbol words separated by spaces. End every sentence with " ." (a space and a full stop).
- English word order, subject first. Leave out am, is, are: "me sad" means "I am sad". Use "be" only when it carries meaning.
- Pronouns: me (I, my), you (you, your), us (we, our, and also they). There is no he or she: use "someone" for another person.
- "not" goes right before what it negates: "you not see heart".
- [many], [future], [past] go after the word they change ("someone [many]" = people, "come [future]" = will come). [opposite-of] goes before ("[opposite-of] us" = them).
- A missing word is built from parts: river = long water, people = someone [many], them = [opposite-of] us, hold = have.
- 2 to 8 symbols per sentence, at most 2 sentences per line.

How the poems feel (study these, written by the artist):

${examples}

Write like these: short, plain, concrete, tender. Use small images (a hand, water, a house, fire, night, a word). Let something change between the people in the poem, and end warmer than you began. Never explain or moralise. The English beside each line says only what the symbols say, in natural, simple English.

Answer with JSON only, no other text:
{"title": "two to four words", "lines": [{"symbols": "me give you hand .", "english": "I give you my hand."}]}`;
}

function userPrompt(first) {
  return `The first line is chosen by the reader. Keep it exactly as line 1:
${first.symbols}  |  ${first.english}

Write the poem that grows from this line: exactly 6 lines in all, including the first.`;
}

const AI_DEFAULTS = { aiKey: "", poemModel: "claude-sonnet-5-5" };

async function askModel(messages) {
  const s = voiceSettings();
  // only a Claude model can write the poem (an older version of this page kept the voice model under "model")
  const model = /^claude-/.test(s.poemModel) ? s.poemModel : AI_DEFAULTS.poemModel;
  const body = { model, max_tokens: 1500, system: systemPrompt(), messages };
  let res;
  if (s.proxy) {
    res = await fetch(s.proxy.replace(/\/$/, "") + "/poem", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  } else if (s.aiKey) {
    res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-api-key": s.aiKey, "anthropic-version": "2023-06-01",
                 "anthropic-dangerous-direct-browser-access": "true" },
      body: JSON.stringify(body) });
  } else {
    return null; // no model set up yet
  }
  if (!res.ok) throw new Error("The poem model answered " + res.status + ": " + (await res.text()).slice(0, 200));
  const data = await res.json();
  return (data.content || []).map(c => c.text || "").join("");
}

// turn "me give you hand ." into symbols; list any word the font doesn't have
function parseSymbols(text) {
  const words = [], bad = [];
  for (const raw of text.trim().split(/\s+/)) {
    const w = raw.toLowerCase();
    if (w === ".") { words.push({ dot: true }); continue; }
    const e = byTyped.get(w) || byTyped.get(w.replace(/[.,!?;:]+$/, ""));
    if (e && !LEFT_OUT.has(e.name)) {
      words.push({ entry: e });
      if (/[.!?]$/.test(w) && w.length > 1) words.push({ dot: true });
    } else bad.push(raw);
  }
  return { words, bad };
}

function readJSON(text) {
  const m = text.match(/\{[\s\S]*\}/);
  if (!m) throw new Error("The model did not answer with a poem.");
  return JSON.parse(m[0]);
}

async function writeWithModel(first) {
  const messages = [{ role: "user", content: userPrompt(first) }];
  for (let attempt = 0; attempt < 3; attempt++) {
    const answer = await askModel(messages);
    if (answer === null) return null;
    let data;
    try { data = readJSON(answer); } catch (e) { if (attempt === 2) throw e; continue; }
    const lines = (data.lines || []).map(l => ({ ...parseSymbols(l.symbols || ""), en: l.english || "" }));
    const bad = [...new Set(lines.flatMap(l => l.bad))];
    if (!bad.length || attempt === 2) {
      // keep the reader's first line exactly as they made it
      const rest = lines.slice(1).filter(l => l.words.some(w => !w.dot)).slice(0, 5); // 6 lines in all
      return { title: data.title || "", lines: [lineFrom(first), ...rest.map(l => ({ words: l.words, en: l.en, edited: false }))] };
    }
    messages.push({ role: "assistant", content: answer },
      { role: "user", content: `These words are not in the vocabulary: ${bad.join(", ")}. Rewrite the poem using only the listed symbol words. Answer with the JSON only.` });
  }
}

// ---- the page ----

const $ = id => document.getElementById(id);
const stage = $("poem-stage");
const linesEl = $("poem-lines");
const firstEl = $("poem-first");
const palette = $("poem-palette");
const keySearch = $("poem-search");
let template = TEMPLATES[0];
let slot = null; // the chosen symbol for the blank
let poem = null;
let selected = null; // { line, word } in the poem, waiting to be swapped

function lineFrom(first) {
  return { words: parseSymbols(first.symbols).words, en: first.english, edited: false };
}

function firstLine() {
  const word = slot ? meaning(slot, "en") : "__";
  return {
    symbols: [...template.before, slot ? nameOf(slot) : "", ...template.after].filter(Boolean).join(" ") + " .",
    english: template.en(word),
  };
}

// the template buttons
$("poem-templates").replaceChildren(...TEMPLATES.map(tp => {
  const b = document.createElement("button");
  b.type = "button";
  b.textContent = tp.label;
  b.addEventListener("click", () => { template = tp; showCompose(); });
  return b;
}));

// the first line, with an empty box until a symbol is picked
function renderFirst() {
  for (const b of $("poem-templates").children) b.setAttribute("aria-pressed", b.textContent === template.label);
  const glyph = w => { const s = document.createElement("span"); s.className = "first-glyph"; s.textContent = byTyped.get(w).char; return s; };
  const box = document.createElement("button");
  box.type = "button";
  box.className = "first-slot" + (slot ? " is-filled" : "");
  box.setAttribute("aria-label", slot ? `Blank: ${meaning(slot)}. Pick another symbol below to change it.` : "Blank: pick a symbol below");
  box.textContent = slot ? slot.char : "";
  box.addEventListener("click", () => keySearch.focus());
  firstEl.replaceChildren(...template.before.map(glyph), box, ...template.after.map(glyph));
  alignFirst();
  $("poem-first-en").textContent = template.en(slot ? meaning(slot, "en") : "___");
  $("poem-generate").disabled = !slot;
}

// the first line sits on the grid: centred, but starting on a square
function alignFirst() {
  const cell = parseFloat(getComputedStyle(stage).getPropertyValue("--cell")) || 64;
  const n = firstEl.children.length;
  const inner = stage.clientWidth - 2 * cell;
  const width = n * 2 * cell + (n - 1) * cell;
  firstEl.style.paddingLeft = Math.max(0, Math.round((inner - width) / 2 / cell)) * cell + "px";
}
window.addEventListener("resize", () => { if (!poem) alignFirst(); else renderPoem(); });

// the palette: type a word, tap a symbol
function renderKeys() {
  const q = fold(keySearch.value.trim());
  const pool = poem ? usable : usable.filter(e => e.cat !== "m");
  const shown = pool.filter(e => !q || [e.name, ...e.typed, ...Object.values(e.meanings).flat()].some(w => fold(w).includes(q)));
  palette.replaceChildren(...shown.map(e => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "key";
    b.title = meaning(e);
    b.innerHTML = `<span class="glyph"></span><span class="word"></span>`;
    b.querySelector(".glyph").textContent = e.char;
    b.querySelector(".word").textContent = meaning(e);
    b.addEventListener("click", () => use(e));
    return b;
  }));
}
keySearch.addEventListener("input", renderKeys);

function use(e) {
  if (!poem) { slot = e; renderFirst(); return; }
  if (!selected) { $("poem-status").textContent = "Tap a symbol in the poem first, then pick its new symbol here."; return; }
  const line = poem.lines[selected.line];
  line.words[selected.word] = { entry: e };
  line.edited = true;
  line.en = gloss(line);
  stopReading();
  renderPoem();
}

function gloss(line) {
  return line.words.map(w => w.dot ? "." : meaning(w.entry, "en")).join(" ")
    .replace(/ \./g, ".").replace(/(^|\. )([a-z])/g, (m, a, b) => a + b.toUpperCase());
}

function showCompose() {
  poem = null;
  selected = null;
  stopReading();
  $("poem-templates").hidden = false;
  $("poem-head").hidden = true;
  $("poem-first").hidden = false;
  linesEl.hidden = true;
  $("poem-compose").hidden = false;
  $("poem-status").textContent = "";
  $("poem-palette-hint").textContent = "Type a word, then tap a symbol to fill the blank.";
  renderFirst();
  renderKeys();
}

function renderPoem() {
  $("poem-title").textContent = poem.title;
  // a full stop at the end of a line is left out: the line break says it
  const shownLen = l => l.words.length - (l.words.at(-1)?.dot ? 1 : 0);
  const longest = Math.max(...poem.lines.map(shownLen));
  const cell = parseFloat(getComputedStyle(stage).getPropertyValue("--cell")) || 64;
  const room = Math.floor((stage.clientWidth - 2 * cell) / cell); // squares inside the padding
  // symbols get what they need, the English keeps at least 4 squares
  linesEl.style.setProperty("--sym-cols", Math.max(3, Math.min(longest, room - 3)));
  linesEl.replaceChildren(...poem.lines.map((line, li) => {
    const row = document.createElement("div");
    row.className = "pline";
    row.dataset.line = li;
    const sym = document.createElement("div");
    sym.className = "psyms";
    line.words.forEach((w, wi) => {
      if (w.dot && wi === line.words.length - 1) return;
      if (w.dot) {
        const d = document.createElement("span");
        d.className = "pdot";
        d.setAttribute("aria-hidden", "true");
        sym.append(d);
        return;
      }
      const b = document.createElement("button");
      b.type = "button";
      b.className = "psym";
      if (selected && selected.line === li && selected.word === wi) b.classList.add("is-selected");
      b.dataset.line = li;
      b.dataset.word = wi;
      b.title = meaning(w.entry);
      b.setAttribute("aria-label", `${meaning(w.entry)}: tap, then pick a new symbol below`);
      b.innerHTML = `<span class="pglyph"></span><span class="pword"></span><span class="psound"></span>`;
      b.querySelector(".pglyph").textContent = w.entry.char;
      b.querySelector(".pword").textContent = meaning(w.entry);
      b.querySelector(".psound").textContent = soundOf(w.entry);
      b.addEventListener("click", () => {
        selected = { line: li, word: wi };
        $("poem-status").textContent = "";
        $("poem-palette-hint").textContent = `Pick a symbol to put in place of “${meaning(w.entry)}”.`;
        keySearch.value = "";
        renderKeys();
        renderPoem();
        keySearch.focus({ preventScroll: true });
      });
      sym.append(b);
    });
    const en = document.createElement("div");
    en.className = "pen" + (line.edited ? " is-gloss" : "");
    en.contentEditable = "plaintext-only";
    en.spellcheck = false;
    en.textContent = line.en;
    en.addEventListener("input", () => { line.en = en.textContent; en.classList.remove("is-gloss"); });
    row.append(sym, en);
    return row;
  }));
}

// the loading bar: it fills toward 90% while the model writes, then to 100%
let loadTimer = 0;
function startLoading() {
  const box = $("poem-loading"), fill = $("poem-loading-fill");
  let p = 0;
  box.classList.remove("is-done");
  box.hidden = false;
  fill.style.width = "0%";
  clearInterval(loadTimer);
  loadTimer = setInterval(() => {
    p += (0.9 - p) * 0.035;
    fill.style.width = (p * 100).toFixed(1) + "%";
    box.setAttribute("aria-valuenow", Math.round(p * 100));
  }, 100);
}
function endLoading() {
  const box = $("poem-loading"), fill = $("poem-loading-fill");
  clearInterval(loadTimer);
  fill.style.width = "100%";
  return new Promise(done => setTimeout(() => {
    box.classList.add("is-done");
    setTimeout(() => { box.hidden = true; done(); }, 300);
  }, 280));
}

// Generate: the stage clears and shows only the poem, then reads it aloud
$("poem-generate").addEventListener("click", async () => {
  unlockAudio();
  const first = firstLine();
  const btn = $("poem-generate");
  btn.disabled = true;
  btn.textContent = "Writing…";
  $("poem-status").textContent = "";
  startLoading();
  let made = null;
  try {
    made = await writeWithModel(first);
    if (!made) {
      $("poem-status").textContent = "Add an Anthropic key or a proxy address in Settings, and the poem will be written from your first line.";
      $("poem-voice").click();
    }
  } catch (err) {
    $("poem-status").textContent = err.message;
  }
  await endLoading();
  btn.textContent = "Generate";
  btn.disabled = false;
  if (!made) return;
  poem = made;
  selected = null;
  $("poem-templates").hidden = true;
  $("poem-head").hidden = false;
  $("poem-first").hidden = true;
  linesEl.hidden = false;
  $("poem-compose").hidden = true;
  $("poem-palette-hint").textContent = "Tap a symbol in the poem, then pick its new symbol here.";
  keySearch.value = "";
  renderKeys();
  renderPoem();
  readAloud();
});

$("poem-again").addEventListener("click", () => { slot = null; showCompose(); });
$("poem-image").addEventListener("click", () => {
  const text = poem.lines.map(l => l.words.map(w => w.dot ? "." : w.entry.char).join(" ").replace(/ \./g, ".")).join("\n");
  saveImage(text, "common-ground-poem.png");
});

// show words / sounds under the symbols
for (const [id, cls] of [["poem-show-words", "show-words"], ["poem-show-sounds", "show-sounds"]]) {
  const box = $(id);
  try { box.checked = localStorage.getItem("cg-" + cls) === "1"; } catch (e) {}
  const apply = () => {
    stage.classList.toggle(cls, box.checked);
    try { localStorage.setItem("cg-" + cls, box.checked ? "1" : "0"); } catch (e) {}
  };
  box.addEventListener("change", apply);
  apply();
}

// ---- settings: the model and the voice ----

const VOICE_DEFAULTS = {
  aiKey: "",
  poemModel: AI_DEFAULTS.poemModel,
  key: "",
  proxy: "",
  voice: "7kcoSij3xZtbz8zO1ToP", // "Common Ground": light, soft, high, a Mongolian accent
  ttsModel: "eleven_multilingual_v2",
};
const voiceKeys = Object.keys(VOICE_DEFAULTS);
function voiceSettings() {
  const s = { ...VOICE_DEFAULTS };
  for (const k of voiceKeys) {
    try { const v = localStorage.getItem("cg-el-" + k); if (v) s[k] = v; } catch (e) {}
  }
  // the library voice "Mini" needs a paid ElevenLabs plan; an older version saved it as the voice
  if (s.voice === "nUX4UWK0Tf1qh5zvFZWR") s.voice = VOICE_DEFAULTS.voice;
  return s;
}

$("poem-voice").addEventListener("click", () => {
  const s = voiceSettings();
  for (const k of voiceKeys) $("voice-" + k).value = s[k];
  $("voice").showModal();
});
$("voice-form").addEventListener("submit", ev => {
  if (!ev.submitter || ev.submitter.value !== "save") return;
  for (const k of voiceKeys) {
    try { localStorage.setItem("cg-el-" + k, $("voice-" + k).value.trim()); } catch (e) {}
  }
});

// ---- reading it aloud ----
// ElevenLabs reads the poem's Common Ground sounds and says when each
// character is spoken, so every symbol lights up as it is heard.

// a short silence between words, so each one can be heard on its own
const WORD_PAUSE = '<break time="0.2s" />';

function speechText() {
  let text = "";
  const marks = []; // { said, line, word }
  poem.lines.forEach((line, li) => {
    let first = true;
    line.words.forEach((w, wi) => {
      if (w.dot) { text = text.replace(/ $/, "").replace(/ ?<break[^>]*> ?$/, "") + ". "; first = true; return; }
      const sound = soundOf(w.entry).replace(/-/g, "") || "m";
      const said = first ? sound[0].toUpperCase() + sound.slice(1) : sound;
      marks.push({ said, line: li, word: wi });
      text += said + " " + WORD_PAUSE + " ";
      first = false;
    });
    text = text.replace(/ $/, "").replace(/ ?<break[^>]*> ?$/, "");
    if (!/[.]$/.test(text)) text += ".";
    text += "\n";
  });
  return { text: text.trim(), marks };
}

// when each word starts: find the words in order in the characters ElevenLabs
// reports, whether or not it kept the pause tags in them
function wordTimes(align, marks) {
  if (!align) return marks.map(() => Infinity);
  const chars = align.characters.join("").toLowerCase();
  const starts = align.character_start_times_seconds;
  let at = 0;
  return marks.map(m => {
    const i = chars.indexOf(m.said.toLowerCase(), at);
    if (i < 0) return Infinity;
    at = i + m.said.length;
    return starts[i];
  });
}

let audio = null;
let frame = 0;
// Browsers only play sound that a click started. The poem arrives seconds
// after Generate is clicked, so the player is started (silently) inside that
// click and reused when the voice is ready.
const player = new Audio();
const SILENCE = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=";
function unlockAudio() {
  try { player.src = SILENCE; const p = player.play(); if (p) p.catch(() => {}); } catch (e) {}
}
const cache = new Map();

async function fetchSpeech(text) {
  const s = voiceSettings();
  const body = {
    text,
    model_id: s.ttsModel,
    // lower stability and some style: warmer and less like a machine
    voice_settings: { stability: 0.35, similarity_boost: 0.8, style: 0.4, use_speaker_boost: true, speed: 0.9 },
  };
  const id = s.voice + "|" + s.ttsModel + "|" + text;
  if (cache.has(id)) return cache.get(id);
  let res;
  if (s.proxy) {
    res = await fetch(s.proxy.replace(/\/$/, "") + "/speech", { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...body, voice_id: s.voice }) });
  } else if (s.key) {
    res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(s.voice)}/with-timestamps?output_format=mp3_44100_128`, {
      method: "POST", headers: { "Content-Type": "application/json", "xi-api-key": s.key }, body: JSON.stringify(body) });
  } else {
    throw new Error("no-key");
  }
  if (!res.ok) {
    const detail = (await res.text()).slice(0, 300);
    const why = res.status === 401 ? "The ElevenLabs key was not accepted. Check it in Settings."
      : res.status === 402 || /paid|subscription|quota|credits/i.test(detail) ? "ElevenLabs needs a paid plan or more credits to use this voice from the website."
      : /voice/i.test(detail) && (res.status === 400 || res.status === 404) ? "ElevenLabs could not find this voice for your account. Check the Voice ID in Settings."
      : "ElevenLabs answered " + res.status + ".";
    throw new Error(why + " (" + detail + ")");
  }
  const data = await res.json();
  if (!data.audio_base64) throw new Error("ElevenLabs sent no audio back.");
  cache.set(id, data);
  return data;
}

function stopReading() {
  if (audio) { audio.pause(); audio.onended = null; audio = null; }
  cancelAnimationFrame(frame);
  for (const el of document.querySelectorAll(".speaking")) el.classList.remove("speaking");
  $("poem-read").textContent = "Read aloud";
  $("poem-read").setAttribute("aria-pressed", "false");
}

$("poem-read").addEventListener("click", () => { if (audio) stopReading(); else { unlockAudio(); readAloud(); } });

async function readAloud() {
  const btn = $("poem-read");
  const status = $("poem-status");
  stopReading();
  const { text, marks } = speechText();
  btn.textContent = "Loading…";
  let data;
  try {
    data = await fetchSpeech(text);
  } catch (err) {
    btn.textContent = "Read aloud";
    status.textContent = err.message === "no-key"
      ? "To hear the poem, add an ElevenLabs API key (or a proxy address) in Settings, then press Read aloud."
      : err.message;
    return;
  }
  const times = wordTimes(data.alignment || data.normalized_alignment, marks);

  audio = player;
  audio.src = "data:audio/mpeg;base64," + data.audio_base64;
  status.textContent = "";
  btn.textContent = "Stop";
  btn.setAttribute("aria-pressed", "true");
  let lit = -1;
  const tick = () => {
    if (!audio) return;
    const now = audio.currentTime;
    let i = -1;
    for (let k = 0; k < times.length; k++) if (times[k] <= now) i = k;
    if (i !== lit) {
      for (const el of document.querySelectorAll(".speaking")) el.classList.remove("speaking");
      if (i >= 0) {
        const m = marks[i];
        const el = linesEl.querySelector(`.psym[data-line="${m.line}"][data-word="${m.word}"]`);
        if (el) { el.classList.add("speaking"); el.scrollIntoView({ block: "nearest", behavior: "smooth" }); }
        linesEl.querySelector(`.pline[data-line="${m.line}"]`)?.classList.add("speaking");
      }
      lit = i;
    }
    frame = requestAnimationFrame(tick);
  };
  audio.onended = stopReading;
  audio.play().then(() => { frame = requestAnimationFrame(tick); }, err => {
    stopReading();
    status.textContent = "Your browser held the sound back. Press Read aloud to hear the poem.";
  });
}

showCompose();
