/* أسئلة المزاوجة: العمود (أ) ثلاثة، والعمود (ب) خمسة (اثنان زائدان). الدرجة على قدر التوصيلات الصحيحة. */
(function(){
  const mix = a => { a = a.slice(); for (let i = a.length-1; i > 0; i--) { const j = Math.floor(Math.random()*(i+1)); [a[i],a[j]] = [a[j],a[i]]; } return a; };
  const ans = q => q.opts[q.a].trim();
  /* تحوير السؤال إلى عبارة: «ما حكم كذا؟» تصير «حكم كذا» */
  const stem = s => s.trim().replace(/\s*[:؟?]+$/, "").replace(/^ما (?=(هو |هي )?(حكم|معنى|ضد|فائدة|مفرد|جمع|المقصود|المراد))/, "").replace(/^(هو|هي) /, "");
  const ok = q => q.t === "mcq" && q.q.length <= 110 && ans(q).length <= 55 && !/مما يأتي|مما يلي|ما يلي|صواب|خطأ/.test(q.q) && !/كل ما|جميع ما|ما سبق/.test(q.opts.join(" "));
  /* يبني n أسئلة من أسئلة الاختيار، ويُرجع معها ما استُهلك منها */
  function make(qs, n) {
    let best = null;
    for (let t = 0; t < 40 && (!best || best.out.length < n); t++) { const r = once(qs, n); if (!best || r.out.length > best.out.length) best = r; }
    return best;
  }
  function once(qs, n) {
    let pool = mix(qs.filter(ok)); const out = [], used = new Set();
    while (out.length < n) {
      const g = [];
      for (const q of pool) {
        if (g.length === 3) break;
        if (g.every(o => ans(o) !== ans(q) && !o.opts.includes(ans(q)) && !q.opts.includes(ans(o)))) g.push(q);
      }
      if (g.length < 3) break;
      const right = g.map(ans), x = [];
      for (const w of mix(g.flatMap(q => q.opts.filter((_,i) => i !== q.a).map(s => s.trim())))) if (x.length < 2 && !right.includes(w) && !x.includes(w)) x.push(w);
      if (x.length < 2) break;
      g.forEach(q => used.add(q)); pool = pool.filter(q => !used.has(q));
      out.push({t:"match", q:"زاوج: ضع رقم العبارة من العمود (أ) أمام ما يناسبها في العمود (ب)", p:g.map(q => [stem(q.q), ans(q)]), x, objs:g.map(q => q.obj || ""), pts:3});
    }
    return {out, used};
  }
  /* نسبة الصواب في سؤال واحد؛ objId يحصرها في توصيلات هدف بعينه */
  function frac(x, a, k, objId) {
    if (x.t !== "match") return a === k ? 1 : 0;
    let n = 0, c = 0;
    String(k).split("").forEach((d, j) => { if (d === "0" || (objId && (x.objs||[])[d-1] !== objId)) return; n++; if (a && String(a)[j] === d) c++; });
    return n ? c/n : 0;
  }
  window.MATCH = {make, frac, mix, stem};
})();
