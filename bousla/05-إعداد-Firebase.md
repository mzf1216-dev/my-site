# إعداد Firebase لأوراق العمل (مرة واحدة)

مشروع Firebase: `bousla-3ca3c`

1. **تفعيل الدخول:** Authentication ← Get started ← Sign-in method:
   - فعّل **Anonymous** (للطلاب، دون تسجيل).
   - فعّل **Google** (للمعلم)، واختر بريدك كبريد الدعم.
2. **قواعد الأمان:** Firestore Database ← Rules ← الصق محتوى `bousla/firestore.rules` ← Publish.
3. **نشر الموقع:** Settings ← Pages في GitHub، من فرع `main`. ثم أضف نطاق الموقع (`اسمك.github.io`) في Authentication ← Settings ← Authorized domains.
4. صفحة المعلم: `/bousla/muallim/`، وصفحة الطالب: `/bousla/waraqa/?w=رقم_الورقة` (تُنشأ تلقائياً).

الحماية: الطالب يكتب إجاباته فقط ولا يقرأ إجابات غيره؛ مفتاح الإجابات يقرؤه المعلم صاحب الورقة فقط؛ وبعد «إنهاء» لا يعدّل الطالب.
