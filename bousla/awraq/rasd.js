// رصد الدرجات (المسودة): تُستورد إليها نتائج أوراق العمل والاختبارات الأسبوعية والفترية، ومنها تُستورد إلى لوحة المعلّم.
// البيانات في متصفحك فقط (نفس مفاتيح لوحة المعلّم)، ولا تُرفع لأي خادم.
import { auth, db, esc } from "../firebase-config.js";
import { GoogleAuthProvider, signInWithPopup, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js";
import { collection, doc, getDoc, getDocs, query, where } from "https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js";
import { attachFind } from "../sijil/find-student.js";

const $ = id => document.getElementById(id);
const A5 = [G+" 1",G+" 2",G+" 3",G+" 4",G+" 5"], ALL = "الكل";
/* فصول المعلم التي اختارها من مادته: غيرها مظلل، و«الكل» لها فقط */
const CLS = (() => { try { const m = JSON.parse(localStorage.getItem("bousla_my_cls")), r = A5.filter(c => m.includes(c)); if (r.length) return r; } catch (_) {} return A5; })();
const okCls = c => c === ALL || CLS.includes(c);
const clsName = c => c === ALL ? c : "الفصل " + "١٢٣٤٥"[c.slice(-1) - 1];
const KEY = { [G+" 1"]: "is_g9_tracker_v1", [G+" 2"]: "is_g9_tracker_v1_c2", [G+" 3"]: "is_g9_tracker_v1_c3", [G+" 4"]: "is_g9_tracker_v1_c4", [G+" 5"]: "is_g9_tracker_v1_c5" };
const FIELDS = [["t1", "تقويم تحريري 1", "t"], ["t2", "تقويم تحريري 2", "t"], ["t3", "تقويم شفهي", "t"], ["hw", "مهام أدائية وواجبات", "p"], ["beh", "مشاركة وتفاعل", "p"], ["rep", "تقارير ومشروعات", "p"]];
/* اختبار نهاية الفترة (لغتي) يُكتب في لوحة المعلّم مباشرة، فلا خانة له في المسودة */
const SHORT = { t1: "تحريري 1", t2: "تحريري 2", t3: "شفهي", fin: "نهائي", hw: "مهام", beh: "مشاركة", rep: "تقارير" };
/* الأحياء والكيمياء كلوحة المعلّم: تحريري وتطبيقات عملية 20، ومهام 40، ونهائي 40 يُكتب في اللوحة */
if (window.SEC) { FIELDS.splice(0, 3, ["t1", "تقويم تحريري", "t"], ["t2", "تطبيقات عملية", "t"]); Object.assign(SHORT, { t1: "تحريري", t2: "تطبيقات" }); }
const FINAL = window.AR4 || window.SEC;
const DEFMAX = window.SEC ? { t1: 10, t2: 10, t3: 0, fin: 40, hw: 20, beh: 10, rep: 10 } : window.AR4 ? { t1: 7, t2: 7, t3: 6, fin: 40, hw: 20, beh: 10, rep: 10 } : { t1: 22.5, t2: 22.5, t3: 15, hw: 15, beh: 10, rep: 15 };
const AB = { "غ": "غ", "ع": "ع" };
/* DEFMAX توزيع مقترح لا يُلزم: المعلم يسمي الخانات ويوزع درجاتها ويترك ما لا يحتاجه فارغًا.
   الثابت مجموع كل قسم فقط (دليل توزيع درجات المواد الدراسية): التقويمات 60 (منها النهائي في لغتي) والمهام الأدائية 40 */
const NAME0 = Object.fromEntries(FIELDS.map(f => [f[0], f[1]])), SHORT0 = { ...SHORT }, TARGET = { t: 60, p: 40 };
const finMax = () => FINAL ? +(window.ar4Cols().max || {}).fin || DEFMAX.fin : 0;
const T_NAME = FINAL ? "التقويمات" : "الاختبارات";
const PRESETS = window.SEC ? { t: ["تقويم تحريري", "تطبيقات عملية", "اختبار قصير"], p: ["مهام أدائية وواجبات", "واجبات", "مشاركة وتفاعل", "تقارير ومشروعات", "ملف الإنجاز", "أنشطة صفية", "مشروع"] } : !window.AR4 ? { t: ["تقويم تحريري 1", "تقويم تحريري 2", "تقويم شفهي", "تلاوة", "حفظ", "تجويد", "اختبار قصير"], p: ["مهام أدائية وواجبات", "واجبات", "مشاركة وتفاعل", "تقارير ومشروعات", "ملف الإنجاز", "أنشطة صفية", "مشروع"] } : { t: ["تقويم تحريري 1", "تقويم تحريري 2", "تقويم شفهي", "القراءة", "الإملاء", "الخط", "التعبير", "الفهم القرائي", "اختبار قصير", "اختبار نهاية الفترة"], p: ["مهام أدائية وواجبات", "واجبات", "مشاركة وتفاعل", "تقارير ومشروعات", "ملف الإنجاز", "أنشطة صفية", "مشروع"] };
function applyCols() {
  const c = window.ar4Cols();
  FIELDS.forEach(f => { const k = f[0]; f[1] = c.nm[k] || NAME0[k]; SHORT[k] = c.nm[k] || SHORT0[k]; });
  return c;
}
const nd = v => String(v).replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[٫،]/g, ".");
const ar = n => String(n).replace(/\d/g, d => "٠١٢٣٤٥٦٧٨٩"[d]);
const rnd = v => Math.round(v * 100) / 100;

