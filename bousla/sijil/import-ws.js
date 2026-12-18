// استيراد درجات من ورقة عمل (Firebase) إلى سجل المتابعة
import { auth, db, esc } from "../firebase-config.js";
import { GoogleAuthProvider, signInWithPopup, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js";
import { attachFind } from "./find-student.js";
import { collection, doc, getDoc, getDocs, query, where } from "https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js";

const SJ = () => window.BOUSLA_SIJIL;
const host = document.getElementById("log");
if (host) {
  const sec = document.createElement("section");
  sec.id = "wsimp";
  sec.innerHTML = '<details><summary><b>استيراد درجات من ورقة عمل</b></summary><div id="wsb" style="margin-top:10px"></div></details>';
  host.appendChild(sec);
  const body = sec.querySelector("#wsb");
  let user = null, sheets = [], cur = null;

  onAuthStateChanged(auth, u => { user = u && !u.isAnonymous ? u : null; if (sec.querySelector("details").open) draw(); });
  sec.querySelector("details").addEventListener("toggle", e => { if (e.target.open) draw(); });

  // تطبيع الأسماء العربية للمطابقة
  const norm = s => String(s || "").replace(/[ً-ٟـ]/g, "").replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه")
    .replace(/[^ء-يa-z0-9 ]/gi, " ").replace(/\s+/g, " ").trim().toLowerCase();
  function match(name, studs) {
    const n = norm(name); if (!n) return "";
    let m = studs.filter(s => norm(s.name) === n); if (m.length === 1) return m[0].id;
    const w = n.split(" ").slice(0, 2).join(" ");
    m = studs.filter(s => norm(s.name).startsWith(w)); if (m.length === 1) return m[0].id;
    return "";
  }
  const msg = (t, ok) => '<div class="box" style="border-color:' + (ok ? "var(--l5)" : "var(--l1)") + '">' + esc(t) + '</div>';

  function draw() {
    if (!user) {
      body.innerHTML = '<p class="sub" style="text-align:right">سجّل الدخول بحساب Google لعرض أوراقك واستيراد درجات الطلاب.</p><div class="row"><button class="pri" id="wsin">دخول بحساب Google</button></div><div id="wse"></div>';
      body.querySelector("#wsin").onclick = () => signInWithPopup(auth, new GoogleAuthProvider()).catch(e => body.querySelector("#wse").innerHTML = msg("تعذّر الدخول (" + e.code + ")"));
      return;
    }
    body.innerHTML = '<p class="sub" style="text-align:right">جارٍ تحميل أوراقك…</p>';
    getDocs(query(collection(db, "worksheets"), where("owner", "==", user.uid))).then(s => {
      sheets = s.docs.map(d => ({ id: d.id, ...d.data() })).sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
      step1();
    }).catch(e => body.innerHTML = msg("تعذّر تحميل الأوراق (" + (e.code || e.message) + ")"));
  }

  function step1() {
    if (!sheets.length) { body.innerHTML = '<p class="sub" style="text-align:right">لا توجد أوراق بعد. أنشئ ورقة من صفحة المعلم (bousla/awraq).</p>'; return; }
    const cols = SJ().fields.filter(f => f[2] === "p").sort((a, b) => (b[0] === "hw") - (a[0] === "hw"));
    body.innerHTML = '<div class="cfg"><label>الورقة<select id="wsw">' + sheets.map(w => '<option value="' + esc(w.id) + '">' + esc(w.title) + '</option>').join("") + '</select></label>'
      + '<label class="wlb"><span>البند الذي تُرصد فيه الدرجة</span><select id="wsc">' + cols.map(f => '<option value="' + f[0] + '">' + esc(f[1]) + ' (من ' + SJ().max(f[0]) + ')</option>').join("") + '</select></label>'
      + '<label>الدرجة العظمى للأسئلة المقالية (0 إن لم توجد)<input type="text" inputmode="decimal" id="wsm" value="0" style="width:90px"></label></div>'
      + '<div class="row"><button class="pri" id="wsl">عرض إجابات الطلاب</button></div><div id="wsr"></div>';
    body.querySelector("#wsl").onclick = load;
  }

  async function load() {
    const wid = body.querySelector("#wsw").value, col = body.querySelector("#wsc").value;
    const essayMax = Math.max(0, parseFloat(String(body.querySelector("#wsm").value).replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[٫،]/g, ".")) || 0);
    const out = body.querySelector("#wsr"); out.innerHTML = '<p class="sub">جارٍ التحميل…</p>';
    try {
      const w = sheets.find(x => x.id === wid);
      const k = await getDoc(doc(db, "worksheets", wid, "keys", "answer"));
      const key = k.exists() ? k.data().key : {};
      const mcqTotal = Object.keys(key).length;
      if (mcqTotal + essayMax <= 0) { out.innerHTML = msg("الورقة لا فيها أسئلة اختيار ولا درجة مقالية؛ لا توجد درجة لتُحسب."); return; }
      const subs = (await getDocs(collection(db, "worksheets", wid, "subs"))).docs.map(d => d.data()).sort((a, b) => a.name.localeCompare(b.name, "ar"));
      if (!subs.length) { out.innerHTML = msg("لم يصل أي طالب بعد."); return; }
      cur = { w, col, key, mcqTotal, essayMax, subs };
      preview(out);
    } catch (e) { out.innerHTML = msg("تعذّر التحميل (" + (e.code || e.message) + ")"); }
  }

  function preview(out) {
    const { col, key, mcqTotal, essayMax, subs } = cur, studs = SJ().students(), mx = SJ().max(col);
    const opts = '<option value="">— لا يوجد —</option>' + studs.map(s => '<option value="' + esc(s.id) + '">' + esc(s.name) + '</option>').join("");
    const hasEssay = essayMax > 0;
    out.innerHTML = '<div class="scroll"><table><tr><th>اعتماد</th><th>الطالب في الورقة</th><th>الحالة</th><th>اختيارات صحيحة (من ' + mcqTotal + ')</th>' + (hasEssay ? '<th>درجة المقالي (من ' + essayMax + ')</th>' : '') + '<th>الطالب في السجل</th><th>الدرجة (من ' + mx + ')</th></tr>'
      + subs.map((s, i) => {
        const c = Object.keys(key).filter(q => s.answers && s.answers[q] === key[q]).length, done = s.status === "done", sid = match(s.name, studs);
        return '<tr data-i="' + i + '" data-c="' + c + '"><td><input type="checkbox" class="wsk"' + (done && sid ? " checked" : "") + '></td><td>' + esc(s.name) + '</td><td>' + (done ? "أنهى" : "مسودة") + '</td><td>' + c + '</td>'
          + (hasEssay ? '<td><input type="text" inputmode="decimal" class="wse" value="0" style="width:60px"></td>' : '')
          + '<td class="wsf"><div class="wsr2"><input type="text" class="wsq" placeholder="اكتب الاسم أو 🎤" autocomplete="off"><button type="button" class="wsmic" title="بحث بالصوت">🎤</button></div><select class="wss" style="max-width:190px">' + opts.replace('value="' + esc(sid) + '"', 'value="' + esc(sid) + '" selected') + '</select></td><td class="wsv">-</td></tr>';
      }).join("") + '</table></div><div class="row"><button class="pri" id="wsa">اعتماد الدرجات المحددة في السجل</button></div><div id="wsmsg"></div>';
    out.querySelectorAll("td.wsf").forEach(td => attachFind(td, studs, esc));
    const num = v => parseFloat(String(v).replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[٫،]/g, ".")) || 0;
    const calc = tr => {
      const raw = +tr.dataset.c + (hasEssay ? Math.min(essayMax, Math.max(0, num(tr.querySelector(".wse").value))) : 0);
      return Math.round(raw / (mcqTotal + essayMax) * mx * 10) / 10;
    };
    const upd = () => out.querySelectorAll("tr[data-i]").forEach(tr => tr.querySelector(".wsv").textContent = calc(tr));
    out.addEventListener("input", upd); upd();
    out.querySelector("#wsa").onclick = () => {
      const studs2 = SJ().students(), done = [], skip = [], seen = {};
      out.querySelectorAll("tr[data-i]").forEach(tr => {
        if (!tr.querySelector(".wsk").checked) return;
        const sid = tr.querySelector(".wss").value, s = subs[+tr.dataset.i];
        if (!sid) { skip.push(s.name + " (لم يُحدَّد طالب السجل)"); return; }
        if (seen[sid]) { skip.push(s.name + " (طالب السجل مكرر)"); return; }
        seen[sid] = 1;
        const st = studs2.find(x => String(x.id) === sid); if (!st) return;
        st.s[col] = calc(tr); done.push(st.name);
      });
      if (!done.length) { out.querySelector("#wsmsg").innerHTML = msg("لم يُحدَّد أي طالب للاعتماد." + (skip.length ? " " + skip.join("، ") : "")); return; }
      SJ().commit();
      out.querySelector("#wsmsg").innerHTML = msg("تم رصد الدرجات في «" + SJ().period() + "» لـ " + done.length + " طالب." + (skip.length ? " لم تُرصد: " + skip.join("، ") : ""), 1);
    };
  }
}
