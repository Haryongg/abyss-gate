/* ══════════════════════════════════════════════════════════════
   검은 계시 · 엔진 (상태 · 화면 · 심문 · 추리 · 엔딩)
   ══════════════════════════════════════════════════════════════ */

const STORY = [].concat(STORY_A, STORY_B, STORY_C);
const SAVE_KEY = "blackRevelation_v2";

const INIT = {
  v: 2, screen: "title", ch: 0, beat: 0,
  ev: [], notes: [], flags: {}, solved: {}, board: {},
  inspected: {}, talks: {}, restored: {}, picks: {},
  endings: {}, maxCh: 0, ending: null
};

let state = loadState();
let ui = { tab: "main", sheet: null, sel: [], log: null, boardOpen: null, msg: null, top: true };

function loadState() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return JSON.parse(JSON.stringify(INIT));
    const s = JSON.parse(raw);
    return Object.assign(JSON.parse(JSON.stringify(INIT)), s);
  } catch (e) { return JSON.parse(JSON.stringify(INIT)); }
}
function save() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); } catch (e) {} }
function $(sel) { return document.querySelector(sel); }

function has(id) { return state.ev.indexOf(id) >= 0; }
function hasNote(id) { return state.notes.indexOf(id) >= 0; }
function flag(f) { return !!state.flags[f]; }
function evCount() { return state.ev.length; }
function boardSolved() { return STORY[6].filter(b => b.type === "board")[0].topics.filter(t => state.board[t.id]).length; }
function endingCount() { return Object.keys(state.endings || {}).filter(k => state.endings[k]).length; }
function totalEarned() { return evCount() + state.notes.length; }

function addEv(id) {
  if (!id || has(id)) return;
  state.ev.push(id);
  ui.msg = { cls: "ok", text: "증거 " + id + " · " + (EV[id] ? EV[id].name : "") + " — 수첩에 기록했습니다." };
  save();
}
function addNote(id) {
  if (!id || hasNote(id)) return;
  if (!NOTE[id]) return;
  state.notes.push(id);
  save();
}
function setFlag(f) { if (f) state.flags[f] = true; }
function pickBeat() { return STORY[state.ch] ? STORY[state.ch][state.beat] : null; }
function beatKey() { return "c" + state.ch + "b" + state.beat; }

/* ── 파생 상태 ──────────────────────────────────────────── */
function personDone(beat, key) {
  const need = (beat.require && beat.require.flags) || [];
  const sets = [];
  (beat.topics && beat.topics[key] ? beat.topics[key] : []).forEach(t => { if (t.sets) sets.push(t.sets); });
  (beat.present && beat.present[key] ? beat.present[key] : []).forEach(p => { if (p.sets) sets.push(p.sets); });
  const rel = sets.filter(s => need.indexOf(s) >= 0);
  if (rel.length) return rel.every(f => flag(f));
  const asked = (beat.topics && beat.topics[key] ? beat.topics[key] : []).filter(t => state.talks[t.id]).length;
  const presented = (beat.present && beat.present[key] ? beat.present[key] : []).filter(p => state.flags["present_" + beatKey() + "_" + key + iso(p.item)]).length;
  return asked > 0 || presented > 0;
}
function iso(s) { return String(s).replace(/[^A-Za-z0-9]/g, ""); }

const FLAG_LABEL = {
  talk_taeseok: "강태석과 대화", talk_dohyeon: "백도현과 대화", talk_jaehyeok: "한재혁과 대화",
  talk_jihun: "오지훈과 대화", talk_suyeon: "임수연과 대화",
  ch1_dohyeon_deny: "백도현의 부인 진술 확보", ch1_dohyeon_admit: "백도현의 번복 진술 확보",
  ch2_jihun: "오지훈의 자백 확보", ch3_taeseok: "강태석의 퇴근 진술 확보",
  ch3_backdoor: "후면 출입구 추궁", ch3_jaehyeok_qa: "한재혁의 수사 진술 확보",
  ch3_jaehyeok_deflect: "한재혁의 회피 진술", ch3_jaehyeok: "한재혁의 번복 진술 확보",
  ch4_taeseok: "강태석의 자백", ch4_dohyeon: "백도현의 자백", ch4_jaehyeok: "한재혁의 자백",
  ch4_jihun: "오지훈의 원본 제출", ch4_suyeon: "임수연의 자백", ch4_yeongjin: "박영진의 자백",
  fin_taeseok: "강태석 최종 진술", fin_dohyeon: "백도현 최종 진술", fin_jaehyeok: "한재혁 최종 진술",
  fin_jihun: "오지훈 최종 진술", fin_suyeon: "임수연 최종 진술", fin_yeongjin: "박영진 최종 진술"
};
function gate(beat) {
  const items = [];
  if (!beat) return { ok: false, items: [] };
  const r = beat.require || {};
  (r.ev || []).forEach(id => items.push({ label: EV[id] ? "증거 " + id + " · " + EV[id].name : id, done: has(id) }));
  (r.notes || []).forEach(id => items.push({ label: NOTE[id] ? "진술 " + id + " · " + NOTE[id].name : id, done: hasNote(id) }));
  (r.objects || []).forEach(id => {
    const o = (beat.objects || []).filter(x => x.id === id)[0];
    items.push({ label: "조사 · " + (o ? o.name : id), done: !!state.inspected[beatKey() + ":" + id] });
  });
  (r.flags || []).forEach(f => {
    items.push({ label: FLAG_LABEL[f] || ("확인 · " + f), done: flag(f) });
  });
  if (r.board && typeof r.board === "number") items.push({ label: "최종 추리 " + r.board + "개 주제", done: boardSolved() >= r.board });
  if (r.allEv) items.push({ label: "모든 증거 확보 (16/16)", done: evCount() === 16 });
  if (r.evAllExcept) {
    const need = EV_ORDER.filter(id => r.evAllExcept.indexOf(id) < 0);
    const got = need.filter(has).length;
    items.push({ label: "모든 증거 확보 (" + got + " / " + need.length + ")", done: got === need.length });
  }
  if (beat.type === "deduce") items.push({ label: "추리 완료", done: !!state.solved[beat.id] });
  if (beat.type === "restore") (beat.steps || []).forEach(st => items.push({ label: "복원 · " + st.label, done: !!state.restored[beatKey() + ":" + st.id] }));
  if (beat.type === "choice") items.push({ label: "선택", done: state.picks[beatKey()] !== undefined });
  if (beat.type === "endingChoice") items.push({ label: "엔딩 선택", done: false });
  if (beat.type === "card" || beat.type === "scene" || beat.type === "theend") return { ok: true, items: [] };
  return { ok: items.every(i => i.done), items };
}

