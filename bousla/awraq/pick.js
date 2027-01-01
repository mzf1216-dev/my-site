/* نافذة سحب الأسئلة في «نموذج من إعدادك»: اسحب (تختار بنفسك) أو اختر لي (توزّعها المنصة) */
window.PICK = (function () {
  var css = '#pk{position:fixed;inset:0;z-index:9000;background:rgba(20,31,55,.6);display:flex;align-items:flex-end;justify-content:center}'
    + '#pk .bx{background:#fff3e0;color:#2a4170;width:100%;max-width:720px;height:92dvh;border-radius:22px 22px 0 0;display:flex;flex-direction:column;overflow:hidden}'
    + '#pk h3{margin:0;font-size:1.25rem;color:#2a4170;background:none}#pk .hd,#pk .ft{display:flex;gap:8px;align-items:center;justify-content:space-between;padding:12px 14px;flex:none}'
    + '#pk .bd{flex:1;overflow:auto;padding:0 14px 12px}#pk .tabs{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px}'
    + '#pk button{font:inherit;font-weight:800;border:2px solid #2a4170;border-radius:99px;min-height:44px;padding:4px 16px;background:#fff9f0;color:#2a4170;cursor:pointer;box-shadow:none;margin:0;width:auto}'
    + '#pk button.on{background:#2a4170;color:#fff3e0}#pk button.go{background:#2a4170;border-color:#2a4170;color:#fff9f0}#pk button:disabled{opacity:.5}'
    + '#pk select,#pk input[type=number]{font:inherit;font-weight:700;width:100%;min-height:46px;border-radius:14px;border:2px solid #2a4170;background:#fff9f0;color:#2a4170;padding:4px 12px;margin:0 0 10px}'
    + '#pk label.r{display:flex;gap:10px;align-items:flex-start;background:#fff9f0;color:#2a4170;border:2px solid #ffda9f;border-radius:14px;padding:10px;margin:0 0 8px;font-weight:700;line-height:1.7;text-align:start;cursor:pointer}'
    + '#pk label.r.sel{border-color:#2a4170}#pk label.r input{width:22px;height:22px;flex:none;margin:4px 0 0;accent-color:#2a4170}#pk label.r small{display:block;color:inherit;opacity:.85}#pk p{color:#2a4170;margin:8px 0;font-weight:700}';
  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"]/g, function (c) { return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]; }); }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function close() { var e = document.getElementById("pk"); if (e) e.remove(); }
  function shell(title) {
    close();
    if (!document.getElementById("pkcss")) { var s = document.createElement("style"); s.id = "pkcss"; s.textContent = css; document.head.appendChild(s); }
    var d = document.createElement("div"); d.id = "pk"; d.setAttribute("role", "dialog"); d.setAttribute("aria-label", title);
    d.innerHTML = '<div class="bx"><div class="hd"><h3>' + title + '</h3><button type="button" id="pkx">إغلاق</button></div><div class="bd"></div><div class="ft"><span id="pkn"></span><button type="button" class="go" id="pkok" disabled></button></div></div>';
    document.body.appendChild(d); d.querySelector("#pkx").onclick = close;
    return d;
  }
  var FAIL = '<p>تعذّر التحميل، تأكد من الاتصال ثم أعد المحاولة.</p>';

  /* sources: [{id,label,groups:()=>Promise<[{id,label}]>, load:id=>Promise<[سؤال]>}] */
  function pull(sources, onAdd) {
    var d = shell("اسحب أسئلة"), bd = d.querySelector(".bd"), ok = d.querySelector("#pkok"), sel = new Map(), src, turn = 0;
    bd.innerHTML = '<div class="tabs">' + sources.map(function (s, i) { return '<button type="button" data-s="' + i + '">' + s.label + "</button>"; }).join("") + '</div><select aria-label="اختر"></select><div class="ls"></div>';
    var pick = bd.querySelector("select"), ls = bd.querySelector(".ls");
    function count() { d.querySelector("#pkn").textContent = sel.size ? "اخترت " + sel.size : "أشّر على ما تريد"; ok.disabled = !sel.size; ok.textContent = "أضف"; }
    async function tab(i) {
      src = sources[i]; var me = ++turn;
      bd.querySelectorAll("[data-s]").forEach(function (b) { b.classList.toggle("on", +b.dataset.s === i); });
      ls.innerHTML = "<p>جارٍ التحميل…</p>"; pick.innerHTML = "";
      try { var g = await src.groups(); if (me !== turn) return;
        if (!g.length) { ls.innerHTML = "<p>لا يوجد شيء هنا بعد.</p>"; pick.hidden = true; return; }
        pick.hidden = false; pick.innerHTML = g.map(function (x) { return '<option value="' + esc(x.id) + '">' + esc(x.label) + "</option>"; }).join(""); show();
      } catch (e) { if (me === turn) ls.innerHTML = FAIL; }
    }
    async function show() {
      var s = src, id = pick.value, me = ++turn; ls.innerHTML = "<p>جارٍ التحميل…</p>";
      try { var list = await s.load(id); if (me !== turn) return;
        ls.innerHTML = list.length ? "" : "<p>لا توجد أسئلة.</p>";
        list.forEach(function (q, n) {
          var key = s.id + "|" + id + "|" + n, l = document.createElement("label"); l.className = "r" + (sel.has(key) ? " sel" : "");
          l.innerHTML = '<input type="checkbox"' + (sel.has(key) ? " checked" : "") + "><span>" + esc(q.q) + "<small>" + (q.t === "mcq" ? "اختيار من متعدد" : q.t === "order" ? "تركيب جملة" : "مقالي") + "</small></span>";
          l.firstChild.onchange = function () { if (this.checked) sel.set(key, q); else sel.delete(key); l.classList.toggle("sel", this.checked); count(); };
          ls.appendChild(l);
        });
      } catch (e) { if (me === turn) ls.innerHTML = FAIL; }
    }
    bd.querySelector(".tabs").onclick = function (e) { var b = e.target.closest("[data-s]"); if (b) tab(+b.dataset.s); };
    pick.onchange = show; ok.onclick = function () { var a = Array.from(sel.values()); close(); onAdd(a); };
    count(); tab(0);
  }

  async function auto(lessons, onAdd) {
    var d = shell("اختر لي"), bd = d.querySelector(".bd"), ok = d.querySelector("#pkok"), note = d.querySelector("#pkn");
    bd.innerHTML = '<p>كم سؤالًا؟</p><input type="number" min="1" max="60" value="20" inputmode="numeric" aria-label="عدد الأسئلة"><p>من أي دروس؟</p><div class="tabs"><button type="button" id="pkall">الكل</button></div><div class="ls"><p>جارٍ التحميل…</p></div>';
    var num = bd.querySelector("input"), ls = bd.querySelector(".ls"), all = bd.querySelector("#pkall"), g;
    ok.textContent = "وزّعها"; note.textContent = "حدّد الدروس";
    try { g = await lessons.groups(); } catch (e) { ls.innerHTML = FAIL; return; }
    ls.innerHTML = g.map(function (x) { return '<label class="r"><input type="checkbox" value="' + esc(x.id) + '"><span>' + esc(x.label) + "</span></label>"; }).join("");
    function chosen() { return Array.from(ls.querySelectorAll("input:checked"), function (c) { c.parentNode.classList.add("sel"); return c.value; }); }
    function count() { ls.querySelectorAll("label").forEach(function (l) { l.classList.remove("sel"); }); var n = chosen().length; note.textContent = n ? "الدروس: " + n : "حدّد الدروس"; ok.disabled = !n; all.classList.toggle("on", n === g.length); }
    ls.onchange = count;
    all.onclick = function () { var v = ls.querySelectorAll("input:checked").length !== g.length; ls.querySelectorAll("input").forEach(function (c) { c.checked = v; }); count(); };
    ok.onclick = async function () {
      var n = Math.max(1, Math.min(60, parseInt(num.value, 10) || 20)); ok.disabled = true; note.textContent = "جارٍ التوزيع…";
      try {
        var pools = await Promise.all(chosen().map(async function (id) { return shuffle((await lessons.load(id)).slice()); })), out = [];
        shuffle(pools);
        while (out.length < n && pools.some(function (p) { return p.length; })) pools.forEach(function (p) { if (p.length && out.length < n) out.push(p.pop()); });
        close(); onAdd(out);
      } catch (e) { note.textContent = "تعذّر التحميل، أعد المحاولة."; ok.disabled = false; }
    };
  }
  return {pull: pull, auto: auto};
})();
