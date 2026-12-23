(() => {
const D = window.GS5, P = D.players, $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
for (const { s } of P) {
  s.afkPct = Math.round(s.afk / s.play * 1000) / 10;
  s.jumpRate = Math.round(s.jump / (s.play / 3600));
  s.diaRate = Math.round(s.diamond / s.dug * 10000) / 10;
}
const n = v => v.toLocaleString("ko-KR");
const F = {
  t: v => {
    const h = Math.floor(v / 3600), m = Math.floor(v % 3600 / 60);
    return h ? `${n(h)}시간${m ? ` ${m}분` : ""}` : m ? `${m}분` : `${Math.round(v)}초`;
  },
  km: v => v < 1 ? `${Math.round(v * 1000)}m` : `${n(Math.round(v * 10) / 10)}km`,
};
const fmt = (v, u) => F[u] ? F[u](v) : n(v) + u;

// [기록 키, 제목, 설명, 단위]
const CATS = [
  ["접속", "join", [
    ["joins", "접속 횟수", "서버에 들어온 횟수", "번"],
    ["longest", "가장 긴 연속 접속", "한 번도 나가지 않고 버틴 시간", "t"],
    ["bestday", "하루 최다 플레이", "자정부터 자정까지", "t"],
    ["dawn", "새벽반", "0시부터 6시까지 플레이한 시간", "t"],
    ["streak", "연속 출석", "하루도 빠지지 않고 들어온 날", "일"],
    ["days", "총 출석", "접속한 날짜 수", "일"],
    ["blink", "찍먹 접속", "1분도 안 되어 나간 횟수", "번"],
    ["afk", "잠수 시간", "가만히 있던 시간", "t"],
    ["afkPct", "잠수 비율", "플레이타임에서 잠수가 차지하는 비율", "%"],
    ["safe", "안전지대 지킴이", "안전지대에 머문 시간", "t"]]],
  ["전투", "fight", [
    ["death", "사망 횟수", "많이 죽은 순서", "번"],
    ["deathrate", "시간당 사망", "플레이 1시간마다 죽은 횟수", "번"],
    ["life", "가장 오래 산 목숨", "한 번도 죽지 않고 플레이한 시간", "t"],
    ["pk", "플레이어 처치", "다른 플레이어를 잡은 횟수", "번"],
    ["mob", "몹 처치", "잡은 몹의 수", "마리"],
    ["dealt", "준 피해", "하트로 환산", "하트"],
    ["taken", "받은 피해", "하트로 환산", "하트"],
    ["fall", "살아남은 낙하", "떨어지고도 산 가장 높은 높이", "칸"]]],
  ["탐험", "explore", [
    ["dist", "총 이동 거리", "모든 이동 수단 합계", "km"],
    ["foot", "두 발로", "걷기와 달리기", "km"],
    ["elytra", "겉날개 비행", "날아간 거리", "km"],
    ["horse", "말 타기", "말을 타고 달린 거리", "km"],
    ["boat", "보트", "보트를 타고 간 거리", "km"],
    ["ghast", "행복한 가스트", "가스트를 타고 간 거리", "km"],
    ["swim", "수영", "헤엄친 거리", "km"],
    ["sneak", "살금살금", "웅크려 걸은 거리", "km"],
    ["biome", "가 본 바이옴", "서로 다른 바이옴 수", "개"],
    ["struct", "들어가 본 구조물", "서로 다른 구조물 종류", "종"],
    ["far", "가장 멀리", "중심에서 가장 멀어진 거리", "칸"]]],
  ["채굴·생활", "life", [
    ["dug", "캔 블록", "부순 블록 수", "개"],
    ["placed", "놓은 블록", "설치한 블록 수", "개"],
    ["diamond", "다이아몬드", "캔 다이아몬드 광석", "개"],
    ["diaRate", "다이아 효율", "블록 1,000개를 캘 때 나온 다이아몬드 광석", "개"],
    ["debris", "고대 잔해", "캔 고대 잔해", "개"],
    ["iron", "철", "캔 철 광석", "개"],
    ["gold", "금", "캔 금 광석", "개"],
    ["coal", "석탄", "캔 석탄 광석", "개"],
    ["quartz", "네더 석영", "캔 네더 석영 광석", "개"],
    ["craft", "만든 아이템", "제작한 아이템 수", "개"],
    ["food", "먹은 음식", "먹은 음식 수", "개"],
    ["trade", "주민 거래", "주민과 거래한 횟수", "번"],
    ["ench", "마법 부여", "마법을 부여한 횟수", "번"],
    ["fish", "낚시", "낚시 횟수", "번"],
    ["breed", "동물 번식", "동물을 번식시킨 횟수", "번"],
    ["jump", "점프", "뛰어오른 횟수", "번"],
    ["sleep", "잠", "침대에서 잔 횟수", "번"],
    ["adv", "도전과제", "달성한 도전과제 수", "개"],
    ["level", "최고 레벨", "도달한 가장 높은 레벨", "레벨"]]],
  ["가장 빨리", "speed", [
    ["r_iron", "첫 철", "", "t"], ["r_diamond", "첫 다이아몬드", "", "t"],
    ["r_nether", "첫 네더", "", "t"], ["r_pearl", "첫 엔더 진주", "", "t"],
    ["r_blaze", "첫 블레이즈 막대기", "", "t"], ["r_end", "첫 엔드", "", "t"],
    ["r_elytra", "첫 겉날개", "", "t"], ["r_totem", "첫 불사의 토템", "", "t"],
    ["r_debris", "첫 고대 잔해", "", "t"], ["r_netherite", "첫 네더라이트 주괴", "", "t"]]],
];
const isRace = k => k.startsWith("r_");

function rank(list, low) {
  list.sort((a, b) => low ? a.v - b.v : b.v - a.v);
  list.forEach((r, i) => r.rank = i && list[i - 1].v === r.v ? list[i - 1].rank : i + 1);
  return list;
}
function ranking(key, low = isRace(key), keepZero = false) {
  return rank(P.filter(p => p.s[key] != null && (keepZero || p.s[key] > 0)).map(p => ({ name: p.name, v: p.s[key] })), low);
}

// 닉네임으로 만드는 8x8 얼굴
const faces = {};
function face(name) {
  if (faces[name]) return faces[name];
  let h = 2166136261;
  for (const c of name) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  const rnd = () => ((h = Math.imul(h ^ h >>> 15, 2246822507) + 1 | 0) >>> 0) / 4294967296;
  rnd(); rnd();
  const hue = P.findIndex(p => p.name === name) * 360 / P.length;
  const hair = `hsl(${hue} 48% 32%)`, skin = `hsl(${hue} 38% 68%)`, eye = "#1b2320";
  let r = `<path fill="${skin}" d="M0 0h8v8H0z"/>`;
  const px = (x, y, c) => r += `<path fill="${c}" d="M${x} ${y}h1v1h-1z"/>`;
  for (let x = 0; x < 4; x++) {
    const len = 1 + Math.floor(rnd() * 2) + (x === 0 ? Math.floor(rnd() * 4) : 0);
    for (let y = 0; y < len; y++) { px(x, y, hair); px(7 - x, y, hair); }
  }
  for (const x of [1, 6]) px(x, 4, "#fff");
  for (const x of [2, 5]) px(x, 4, eye);
  const mouth = Math.floor(rnd() * 3);
  for (let x = 3 - (mouth > 0); x <= 4 + (mouth > 0); x++) px(x, 6, mouth === 2 ? hair : eye);
  return faces[name] = `<svg class="face" viewBox="0 0 8 8" shape-rendering="crispEdges" aria-hidden="true">${r}</svg>`;
}
const who = name => `<button type="button" class="who" data-who="${esc(name)}">${esc(name)}</button>`;
const track = (v, max) => `<span class="track"><i style="width:${v / max * 100}%;min-width:${v ? 2 : 0}px"></i></span>`;
const row = (r, max, u, big) => {
  const val = `<span class="val">${fmt(r.v, u)}</span>`, bar = track(r.v, max);
  return `<li data-name="${esc(r.name)}"><span class="rank">${r.rank}</span>${face(r.name)}${who(r.name)}${big ? bar + val : val + bar}</li>`;
};
const maxOf = l => Math.max(...l.map(r => r.v));

// 머리말
const sum = k => P.reduce((a, p) => a + p.s[k], 0);
const kdate = d => { const [y, m, dd] = d.split("-"); return `${y}년 ${+m}월 ${+dd}일`; };
$("#period").textContent = `${kdate(D.from)}부터 ${kdate(D.to)}까지, ${P.length}명이 남긴 기록`;
$("#totals").innerHTML = [["플레이타임 합계", n(Math.round(sum("play") / 3600)) + "시간"], ["사망", n(sum("death")) + "번"],
  ["캔 블록", n(sum("dug")) + "개"], ["이동 거리", n(Math.round(sum("dist"))) + "km"]]
  .map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join("");

// 순위판 한 장: 5위까지 보이고 나머지는 접어 둔다
function card(title, desc, l, u) {
  if (!l.length) return "";
  const m = maxOf(l), rest = l.length - 5;
  return `<article class="card"><h3>${title}</h3>${desc ? `<p>${desc}</p>` : ""}<ol class="rows">${l.slice(0, 5).map(r => row(r, m, u)).join("")}</ol>${
    rest > 0 ? `<ol class="rows" hidden>${l.slice(5).map(r => row(r, m, u)).join("")}</ol><button type="button" class="more" aria-expanded="false" data-rest="${rest}">나머지 ${rest}명 보기</button>` : ""}</article>`;
}

// 플레이타임과 순위판
const play = ranking("play");
$("#playrows").innerHTML = play.map(r => row(r, maxOf(play), "t", true)).join("");
$("#boards").innerHTML = CATS.map(([label, id, list]) => `<section id="${id}"><h2>${label}</h2>${id === "speed" ? '<p class="lead">본인 플레이타임 기준, 짧을수록 높은 순위입니다.</p>' : ""}<div class="grid">${
  list.map(([k, title, desc, u]) => card(title, desc, ranking(k), u)).join("")}</div></section>`).join("");

// 사망 원인별: 세 번 이상 나온 원인은 순위판, 나머지는 한 카드에 모은다
const byCause = c => rank(P.filter(p => p.deaths[c]).map(p => ({ name: p.name, v: p.deaths[c] })), false);
const common = D.causes.filter(([, v]) => v >= 3);
for (const p of P) p.s.artist = common.filter(([c]) => byCause(c).some(r => r.name === p.name && r.rank === 1)).length;
const rare = D.causes.filter(([, v]) => v < 3);
$("#fight").insertAdjacentHTML("afterend", `<section id="deaths"><h2>사망 원인별</h2><p class="lead">무엇에게 누가 가장 많이 죽었는지 보여 줍니다.</p><div class="grid">${
  card("데드 아티스트", `아래 사망 원인 ${common.length}개에서 1위를 차지한 횟수`, ranking("artist"), "번")}${
  common.map(([c, v]) => card(esc(c), `모두 합쳐 ${n(v)}번`, byCause(c), "번")).join("")}${
  rare.length ? `<article class="card"><h3>희귀한 죽음</h3><p>모두 합쳐 한두 번뿐인 원인</p><ul class="rare">${
    rare.map(([c]) => `<li><span>${esc(c)}</span><span>${byCause(c).map(r => who(r.name) + (r.v > 1 ? ` ${r.v}번` : "")).join(", ")}</span></li>`).join("")}</ul></article>` : ""}</div></section>`);
$("#nav").innerHTML = [["플레이타임", "play"], ["관왕", "crowns"], ["칭호", "titles"], ["접속 시간", "when"], ...CATS.slice(0, 2), ["사망 원인", "deaths"], ...CATS.slice(2), ["사람 사이", "people"], ["킬 기록", "kills"]]
  .map(([l, id]) => `<a href="#${id}">${l}</a>`).join("");

// 관왕: 플레이타임과 모든 순위판의 1위 수 (공동 1위 포함)
const BOARDS = [["play", "플레이타임", "", "t"], ...CATS.flatMap(c => c[2]), ["artist", "데드 아티스트", "", "번"]].filter(b => ranking(b[0]).length);
const wins = Object.fromEntries(P.map(p => [p.name, []]));
for (const [k, t] of BOARDS) for (const r of ranking(k)) if (r.rank === 1) wins[r.name].push(t);
const crowns = play.map(r => ({ name: r.name, v: wins[r.name].length })).sort((a, b) => b.v - a.v);
crowns.forEach((r, i) => r.rank = i && crowns[i - 1].v === r.v ? crowns[i - 1].rank : i + 1);
$("#crownlead").textContent = `순위 ${BOARDS.length}개에서 1위를 차지한 횟수입니다. 공동 1위도 세고, 사망 횟수처럼 자랑하기 어려운 1위도 셉니다. 사망 원인별 순위는 하나씩 세지 않고, 거기서 1위를 가장 많이 한 사람에게 데드 아티스트로 1관왕을 더합니다.`;
$("#crownrows").innerHTML = crowns.map(r => row(r, maxOf(crowns), "관왕", true)
  .replace("</li>", `<p class="wins">${wins[r.name].join(", ") || "아직 1위가 없습니다"}</p></li>`)).join("");

// 칭호: 앞쪽 후보가 우선, 1위 후보가 적은 사람부터 고른다
const TITLES = [
  ["warden", "워든의 단골손님", v => `워든에게 ${v}번 죽음`], ["fish", "강태공", v => `낚시 ${n(v)}번`],
  ["mob", "몹 학살자", v => `몹 ${n(v)}마리 처치`], ["falldeath", "중력의 피해자", v => `낙사 ${v}번`],
  ["horse", "기마대장", v => `말을 타고 ${F.km(v)}`], ["r_blaze", "스피드러너", v => `플레이 ${F.t(v)} 만에 블레이즈 막대기`],
  ["afkPct", "잠수함", v => `플레이타임의 ${v}%가 잠수`], ["deathrate", "환생 전문가", v => `1시간에 ${v}번꼴로 사망`],
  ["play", "서버 지박령", v => `플레이타임 ${F.t(v)}`], ["dist", "방랑자", v => `${F.km(v)} 이동`],
  ["iron", "철광 노동자", v => `철 광석 ${n(v)}개 채굴`], ["diamond", "다이아 수집가", v => `다이아몬드 광석 ${n(v)}개`],
  ["dawn", "바른 생활", v => v ? `새벽 플레이 ${F.t(v)}뿐` : "새벽 플레이 0분", true],
  ["pk", "사냥꾼", v => `플레이어 처치 ${v}번`], ["elytra", "하늘의 지배자", v => `겉날개로 ${F.km(v)}`],
  ["joins", "문지방 파괴자", v => `접속 ${n(v)}번`], ["life", "불사신", v => `${F.t(v)} 동안 생존`],
  ["breed", "목장 주인", v => `동물 번식 ${v}번`], ["jumpRate", "토끼", v => `1시간에 점프 ${n(v)}번`],
  ["dug", "인간 굴착기", v => `블록 ${n(v)}개 채굴`],
].map(([k, title, text, low]) => ({ k, title, text, list: ranking(k, low || isRace(k), low) }));
const given = {}, used = new Set();
const firsts = p => TITLES.filter(t => t.list[0]?.name === p.name).length;
for (const p of [...P].sort((a, b) => firsts(a) - firsts(b))) {
  const best = TITLES.filter(t => !used.has(t)).map(t => ({ t, r: t.list.find(r => r.name === p.name) }))
    .filter(x => x.r).sort((a, b) => a.r.rank - b.r.rank)[0];
  if (best) { used.add(best.t); given[p.name] = { title: best.t.title, text: best.t.text(best.r.v) }; }
}
$("#titlelist").innerHTML = play.filter(r => given[r.name]).map(({ name }) =>
  `<li data-name="${esc(name)}">${face(name)}<h3>${given[name].title}</h3>${who(name)}<p>${given[name].text}</p></li>`).join("");

// 접속 시간 표
function heat(mode) {
  const cols = [];
  if (mode === "days") for (let d = new Date(D.from + "T00:00Z"); d <= new Date(D.to + "T00:00Z"); d.setUTCDate(d.getUTCDate() + 1)) cols.push(d.toISOString().slice(0, 10));
  else for (let h = 0; h < 24; h++) cols.push(h);
  const get = (p, c) => p[mode][c] || 0, max = Math.max(...P.flatMap(p => cols.map(c => get(p, c))));
  const lab = c => mode === "days" ? `${+c.slice(5, 7)}월 ${+c.slice(8)}일` : `${c}시~${c + 1}시`;
  $("#heat").innerHTML = `<thead><tr><th></th>${cols.map(c => `<th scope="col">${mode === "days" ? +c.slice(8) + "일" : c + "시"}</th>`).join("")}</tr></thead><tbody>${
    play.map(r => P.find(p => p.name === r.name)).map(p => `<tr data-name="${esc(p.name)}"><th scope="row">${who(p.name)}</th>${cols.map(c => {
      const v = get(p, c), t = `${p.name}, ${lab(c)}: ${v ? F.t(v) : "접속 없음"}`;
      return `<td style="--v:${v ? 12 + 88 * v / max : 0}" data-tip="${esc(t)}" aria-label="${esc(t)}"></td>`;
    }).join("")}</tr>`).join("")}</tbody>`;
  mark();
}

// 사람 사이
const plain = (id, list, u) => {
  const m = maxOf(list);
  $(id).classList.add("plain");
  $(id).innerHTML = list.map(r => `<li><span>${r.html}</span><span class="val">${fmt(r.v, u)}</span>${track(r.v, m)}</li>`).join("");
};
plain("#pairs", D.pairs.slice(0, 8).map(x => ({ html: `${who(x.a)}, ${who(x.b)}`, v: x.sec })), "t");
plain("#pvp", D.pvp.slice(0, 8).map(x => ({ html: `${who(x.by)} → ${who(x.to)}`, v: x.n })), "번");

// 플레이어 킬 기록: 같은 두 사람의 처치가 5분 안에 이어지면 한 교전으로 묶는다
const at = k => Date.parse(k.t.replace(" ", "T") + "Z");
const fights = [];
for (const k of D.kills) {
  const f = fights.at(-1), last = f?.at(-1);
  if (last && last.by === k.by && last.to === k.to && at(k) - at(last) <= 300000) f.push(k); else fights.push([k]);
}
const uniq = a => [...new Set(a)].join(", ");
const life = k => `죽기 전 생존 ${k.life ? F.t(k.life) : "1초 미만"}`;
$("#killlead").textContent = `${D.kills.length}번의 처치를 시간순으로 적었습니다. 같은 두 사람이 5분 안에 이어 간 처치는 한 교전으로 묶었습니다.`;
$("#killlog").innerHTML = fights.map((f, i) => {
  const a = f[0], [d, t] = a.t.split(" "), many = f.length > 1;
  const span = (at(f.at(-1)) - at(a)) / 1000;
  return `<li><time datetime="${a.t.replace(" ", "T")}">${+d.slice(5, 7)}월 ${+d.slice(8)}일 ${t.slice(0, 5)}</time>
    <div><p class="vs">${face(a.by)}${who(a.by)}<span>→</span>${face(a.to)}${who(a.to)}${many ? `<b>${f.length}번</b>` : ""}</p>
    <p class="note">${i ? "" : "서버 첫 킬, "}${uniq(f.map(k => k.how))}, ${uniq(f.map(k => k.world))}, ${many ? `${F.t(span)} 동안 ${f.length}번 처치` : life(a)}</p>${
    many ? `<details><summary>한 건씩 보기</summary><ol>${f.map(k => `<li>${k.t.slice(11)}, ${life(k)}</li>`).join("")}</ol></details>` : ""}</div></li>`;
}).join("");

// 내 닉네임 강조
const me = $("#me");
me.innerHTML += P.map(p => p.name).sort((a, b) => a.localeCompare(b)).map(x => `<option>${esc(x)}</option>`).join("");
try { me.value = localStorage.getItem("gs5-me") || ""; } catch {}
if (me.selectedIndex < 0) me.value = "";
function mark() { document.querySelectorAll("[data-name]").forEach(e => e.classList.toggle("me", !!me.value && e.dataset.name === me.value)); }
me.onchange = () => { try { localStorage.setItem("gs5-me", me.value); } catch {} mark(); };

// 플레이어 창
function profile(name) {
  const all = BOARDS.map(([k, t, , u]) => {
    const l = ranking(k), r = l.find(x => x.name === name);
    return r && { t, r, u, of: l.length };
  }).filter(Boolean).sort((a, b) => a.r.rank - b.r.rank);
  const g = given[name];
  $("#pbody").innerHTML = `<div class="phead">${face(name)}<div><h2 id="pname">${esc(name)}</h2><p>${g ? g.title + ", " : ""}${wins[name].length}관왕</p></div></div>
    <table><thead><tr><th>항목</th><th>기록</th><th>순위</th></tr></thead><tbody>${all.map(x => `<tr class="${x.r.rank === 1 ? "top" : ""}"><th scope="row">${x.t}</th><td>${fmt(x.r.v, x.u)}</td><td>${x.r.rank}위 / ${x.of}명</td></tr>`).join("")}</tbody></table>`;
  $("#profile").showModal(); $("#profile").scrollTop = 0;
}
document.addEventListener("click", e => {
  const w = e.target.closest("[data-who]"), h = e.target.closest("[data-heat]"), m = e.target.closest(".more");
  if (w) profile(w.dataset.who);
  if (h) { document.querySelectorAll("[data-heat]").forEach(b => b.setAttribute("aria-pressed", b === h)); heat(h.dataset.heat); }
  if (m) { const o = m.previousElementSibling; o.hidden = !o.hidden; m.setAttribute("aria-expanded", !o.hidden); m.textContent = o.hidden ? `나머지 ${m.dataset.rest}명 보기` : "접기"; }
  if (e.target === $("#profile")) e.target.close();
});
const tip = $("#tip");
document.addEventListener("pointerover", e => {
  const c = e.target.closest?.("[data-tip]"); tip.hidden = !c; if (!c) return;
  tip.textContent = c.dataset.tip;
  const b = c.getBoundingClientRect(), w = tip.offsetWidth;
  tip.style.left = Math.max(8, Math.min(innerWidth - w - 8, b.left + b.width / 2 - w / 2)) + "px";
  tip.style.top = b.top - tip.offsetHeight - 6 + "px";
});
addEventListener("scroll", () => tip.hidden = true, { passive: true });
heat("days");

// 땅 단면
const cv = $("#ground");
function ground() {
  const w = cv.width = Math.ceil(innerWidth / 8), hgt = cv.height = 14, c = cv.getContext("2d");
  let s = 7; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
  const pick = a => a[Math.floor(rnd() * a.length)], ores = ["#5fd6cf", "#d9b08c", "#e8c84a", "#26282b", "#c4372f"];
  let top = 3;
  for (let x = 0; x < w; x++) {
    if (rnd() < .22) top = Math.max(1, Math.min(5, top + (rnd() < .5 ? -1 : 1)));
    for (let y = top; y < hgt; y++) {
      const d = y - top;
      c.fillStyle = d === 0 ? pick(["#57a042", "#4f9a3c", "#62ab4b"]) : d < 4 ? pick(["#7a5236", "#6d4930", "#855b3d"])
        : rnd() < .06 ? pick(ores) : pick(["#77797a", "#6e7071", "#7f8182"]);
      c.fillRect(x, y, 1, 1);
    }
  }
}
ground(); addEventListener("resize", ground);
})();
