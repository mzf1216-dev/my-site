/* صندوق الشهادات: ينفتح ويخرج ما فيه ثم ينغلق، وبالضغط عليه تظهر القوالب */
(function () {
  var box = document.getElementById("shBox"); if (!box) return;
  var q = window.AR4 ? "s=ar4&" : "";
  var T = [["شهادة تفوق", 0, 0, "🏆"], ["تحسن ملحوظ", 0, 1, "📈"], ["أخلاق وانضباط", 0, 2, "🌟"], ["مشاركة وتفاعل", 0, 3, "🙋"], ["واجبات وأوراق عمل", 0, 4, "📝"], ["عمل جماعي", 1, 0, "🤝"], ["مشروع الفريق", 1, 1, "🚀"], ["قالب فارغ (سمِّه)", 0, "new", "➕"]];
  var mine = []; try { mine = JSON.parse(localStorage.getItem("bousla_shahada_tpl")) || []; } catch (e) {}
  /* قوالب المعلم المحفوظة تظهر بعد الجاهزة */
  mine.forEach(function (m, i) { T.push([String(m[0]).replace(/[<>&"]/g, ""), 0, 6 + i, "💾"]); });
  var css = "#shBox{margin:10px 0 70px}#shBox .gb{display:block;width:100%;border:0;border-radius:20px;background:linear-gradient(135deg,#FFF3E0,#ffe6c2)!important;color:#2a4170!important;font:inherit;font-weight:800;cursor:pointer;padding:22px 10px 8px!important;display:flex!important;align-items:center;justify-content:center;gap:16px;box-shadow:0 4px 14px #0002}"
    + "#shBox svg{display:block;flex:none;width:92px;height:69px;overflow:visible;animation:shHop 3s ease-in-out infinite}#shBox.open svg{animation:none}"
    + "#shBox .lid{transform-origin:122px 56px;transition:transform .45s cubic-bezier(.3,1.6,.5,1)}#shBox.open .lid{transform:translate(14px,-22px) rotate(28deg)}"
    + "#shBox .it{opacity:0;transform:translate(0,30px) scale(.3);transition:opacity .4s,transform .45s cubic-bezier(.3,1.5,.5,1)}#shBox.open .it{opacity:1;transform:translate(var(--x),var(--y))}"
    + "#shBox .gb b{display:block;font-size:1.15rem}#shBox .gb small{display:block;font-size:.85rem;color:#b85a34!important}"
    + "@keyframes shHop{0%,70%,100%{transform:none}78%{transform:translateY(-7px) rotate(-4deg)}86%{transform:rotate(4deg)}}"
    + "#shBox .gl{display:grid;grid-template-columns:repeat(8,1fr);gap:8px;margin-top:8px}#shBox .gl[hidden]{display:none}"
    + "#shBox .gl a{display:block;text-align:center;text-decoration:none;border-radius:16px;grid-column:span 2;padding:5px 3px;font-weight:800;font-size:clamp(.78rem,3.2vw,1rem);line-height:1.35;background:#2a4170;color:#fff;animation:shPop .45s ease-out both}#shBox .gl a:nth-child(even){background:#b85a34}#shBox .gl a span{display:block;font-size:1.2rem}"
    + "@keyframes shPop{from{opacity:0;transform:translateY(-60px) scale(.3)}to{opacity:1;transform:none}}@keyframes shBack{to{opacity:0;transform:translateY(-60px) scale(.2)}}#shBox .gl.shut a{animation:shBack .35s ease-in forwards}"
    + "@media (prefers-reduced-motion:reduce){#shBox svg,#shBox .gl a{animation:none}#shBox .gl.shut a{animation:shBack 1ms forwards}}";
  function item(ch, x, y, d) { return '<g class="it" style="--x:' + x + "px;--y:" + y + "px;animation-delay:" + d + 's"><text x="75" y="56" font-size="26" text-anchor="middle">' + ch + "</text></g>"; }
  box.innerHTML = "<style>" + css + "</style>"
    + '<button type="button" class="gb" aria-expanded="false"><svg viewBox="0 0 150 112" aria-hidden="true">'
    + item("🏅", -44, -22, 0) + item("📜", 0, -40, .1) + item("⭐", 44, -22, .2) + item("🎉", -62, 14, .15) + item("✨", 62, 14, .25)
    + '<rect x="34" y="58" width="82" height="50" rx="6" fill="#b85a34"/><rect x="68" y="58" width="14" height="50" fill="#ffd27a"/>'
    + '<g class="lid"><rect x="28" y="46" width="94" height="16" rx="5" fill="#2a4170"/><rect x="68" y="46" width="14" height="16" fill="#ffd27a"/><path d="M75 46C62 28 46 34 54 44Q62 48 75 46C88 28 104 34 96 44Q88 48 75 46Z" fill="#ffd27a" stroke="#c9891a" stroke-width="2"/></g></svg>'
    + "<span><b>شهادات الشكر</b><small>اضغط لتفتح القوالب</small></span></button>"
    + '<div class="gl" hidden>' + T.map(function (t, i) { return '<a href="../shahada/?' + q + (t[1] ? "m=g&" : "") + "t=" + t[2] + '" style="animation-delay:' + i * .06 + 's"><span>' + t[3] + "</span>" + t[0] + "</a>"; }).join("") + "</div>";
  var b = box.querySelector(".gb"), L = box.querySelector(".gl");
  var t = null;
  b.onclick = function () {
    var open = !box.classList.contains("open"); box.classList.toggle("open", open); b.setAttribute("aria-expanded", open); clearTimeout(t);
    if (open) { L.classList.remove("shut"); L.hidden = false; }
    else { L.classList.add("shut"); t = setTimeout(function () { L.hidden = true; L.classList.remove("shut"); }, 420); }
    b.querySelector("small").textContent = open ? "اضغط الصندوق فترجع القوالب إليه" : "اضغط لتفتح القوالب";
  };
})();
