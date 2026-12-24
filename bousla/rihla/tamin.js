/* رسالة تطمين للمعلم: رسالة لكل يوم، والضغط يعطي غيرها */
(function(){
var M=["يكفي أن تبدأ. الإتقان يأتي مع الأيام.","ليس عليك أن تكمل كل شيء اليوم.","هدوؤك في الفصل درس يتعلمه طلابك.","طالب واحد فهم بسببك اليوم إنجاز.","الخطأ جزء من التعلم، لك ولهم.","اطلب العون متى احتجت، فهذا من القوة.","أنت أكبر من رقم في نتيجة.","ما لم ينجح اليوم يُجرَّب غدًا بطريقة أخرى.","استراحتك القصيرة جزء من عملك.","أثرك يصل أبعد مما ترى.","قارن نفسك بأمسك، لا بغيرك.","نيتك الصادقة في تعليمهم محفوظة عند ربك."];
var i=Math.floor(Date.now()/864e5)%M.length;
[].forEach.call(document.querySelectorAll("[data-tamin]"),function(el){var k=i;el.type="button";
 el.style.cssText="display:block;width:100%;margin:0 0 12px;padding:8px 14px;border:2px solid #c9891a;border-radius:16px;background:#ffe6c2;color:#2a4170;font:800 16px/1.8 Cairo,sans-serif;text-align:center;cursor:pointer";
 function show(){el.textContent="💛 "+M[k]}
 el.addEventListener("click",function(){k=(k+1)%M.length;show()});show()});
})();