/* ── 이동 ───────────────────────────────────────────────── */
function go(screen) {
  state.screen = screen;
  ui.sheet = null; ui.sel = []; ui.boardOpen = null; ui.top = true;
  save(); render();
}
function startNewGame() {
  const kept = state.endings || {};
  state = JSON.parse(JSON.stringify(INIT));
  state.endings = kept;
  state.screen = "game"; state.ch = 0; state.beat = 0;
  ui = { tab: "main", sheet: null, sel: [], log: null, boardOpen: null, msg: { cls: "", text: "새 게임을 시작했습니다." }, top: true };
  save(); render();
}
function startChapter(n) {
  if (n === 0 && state.maxCh > 0) { startNewGame(); return; }
  state.ch = n; state.beat = 0; state.screen = "game";
  ui.sheet = null; ui.sel = []; ui.log = null; ui.msg = null; ui.top = true;
  save(); render();
}
function continueGame() {
  if (state.ending) { state.screen = "ending"; }
  else { state.screen = "game"; }
  ui.top = true; render();
}
function nextBeat() {
  const beat = pickBeat();
  const g = gate(beat);
  if (beat && beat.type !== "endingChoice" && !g.ok) {
    ui.msg = { cls: "err", text: "아직 필요한 기록이 남아 있습니다." };
    render(); return;
  }
  if (beat && beat.type === "endingChoice") return;
  const list = STORY[state.ch];
  if (state.beat < list.length - 1) {
    state.beat++;
  } else if (state.ch < 6) {
    state.ch++; state.beat = 0;
  }
  if (state.ch > state.maxCh) state.maxCh = state.ch;
  ui.sheet = null; ui.sel = []; ui.log = null; ui.boardOpen = null; ui.top = true; ui.msg = null;
  save(); render();
}
function prevBeat() {
  if (state.beat > 0) state.beat--;
  else if (state.ch > 0) { state.ch--; state.beat = STORY[state.ch].length - 1; }
  ui.sheet = null; ui.log = null; ui.boardOpen = null; ui.top = true;
  save(); render();
}
function nav(tab) { ui.tab = tab; ui.sheet = null; ui.top = true; render(); }
function sheet(kind, key) { ui.sheet = { kind: kind, key: key }; render(); }
function closeSheet() { ui.sheet = null; render(); }

/* ── 상호작용 ───────────────────────────────────────────── */
function inspectObj(objId) {
  const beat = pickBeat(); if (!beat || !beat.objects) return;
  const o = beat.objects.filter(x => x.id === objId)[0]; if (!o) return;
  state.inspected[beatKey() + ":" + objId] = true;
  if (o.ev) addEv(o.ev);
  if (o.note) addNote(o.note);
  if (o.flag) setFlag(o.flag);
  save();
  sheet("object", objId);
}
function askTopic(person, topicId) {
  const beat = pickBeat(); if (!beat || !beat.topics || !beat.topics[person]) return;
  const t = beat.topics[person].filter(x => x.id === topicId)[0]; if (!t) return;
  if (t.need && !flag(t.need)) return;
  if (t.needEv && !has(t.needEv)) return;
  state.talks[topicId] = true;
  if (t.sets) setFlag(t.sets);
  if (t.ev) addEv(t.ev);
  if (t.note) addNote(t.note);
  ui.log = { key: person, lines: t.a || [], title: t.q };
  save(); render();
}
function presentOpen(person) { sheet("present", person); }
function presentItem(itemId) {
  const beat = pickBeat();
  const person = ui.sheet ? ui.sheet.key : null;
  if (!beat || !person) return;
  ui.sheet = null;
  const entries = (beat.present && beat.present[person]) || [];
  const entry = entries.filter(e => e.item === itemId)[0];
  const fallback = (beat.presentFallback && beat.presentFallback[person]) || [
    { s: "narr", t: "제시된 기록을 보더니, 그는 잠시 말이 없었다. 별다른 반응은 없다." }
  ];
  if (!entry) {
    ui.log = { key: person, lines: fallback, title: "증거 제시 · " + itemId };
    save(); render(); return;
  }
  if (entry.need && !flag(entry.need)) {
    ui.log = { key: person, lines: entry.early || [{ s: "narr", t: "그는 고개를 저었다. 아직 이 기록을 받아들일 준비가 되지 않은 것 같다." }], title: "증거 제시 · " + itemId };
    save(); render(); return;
  }
  ui.log = { key: person, lines: entry.a || [], title: "증거 제시 · " + itemId };
  state.flags["present_" + beatKey() + "_" + person + iso(itemId)] = true;
  if (entry.sets) setFlag(entry.sets);
  if (entry.ev) addEv(entry.ev);
  if (entry.note) addNote(entry.note);
  save(); render();
}
function chooseOption(idx) {
  const beat = pickBeat(); if (!beat || !beat.options) return;
  const o = beat.options[idx]; if (!o) return;
  if (o.req === "E16" && !has("E16")) { ui.msg = { cls: "err", text: "아직 이 선택을 뒷받침할 기록이 없습니다." }; render(); return; }
  if (o.sets) setFlag(o.sets);
  state.picks[beatKey()] = idx;
  if (beat.noteOnChoose) {
    addNote(beat.noteOnChoose);
    if (NOTE[beat.noteOnChoose] && o.a) NOTE[beat.noteOnChoose].body = o.a.map(l => (l.s === "yeongjin" ? "나: " : "") + l.t);
  }
  ui.msg = null;
  save(); render();
}
function toggleSel(id) {
  const i = ui.sel.indexOf(id);
  if (i >= 0) ui.sel.splice(i, 1); else ui.sel.push(id);
  render();
}
function setSel(ids) { ui.sel = (ids || []).slice(); render(); }
function submitDeduce() {
  const beat = pickBeat(); if (!beat || beat.type !== "deduce") return;
  if (ui.sel.length !== beat.need) { ui.msg = { cls: "err", text: "증거 " + beat.need + "개를 선택해야 합니다." }; render(); return; }
  const a = beat.answer.slice().sort().join(","), b = ui.sel.slice().sort().join(",");
  if (a !== b) {
    ui.msg = { cls: "err", text: "선택한 증거가 이 추리에 맞지 않습니다. " + (beat.wrongHint || "다른 기록을 살펴보세요.") };
    render(); return;
  }
  ui.msg = { cls: "ok", text: "증거 연결 성공. 이제 결론을 고르세요." };
  state.flags["ded_ok_" + beat.id] = true;
  save(); render();
}
function answerDeduce(idx) {
  const beat = pickBeat(); if (!beat || beat.type !== "deduce") return;
  const c = beat.conclusions[idx];
  if (!c) return;
  if (c.ok) {
    state.solved[beat.id] = true;
    if (beat.doneFlag) setFlag(beat.doneFlag);
    ui.msg = { cls: "ok", text: "추리 성공. " + c.why };
    save(); render();
  } else {
    ui.msg = { cls: "err", text: "틀렸습니다. " + c.why };
    render();
  }
}
function restoreStep(stepId) {
  const beat = pickBeat(); if (!beat || beat.type !== "restore") return;
  const st = beat.steps.filter(s => s.id === stepId)[0]; if (!st) return;
  state.restored[beatKey() + ":" + stepId] = true;
  const allDone = beat.steps.every(s2 => state.restored[beatKey() + ":" + s2.id]);
  if (allDone && beat.onDoneEv) addEv(beat.onDoneEv);
  ui.log = { key: "sys", lines: (st.lines || []).map(t => ({ s: "narr", t: t })), title: st.label };
  save(); render();
}
function finishRestore() {
  const beat = pickBeat(); if (!beat || beat.type !== "restore") return;
  const all = beat.steps.every(s => state.restored[beatKey() + ":" + s.id]);
  if (!all) { ui.msg = { cls: "err", text: "아직 복원 단계가 남아 있습니다." }; render(); return; }
  if (beat.onDoneEv) addEv(beat.onDoneEv);
  save(); render();
}

