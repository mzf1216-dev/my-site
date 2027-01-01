/* روابط عروض المنصة غير قابلة للنسخ: لا قائمة بالزر الأيمن أو الضغط المطوّل، ولا سحب، ولا تحديد ولا نسخ.
   تمنع النسخ العابر فقط؛ أما الحماية الفعلية فبوابة الدخول (gate.js). */
(function(){
var viewer=/\/slides\/play\.html$/.test(location.pathname);
var RE=/\/slides\/(play\.html\?|(ar4\/)?[a-z0-9-]+\.pptx)/;
var st=document.createElement("style");
st.textContent=(viewer?"body{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}[contenteditable=true],input,textarea{-webkit-user-select:text;user-select:text}":"")+
'a[href*="slides/play.html"],a[href*=".pptx"],input[value*="slides/play.html"],input[value*=".pptx"]{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-user-drag:none}';
document.head.appendChild(st);
function editing(n){return !!(n&&n.closest&&n.closest('[contenteditable="true"],textarea,input:not([type=url])'))}
function guarded(n){
if(!n)return false;if(n.nodeType!=1)n=n.parentNode;
var a=n.closest&&n.closest("a[href],input[type=url]");
if(a&&RE.test(a.tagName=="A"?a.href:a.value))return true;
return viewer&&!editing(n)}
["contextmenu","dragstart","copy","cut"].forEach(function(t){
document.addEventListener(t,function(e){if(guarded(e.target)||((t=="copy"||t=="cut")&&guarded(document.activeElement)&&document.activeElement!==document.body))e.preventDefault()},true)});
})();
