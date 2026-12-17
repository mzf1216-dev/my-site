# دليل المهارات (Skills) المتاحة في الجلسة

> **طريقة الاستخدام:** اكتب `/اسم-المهارة` (مثل `/simplify`) أو اطلب المهمة بالكلام وسأختار المهارة المناسبة.
> المهارات التي تحمل بادئة `plugin:skill` تأتي من إضافات (Plugins) مثبّتة.
> الشرح أدناه مبني على أسماء المهارات ووصفها المختصر الظاهر لي؛ بعض الأوصاف مقطوعة في القائمة.

---

## 1) الأساسيات والأدوات العامة (مفيدة لموقعك مباشرة)

| المهارة | ما تفعله | متى تستخدمها |
|---|---|---|
| `init` | إنشاء ملف `CLAUDE.md` للمشروع | في بداية أي مشروع جديد |
| `run` | تشغيل التطبيق ومعاينة التغيير فعليًا | للتأكد أن التعديل يعمل وليس فقط الاختبارات |
| `code-review` | مراجعة التعديلات بحثًا عن أخطاء (مستويات low → max، وخيارات `--comment` و`--fix`) | قبل الدمج أو بعد تعديل كبير |
| `simplify` | تنظيف الكود المعدّل (إعادة استخدام، تبسيط، كفاءة) وتطبيق الإصلاح | بعد إنهاء ميزة |
| `security-review` | مراجعة أمنية كاملة للتعديلات | قبل النشر |
| `frontend-design` | واجهات ويب مميزة وجاهزة للإنتاج | بناء صفحات ومكوّنات |
| `claude-api` | مرجع Claude API والـ SDK (النماذج، الأسعار، الأدوات) | عند بناء تطبيق يستخدم Claude |
| `loop` | تشغيل مهمة بشكل متكرر بفاصل زمني | مراقبة نشر أو حالة دورية |
| `update-config` | ضبط `settings.json` (صلاحيات، متغيرات، hooks) | أتمتة سلوك أو تقليل الأسئلة |
| `fewer-permission-prompts` | قائمة سماح تقلل طلبات الإذن | إذا كثرت الموافقات |
| `keybindings-help` | تخصيص اختصارات لوحة المفاتيح | تعديل `keybindings.json` |
| `session-start-hook` | إعداد hook يعمل عند بدء الجلسة | تجهيز البيئة تلقائيًا |
| `claude-code-setup:claude-automation-recommender` | تحليل المشروع واقتراح أتمتة مناسبة | لمعرفة ما يمكن تحسينه |
| `skill-creator` / `anthropic-skills:skill-creator` | إنشاء مهارة جديدة أو تعديل موجودة | لصنع مهاراتك الخاصة |
| `plugin-authoring` | صنع تعديلات لواجهة Claude (ثيم، لوحة، أمر) | تخصيص الواجهة |
| `dataviz` | رسوم بيانية ولوحات بألوان وتنسيق متّسق | أي مخطط أو داشبورد |

## 2) منهجية العمل — Superpowers

مهارات تفرض أسلوب عمل منضبطًا:

- `superpowers:brainstorming` — العصف الذهني وتوضيح المتطلبات **قبل** أي بناء.
- `superpowers:writing-plans` — كتابة خطة تنفيذ من مواصفات.
- `superpowers:executing-plans` — تنفيذ خطة مكتوبة على مراحل.
- `superpowers:test-driven-development` — كتابة الاختبار أولًا ثم الكود.
- `superpowers:systematic-debugging` — تتبّع منهجي لأي خطأ.
- `superpowers:verification-before-completion` — التحقق قبل إعلان الإنجاز.
- `superpowers:requesting-code-review` / `receiving-code-review` — طلب مراجعة واستقبال ملاحظاتها.
- `superpowers:dispatching-parallel-agents` — توزيع مهام مستقلة على وكلاء متوازين.
- `superpowers:subagent-driven-development` — تنفيذ خطة بوكلاء فرعيين.
- `superpowers:using-git-worktrees` — عزل العمل في worktree.
- `superpowers:finishing-a-development-branch` — إنهاء الفرع (دمج / PR / تنظيف).
- `superpowers:writing-skills` وَ `diagnosing-superpowers` — كتابة المهارات وتشخيص مشاكلها.
- `superpowers:using-superpowers` — قواعد اختيار المهارات.