/* ── 최종 추리 보드 ─────────────────────────────────────── */
function boardOpen(id) { ui.boardOpen = id; ui.sel = []; ui.msg = null; render(); }
function boardToggle(id) {
  const i = ui.sel.indexOf(id);
  if (i >= 0) ui.sel.splice(i, 1); else ui.sel.push(id);
  render();
}
function boardSubmit(topicId) {
  const t = STORY[6].filter(b => b.type === "board")[0].topics.filter(x => x.id === topicId)[0];
  if (ui.sel.length !== t.need) { ui.msg = { cls: "err", text: "증거 " + t.need + "개를 선택해야 합니다." }; render(); return; }
  const a = t.answer.slice().sort().join(","), b = ui.sel.slice().sort().join(",");
  if (a !== b) { ui.msg = { cls: "err", text: "이 주제에 필요한 기록이 아닙니다. " + t.wrongHint }; render(); return; }
  state.flags["board_ok_" + topicId] = true;
  ui.msg = { cls: "ok", text: "증거 연결 완료. 결론을 선택하세요." };
  save(); render();
}
function boardAnswer(topicId, idx) {
  const t = STORY[6].filter(b => b.type === "board")[0].topics.filter(x => x.id === topicId)[0];
  const c = t.conclusions[idx]; if (!c) return;
  if (!c.ok) { ui.msg = { cls: "err", text: "틀렸습니다. " + c.why }; render(); return; }
  state.board[topicId] = true;
  state.solved[topicId] = true;
  ui.msg = { cls: "ok", text: "주제 완성. " + c.why };
  ui.sel = []; ui.boardOpen = null;
  save(); render();
}

/* ── 엔딩 ───────────────────────────────────────────────── */
function chooseEnding(key) {
  let final = key;
  if (key === "true" && boardSolved() < 4) final = "normal";
  if (key === "hidden" && !has("E16")) { ui.msg = { cls: "err", text: "아직 이 선택을 뒷받침할 기록이 없습니다." }; render(); return; }
  state.endings[final] = true;
  state.ending = final;
  state.screen = "ending";
  ui.sheet = null; ui.top = true;
  save(); render();
}
function restartStory() {
  const kept = state.endings || {};
  state = JSON.parse(JSON.stringify(INIT));
  state.endings = kept;
  state.screen = "game"; state.ch = 0; state.beat = 0;
  ui = { tab: "main", sheet: null, sel: [], log: null, boardOpen: null, msg: { cls: "", text: "처음부터 다시 시작합니다. 엔딩 기록은 유지됩니다." }, top: true };
  save(); render();
}
function replayEndingChoice() {
  const list = STORY[6];
  let idx = 0;
  for (let i = 0; i < list.length; i++) if (list[i].type === "endingChoice") idx = i;
  state.ch = 6; state.beat = idx; state.ending = null; state.screen = "game";
  ui.top = true; render();
}
function viewEnding(key) { state.ending = key; state.screen = "ending"; ui.top = true; render(); }

/* ── 초기화 ─────────────────────────────────────────────── */
function askReset() { ui.sheet = { kind: "reset" }; render(); }
function doReset() {
  state = JSON.parse(JSON.stringify(INIT));
  ui = { tab: "main", sheet: null, sel: [], log: null, boardOpen: null, msg: { cls: "", text: "저장된 진행을 초기화했습니다." }, top: true };
  save(); render();
}

/* ══════════════════════════════════════════════════════════
   렌더링
   ══════════════════════════════════════════════════════════ */
function render() {
  if (typeof globalThis !== "undefined" && globalThis.__BR_HEADLESS) return;
  const s = state.screen;
  const chLabel = $("#chLabel");
  if (chLabel) chLabel.textContent = s === "game" || s === "notebook" || s === "people" || s === "status"
    ? CHAPTERS[state.ch].kicker + " · " + String(state.ch).padStart(2, "0")
    : (s === "ending" ? "ENDING" : (s === "endings" ? "ARCHIVE" : "CASE FILE"));
  let html = "";
  if (s === "title") html = titleHTML();
  else if (s === "game") html = gameHTML();
  else if (s === "notebook") html = notebookHTML();
  else if (s === "people") html = peopleHTML();
  else if (s === "status") html = statusHTML();
  else if (s === "endings") html = endingsHTML();
  else if (s === "ending") html = endingHTML();
  else html = titleHTML();
  const sc = $("#screen"); if (sc) sc.innerHTML = html;
  const ov = $("#overlay"); if (ov) ov.innerHTML = ui.sheet ? sheetHTML() : "";
  const tb = $("#tabs"); if (tb) tb.innerHTML = (s === "title") ? "" : tabsHTML();
  if (ui.top) { if (typeof window !== "undefined" && window.scrollTo) window.scrollTo(0, 0); ui.top = false; }
}

function tabsHTML() {
  const on = state.screen;
  return '<div class="in">' +
    '<button class="' + (on === "game" ? "on" : "") + '" onclick="go(\'game\')"><span class="g">▤</span>현재</button>' +
    '<button class="' + (on === "notebook" ? "on" : "") + '" onclick="go(\'notebook\')"><span class="g">◆</span>증거 <span class="c">' + evCount() + '/16</span></button>' +
    '<button class="' + (on === "people" ? "on" : "") + '" onclick="go(\'people\')"><span class="g">◇</span>인물</button>' +
    '<button class="' + (on === "status" ? "on" : "") + '" onclick="go(\'status\')"><span class="g">▣</span>진행</button>' +
    '</div>';
}

