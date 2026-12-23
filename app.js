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

// 스킨에서 뽑은 8x8 얼굴 (scripts/faces.py가 만든 faces.js)
const SKINS = window.GS5_FACES || {}, faces = {};
function face(name) {
  if (faces[name]) return faces[name];
  const c = Object.assign(document.createElement("canvas"), { width: 8, height: 8 }), g = c.getContext("2d");
  const hex = SKINS[name] || "9a9a9a".repeat(64);
  for (let i = 0; i < 64; i++) { g.fillStyle = "#" + hex.substr(i * 6, 6); g.fillRect(i % 8, i >> 3, 1, 1); }
  return faces[name] = `<img class="face" width="8" height="8" alt="" src="${c.toDataURL()}">`;
}
// 스킨의 대표 색: 색상(0~360)과 선명한 정도(0.35~1)
function tint(name) {
  const hex = SKINS[name] || "";
  let x = 0, y = 0;
  for (let i = 0; i < hex.length; i += 6) {
    const [r, g, b] = [0, 2, 4].map(k => parseInt(hex.substr(i + k, 2), 16) / 255);
    x += r - (g + b) / 2; y += Math.sqrt(3) / 2 * (g - b);
  }
  const vivid = Math.hypot(x, y) / 64;
  // 무채색 스킨은 옅은 청회색으로 둔다
  if (vivid < .01) return { hue: 215, vivid: .35 };
  return { hue: (Math.atan2(y, x) * 180 / Math.PI + 360) % 360, vivid: Math.min(1, .35 + vivid * 5) };
}
const who = name => `<button type="button" class="who" data-who="${esc(name)}">${esc(name)}</button>`;
const track = (v, max) => `<span class="track"><i style="width:${v / max * 100}%;min-width:${v ? 2 : 0}px"></i></span>`;
const row = (r, max, u, big) => {
  const val = `<span class="val">${fmt(r.v, u)}</span>`, bar = track(r.v, max);
  const note = r.note ? `<span class="hint">${r.note}</span>` : "";
  return `<li data-name="${esc(r.name)}"><span class="rank">${r.rank}</span>${face(r.name)}${who(r.name)}${big ? bar + val : val + note + bar}</li>`;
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
function card(title, desc, l, u, show = 5) {
  if (!l.length) return "";
  const m = maxOf(l), rest = l.length - show;
  return `<article class="card"><h3>${title}</h3>${desc ? `<p>${desc}</p>` : ""}<ol class="rows">${l.slice(0, show).map(r => row(r, m, u)).join("")}</ol>${
    rest > 0 ? `<ol class="rows" hidden>${l.slice(show).map(r => row(r, m, u)).join("")}</ol><button type="button" class="more" aria-expanded="false" data-rest="${rest}">나머지 ${rest}명 보기</button>` : ""}</article>`;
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

// 날짜 표기
const day = t => `${+t.slice(5, 7)}월 ${+t.slice(8, 10)}일`, clock = t => t.slice(11, 16);
const when = t => `<time datetime="${t.replace(" ", "T")}">${day(t)} ${clock(t)}</time>`;

// 허무한 죽음
const Z = D.silly, note = (l, f) => rank(l.map(x => ({ name: x.name, v: x.v, note: f && f(x) })), false);
$("#deaths").insertAdjacentHTML("afterend", `<section id="silly"><h2>허무한 죽음</h2><div class="grid four">${[
  card("10초도 못 버틴 목숨", "부활하고 10초 안에 다시 죽은 횟수", note(Z.quick), "번"),
  card("1분 안에 가장 많이 사망", "60초 동안 몰아서 죽은 최고 기록", note(Z.burst, x => `${day(x.t)} ${clock(x.t)}, 주로 ${esc(x.cause)}`), "번"),
  card("같은 이유로 연속 사망", "다른 원인이 끼지 않고 이어진 횟수", note(Z.chain, x => esc(x.cause)), "번"),
  card("오래 버텼는데 한순간에", "길게 살다가 끝난 목숨", note(Z.lost, x => `${day(x.t)}, ${esc(x.cause)}`), "t"),
].join("")}</div></section>`);

// 서버 최초 기록
const firstName = w => w === "사망" ? "첫 사망" : w === "플레이어 처치" ? "첫 킬" : `첫 ${w}`;
const people = l => l.map(x => `<span class="by" data-name="${esc(x)}">${face(x)}${who(x)}</span>`).join("");
$("#firstitems").innerHTML = D.first.item.map(x => `<li>${when(x.t)}<b>${firstName(x.what)}</b><span>${people(x.by)}</span></li>`).join("");
const firstCount = Object.fromEntries(P.map(p => [p.name, 0]));
for (const x of [...D.first.item, ...D.first.adv, ...D.first.struct]) if (x.what !== "사망") for (const b of x.by) firstCount[b]++;
$("#firstrank").innerHTML = card("최초 기록을 가장 많이 가진 사람", "아이템, 도전과제, 구조물을 합친 수. 첫 사망은 뺐습니다",
  rank(P.filter(p => firstCount[p.name]).map(p => ({ name: p.name, v: firstCount[p.name] })), false), "개", 12);
$("#firstmore").innerHTML = [["도전과제", D.first.adv], ["구조물", D.first.struct]].map(([t, l]) =>
  `<details><summary>${t} 최초 달성 ${l.length}개 모두 보기</summary><ol class="firstlist">${l.map(x => `<li>${when(x.t)}<b>${esc(x.what)}</b><span>${people(x.by)}</span></li>`).join("")}</ol></details>`).join("");

// 동시 접속
const O = D.online;
$("#peaktext").textContent = `${day(O.peak.t)} ${clock(O.peak.t)}에 ${O.peak.n}명이 처음으로 한꺼번에 있었습니다. ${O.peak.n}명이 모인 시간은 모두 합쳐 ${F.t(O.peak.sec)}입니다.`;
$("#peakwho").innerHTML = O.peak.who.map(x => `<li class="by" data-name="${esc(x)}">${face(x)}${who(x)}</li>`).join("");
const dates = [];
for (let d = new Date(D.from + "T00:00Z"); d <= new Date(D.to + "T00:00Z"); d.setUTCDate(d.getUTCDate() + 1)) dates.push(d.toISOString().slice(0, 10));
$("#daily").innerHTML = dates.map(d => {
  const x = O.days[d], t = x ? `${day(d)} ${clock(x.t)}, ${x.n}명: ${x.who.join(", ")}` : `${day(d)}, 접속 없음`;
  return `<li data-tip="${esc(t)}" aria-label="${esc(t)}"><b>${x ? x.n : 0}</b><i style="--h:${x ? x.n / O.peak.n : 0}"></i><span>${+d.slice(8)}</span></li>`;
}).join("");

// 강화 경쟁
const steps = [...new Map(P.flatMap(p => p.ups).map(u => [u.k + u.n, u])).values()]
  .sort((a, b) => ["체력", "성급함", "포화"].indexOf(a.k) - ["체력", "성급함", "포화"].indexOf(b.k) || a.n - b.n);
const got = (p, s) => p.ups.find(u => u.k === s.k && u.n === s.n)?.t;
const top = p => p.ups.filter(u => u.k === "체력").at(-1) || { n: 0, t: "" };
const racers = P.filter(p => p.ups.length).sort((a, b) => top(b).n - top(a).n || top(a).t.localeCompare(top(b).t));
const lead = Object.fromEntries(steps.map(s => [s.k + s.n, racers.map(p => got(p, s)).filter(Boolean).sort()[0]]));
const none = P.filter(p => !p.ups.length).map(p => p.name).join(", ");
$("#powerlead").textContent = `각 단계에 도달한 때입니다. 진한 칸이 서버에서 가장 먼저 도달한 사람입니다.${none ? ` ${none}: 강화 기록 없음.` : ""}`;
$("#powertable").innerHTML = `<thead><tr><th></th>${steps.map(s => `<th scope="col">${s.k}<br>${s.n}</th>`).join("")}</tr></thead><tbody>${
  racers.map(p => `<tr data-name="${esc(p.name)}"><th scope="row">${who(p.name)}</th>${steps.map(s => {
    const t = got(p, s);
    return t ? `<td class="${t === lead[s.k + s.n] ? "lead1" : "on"}">${+t.slice(8, 10)}일<br>${clock(t)}</td>` : "<td></td>";
  }).join("")}</tr>`).join("")}</tbody>`;

// 1:1 비교
const SHAME = new Set(["death", "deathrate", "taken", "afk", "afkPct", "blink", "artist"]);
const groups = [["접속", [["play", "플레이타임", "", "t"], ...CATS[0][2]]], ...CATS.slice(1).map(c => [c[0], c[2]])]
  .map(([t, l]) => [t, l.filter(b => !SHAME.has(b[0]))]);
groups.push(["점수에 넣지 않은 기록", BOARDS.filter(b => SHAME.has(b[0])), true]);
const byName = [...play].sort((a, b) => a.name.localeCompare(b.name, "en"));
const vsa = $("#vsa"), vsb = $("#vsb");
vsa.innerHTML = vsb.innerHTML = byName.map(r => `<option>${esc(r.name)}</option>`).join("");
function versus() {
  const a = P.find(p => p.name === vsa.value), b = P.find(p => p.name === vsb.value), score = [0, 0, 0];
  const html = groups.map(([t, list, off]) => {
    const sub = [0, 0];
    const rows = list.map(([k, name, , u]) => {
      const x = a.s[k], y = b.s[k];
      if (x == null && y == null || !x && !y) return "";
      const w = x === y ? 2 : x == null ? 1 : y == null ? 0 : (x > y) === !isRace(k) ? 0 : 1;
      if (!off) { score[w]++; if (w < 2) sub[w]++; }
      const cell = v => v == null ? "아직" : fmt(v, u);
      return `<li${off || w === 2 ? "" : ` class="w${w}"`}><span>${cell(x)}</span><b>${name}</b><span>${cell(y)}</span></li>`;
    }).join("");
    return `<article class="card"><h3>${t}${off ? "" : `<em>${sub[0]} : ${sub[1]}</em>`}</h3><ol class="vsrows">${rows}</ol></article>`;
  }).join("");
  const all = score[0] + score[1] || 1;
  $("#vsscore").innerHTML = `<div>${face(a.name)}${who(a.name)}</div><strong>${score[0]} : ${score[1]}</strong><div>${who(b.name)}${face(b.name)}</div>
    <span class="tug"><i style="width:${score[0] / all * 100}%"></i></span>${score[2] ? `<p>비긴 항목 ${score[2]}개</p>` : ""}`;
  $("#vsboards").innerHTML = html;
}
// 화면을 두 사람의 색으로 반씩 나눈다. 색이 비슷하면 오른쪽을 어둡게 해서 구분한다
function paint(a, b) {
  const A = tint(a), B = tint(b), gap = Math.abs((A.hue - B.hue + 540) % 360 - 180), near = gap < 50, s = $("#versus").style;
  const tone = (t, l, c) => `oklch(from hsl(${t.hue} 60% 50%) ${l} ${c * t.vivid} h)`;
  s.setProperty("--ca", tone(A, .84, .125)); s.setProperty("--cb", tone(B, near ? .66 : .84, .125));
  s.setProperty("--fill", `light-dark(${tone(A, .55, .15)}, ${tone(A, .76, .13)})`);
  if (near) s.removeProperty("--duel"); else s.setProperty("--duel", `light-dark(${tone(B, .55, .15)}, ${tone(B, .76, .13)})`);
}
function duel(a, b) {
  vsa.value = a;
  if (b) vsb.value = b;
  if (vsa.value === vsb.value) vsb.value = play.find(r => r.name !== a).name;
  versus(); paint(vsa.value, vsb.value);
}
vsa.onchange = () => duel(vsa.value);
vsb.onchange = () => { if (vsa.value === vsb.value) vsa.value = play.find(r => r.name !== vsb.value).name; versus(); paint(vsa.value, vsb.value); };
$("#vsswap").onclick = () => duel(vsb.value, vsa.value);

// 개인 연대기: 킬 기록과 마지막 접속까지 합친다
function story(p) {
  const rows = [...p.story];
  for (const f of fights) {
    const c = f.length > 1 ? `${f.length}번 ` : "";
    if (f[0].by === p.name) rows.push([f[0].t, `${f[0].to} ${c}처치`, f === fights[0] ? 1 : 0]);
    if (f[0].to === p.name) rows.push([f[0].t, `${f[0].by}에게 ${c}죽음`, 0]);
  }
  if (p.last) rows.push([p.last, "마지막 접속 종료", 0]);
  rows.sort((a, b) => a[0].localeCompare(b[0]));
  let d = "";
  return `<ol class="story">${rows.map(([t, text, one]) => {
    const head = day(t) !== d ? `<li class="day">${d = day(t)}</li>` : "";
    return `${head}<li><time datetime="${t.replace(" ", "T")}">${clock(t)}</time><span>${esc(text)}${one ? " <b>서버 최초</b>" : ""}</span></li>`;
  }).join("")}</ol>`;
}

// 화면 나누기: 주소의 #이름으로 화면을 고른다
const VIEWS = [
  ["플레이어", [["pick", ""]]],
  ["비교", [["versus", ""]]],
  ["순위", [["play", "플레이타임"], ["crowns", "관왕"], ["titles", "칭호"], ["join", "접속"], ["fight", "전투"], ["deaths", "사망 원인"], ["silly", "허무한 죽음"], ["explore", "탐험"], ["life", "채굴·생활"], ["speed", "가장 빨리"]]],
  ["서버 기록", [["first", "최초 기록"], ["when", "접속 시간"], ["power", "강화 경쟁"], ["people", "사람 사이"], ["kills", "킬 기록"], ["how", "집계 방법"]]],
];
$("#main").innerHTML = VIEWS.map(([t, s]) => `<a href="#${s[0][0]}">${t}</a>`).join("");
const all = VIEWS.flatMap(v => v[1].map(s => s[0]));
function show(id) {
  if (!all.includes(id)) id = "pick";
  const at = VIEWS.findIndex(v => v[1].some(s => s[0] === id)), subs = VIEWS[at][1];
  for (const x of all) document.getElementById(x).hidden = x !== id;
  [...$("#main").children].forEach((a, i) => i === at ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
  $("#subs").hidden = subs.length < 2;
  $("#subs").innerHTML = subs.length < 2 ? "" : subs.map(([x, t]) => `<a href="#${x}"${x === id ? ' aria-current="page"' : ""}>${t}</a>`).join("");
  $("#subs [aria-current]")?.scrollIntoView({ block: "nearest", inline: "center", behavior: "instant" });
  scrollTo({ top: 0, behavior: "instant" });
}
addEventListener("hashchange", () => show(location.hash.slice(1)));

// 플레이어 고르기
const STATS = [["play", "플레이타임", "t"], ["mob", "몹 처치", "마리"], ["pk", "플레이어 처치", "번"], ["dist", "이동 거리", "km"], ["dug", "캔 블록", "개"], ["adv", "도전과제", "개"], ["death", "사망", "번"]]
  .map(([k, t, u]) => [k, t, u, ranking(k, false, true)]);
$("#roster").innerHTML = byName.map(r => `<button type="button" data-pick="${esc(r.name)}" aria-pressed="false">${face(r.name)}<span>${esc(r.name)}</span></button>`).join("");
const tiles = [...$("#roster").children];
$("#stats").innerHTML = STATS.map(([, t]) => `<div><dt>${t}</dt><dd class="meter"><i></i></dd><dd class="num"></dd><dd class="rk"></dd></div>`).join("");
let mine = "";
function mark() { document.querySelectorAll("[data-name]").forEach(e => e.classList.toggle("me", e.dataset.name === mine)); }
function pick(name) {
  const { hue, vivid } = tint(mine = name), root = document.documentElement.style;
  root.setProperty("--h", hue); root.setProperty("--k", vivid);
  mark(); duel(name);
  tiles.forEach(b => b.setAttribute("aria-pressed", b.dataset.pick === name));
  $("#hero").innerHTML = face(name);
  $("#hero").classList.remove("hop"); void $("#hero").offsetWidth; $("#hero").classList.add("hop");
  $("#nick").textContent = name;
  $("#what").innerHTML = `<b>${given[name]?.title ?? "플레이어"}</b>, ${wins[name].length}관왕`;
  $("#more").textContent = "모든 순위와 연대기"; $("#more").dataset.who = name;
  STATS.forEach(([, , u, list], i) => {
    const r = list.find(x => x.name === name), row = $("#stats").children[i];
    row.classList.toggle("top", r?.rank === 1);
    row.querySelector("i").style.width = `${r ? r.v / list[0].v * 100 : 0}%`;
    row.querySelector(".num").textContent = r ? fmt(r.v, u) : "없음";
    row.querySelector(".rk").textContent = r ? `${r.rank}위` : "";
  });
}
// 직접 고른 사람은 기억해 두었다가 다음에 다시 보여 준다
function choose(name) { try { localStorage.setItem("gs5-me", name); } catch {} pick(name); }
$("#roster").onclick = e => { const b = e.target.closest("[data-pick]"); if (b) choose(b.dataset.pick); };
$("#roster").onkeydown = e => {
  const i = tiles.indexOf(document.activeElement), d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
  if (i < 0 || !d) return;
  e.preventDefault(); const b = tiles[(i + d + tiles.length) % tiles.length]; b.focus(); choose(b.dataset.pick);
};

// 플레이어 창
function profile(name) {
  const all = BOARDS.map(([k, t, , u]) => {
    const l = ranking(k), r = l.find(x => x.name === name);
    return r && { t, r, u, of: l.length };
  }).filter(Boolean).sort((a, b) => a.r.rank - b.r.rank);
  const g = given[name];
  $("#pbody").innerHTML = `<div class="phead">${face(name)}<div><h2 id="pname">${esc(name)}</h2><p>${g ? g.title + ", " : ""}${wins[name].length}관왕</p></div></div>
    <div class="tabs" role="group" aria-label="보기"><button type="button" data-ptab="0" aria-pressed="true">순위</button><button type="button" data-ptab="1" aria-pressed="false">연대기</button><button type="button" data-duel="${esc(name)}">1:1 비교</button></div>
    <table><thead><tr><th>항목</th><th>기록</th><th>순위</th></tr></thead><tbody>${all.map(x => `<tr class="${x.r.rank === 1 ? "top" : ""}"><th scope="row">${x.t}</th><td>${fmt(x.r.v, x.u)}</td><td>${x.r.rank}위 / ${x.of}명</td></tr>`).join("")}</tbody></table><div id="pstory" hidden>${story(P.find(p => p.name === name))}</div>`;
  if (!$("#profile").open) $("#profile").showModal(); $("#profile").scrollTop = 0;
}
document.addEventListener("click", e => {
  const w = e.target.closest("[data-who]"), h = e.target.closest("[data-heat]"), m = e.target.closest(".more");
  if (w) profile(w.dataset.who);
  if (h) { document.querySelectorAll("[data-heat]").forEach(b => b.setAttribute("aria-pressed", b === h)); heat(h.dataset.heat); }
  if (m) { const o = m.previousElementSibling; o.hidden = !o.hidden; m.setAttribute("aria-expanded", !o.hidden); m.textContent = o.hidden ? `나머지 ${m.dataset.rest}명 보기` : "접기"; }
  const pt = e.target.closest("[data-ptab]"), du = e.target.closest("[data-duel]");
  if (pt) {
    document.querySelectorAll("[data-ptab]").forEach(b => b.setAttribute("aria-pressed", b === pt));
    $("#pbody table").hidden = pt.dataset.ptab === "1"; $("#pstory").hidden = pt.dataset.ptab === "0";
  }
  if (du) { duel(du.dataset.duel); $("#profile").close(); location.hash = "versus"; }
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

// 처음에는 서로 가장 많이 싸운 두 사람을 비교해 둔다
if (D.pvp.length) duel(D.pvp[0].by, D.pvp[0].to);
let saved = "";
try { saved = localStorage.getItem("gs5-me") || ""; } catch {}
pick(P.some(p => p.name === saved) ? saved : play[0].name);
show(location.hash.slice(1));
addEventListener("load", () => requestAnimationFrame(() => scrollTo({ top: 0, behavior: "instant" })));
})();