let cls = localStorage.getItem("bousla_cls");
if (!okCls(cls)) { try { cls = JSON.parse(sessionStorage.getItem("bousla_gate") || "null")?.c; } catch (_) {} }
if (!okCls(cls)) cls = localStorage.getItem("bousla_rasd_c");
if (!okCls(cls)) cls = CLS[0];
const P2_OPEN = false; // مثل sijil/index.html
let per = localStorage.getItem("bousla_rasd_p") || (window.AR4 ? "2" : "1");
const q = new URLSearchParams(location.search);
if (okCls(q.get("c"))) cls = q.get("c");
if (q.get("p") === "1" || q.get("p") === "2") per = q.get("p");
if (!P2_OPEN) per = "1"; /* الفترة الثانية مقفلة حتى يحين وقتها (ومثلها sijil) */

/* S = لوحة المعلّم (للقراءة فقط: الأسماء والحدود العليا). D = المسودة (تُحفظ وحدها ولا تمس السجل) */
let S = null, D = { "1": {}, "2": {} };
const DK = c => "bousla_draft_" + KEY[c];
function load() {
  try { S = JSON.parse(localStorage.getItem(KEY[cls]) || "null"); } catch (_) { S = null; }
  if (!S || !Array.isArray(S.st)) S = { st: [], max: { ...DEFMAX } };
  if (FINAL && S.max && S.max.fin == null) S.max = null;
  S.max = { ...DEFMAX, ...(S.max || {}) };
  const c = applyCols(); if (c.max) S.max = { ...c.max };
  TARGET.t = 60 - finMax();
  try { D = JSON.parse(localStorage.getItem(DK(cls)) || "null") || {}; } catch (_) { D = {}; }
  if (!D["1"]) D["1"] = {}; if (!D["2"]) D["2"] = {};
}
function save() { try { localStorage.setItem(DK(cls), JSON.stringify(D)); } catch (_) {} }
const val = (st, k) => { const v = D[per] && D[per][st.id] ? D[per][st.id][k] : ""; return v == null ? "" : v; };
const put = (st, k, v) => { (D[per][st.id] = D[per][st.id] || {})[k] = v; };
/* الخانات المستعملة: ما تركه المعلم فارغًا لا يظهر في الجدول ولا في قوائم الرصد */
const used = () => FIELDS.filter(f => capOf(f[0]) > 0);
const pickCol = el => { el.value = "hw"; if (!el.value) el.selectedIndex = 0; };
const roster = () => S.st.filter(x => !x.ex);
const capOf = k => +S.max[k] || 0;
const grpMax = g => rnd(FIELDS.filter(f => f[2] === g).reduce((a, f) => a + capOf(f[0]), 0));
function grpSum(st, g) {
  let e = 0, any = false;
  FIELDS.filter(f => f[2] === g).forEach(f => { const v = val(st, f[0]); if (v === "غ") { any = true; return; } if (v === "" || v == null || v === "ع" || isNaN(v)) return; e += +v; any = true; });
  return any ? rnd(e) : null;
}