function msgHTML() {
  return ui.msg ? '<div class="notice ' + (ui.msg.cls || "") + '">' + ui.msg.text + '</div>' : "";
}
function linesHTML(lines) {
  if (!lines || !lines.length) return "";
  return lines.map(l => {
    if (l.s === "narr") return '<div class="line narr"><div class="say">' + l.t + '</div></div>';
    if (l.s === "sys") return '<div class="line sys"><div class="say">' + l.t + '</div></div>';
    const p = PEOPLE[l.s];
    const nm = p ? p.name : l.s;
    const cls = l.s === "yeongjin" ? "me" : "them";
    return '<div class="line ' + cls + '"><span class="who">' + nm + '</span><div class="say">' + l.t + '</div></div>';
  }).join("");
}

/* ── 타이틀 ─────────────────────────────────────────────── */
function titleHTML() {
  const started = state.maxCh > 0 || evCount() > 0;
  const chs = CHAPTERS.map(c =>
    '<button class="opt" ' + (c.n <= state.maxCh ? 'onclick="startChapter(' + c.n + ')"' : 'disabled') + '>' +
    '<span class="k">' + (c.n === 0 ? "P" : c.n) + '</span><span><span class="t">' + c.title + '</span>' +
    '<span class="s">' + c.kicker + ' · ' + c.tag + (c.n <= state.maxCh ? "" : " · 잠김") + '</span></span></button>').join("");
  return '' +
    '<div class="kicker">Psychological mystery · 2026</div>' +
    '<h1>검은 계시</h1>' +
    '<p class="dim">12년 전 사라진 한 사람. 그를 마지막으로 목격한 여섯 명. 그리고 그날의 진실을 기억하는 사람은 아무도 없다고 말한다.</p>' +
    art("title") +
    '<div class="panel tight"><div class="quote" style="margin:6px 0">“12년 전 당신이 보았던 것을 기억합니까?<br>당신이 숨긴 것은 아직 이곳에 남아 있습니다.”</div>' +
    '<div class="dossier"><div class="cell"><span class="k">장르</span><span class="v">심리 스릴러 · 밀실 추리</span></div>' +
    '<div class="cell"><span class="k">플레이 타임</span><span class="v">160~220분 (첫 회차)</span></div>' +
    '<div class="cell"><span class="k">증거</span><span class="v">' + evCount() + ' / 16</span></div>' +
    '<div class="cell"><span class="k">엔딩</span><span class="v">' + endingCount() + ' / 4</span></div></div></div>' +
    '<div class="grid2" style="margin-top:12px">' +
    '<button class="btn primary" onclick="askNewGame()">새 게임</button>' +
    '<button class="btn" onclick="continueGame()" ' + (started ? "" : "disabled") + '>이어하기</button></div>' +
    '<div class="dimline">CHAPTER SELECT</div>' + chs +
    '<div class="row" style="margin-top:12px"><button class="btn ghost" onclick="go(\'status\')">진행 상황</button>' +
    '<button class="btn ghost" onclick="viewEndings()">엔딩 도감</button></div>' +
    '<button class="btn ghost wide" style="margin-top:9px" onclick="askReset()">저장된 진행 초기화</button>' +
    '<p class="footnote">이 작품은 가상의 종교 단체와 사건을 다루는 창작물입니다.<br>등장인물·단체·사건은 모두 허구입니다.</p>';
}

/* ── 게임 화면 ──────────────────────────────────────────── */
function gameHTML() {
  const beat = pickBeat();
  if (!beat) return '<div class="panel"><p>기록의 끝입니다.</p><button class="btn wide" onclick="replayEndingChoice()">마지막 선택으로</button></div>';
  if (beat.type === "card") return cardHTML(beat);
  const where = (beat.type === "scene" && beat.where) ? '<div class="kicker">' + beat.where + '</div>' : "";
  let body = "";
  if (beat.type === "scene") body = sceneHTML(beat);
  else if (beat.type === "explore") body = exploreHTML(beat);
  else if (beat.type === "talk") body = talkHTML(beat);
  else if (beat.type === "deduce") body = deduceHTML(beat);
  else if (beat.type === "restore") body = restoreHTML(beat);
  else if (beat.type === "board") body = boardHTML(beat);
  else if (beat.type === "choice") body = choiceHTML(beat);
  else if (beat.type === "endingChoice") body = endingChoiceHTML(beat);
  else if (beat.type === "theend") body = '<div class="panel"><p>이야기가 끝났습니다.</p></div>';
  return where + body;
}

function cardHTML(beat) {
  const c = CHAPTERS[beat.ch];
  return '<div class="kicker">' + c.kicker + ' / 06</div>' +
    '<h1>' + c.title + '</h1>' +
    '<p class="dim">' + c.tag + '</p>' +
    art(beat.art || c.art) +
    '<div class="panel"><div class="quote">' + c.quote + '</div>' +
    (beat.lines ? linesHTML(beat.lines.map(t => ({ s: "narr", t: t }))) : "") + '</div>' +
    '<button class="btn primary wide" onclick="nextBeat()">기록을 열다</button>' +
    prevHTML();
}

function prevHTML() {
  if (state.ch === 0 && state.beat === 0) return "";
  return '<button class="btn ghost wide" style="margin-top:8px" onclick="prevBeat()">← 이전 기록</button>';
}

function footerHTML(beat) {
  const g = gate(beat);
  let h = "";
  if (!g.ok && g.items.length) {
    h += '<div class="panel tight"><div class="kicker">진행 조건</div><ul class="checklist">' +
      g.items.map(i => '<li class="' + (i.done ? "done" : "") + '"><span class="m">' + (i.done ? "✓" : "·") + '</span>' + i.label + '</li>').join("") +
      '</ul>' + (beat.hint ? '<p class="faint small" style="margin:8px 0 0">' + beat.hint + '</p>' : "") + '</div>';
  }
  if (beat.type === "choice" || beat.type === "endingChoice" || beat.type === "board" || beat.type === "talk" || beat.type === "deduce" || beat.type === "restore" || beat.type === "explore") {
    h += '<div class="foot"><button class="btn primary wide" onclick="nextBeat()" ' + (g.ok ? "" : "disabled") + '>다음 기록 →</button>' + prevHTML() + '</div>';
  } else {
    h += '<div class="foot"><button class="btn primary wide" onclick="nextBeat()">계속 →</button>' + prevHTML() + '</div>';
  }
  return h;
}

function sceneHTML(beat) {
  return (beat.art ? art(beat.art) : "") +
    '<div class="panel">' + linesHTML(beat.lines) + '</div>' + msgHTML() + footerHTML(beat);
}