وللتطوير الموجّه: `feature-dev:feature-dev` (تطوير ميزة بخطوات: استكشاف ← تصميم ← تنفيذ ← مراجعة)، وَ`pr-review-toolkit:review-pr` (مراجعة شاملة لطلب دمج).

## 3) النشر والبنية السحابية

### Vercel
`vercel:deploy` (نشر) · `vercel:status` (حالة) · `vercel:env` وَ`env-vars` (متغيرات البيئة) · `vercel:bootstrap` (تجهيز مستودع) · `domains` (نطاقات) · `deployments-cicd` · `cdn-caching` · `routing-middleware` · `vercel-functions` · `vercel-storage` · `vercel-firewall` · `botid` · `flags-sdk` / `vercel-flags` · `ai-sdk` / `ai-gateway` / `build-agents` · `react-best-practices` · `verification` · وغيرها.

### Cloudflare
`cloudflare:wrangler` (CLI) · `workers-development` / `workers-best-practices` · `durable-objects` · `agents-sdk` · `web-perf` (أداء) · `turnstile-spin` (CAPTCHA) · `cloudflare-email-service` · `nextjs-on-cloudflare` · `frameworks-on-cloudflare` · `cloudflare-one` (Zero Trust) · وغيرها.

> ملاحظة: خادما MCP الخاصان بـ Cloudflare وVercel **فشل اتصالهما** حاليًا بسبب قيود الشبكة، فقد تعمل المهارات كإرشاد لكن أدوات الاتصال المباشر غير متاحة.

## 4) التصميم والإبداع

### Adobe (`adobe-for-creativity:*`)
- مستندات: `adobe-anypdf` (PDF) · `adobe-anydocx` (Word) · `adobe-anyexcel` (Excel) · `adobe-anypptx` (عروض).
- تصميم: `adobe-design-from-template` · `adobe-design-to-pdf` · `adobe-create-social-variations` · `adobe-brand-kit` · `adobe-fonts` · `adobe-firefly-boards` · `adobe-create-pdfs-from-data`.
- صور: `adobe-product-photo-cutout` (إزالة الخلفية) · `adobe-expand-image` · `adobe-match-style` · `adobe-retouch-portraits` · `adobe-standardize-headshots` · `adobe-batch-edit-photos` · `adobe-before-and-after-image-edit` · `adobe-resize-photos-and-videos` · `adobe-stock-search-and-license`.
- صوت/فيديو: `adobe-cleanup-audio` · `adobe-edit-quick-cut` · `adobe-summarize-media`.
- ملاحظة: يجب استدعاء `adobe_mandatory_init` أولًا في أدوات Adobe.

### Figma (`Figma:*`)
`figma-use` (إلزامي قبل الكتابة في Figma) · `figma-design-to-code` (من التصميم إلى كود) · `figma-generate-design` (من الكود إلى تصميم) · `figma-generate-library` (نظام تصميم) · `figma-code-connect` · `figma-generate-diagram` · `figma-use-figjam` · `figma-use-slides` · `figma-spec` · `figma-implement-motion` / `figma-use-motion` · `figma-shaders` · `figma-3d-transforms` · `figma-swiftui` · `figma-create-new-file` · `figma-add-prototyping`.

### مهارات تصميم أخرى
- `design:*` — `design-critique` (نقد تصميم) · `accessibility-review` (WCAG 2.1 AA) · `design-handoff` (تسليم للمطوّر) · `design-system` · `ux-copy` · `user-research` · `research-synthesis`.
- `image-generation:image-generation` — أفضل ممارسات كتابة أوامر توليد الصور.
- `meshy-3d-agent:*` — توليد نماذج ثلاثية الأبعاد وتجهيزها للطباعة.
- `photo-album-builder` — بناء ألبوم صور.

## 5) المستندات والملفات (`anthropic-skills:*`)

`docx` · `pdf` · `pptx` · `xlsx` · `docs` (مستندات قابلة للتحرير) · `deep-research` (بحث معمّق) · `google-workspace` · `import-memory` · `morning` (ملخص صباحي) · `artifact-emulator` · أدوات التحكم بالمتصفح والحاسوب: `built-in-browser` · `chrome-browser` · `computer-use` · وبناء ويدجت الجوال: `android-widget-builder` · `iphone-widget-builder`.

## 6) التسويق والمحتوى والسيو

