// بحث بالكتابة أو بالصوت داخل قائمة الطلاب (استيراد ورقة العمل)
const norm = s => String(s || "").replace(/[ً-ٟـ]/g, "").replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه")
  .replace(/[^ء-يa-z0-9 ]/gi, " ").replace(/\s+/g, " ").trim().toLowerCase();

// wrap: عنصر يحوي حقل .wsq وزر .wsmic وقائمة select.wss ؛ studs: [{id,name}]
export function attachFind(wrap, studs, esc) {
  const q = wrap.querySelector(".wsq"), sel = wrap.querySelector(".wss"), mic = wrap.querySelector(".wsmic");
  const fill = list => {
    const cur = sel.value;
    const keep = studs.find(s => String(s.id) === cur);
    const arr = keep && !list.includes(keep) ? [keep, ...list] : list;
    sel.innerHTML = '<option value="">— لا يوجد —</option>' + arr.map(s => '<option value="' + esc(s.id) + '">' + esc(s.name) + '</option>').join("");
    sel.value = cur;
  };
  const run = () => {
    const w = norm(q.value).split(" ").filter(Boolean);
    if (!w.length) { fill(studs); return; }
    const m = studs.filter(s => { const n = norm(s.name); return w.every(x => n.includes(x)); });
    fill(m);
    if (m.length === 1) { sel.value = String(m[0].id); sel.dispatchEvent(new Event("change", { bubbles: true })); }
  };
  q.addEventListener("input", run);
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) { mic.style.display = "none"; return; }
  mic.addEventListener("click", () => {
    const r = new SR(); r.lang = "ar-SA"; r.interimResults = false; r.maxAlternatives = 1;
    mic.classList.add("on"); mic.textContent = "…";
    const stop = () => { mic.classList.remove("on"); mic.textContent = "🎤"; };
    r.onresult = e => { q.value = e.results[0][0].transcript; run(); };
    r.onend = stop;
    r.onerror = () => { stop(); q.placeholder = "تعذّر الميكروفون، اكتب الاسم"; };
    try { r.start(); } catch (_) { stop(); }
  });
  return { run };
}