function exploreHTML(beat) {
  const objs = beat.objects || [];
  const spots = objs.map(o => {
    const done = state.inspected[beatKey() + ":" + o.id];
    return '<button class="hs ' + (done ? "done" : "") + '" style="left:' + o.x + '%;top:' + o.y + '%" onclick="inspectObj(\'' + o.id + '\')">' + o.name + (done ? " ✓" : "") + '</button>';
  }).join("");
  const list = objs.map(o => {
    const done = state.inspected[beatKey() + ":" + o.id];
    return '<button class="ev" onclick="inspectObj(\'' + o.id + '\')"><span class="id">' + (done ? "✓" : "·") + '</span>' +
      '<span><span class="nm">' + o.name + '</span><span class="src">' + (o.sub || "") + (o.ev ? " · " + o.ev : "") + '</span></span></button>';
  }).join("");
  return '<h2>' + (beat.where || "조사") + '</h2>' +
    '<div class="art">' + ART[beat.art]() + '<div class="grain"></div>' + spots + '<div class="hotnote">TAP TO INVESTIGATE</div></div>' +
    '<p class="dim small">' + (beat.desc || "") + '</p>' +
    '<div style="margin-top:10px">' + list + '</div>' + msgHTML() + footerHTML(beat);
}

function visibleTopics(beat, person) {
  const list = (beat.topics && beat.topics[person]) ? beat.topics[person] : [];
  return list.filter(t => {
    if (t.need && !flag(t.need)) return false;
    if (t.needEv && !has(t.needEv)) return false;
    return true;
  });
}
function talkHTML(beat) {
  const persons = beat.persons || [];
  const cur = ui.person && persons.indexOf(ui.person) >= 0 ? ui.person : persons[0];
  ui.person = cur;
  const p = PEOPLE[cur];
  const chips = persons.map(k => {
    const done = personDone(beat, k);
    return '<button class="chip ' + (k === cur ? "on" : "") + '" onclick="ui.person=\'' + k + '\';render()">' + PEOPLE[k].name + (done ? " ✓" : "") + '</button>';
  }).join("");
  const topics = visibleTopics(beat, cur).map(t => {
    const asked = state.talks[t.id];
    return '<button class="opt ' + (asked ? "on" : "") + '" onclick="askTopic(\'' + cur + '\',\'' + t.id + '\')">' +
      '<span class="k">Q</span><span><span class="t">' + t.q + '</span>' +
      (asked ? '<span class="s">확인함</span>' : "") + '</span></button>';
  }).join("");
  const hasPresent = beat.present && beat.present[cur];
  const log = (ui.log && ui.log.key === cur) ? '<div class="panel tight" style="background:#101318"><div class="kicker">' + (ui.log.title || "대화") + '</div>' + linesHTML(ui.log.lines) + '</div>' : '';
  const entry = (beat.entry && beat.entry[cur] && !(ui.log && ui.log.key === cur)) ? '<div class="panel tight">' + linesHTML(beat.entry[cur]) + '</div>' : "";
  return '<h2>' + (beat.where || "심문") + '</h2>' +
    (beat.intro ? '<div class="panel">' + linesHTML(beat.intro) + '</div>' : '') +
    '<div class="chips">' + chips + '</div>' +
    '<div class="panel">' +
    '<div class="dossier"><div class="cell"><span class="k">인물</span><span class="v">' + p.name + ' · ' + p.job + '</span></div>' +
    '<div class="cell"><span class="k">말투</span><span class="v" style="font-size:12px">' + p.voice + '</span></div></div>' +
    entry +
    topics +
    (hasPresent ? '<button class="btn wide" style="margin-top:8px" onclick="presentOpen(\'' + cur + '\')">증거 제시</button>' : "") +
    log + '</div>' + msgHTML() + footerHTML(beat);
}

function deduceHTML(beat) {
  const ok = state.solved[beat.id];
  const chips = poolItems().map(it => {
    const on = ui.sel.indexOf(it.id) >= 0;
    return '<button class="chip ' + (on ? "on" : "") + '" onclick="toggleSel(\'' + it.id + '\')">' + it.label + '</button>';
  }).join("");
  const connected = flag("ded_ok_" + beat.id) || ok;
  const conclusions = connected ? beat.conclusions.map((c, i) =>
    '<button class="opt" onclick="answerDeduce(' + i + ')"><span class="k">' + "ABCD"[i] + '</span><span class="t">' + c.t + '</span></button>').join("") : "";
  return '<div class="kicker">DEDUCTION ' + beat.id + (beat.ch !== undefined ? " · CH" + beat.ch : "") + '</div>' +
    '<h2>' + beat.title + '</h2>' +
    (beat.intro ? '<div class="panel">' + linesHTML(beat.intro) + '</div>' : "") +
    '<div class="panel"><p>' + beat.question + '</p>' +
    '<div class="kicker" style="margin-top:12px">증거 선택 · ' + ui.sel.length + ' / ' + beat.need + '</div>' +
    '<div class="chips">' + chips + '</div>' +
    '<button class="btn wide" style="margin-top:10px" onclick="submitDeduce()" ' + (connected ? "disabled" : "") + '>증거 연결</button>' +
    (connected && !ok ? '<div class="dimline">결론 선택</div>' + conclusions : "") +
    (ok ? '<div class="notice ok">추리를 완료했습니다. ' + (beat.conclusions.filter(c => c.ok)[0] || {}).why + '</div>' : "") +
    '</div>' + msgHTML() + footerHTML(beat);
}

function restoreHTML(beat) {
  const steps = beat.steps.map(st => {
    const done = state.restored[beatKey() + ":" + st.id];
    return '<button class="opt ' + (done ? "on" : "") + '" onclick="restoreStep(\'' + st.id + '\')">' +
      '<span class="k">' + (done ? "✓" : "·") + '</span><span><span class="t">' + st.label + '</span>' +
      (done ? '<span class="s">완료</span>' : "") + '</span></button>';
  }).join("");
  const all = beat.steps.every(s => state.restored[beatKey() + ":" + s.id]);
  const log = (ui.log && ui.log.key === "sys") ? '<div class="panel tight">' + linesHTML(ui.log.lines) + '</div>' : "";
  return '<div class="kicker">RESTORE</div><h2>' + (beat.where || "복원") + '</h2>' +
    '<p class="dim small">' + (beat.desc || "") + '</p>' +
    '<div class="panel">' + steps + log +
    '<button class="btn primary wide" style="margin-top:10px" onclick="finishRestore()" ' + (all ? "" : "disabled") + '>복원 완료</button></div>' +
    msgHTML() + footerHTML(beat);
}