/* «الكل»: جدول لكل فصل فيه طلاب، وكل جدول يحفظ في مسودة فصله */
function drawGrid() {
  const box = $("rg"), sel = cls;
  colsUI(box);
  if (sel !== ALL) { load(); drawOne(box); return; }
  box.innerHTML = ""; const empty = [];
  CLS.forEach(c => {
    cls = c; load();
    if (!roster().length) { empty.push(clsName(c)); return; }
    const h = document.createElement("h3"), d = document.createElement("div");
    h.textContent = clsName(c); box.append(h, d); drawOne(d, c);
  });
  cls = sel;
  if (empty.length) box.insertAdjacentHTML("beforeend", '<div class="msg" style="margin-top:8px">لا توجد أسماء بعد في: ' + esc(empty.join("، ")) + '. أضفها من لوحة المعلّم.</div>');
}
/* لوحة «مسميات الخانات وتوزيع الدرجات» */
function colsUI(box) {
  if ($("colb")) return;
  box.insertAdjacentHTML("beforebegin", '<button type="button" class="btn btn-primary" id="colb" style="margin-top:8px;width:100%">مسميات الخانات وتوزيع الدرجات</button><div id="colp" hidden></div>');
  $("colb").onclick = () => $("colp").hidden ? openCols() : ($("colp").hidden = true);
  box.addEventListener("click", e => { const b = e.target.closest(".colh"); if (b) openCols(b.dataset.col); });
}
const recOf = key => { try { return JSON.parse(localStorage.getItem(key) || "null"); } catch (_) { return null; } };
function openCols(focus) {
  const box = $("colp"), c = applyCols(), mx = c.max || (load(), S.max);
  TARGET.t = 60 - finMax();
  const row = f => { const k = f[0], n = c.nm[k] || NAME0[k], list = PRESETS[f[2]];
    return '<div class="colr" data-k="' + k + '" data-g="' + f[2] + '"><select class="field colsel" aria-label="اختر مسمى"><option value="">اختر مسمى جاهزًا…</option>' + list.map(x => '<option>' + esc(x) + '</option>').join("") + '</select>'
      + '<div class="colr2"><input type="text" class="field colnm" maxlength="25" value="' + esc(n) + '" aria-label="اسم الخانة"><input type="text" inputmode="decimal" class="field colmx" value="' + (+mx[k] > 0 ? esc(mx[k]) : "") + '" placeholder="—" aria-label="درجة الخانة"></div></div>'; };
  const grp = (g, title) => '<h4>' + title + ' <span class="colsum" data-g="' + g + '"></span></h4>' + FIELDS.filter(f => f[2] === g).map(row).join("");
  box.innerHTML = '<style>.colh{background:none;border:1px solid currentColor;border-radius:10px;color:inherit;font:inherit;padding:2px 8px;max-width:110px;white-space:normal;cursor:pointer}#colp{margin-top:8px}.colr{margin:8px 0;padding:8px;border:1px solid currentColor;border-radius:12px}.colr select{width:100%}.colr2{display:flex;gap:8px;margin-top:8px}.colr2 .colnm{flex:1;min-width:0}.colr2 .colmx{width:72px;text-align:center}.colr.off{opacity:.65;border-style:dashed}.colsum.bad{background:#9a3b4a;color:#fff9f0;border-radius:8px;padding:0 8px}</style>'
    + '<div class="mut">التوزيع الظاهر مقترح وليس إلزاميًا: سمِّ كل خانة ووزّع درجاتها كما تشاء، واترك درجة أي خانة لا تحتاجها فارغة فلا تظهر في المسودة. المطلوب المجموع فقط: ' + T_NAME + ' ' + ar(TARGET.t) + ' والمهام الأدائية ' + ar(TARGET.p) + '. يُطبَّق على كل فصولك وينعكس في لوحة المعلّم.' + (FINAL ? ' أما اختبار نهاية الفترة (' + ar(finMax()) + ') فيُكتب في لوحة المعلّم.' : '') + '</div>'
    + grp("t", T_NAME) + grp("p", "المهام الأدائية")
    + '<div id="colm"></div><div class="row"><button type="button" class="btn btn-primary" id="cols">حفظ</button><button type="button" class="btn" id="cold">التوزيع المقترح</button><button type="button" class="btn" id="colx">إغلاق</button></div>';
  box.hidden = false;
  const rows = [...box.querySelectorAll(".colr")];
  const read = () => rows.map(r => ({ k: r.dataset.k, g: r.dataset.g, n: r.querySelector(".colnm").value.replace(/[<>"'&`\\]/g, "").trim(), m: (t => t === "" ? 0 : /^\d*\.?\d+$|^\d+\.$/.test(t) ? parseFloat(t) : NaN)(nd(r.querySelector(".colmx").value).trim()) }));
  const check = () => { const v = read(); let ok = v.every(x => x.m >= 0);
    rows.forEach((r, i) => r.classList.toggle("off", v[i].m === 0));
    box.querySelectorAll(".colsum").forEach(el => { const g = el.dataset.g, t = rnd(v.filter(x => x.g === g).reduce((a, x) => a + (x.m || 0), 0)); el.textContent = "(" + ar(t) + " من " + ar(TARGET[g]) + (t < TARGET[g] ? "، باقي " + ar(rnd(TARGET[g] - t)) : t > TARGET[g] ? "، زائد " + ar(rnd(t - TARGET[g])) : "") + ")"; el.classList.toggle("bad", t !== TARGET[g]); if (t !== TARGET[g]) ok = false; });
    $("cols").disabled = !ok; return ok; };
  box.oninput = check;
  box.onchange = e => { const s = e.target.closest(".colsel"); if (s && s.value) { s.closest(".colr").querySelector(".colnm").value = s.value; s.value = ""; } };
  $("colx").onclick = () => box.hidden = true;
  $("cold").onclick = () => { rows.forEach(r => { r.querySelector(".colnm").value = NAME0[r.dataset.k]; r.querySelector(".colmx").value = DEFMAX[r.dataset.k]; }); check(); };
  $("cols").onclick = () => {
    if (!check()) return;
    const v = read(), keys = CLS.map(cl => KEY[cl]), over = v.map(x => window.colBlock(x.k, x.n || NAME0[x.k], x.m, keys)).filter(Boolean);
    if (over.length) { $("colm").innerHTML = msg("لم يُحفظ التوزيع: " + over.join("، ") + "."); return; }
    const data = { nm: Object.fromEntries(v.filter(x => x.n && x.n !== NAME0[x.k]).map(x => [x.k, x.n])), max: Object.fromEntries(v.map(x => [x.k, x.m])) };
    if (FINAL) data.max.fin = finMax();
    try {
      localStorage.setItem(window.AR4_COLS, JSON.stringify(data));
      CLS.forEach(cl => { const r = recOf(KEY[cl]); if (r) { r.max = data.max; localStorage.setItem(KEY[cl], JSON.stringify(r)); } });
    } catch (_) { $("colm").innerHTML = msg("تعذّر الحفظ في هذا المتصفح."); return; }
    box.hidden = true; applyCols(); drawGrid(); resetImp();
  };
  check();
  const target = focus && box.querySelector('.colr[data-k="' + focus + '"]');
  (target || box).scrollIntoView({ behavior: "smooth", block: "center" });
}
/* سجل كل ورقة أو اختبار لكل طالب: منه يُبنى المؤشر المبكر في لوحة المعلّم (إعادة رصد الورقة نفسها لا تُعدّ مرتين) */
function logMark(sid, id, kind, pct) {
  D.log = D.log || {}; const p = D.log[per] = D.log[per] || {};
  (p[sid] = p[sid] || {})[id] = { k: kind, p: Math.round(pct * 10) / 10 };
}
/* رصد ورقة أو اختبار ورقي (بلا رابط إلكتروني) */
function paper() {
  const out = $("pb"); if (!out) return;
  if (cls === ALL) { out.innerHTML = '<div class="mut">اختر فصلًا محددًا من الأعلى.</div>'; return; }
  load();
  const R = roster();
  if (!R.length) { out.innerHTML = '<div class="mut">أضف أسماء الطلاب من لوحة المعلّم أولًا.</div>'; return; }
  out.innerHTML = '<label>عنوان الورقة أو الاختبار<input type="text" id="pt" class="field" maxlength="60" placeholder="مثال: ورقة عمل 1"></label>'
    + '<label>النوع<select id="pk" class="field"><option value="ws">ورقة عمل</option><option value="test">اختبار</option></select></label>'
    + '<label>الخانة التي تُرصد فيها الدرجة<select id="pc" class="field">' + used().map(f => '<option value="' + f[0] + '">' + esc(f[1]) + ' (من ' + ar(capOf(f[0])) + ')</option>').join("") + '</select></label>'
    + '<label>الدرجة العظمى للورقة<input type="text" inputmode="decimal" id="pm" class="field" value="10"></label>'
    + '<div class="scroll"><table>' + R.map(s => '<tr><td>' + esc(s.name) + '</td><td><input type="text" inputmode="decimal" class="field pv" data-id="' + esc(s.id) + '" style="width:80px" aria-label="درجة ' + esc(s.name) + '"></td></tr>').join("") + '</table></div>'
    + '<div class="row"><button type="button" class="btn btn-primary" id="ps">رصد الدرجات</button></div><div id="pmsg"></div>';
  pickCol($("pc"));
  $("ps").onclick = () => {
    const title = $("pt").value.trim(), kind = $("pk").value, col = $("pc").value, full = parseFloat(nd($("pm").value));
    if (!title || !(full > 0)) { $("pmsg").innerHTML = msg("اكتب العنوان والدرجة العظمى."); return; }
    load();
    const rows = [...out.querySelectorAll(".pv")].filter(i => i.value.trim() !== "");
    const bad = rows.filter(i => { const v = parseFloat(nd(i.value)); return isNaN(v) || v < 0 || v > full; });
    if (!rows.length || bad.length) { $("pmsg").innerHTML = msg(rows.length ? "توجد درجة غير صحيحة أو أعلى من العظمى." : "لم تُكتب أي درجة."); return; }
    rows.forEach(i => {
      const st = roster().find(x => String(x.id) === i.dataset.id); if (!st) return;
      const pct = parseFloat(nd(i.value)) / full * 100;
      put(st, col, Math.round(pct * capOf(col) / 10) / 10);
      logMark(st.id, "p:" + kind + ":" + title, kind, pct);
    });
    save(); drawGrid();
    $("pmsg").innerHTML = msg("تم رصد «" + title + "» لـ " + ar(rows.length) + " طالب.", true);
  };
}
function drawOne(box, own) {
  const R = roster();
  if (!R.length) {
    box.innerHTML = '<div class="msg" style="margin-top:8px">لا يوجد طلاب في ' + esc(cls) + ' بعد. أضف الأسماء من «لوحة المعلّم ← إدخال أسماء الطلاب»، ثم عد إلى هنا.</div>';
    return;
  }
  const tm = grpMax("t"), pm = grpMax("p"), F = used();
  let h = (tm !== TARGET.t || pm !== TARGET.p ? msg("مجموع الخانات لا يساوي المطلوب (" + T_NAME + " " + ar(TARGET.t) + " والمهام الأدائية " + ar(TARGET.p) + "). عدّله من «مسميات الخانات وتوزيع الدرجات».") : "") + '<div class="scroll"><table class="rg"><tr><th>الطالب</th>' + F.map(f => '<th title="' + esc(f[1]) + '">' + '<button type="button" class="colh" data-col="' + f[0] + '">' + esc(SHORT[f[0]]) + ' ▾</button>' + '<br><span class="mut">(' + ar(capOf(f[0])) + ')</span></th>').join("")
    + '<th class="gt">' + T_NAME + '<br><span class="mut">(' + ar(tm) + ')</span></th><th class="gp">المهام الأدائية<br><span class="mut">(' + ar(pm) + ')</span></th></tr>';
  R.forEach(st => {
    h += '<tr data-id="' + esc(st.id) + '"><td>' + esc(st.name) + '</td>' + F.map(f => { const v = val(st, f[0]); return '<td><input type="text" inputmode="decimal" data-k="' + f[0] + '" value="' + (v == null ? "" : esc(v)) + '"' + (AB[v] ? ' class="ab"' : '') + ' aria-label="' + esc(f[1] + " - " + st.name) + '"></td>'; }).join("")
      + '<td class="gt">' + tot(st, "t") + '</td><td class="gp">' + tot(st, "p") + '</td></tr>';
  });
  h += '</table></div><p class="mut" style="margin:8px 0 0">الغياب: اكتب <b>غ</b> للغائب بدون عذر فتُحسب الخانة صفرًا، و<b>ع</b> للغائب بعذر فلا تدخل في الحساب حتى يُعاد الاختبار. تُحفظ المسودة فور كتابتها في متصفحك.</p><div class="rm"></div>';
  box.innerHTML = h;
  box.querySelector("table").addEventListener("input", e => {
    const i = e.target, tr = i.closest("tr[data-id]"); if (!tr) return;
    const sel = cls; if (own) { cls = own; load(); }
    const rm = box.querySelector(".rm");
    const st = S.st.find(x => String(x.id) === tr.dataset.id), k = i.dataset.k, mx = capOf(k), raw = i.value.trim();
    i.classList.remove("bad"); i.classList.toggle("ab", !!AB[raw]);
    if (raw === "") put(st, k, "");
    else if (AB[raw]) put(st, k, AB[raw]);
    else { const v = parseFloat(nd(raw)); if (isNaN(v) || v < 0 || v > mx) { i.value = val(st, k); i.classList.remove("rej"); void i.offsetWidth; i.classList.add("rej"); clearTimeout(i._rj); i._rj = setTimeout(() => { i.classList.remove("rej"); rm.innerHTML = ""; }, 1400); rm.innerHTML = '<div class="msg msg-err">الدرجة أكبر من الحد الأعلى للخانة (' + ar(mx) + ') أو غير صحيحة.</div>'; cls = sel; return; } put(st, k, v); rm.innerHTML = ""; }
    tr.querySelector(".gt").innerHTML = tot(st, "t"); tr.querySelector(".gp").innerHTML = tot(st, "p");
    save(); cls = sel;
  });
}
function tot(st, g) { const v = grpSum(st, g); return v == null ? '<span class="mut">-</span>' : '<b>' + ar(v) + '</b>'; }

/* ===== الاستيراد ===== */
let user = null, sheets = [], cur = null;
const msg = (t, ok) => '<div class="msg ' + (ok ? "msg-ok" : "msg-err") + '">' + esc(t) + '</div>';
const nm = s => String(s || "").replace(/[ً-ٟـ]/g, "").replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").replace(/[^ء-يa-z0-9 ]/gi, " ").replace(/\s+/g, " ").trim().toLowerCase();
function match(name, studs) {
  const n = nm(name); if (!n) return "";
  let m = studs.filter(s => nm(s.name) === n); if (m.length === 1) return m[0].id;
  const w = n.split(" ").slice(0, 2).join(" ");
  m = studs.filter(s => nm(s.name).startsWith(w)); if (m.length === 1) return m[0].id;
  return "";
}
function resetImp() { paper(); const b = $("ib"); if (!b) return; cur = null; drawImp(); }
onAuthStateChanged(auth, u => { user = u && !u.isAnonymous ? u : null; drawImp(); });

function drawImp() {
  const body = $("ib"); if (!body) return;
  if (cls === ALL) { body.innerHTML = '<div class="mut">للاستيراد اختر فصلًا محددًا من الأعلى.</div>'; return; }
  if (!user) {
    body.innerHTML = '<div class="mut">سجّل الدخول بحساب Google لعرض أوراقك واستيراد درجات الطلاب منها.</div><div class="row"><button class="btn btn-primary" id="wsin">دخول بحساب Google</button></div><div id="wse"></div>';
    $("wsin").onclick = () => signInWithPopup(auth, new GoogleAuthProvider()).catch(e => $("wse").innerHTML = msg("تعذّر الدخول (" + e.code + ")"));
    return;
  }
  body.innerHTML = '<div class="mut">جارٍ تحميل أوراقك…</div>';
  getDocs(query(collection(db, "worksheets"), where("owner", "==", user.uid))).then(s => {
    sheets = s.docs.map(d => ({ id: d.id, ...d.data() })).filter(w => !window.SEC || w.subject === window.SN).sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
    step1(body);
  }).catch(e => body.innerHTML = msg("تعذّر تحميل الأوراق (" + (e.code || e.message) + ")"));
}
let want = null, auto = false;
window.addEventListener("bousla-import", e => {
  const { wid, classes } = e.detail, c = classes.includes(cls) ? cls : classes.find(x => CLS.includes(x));
  want = wid; auto = true;
  if (c && c !== cls) { $("rc").value = c; $("rc").onchange(); } else resetImp();
});
const KIND = { ws: "ورقة عمل", weekly: "اختبار أسبوعي", exam: "اختبار فترة" };
function step1(body) {
  if (!sheets.length) { body.innerHTML = '<div class="mut">لا توجد أوراق بعد. أنشئ ورقة أو اختبارًا أسبوعيًا من الأعلى (تبويب «أوراق العمل والاختبارات»).</div>'; return; }
  body.innerHTML = '<div class="mut">يستورد الدرجات إلى «' + esc(cls) + '» في «' + (per === "1" ? "الفترة الأولى" : "الفترة الثانية") + '» (غيّرهما من الأعلى).</div>'
    + '<label>الورقة أو الاختبار<select id="wsw" class="field">' + sheets.map(w => '<option value="' + esc(w.id) + '">[' + (KIND[w.kind] || "ورقة عمل") + '] ' + esc(w.title) + '</option>').join("") + '</select></label>'
    + '<label>الخانة التي تُرصد فيها الدرجة<select id="wsc" class="field">' + used().map(f => '<option value="' + f[0] + '">' + esc(f[1]) + ' (من ' + ar(capOf(f[0])) + ')</option>').join("") + '</select></label>'
    + '<div class="row"><button class="btn btn-primary" id="wsl">عرض إجابات الطلاب</button></div><div id="wsr"></div>';
  pickCol($("wsc")); $("wsl").onclick = loadSubs;
  if (want && sheets.some(w => w.id === want)) $("wsw").value = want;
  $("wsw").onchange = () => { want = $("wsw").value; };
  if (auto) { auto = false; loadSubs().then(() => $("imp").scrollIntoView({ block: "start" })); }
}
async function loadSubs() {
  const wid = $("wsw").value, col = $("wsc").value, out = $("wsr");
  out.innerHTML = '<div class="mut">جارٍ التحميل…</div>';
  try {
    const w = sheets.find(x => x.id === wid);
    const k = await getDoc(doc(db, "worksheets", wid, "keys", "answer"));
    const key = k.exists() ? k.data().key : {};
    const pts = (w.questions || []).map(x => x.pts == null || x.pts === "" ? 1 : +x.pts);
    const total = rnd(pts.reduce((a, b) => a + b, 0));
    if (total <= 0) { out.innerHTML = msg("مجموع درجات الأسئلة صفر. حدّد درجات الأسئلة عند إنشاء الورقة."); return; }
    const subs = (await getDocs(collection(db, "worksheets", wid, "subs"))).docs.map(d => d.data()).filter(x => !x.cls || x.cls === cls).sort((a, b) => a.name.localeCompare(b.name, "ar"));
    if (!subs.length) { out.innerHTML = msg("لم يصل أي طالب من " + cls + " بعد."); return; }
    cur = { w, col, key, pts, total, subs };
    preview(out);
  } catch (e) { out.innerHTML = msg("تعذّر التحميل (" + (e.code || e.message) + ")"); }
}
function preview(out) {
  const { w, col, key, pts, total, subs } = cur, studs = roster(), mx = capOf(col);
  const essays = (w.questions || []).map((x, i) => x.t === "text" ? i : -1).filter(i => i >= 0);
  const mcqMax = rnd((w.questions || []).reduce((a, x, i) => a + ((x.t === "mcq" || x.t === "match") && key["q" + i] !== undefined ? pts[i] : 0), 0));
  if (!studs.length) { out.innerHTML = msg("لا يوجد طلاب في " + cls + ". أضف الأسماء من لوحة المعلّم أولًا."); return; }
  out.innerHTML = '<div class="mut">مجموع درجات الورقة: <b>' + ar(total) + '</b> ← تُحوَّل إلى ' + ar(mx) + ' (الخانة: ' + esc(FIELDS.find(f => f[0] === col)[1]) + ').</div><div class="scroll"><table><tr><th>اعتماد</th><th>الطالب في الورقة</th><th>الحالة</th><th>الاختيارات (من ' + ar(mcqMax) + ')</th>'
    + essays.map(i => '<th>مقالي ' + ar(i + 1) + ' (من ' + ar(pts[i]) + ')</th>').join("") + '<th>الدرجة</th><th>طالب السجل</th></tr>'
    + subs.map((s, n) => {
      const earned = (w.questions || []).reduce((a, x, i) => a + ((x.t === "mcq" || x.t === "match") && key["q" + i] !== undefined && s.answers ? pts[i] * window.MATCH.frac(x, s.answers["q" + i], key["q" + i]) : 0), 0);
      const done = s.status === "done", sid = match(s.name, studs);
      return '<tr data-i="' + n + '" data-c="' + rnd(earned) + '"><td><input type="checkbox" class="wsk"' + (done && sid ? " checked" : "") + '></td><td>' + esc(s.name) + '</td><td>' + (done ? "أنهى" : "مسودة") + '</td><td>' + ar(rnd(earned)) + '</td>'
        + essays.map(i => '<td><div style="min-width:140px;max-width:240px;white-space:normal">' + esc((s.answers && s.answers["q" + i]) || "—") + '</div><input type="text" inputmode="decimal" class="wse field" data-i="' + i + '" value="0" style="width:64px" aria-label="درجة المقالي ' + (i + 1) + '"></td>').join("")
        + '<td class="wsv"><b></b></td><td class="wsf"><div class="wsr2"><input type="text" class="wsq field" placeholder="اكتب الاسم أو 🎤" autocomplete="off" style="width:130px"><button type="button" class="wsmic btn" title="بحث بالصوت">🎤</button></div><select class="wss field" style="max-width:170px">'
        + '<option value="">— لا يوجد —</option>' + studs.map(x => '<option value="' + esc(x.id) + '"' + (String(x.id) === String(sid) ? " selected" : "") + '>' + esc(x.name) + '</option>').join("") + '</select></td></tr>';
    }).join("") + '</table></div><div class="row"><button class="btn btn-primary" id="wsa">اعتماد الدرجات المحددة في المسودة</button></div><div id="wsmsg"></div>';
  out.querySelectorAll("td.wsf").forEach(td => attachFind(td, studs, esc));
  const calc = tr => {
    let raw = +tr.dataset.c;
    tr.querySelectorAll(".wse").forEach(inp => { const m = pts[+inp.dataset.i]; raw += Math.min(m, Math.max(0, parseFloat(nd(inp.value)) || 0)); });
    return Math.round(raw / total * mx * 10) / 10;
  };
  const upd = () => out.querySelectorAll("tr[data-i]").forEach(tr => tr.querySelector(".wsv b").textContent = ar(calc(tr)));
  out.addEventListener("input", upd); upd();
  $("wsa").onclick = () => {
    load();
    const studs2 = roster(), done = [], skip = [], seen = {};
    out.querySelectorAll("tr[data-i]").forEach(tr => {
      if (!tr.querySelector(".wsk").checked) return;
      const sid = tr.querySelector(".wss").value, s = subs[+tr.dataset.i];
      if (!sid) { skip.push(s.name + " (لم يُحدَّد طالب السجل)"); return; }
      if (seen[sid]) { skip.push(s.name + " (طالب السجل مكرر)"); return; }
      seen[sid] = 1;
      const st = studs2.find(x => String(x.id) === sid); if (!st) return;
      put(st, col, calc(tr));
      logMark(st.id, w.id, w.kind === "weekly" || w.kind === "exam" ? "test" : "ws", calc(tr) / capOf(col) * 100);
      done.push(st.name);
    });
    if (!done.length) { $("wsmsg").innerHTML = msg("لم يُحدَّد أي طالب للاعتماد." + (skip.length ? " " + skip.join("، ") : "")); return; }
    save(); drawGrid();
    $("wsmsg").innerHTML = msg("تم رصد الدرجات في «" + cls + " · " + (per === "1" ? "الفترة الأولى" : "الفترة الثانية") + "» لـ " + done.length + " طالب. تظهر في الجدول أعلاه، وتنتقل إلى لوحة المعلّم حين تضغط فيه «المسودة ← السجل»." + (skip.length ? " لم تُرصد: " + skip.join("، ") : ""), 1);
  };
}

function init() {
  const root = $("rasd"); if (!root) return;
  root.innerHTML = '<div class="card"><h2 style="margin:0 0 4px">رصد الدرجات (المسودة)</h2>'
    + '<details class="help"><summary>ⓘ محتار؟ كيف أرصد الدرجات</summary><ol><li>اختر <b>الفصل</b> و<b>فترة التقويم</b>.</li><li>سمِّ الخانات ووزّع درجاتها كما تشاء من زر <b>مسميات الخانات وتوزيع الدرجات</b>. التوزيع الظاهر مقترح، والمطلوب أن يكتمل مجموع كل قسم.</li><li>اكتب الدرجات في الجدول، وتُحفظ فور كتابتها.</li><li>اكتب <b>غ</b> للغائب بدون عذر، و<b>ع</b> للغائب بعذر.</li><li>المسودة <b>لا تنعكس مباشرة</b> على لوحة المعلّم: افتح السجل واضغط <b>المسودة ← السجل</b>، فيظهر المجموع في خانتين: <b>الاختبارات من 60</b> و<b>المهام الأدائية من 40</b>.</li></ol></details>'
    + '<div class="schbox"></div>'
    + '<div class="row" style="margin-top:8px"><div id="rcb" class="chp" role="group" aria-label="الفصل"></div><select id="rc" class="hide">' + CLS.concat(ALL).map(c => '<option>' + c + '</option>').join("") + '</select>'
    + '<label style="margin:0">فترة التقويم <select id="rp" class="field" style="display:inline-block;width:auto"><option value="1">الأولى</option><option value="2"' + (P2_OPEN ? "" : " disabled") + '>' + 'الثانية' + (P2_OPEN ? "" : " (مغلقة)") + '</option></select></label></div>'
    + '<div id="rg"></div></div>'
    + '<div class="card"><h2 style="margin:0 0 4px">رصد ورقة عمل أو اختبار ورقي</h2><details class="help"><summary>ⓘ لماذا أرصد من هنا؟</summary><p>كل ورقة أو اختبار ترصده هنا أو تستورده يُحسب في المؤشر المبكر، ويظهر للطالب بعد ٤ أوراق عمل و٣ اختبارات.</p></details><details><summary class="btn">فتح الرصد</summary><div id="pb"></div></details></div>'
    + '<div class="card" id="imp"><h2 style="margin:0 0 4px">استيراد درجات من ورقة عمل أو اختبار أسبوعي أو فتري إلى المسودة</h2><div id="ib"></div></div>';
  $("rc").value = cls; $("rp").value = per;
  const paintC = () => { $("rcb").innerHTML = CLS.concat(ALL).map(c => '<button type="button" class="chip-b' + (c === cls ? " on" : "") + '" data-c="' + c + '" aria-pressed="' + (c === cls) + '"' + (okCls(c) ? "" : ' disabled title="ليس من فصولك"') + '>' + clsName(c) + '</button>').join(""); };
  const pick = c => { cls = c; $("rc").value = c; localStorage.setItem("bousla_rasd_c", c); paintC(); drawGrid(); resetImp(); };
  $("rcb").onclick = e => { const b = e.target.closest("button"); if (b) pick(b.dataset.c); };
  window.addEventListener("bousla-cls", e => pick(e.detail));
  $("rc").onchange = () => pick($("rc").value);
  $("rp").onchange = () => { per = $("rp").value; localStorage.setItem("bousla_rasd_p", per); drawGrid(); resetImp(); };
  window.addEventListener("storage", e => { if (cls === ALL || e.key === KEY[cls] || e.key === DK(cls) || e.key === window.AR4_COLS) drawGrid(); });
  paintC(); drawGrid(); resetImp();
}
init();