- **`marketing:*`**: `campaign-plan` · `content-creation` · `draft-content` · `email-sequence` · `seo-audit` · `performance-report` · `competitive-brief` · `brand-review`.
- **`brand-voice:*`**: `discover-brand` · `generate-guidelines` / `guideline-generation` · `enforce-voice` / `brand-voice-enforcement` (توحيد نبرة العلامة).
- **`search-seo-skills:*`** (تحليل Search Console): `keyword-cannibalization-audit` · `striking-distance-and-ctr-bleed` · `branded-vs-nonbranded-split` · `geo-and-device-seo-split` · `page-copy-and-h1-alignment` · `page-type-url-segmentation` · `rich-results-and-search-appearance` · `settled-window-and-deltas` · `migration-outage-and-decay`.
- **`automations-app-social-media-scheduling:*`**: تقويم محتوى، حملات إطلاق، ردود المجتمع، إعادة توظيف المحتوى، نصوص فيديو، تحليل الأداء.
- **`automations-app-transactional-email-deliverability:*`**: رسائل التحقق والحجز والطلبات، المصادقة (SPF/DKIM)، تشخيص الرسائل المفقودة أو المكررة.
- **Meta Ads:** `paidsync-meta-ads-skills:*` (تدقيق الحساب، تداخل الجمهور، الميزانية، إجهاد الإبداع، Pixel/CAPI) وَ`markifact-meta-ads:*` — خادماهما غير متصلين حاليًا.

## 7) المبيعات والمنتج والبيانات والقانون

- **`sales:*`**: بحث الحسابات، تحضير المكالمات، ملخصات المكالمات، خطط الإغلاق، التوقعات، مراجعة الصفقات، صياغة رسائل التواصل، التعامل مع الاعتراضات، تقارير يومية وأسبوعية.
- **`product-management:*`**: `write-spec` (وثيقة متطلبات) · `roadmap-update` · `sprint-planning` · `stakeholder-update` · `metrics-review` · `competitive-brief` · `synthesize-research` · `brainstorm`.
- **`productivity:*`**: `task-management` · `memory-management` · `start` · `update`.
- **`data:*`**: `analyze` · `explore-data` · `write-query` / `sql-queries` · `build-dashboard` · `create-viz` · `statistical-analysis` · `validate-data` · `data-context-extractor`.
- **`market-researcher:*`**: تحليل قطاعات ومنافسين وشركات مقارنة وإنتاج عروض.
- **`legal:*`**: `review-contract` · `triage-nda` · `compliance-check` · `legal-risk-assessment` · `signature-request` · `vendor-check` · `meeting-briefing` · `brief` · `legal-response`.
- **`ai-governance-legal:*`**: حوكمة الذكاء الاصطناعي (جرد الأنظمة، تقييم الأثر، سياسات الاستخدام، مراجعة الموردين).

> ⚠️ المهارات القانونية أدوات مساعدة وليست بديلًا عن مراجعة محامٍ مختص.

## 8) أدوات أخرى

- **`slack:*`**: ملخصات القنوات، صياغة إعلانات، البحث، وبناء تطبيقات Slack (خادم Slack غير متصل حاليًا).
- **`microsoft-docs:*`**: البحث في توثيق Microsoft وأمثلة الكود.
- **`meta-vr:*`**: تطوير تطبيقات Meta Quest / Horizon (Unity وWebXR وغيرها).
- **`nvidia-skills:nvidia-skill-finder`**: البحث عن مهارات NVIDIA.
- **`claude-security:*`**: فحص أمني للمستودع وتحليل سطح الهجوم.
- **`telegram:*`**: إعداد قناة Telegram وإدارة الوصول.

---

## أيّها يناسب موقعك `my-site`؟

1. **بناء/تحسين الصفحات:** `frontend-design` ثم `design:accessibility-review`.
2. **قبل النشر:** `code-review` ← `security-review` ← `vercel:deploy` (أو `cloudflare:wrangler`).
3. **ترتيب الظهور في البحث:** `marketing:seo-audit` وَ`search-seo-skills:*`.
4. **المحتوى بنبرة موحدة:** `brand-voice:*` وَ`marketing:draft-content`.
5. **أي ميزة كبيرة:** ابدأ بـ `superpowers:brainstorming`.

## تنبيه الاتصال
خوادم MCP التالية فشل اتصالها حاليًا (حظر شبكة): Cloudflare، Vercel، Slack، Linear، ClickUp، HubSpot، Salesforce، Atlassian، Zoom، Amplitude وغيرها. أدواتها المباشرة غير متاحة، وتعمل المهارات النصية فقط. لتفعيلها اطلب من إدارة البيئة السماح بتلك المضيفات.