function boardHTML(beat) {
  const topics = beat.topics;
  const done = topics.filter(t => state.board[t.id]).length;
  const list = topics.map((t, i) => {
    const ok = state.board[t.id];
    return '<button class="opt ' + (ok ? "on" : "") + '" onclick="boardOpen(\'' + t.id + '\')">' +
      '<span class="k">' + (i + 1) + '</span><span><span class="t">' + t.title + '</span>' +
      '<span class="s">' + (ok ? "완성" : "증거 " + t.need + "개 연결 + 결론") + '</span></span>' +
      '<span class="badge">' + (ok ? "완료" : "미완") + '</span></button>';
  }).join("");
  let panel = "";
  if (ui.boardOpen) {
    const t = topics.filter(x => x.id === ui.boardOpen)[0];
    const connected = flag("board_ok_" + t.id) || state.board[t.id];
    const chips = poolItems().map(it => {
      const on = ui.sel.indexOf(it.id) >= 0;
      return '<button class="chip ' + (on ? "on" : "") + '" onclick="boardToggle(\'' + it.id + '\')">' + it.label + '</button>';
    }).join("");
    panel = '<div class="panel" style="border-color:var(--amber2)">' +
      '<div class="sheethead"><h2 style="margin:0">' + t.title + '</h2><button class="x" onclick="ui.boardOpen=null;render()">✕</button></div>' +
      '<p class="small">' + t.question + '</p>' +
      '<div class="kicker" style="margin-top:10px">증거 선택 · ' + ui.sel.length + ' / ' + t.need + '</div>' +
      '<div class="chips">' + chips + '</div>' +
      '<button class="btn wide" style="margin-top:10px" onclick="boardSubmit(\'' + t.id + '\')" ' + (connected ? "disabled" : "") + '>증거 연결</button>' +
      (connected && !state.board[t.id] ? '<div class="dimline">결론 선택</div>' + t.conclusions.map((c, i) =>
        '<button class="opt" onclick="boardAnswer(\'' + t.id + '\',' + i + ')"><span class="k">' + "ABCD"[i] + '</span><span class="t">' + c.t + '</span></button>').join("") : "") +
      (state.board[t.id] ? '<div class="notice ok">주제를 완성했습니다.</div>' : "") +
      '</div>';
  }
  return '<div class="kicker">FINAL BOARD</div><h2>' + (beat.where || "최종 추리 보드") + '</h2>' +
    '<p class="dim small">' + (beat.desc || "") + '</p>' +
    '<div class="meter"><i style="width:' + Math.round(done / topics.length * 100) + '%"></i></div>' +
    '<p class="faint small">' + done + ' / ' + topics.length + ' 주제 완성</p>' +
    list + panel + msgHTML() + footerHTML(beat);
}

function choiceHTML(beat) {
  const picked = state.picks[beatKey()];
  const chosen = picked !== undefined ? beat.options[picked] : null;
  const opts = beat.options.map((o, i) => {
    const on = picked === i;
    return '<button class="opt ' + (on ? "on" : "") + '" onclick="chooseOption(' + i + ')">' +
      '<span class="k">' + "ABCD"[i] + '</span><span><span class="t">' + o.t + '</span>' +
      (o.s ? '<span class="s">' + o.s + '</span>' : "") + '</span>' + (on ? '<span class="badge">선택</span>' : "") + '</button>';
  }).join("");
  const result = chosen ? '<div class="panel">' + linesHTML(chosen.a || []) + linesHTML(beat.after || []) + '</div>' : "";
  return '<div class="kicker">DECISION</div><h2>' + beat.title + '</h2>' +
    (beat.intro ? '<div class="panel">' + linesHTML(beat.intro) + '</div>' : "") +
    '<div class="panel">' + opts + '</div>' + result + msgHTML() + footerHTML(beat);
}

function endingChoiceHTML(beat) {
  const boardOk = boardSolved() >= 4;
  const hiddenOk = has("E16");
  const opts = beat.options.map((o, i) => {
    const locked = (o.key === "hidden" && !hiddenOk);
    const warn = (o.key === "true" && !boardOk);
    return '<button class="opt ' + (locked ? "lock" : "") + '" ' + (locked ? "disabled" : 'onclick="chooseEnding(\'' + o.key + '\')"') + '>' +
      '<span class="k">' + "ABCD"[i] + '</span><span><span class="t">' + o.t + '</span>' +
      (o.s ? '<span class="s">' + o.s + '</span>' : "") +
      (warn ? '<span class="s" style="color:#d8c9a6">⚠ ' + o.note + '</span>' : "") +
      (locked ? '<span class="s" style="color:#d98b85">E16 최종 보관 문서가 필요합니다.</span>' : "") +
      '</span></button>';
  }).join("");
  return '<div class="kicker">EPILOGUE</div><h2>' + beat.title + '</h2>' +
    (beat.intro ? '<div class="panel">' + linesHTML(beat.intro) + '</div>' : "") +
    '<div class="panel"><div class="dossier">' +
    '<div class="cell"><span class="k">증거</span><span class="v">' + evCount() + ' / 16</span></div>' +
    '<div class="cell"><span class="k">최종 추리</span><span class="v">' + boardSolved() + ' / 4</span></div></div>' +
    opts + '</div>' + msgHTML();
}

/* ── 증거 수첩 ──────────────────────────────────────────── */
function notebookHTML() {
  const evs = EV_ORDER.filter(id => has(id)).map(id => evRow(id)).join("");
  const lockedCount = 16 - evCount();
  const notes = state.notes.map(id => {
    const n = NOTE[id];
    return '<button class="ev" onclick="sheet(\'note\',\'' + id + '\')"><span class="id">' + n.no + '</span>' +
      '<span><span class="nm">' + n.name + '</span><span class="src">' + n.where + '</span></span></button>';
  }).join("");
  return '<div class="kicker">EVIDENCE LOG</div><h1>증거 수첩</h1>' +
    '<p class="dim">확보한 증거와 진술을 검토한다. 증거를 눌러 원문을 확인할 수 있다.</p>' +
    '<div class="meter"><i style="width:' + Math.round(evCount() / 16 * 100) + '%"></i></div>' +
    '<p class="faint small">증거 ' + evCount() + ' / 16 · 진술 ' + state.notes.length + ' / 11</p>' +
    (evCount() ? evs : '<div class="panel"><p>아직 확보한 증거가 없습니다. 기록실을 조사하세요.</p></div>') +
    (lockedCount > 0 ? '<div class="notice">미확보 증거 ' + lockedCount + '건. 챕터를 진행하며 확보할 수 있습니다.</div>' : '<div class="notice ok">모든 증거를 확보했습니다.</div>') +
    '<div class="dimline">진술 · 기록</div>' + (notes || '<p class="faint small">아직 기록한 진술이 없습니다.</p>') +
    '<button class="btn ghost wide" style="margin-top:14px" onclick="go(\'game\')">← 현재 장면으로</button>';
}
function evRow(id) {
  const e = EV[id];
  return '<button class="ev" onclick="sheet(\'ev\',\'' + id + '\')"><span class="id">' + e.no + '</span>' +
    '<span><span class="nm">' + e.name + '</span><span class="src">' + e.where + '</span></span></button>';
}

