/* رسالة تطمين للمعلم: رسالة لكل يوم، والضغط يعطي غيرها */
(function(){
var M=["وجودك مع طلابك اليوم له قيمة.","أنت لست وحدك في هذا الطريق.","هدوؤك يطمئن من حولك.","فهمُ طالب واحد بسببك إنجاز.","تعبك محلّ تقدير.","أنت أكبر من رقم في نتيجة.","أثرك يصل أبعد مما ترى.","يكفيك أنك حاولت اليوم.","استراحتك حق لك.","نيتك الصادقة في تعليمهم محفوظة عند ربك."];
var i=Math.floor(Date.now()/864e5)%M.length;
[].forEach.call(document.querySelectorAll("[data-tamin]"),function(el){var k=i;el.type="button";
 el.style.cssText="display:block;width:100%;margin:0 0 12px;padding:8px 16px;border:2px solid #2a4170;border-radius:16px;background:#ffe6c2;color:#2a4170;font:800 16px/1.8 var(--font,Tajawal),sans-serif;text-align:center;cursor:pointer";
 function show(){el.textContent=""+M[k]}
 el.addEventListener("click",function(){k=(k+1)%M.length;show()});show()});
})();
