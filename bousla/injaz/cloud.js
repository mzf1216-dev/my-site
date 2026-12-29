/* تجربة السحابة: للمشرف وحده (القواعد تمنع غيره). تُفتح برابط ?tajriba=1 مرة واحدة على كل جهاز.
   المرفقات وسجل العمل يُحفظان في حسابه، و«طوِّر نفسك» ودفتره يبقيان في جهازه. */
const FLAG = "bousla_trial", asked = /[?&]tajriba=1(&|$)/.test(location.search), known = localStorage.getItem(FLAG) === "1";
const V = "https://www.gstatic.com/firebasejs/11.0.2/";
const bar = document.getElementById("cloud");
const nd = n => String(n).replace(/\d/g, d => "٠١٢٣٤٥٦٧٨٩"[d]);
const say = (t, b, f) => { bar.hidden = false; bar.innerHTML = "<h2>السحابة (تجربة)</h2><p></p>"; bar.querySelector("p").textContent = t;
  if (b) { const x = document.createElement("button"); x.type = "button"; x.className = "abtn"; x.textContent = b; x.onclick = f; bar.appendChild(x); } };
if (asked || known) run();
async function run() {
  if (known) window.startFiles();   // ما في الجهاز يظهر حالًا ولو انقطعت الشبكة
  let auth, db, A, F;
  try {
    ({ auth, db } = await import("../firebase-config.js"));
    A = await import(V + "firebase-auth.js"); F = await import(V + "firebase-firestore.js");
  } catch (e) { if (known) say("لا اتصال الآن. ما تضيفه يبقى في جهازك، ويُرفع حين تعود الشبكة."); return; }
  A.onAuthStateChanged(auth, async user => {
    if (!user || user.isAnonymous) return say("ادخل بحسابك لتحفظ مرفقاتك وسجل عملك في السحابة.", "دخول بحساب قوقل",
      () => A.signInWithPopup(auth, new A.GoogleAuthProvider()).catch(() => say("تعذّر الدخول. أعد المحاولة.")));
    let admin;
    try { admin = (await F.getDoc(F.doc(db, "admins", user.uid))).exists(); }
    catch (e) { return say("تعذّر التحقق من الحساب الآن."); }
    if (!admin) { localStorage.removeItem(FLAG); bar.hidden = true; return; }
    localStorage.setItem(FLAG, "1"); window.startFiles();
    const at = (...p) => F.doc(db, "cloud", user.uid, ...p);
    let busy = false, again = false;
    async function sync() {
      if (busy) { again = true; return; }
      busy = true; say("جارٍ الحفظ في السحابة…");
      try {
        const n = await syncFiles(at, F, db, user.uid); await syncLog(at, F);
        say("حُفظ في حسابك. في السحابة: " + (n === 0 ? "لا مرفقات" : n === 1 ? "مرفق واحد" : n === 2 ? "مرفقان" : nd(n) + (n <= 10 ? " مرفقات" : " مرفقًا")) + "، ومعها سجل عملك.", "زامن الآن", sync);
      } catch (e) {
        say(e && e.code === "permission-denied" ? "السحابة لم تُفتح بعد: انشر قواعد الحماية الجديدة في فايربيس." : "تعذّر الحفظ في السحابة، وما أضفته باقٍ في جهازك.", "أعد المحاولة", sync);
      }
      busy = false; if (again) { again = false; sync(); }
    }
    window.cloudSync = sync;
    const an = document.querySelector("#att .an"); if (an) an.textContent = "لا تصوّر وجوه الطلاب ولا أسماءهم ولا درجاتهم. المرفقات في جهازك وفي حسابك (تجربة).";
    document.querySelector("[data-note]").textContent = "سجل عملك ومرفقاتك تُحفظ أيضًا في حسابك (تجربة)، وباقي ما هنا في جهازك وحده.";
    await window.filesReady; sync();
  });
}
/* الصورة في السحابة دون ٧٠٠ كيلوبايت (حد الوثيقة)، والأصل يبقى في الجهاز */
async function fit(blob) {
  if (blob.size <= 700000) return blob;
  if (blob.type.indexOf("image/") !== 0) return null;
  const img = await createImageBitmap(blob); let s = 1, out = blob;
  for (let i = 0; i < 6 && out.size > 700000; i++, s *= .8) {
    const c = document.createElement("canvas"); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
    c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
    out = await new Promise(r => c.toBlob(r, "image/jpeg", .75));
  }
  return out.size <= 700000 ? out : null;
}
/* الحذف يُترك له أثر في السحابة، فلا يُحذف شيء من جهاز إلا إذا حذفه صاحبه صراحة */
async function syncFiles(at, F, db, uid) {
  const api = window.filesAPI, gone = JSON.parse(localStorage.getItem("bousla_trial_del") || "[]");
  for (const id of gone) { await F.setDoc(at("files", id), { deleted: true, at: Date.now() }); await F.deleteDoc(at("blobs", id)); }
  localStorage.removeItem("bousla_trial_del");
  const cloud = new Map();
  (await F.getDocsFromServer(F.collection(db, "cloud", uid, "files"))).forEach(d => cloud.set(d.id, d.data()));
  const local = await api.all(), have = new Set(); let changed = false;
  for (const x of local) {
    if (!x.cid) { x.cid = api.newId(); await api.put(x); }
    have.add(x.cid);
    const c = cloud.get(x.cid);
    if (c && c.deleted) { await api.remove(x.id); changed = true; continue; }
    if (!c) {
      const b = await fit(x.blob); if (!b) continue;   // ملف أكبر من الحد يبقى في الجهاز
      await F.setDoc(at("blobs", x.cid), { data: F.Bytes.fromUint8Array(new Uint8Array(await b.arrayBuffer())) });
      const meta = { title: x.title, kind: x.kind, date: x.date, type: b.type, at: Date.now() };
      await F.setDoc(at("files", x.cid), meta); cloud.set(x.cid, meta);
    }
  }
  for (const [id, c] of cloud) {
    if (c.deleted || have.has(id)) continue;
    const b = await F.getDoc(at("blobs", id)); if (!b.exists()) continue;
    await api.put({ cid: id, title: c.title, kind: c.kind, date: c.date, blob: new Blob([b.data().data.toUint8Array()], { type: c.type }) }); changed = true;
  }
  if (changed) api.redraw();
  return [...cloud.values()].filter(c => !c.deleted).length;
}
async function syncLog(at, F) {
  for (const [name, key] of [["g9", "bousla_log_v1"], ["ar4", "ar4:bousla_log_v1"]]) {
    let mine = []; try { mine = JSON.parse(localStorage.getItem(key)) || []; } catch (e) {}
    const d = await F.getDoc(at("logs", name)), theirs = d.exists() ? d.data().items || [] : [];
    const all = new Map(); [...theirs, ...mine].forEach(x => { if (x && x.t && x.k && x.l) all.set(x.t + "|" + x.k + "|" + x.l, { t: x.t, k: x.k, l: x.l }); });
    const items = [...all.values()].sort((a, b) => a.t - b.t).slice(-1500);
    if (!items.length) continue;
    if (items.length !== theirs.length) await F.setDoc(at("logs", name), { items });
    if (items.length !== mine.length) { localStorage.setItem(key, JSON.stringify(items)); if (window.renderLog) window.renderLog(); }
  }
}