/* ── 인물 ───────────────────────────────────────────────── */
function peopleHTML() {
  const list = PEOPLE_ORDER.map(k => {
    const p = PEOPLE[k];
    const revealed = p.reveal.filter(r => (r.at <= state.ch) || (r.flag && flag(r.flag)));
    const tag = k === "yeongjin" ? "나" : (k === "yunjae" ? "실종" : (k === "mina" ? "참고인" : "증인"));
    return '<button class="person" onclick="sheet(\'person\',\'' + k + '\')">' +
      '<span class="av">' + p.name.slice(-2, -1) + '</span>' +
      '<span><span class="nm">' + p.name + (p.age ? ' <span class="faint small">' + p.age + '세</span>' : '') + '</span>' +
      '<span class="jb">' + p.job + '</span></span>' +
      '<span class="st">' + tag + '</span></button>';
  }).join("");
  return '<div class="kicker">DOSSIER</div><h1>인물 파일</h1>' +
    '<p class="dim">챕터가 진행되면서 확인된 정보가 갱신된다.</p>' + list +
    '<button class="btn ghost wide" style="margin-top:14px" onclick="go(\'game\')">← 현재 장면으로</button>';
}

/* ── 진행 ───────────────────────────────────────────────── */
function statusHTML() {
  const solved = ["P1", "P2", "P3"].filter(id => state.solved[id]).length;
  const bad = boardSolved();
  const chs = CHAPTERS.map(c => '<li class="' + (c.n <= state.maxCh ? "done" : "") + '"><span class="m">' + (c.n <= state.maxCh ? "✓" : "·") + '</span>' + c.kicker + ' · ' + c.title + '</li>').join("");
  const ends = ENDING_ORDER.map(k => '<li class="' + (state.endings[k] ? "done" : "") + '"><span class="m">' + (state.endings[k] ? "✓" : "·") + '</span>' + ENDINGS[k].title + (state.endings[k] ? "" : " — 미발견") + '</li>').join("");
  return '<div class="kicker">CASE STATUS</div><h1>진행 상황</h1>' +
    '<div class="panel"><div class="stat"><span>증거 확보</span><b>' + evCount() + ' / 16</b></div>' +
    '<div class="stat"><span>진술 기록</span><b>' + state.notes.length + ' / 11</b></div>' +
    '<div class="stat"><span>챕터 추리</span><b>' + solved + ' / 3</b></div>' +
    '<div class="stat"><span>최종 추리 주제</span><b>' + bad + ' / 4</b></div>' +
    '<div class="stat"><span>엔딩</span><b>' + endingCount() + ' / 4</b></div></div>' +
    '<div class="panel"><div class="kicker">CHAPTERS</div><ul class="checklist">' + chs + '</ul></div>' +
    '<div class="panel"><div class="kicker">ENDINGS</div><ul class="checklist">' + ends + '</ul>' +
    '<button class="btn ghost wide" style="margin-top:10px" onclick="viewEndings()">엔딩 도감 열기</button></div>' +
    '<div class="row"><button class="btn ghost" onclick="go(\'game\')">← 현재 장면으로</button>' +
    '<button class="btn ghost" onclick="go(\'title\')">타이틀로</button></div>';
}

/* ── 엔딩 도감 ──────────────────────────────────────────── */
function viewEndings() { state.screen = "endings"; ui.top = true; render(); }
function endingsHTML() {
  const cards = ENDING_ORDER.map(k => {
    const e = ENDINGS[k], got = !!state.endings[k];
    return '<div class="panel" style="' + (got ? "" : "opacity:.6") + '">' +
      '<div class="kicker">' + e.no + ' · ' + e.en + '</div>' +
      '<h2 style="margin-bottom:4px">' + (got ? e.title : "???") + '</h2>' +
      '<p class="small dim">' + (got ? e.cond : "조건: " + e.hint) + '</p>' +
      (got ? '<button class="btn ghost wide" onclick="viewEnding(\'' + k + '\')">다시 보기</button>' : "") +
      '</div>';
  }).join("");
  return '<div class="kicker">ENDING COLLECTION</div><h1>엔딩 도감</h1>' +
    '<p class="dim">' + endingCount() + ' / 4 엔딩을 확인했습니다.</p>' + cards +
    '<button class="btn ghost wide" onclick="go(\'title\')">← 타이틀로</button>';
}

/* ── 엔딩 화면 ──────────────────────────────────────────── */
function endingHTML() {
  const e = ENDINGS[state.ending || "normal"];
  if (!e) return titleHTML();
  return '<div class="endcard"><div class="art">' + ART[e.art]() + '<div class="grain"></div><div class="seal">CASE CLOSED</div></div>' +
    '<div class="body"><div class="endnum">' + e.no + '</div><div class="endtitle">' + e.title + '</div>' +
    '<div class="enden">' + e.en + '</div>' +
    '<div style="margin-top:16px">' + e.body.map(p => '<p>' + p + '</p>').join("") + '</div></div></div>' +
    '<div class="notice ok">엔딩 도감에 기록되었습니다. (' + endingCount() + ' / 4)</div>' +
    '<div class="grid2"><button class="btn" onclick="viewEndings()">엔딩 도감</button>' +
    '<button class="btn primary" onclick="replayEndingChoice()">마지막 선택 다시</button></div>' +
    '<button class="btn ghost wide" style="margin-top:9px" onclick="restartStory()">처음부터 다시 플레이</button>' +
    '<p class="footnote">' + e.cond + '</p>';
}

/* ── 시트(모달) ─────────────────────────────────────────── */
function sheetHTML() {
  const s = ui.sheet;
  let body = "";
  if (s.kind === "ev") body = evSheet(s.key);
  else if (s.kind === "note") body = noteSheet(s.key);
  else if (s.kind === "person") body = personSheet(s.key);
  else if (s.kind === "object") body = objectSheet(s.key);
  else if (s.kind === "present") body = presentSheet(s.key);
  else if (s.kind === "reset") body = resetSheet();
  else if (s.kind === "newgame") body = newGameSheet();
  else body = "";
  return '<div class="sheetwrap"><div class="sheet"><div class="grab"></div>' + body + '</div></div>';
}

function docHTML(d) {
  if (!d) return "";
  return '<div class="doc"><div class="dh"><span>' + d.head[0] + '</span><span>' + d.head[1] + '</span></div>' +
    '<h4>' + d.title + '</h4>' +
    (d.quote ? '<p style="font-family:var(--serif);font-size:15px;color:#3a3126">' + d.quote + '</p>' : "") +
    (d.rows || []).map(r => '<p>' + r + '</p>').join("") +
    (d.note ? '<p style="margin-top:12px;color:#5c4d35;font-size:12.5px">※ ' + d.note + '</p>' : "") +
    (d.stamp ? '<div class="stamp">' + d.stamp + '</div>' : "") +
    (d.sig ? '<div class="sig">' + d.sig + '</div>' : "") + '</div>';
}
function evSheet(id) {
  const e = EV[id];
  if (!e) return "";
  return '<div class="sheethead"><div><div class="kicker">' + e.no + ' · 증거</div><h2 style="margin:0">' + e.name + '</h2></div>' +
    '<button class="x" onclick="closeSheet()">✕</button></div>' +
    '<p class="faint small">' + e.where + '</p>' + docHTML(e.doc) +
    '<div class="panel tight"><div class="kicker">연결되는 사실</div><p class="small" style="margin:0">' + e.link + '</p></div>' +
    '<p class="small dim" style="margin-top:10px">' + e.summary + '</p>' +
    '<button class="btn primary wide" onclick="closeSheet()">닫기</button>';
}
function noteSheet(id) {
  const n = NOTE[id];
  if (!n) return "";
  return '<div class="sheethead"><div><div class="kicker">' + n.no + ' · 진술</div><h2 style="margin:0">' + n.name + '</h2></div>' +
    '<button class="x" onclick="closeSheet()">✕</button></div>' +
    '<p class="faint small">' + n.where + '</p>' +
    '<div class="panel tight">' + (n.body.length ? n.body.map(t => '<p class="small" style="margin:0 0 8px">' + t + '</p>').join("") : '<p class="small dim">아직 기록된 내용이 없다.</p>') + '</div>' +
    '<button class="btn primary wide" onclick="closeSheet()">닫기</button>';
}
function personSheet(k) {
  const p = PEOPLE[k];
  if (!p) return "";
  const revealed = p.reveal.filter(r => (r.at <= state.ch) || (r.flag && flag(r.flag)));
  return '<div class="sheethead"><div><div class="kicker">PERSON FILE · ' + p.code + '</div><h2 style="margin:0">' + p.name + '</h2></div>' +
    '<button class="x" onclick="closeSheet()">✕</button></div>' +
    '<div class="dossier"><div class="cell"><span class="k">나이</span><span class="v">' + (p.age ? p.age + '세' : "—") + '</span></div>' +
    '<div class="cell"><span class="k">직업</span><span class="v">' + p.job + '</span></div></div>' +
    '<div class="panel tight"><div class="kicker">겉으로 보이는 모습</div><p class="small" style="margin:0">' + p.surface + '</p></div>' +
    '<div class="panel tight"><div class="kicker">확인된 사실</div><ul class="checklist">' +
    revealed.map(r => '<li class="done"><span class="m">·</span>' + r.t + '</li>').join("") + '</ul></div>' +
    '<div class="quote">' + p.quote + '</div>' +
    '<button class="btn primary wide" onclick="closeSheet()">닫기</button>';
}
function objectSheet(id) {
  const beat = pickBeat();
  const o = beat && beat.objects ? beat.objects.filter(x => x.id === id)[0] : null;
  if (!o) return "";
  return '<div class="sheethead"><div><div class="kicker">INVESTIGATE</div><h2 style="margin:0">' + o.title + '</h2></div>' +
    '<button class="x" onclick="closeSheet()">✕</button></div>' +
    '<p class="faint small">' + (o.sub || "") + '</p>' +
    '<div class="panel">' + (o.lines || []).map(t => '<p>' + t + '</p>').join("") + '</div>' +
    (o.ev ? '<div class="notice ok">증거 ' + o.ev + ' · ' + EV[o.ev].name + ' 확보</div>' : "") +
    (o.note ? '<div class="notice ok">진술 ' + o.note + ' · ' + NOTE[o.note].name + ' 기록</div>' : "") +
    '<button class="btn primary wide" onclick="closeSheet()">확인</button>';
}
function poolItems() {
  const items = EV_ORDER.filter(id => has(id)).map(id => ({ id: id, label: id + " " + EV[id].name }));
  state.notes.forEach(id => { if (NOTE[id]) items.push({ id: id, label: NOTE[id].no + " " + NOTE[id].name }); });
  return items;
}
function presentSheet(person) {
  const p = PEOPLE[person];
  const items = poolItems();
  return '<div class="sheethead"><div><div class="kicker">PRESENT EVIDENCE</div><h2 style="margin:0">' + p.name + '에게 제시</h2></div>' +
    '<button class="x" onclick="closeSheet()">✕</button></div>' +
    '<p class="small dim">제시할 기록을 선택하세요. 상대가 받아들일 준비가 되지 않았다면 진술은 바뀌지 않습니다.</p>' +
    items.map(it => '<button class="ev" onclick="presentItem(\'' + it.id + '\')"><span class="id">' + it.id + '</span>' +
      '<span><span class="nm">' + it.label.replace(it.id + " ", "") + '</span><span class="src">' + (EV[it.id] ? "증거" : "진술") + '</span></span></button>').join("") +
    '<button class="btn ghost wide" style="margin-top:8px" onclick="closeSheet()">취소</button>';
}
function newGameSheet() {
  return '<div class="sheethead"><div><div class="kicker">NEW GAME</div><h2 style="margin:0">새 게임</h2></div><button class="x" onclick="closeSheet()">✕</button></div>' +
    '<p>지금까지의 진행과 엔딩 도감이 초기화됩니다. 이어서 하려면 취소하세요.</p>' +
    '<div class="row"><button class="btn danger" onclick="startNewGame()">새로 시작</button><button class="btn ghost" onclick="closeSheet()">취소</button></div>';
}
function resetSheet() {
  return '<div class="sheethead"><div><div class="kicker">RESET</div><h2 style="margin:0">진행 초기화</h2></div><button class="x" onclick="closeSheet()">✕</button></div>' +
    '<p>저장된 진행, 증거, 엔딩 도감이 모두 사라집니다. 되돌릴 수 없습니다.</p>' +
    '<div class="row"><button class="btn danger" onclick="doReset()">초기화</button><button class="btn ghost" onclick="closeSheet()">취소</button></div>';
}
function askNewGame() {
  if (state.maxCh > 0 || evCount() > 0) { ui.sheet = { kind: "newgame" }; render(); return; }
  startNewGame();
}

/* init */
render();
if (typeof globalThis !== "undefined") {
  globalThis.BR = {
    get state() { return state; }, gate: gate, pickBeat: pickBeat, boardSolved: boardSolved,
    setSel: setSel, personDone: personDone,
    STORY: STORY, EV: EV, NOTE: NOTE, PEOPLE: PEOPLE, ENDINGS: ENDINGS, CHAPTERS: CHAPTERS
  };
}
