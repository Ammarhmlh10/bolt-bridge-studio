# مواصفة البيانات والأمن والصلاحيات
الإصدار 1.0 — 2 ديسمبر 2026. أسماء الجداول المقترحة ليست جداول تم إنشاؤها. يُراجع المخطط الحي قبل كتابة أي migration.

## 1. الموجود في ترحيلات المشروع
| الجدول | البيانات الرئيسية | الملكية/الملاحظة |
|---|---|---|
| message_templates | title، body، is_default | user_id؛ قالب افتراضي واحد حسب الفهرس الحالي |
| gateway_connections | endpoint_url، sender_name | user_id؛ api_key مهمل ويجب أن يبقى NULL |
| gateway_connection_secrets | connection_id، api_key | وصول خادمي مميز فقط بعد إثبات الملكية |
| gateway_settings | batch_size، max_retries | صف واحد لكل user_id |
| campaigns / campaign_recipients | حملة ومشتركون من المسار السابق | ملكية مباشرة/عبر الحملة؛ لا يخلطان مع دفعات المستندات |
| message_batches | مصدر ونوع ونسخة عنوان قالب وحالة وعدادات | user_id؛ الرسائل تتبع batch_id |
| prepared_messages | اسم/جوال/بريد/نص/variables وحالة/وقت | user_id؛ بيانات شخصية محفوظة رغم عدم حفظ الملف الأصلي |
| contact_messages | اسم/تواصل/نص | كتابة زائر فقط حالياً؛ قراءة إدارية مطلوبة |
| legacy_user_map | معرف قديم/بريد/معرف جديد | خادمي فقط؛ ترحيل قديم مع تحقق بريد |

## 2. جداول مطلوبة مقترحة
| الجدول | الحقول المهمة | القيود والوصول |
|---|---|---|
| profiles | user_id، display_name، phone_country | PK user_id؛ المستخدم يعدل حقوله الآمنة فقط، لا أدوار ولا status |
| account_controls | user_id، status(active/suspended)، reason، changed_by | PK user_id؛ كتابة مدير مصرح، قراءة المستخدم لحالة حسابه فقط |
| user_roles | user_id، role(owner/admin/support/user) | UNIQUE(user_id,role)؛ الدور في جدول مستقل؛ المالك فقط يغير الأدوار |
| plans | code، title، price_minor، currency، limits، published | UNIQUE(code)؛ قيم مالية بوحدات صغرى، المنشور فقط للزائر |
| subscriptions | user_id، plan_id، provider، provider_subscription_id، status، period_start/end | UNIQUE(provider,provider_subscription_id)؛ كتابة خادم موثق، قراءة المالك |
| entitlements | user_id، feature، limit_value، valid_from/to، source، reason | صلاحية زمنية، لا تعديل مستخدم؛ مصدر يدوي أو اشتراك أو مجاني |
| usage_events | user_id، metric، quantity، operation_id، period_key | UNIQUE(operation_id,metric)؛ append-only من خدمة موثوقة |
| usage_reservations | user_id، operation_id، quantity، status، expires_at | حجز/تثبيت/تحرير ذري؛ لا استهلاك مزدوج |
| idempotency_requests | user_id، operation، key، request_hash، resource_id، expires_at | UNIQUE(user_id,operation,key)؛ لا يحتفظ بنص كامل للمستند |
| message_attempts | user_id، message_id، attempt_id، channel، evidence، provider_id، status، time | UNIQUE(message_id,attempt_id)؛ evidence يميز handoff/manual/provider |
| delivery_events | user_id، message_id، event_id، status، occurred_at | UNIQUE(user_id,event_id)؛ خادم يتحقق من المالك والانتقال |
| support_tickets / support_replies | user_id، subject، status، assigned_to، ticket_id، author_id، body | المالك والمسند/المدير فقط؛ الرد يتبع صلاحية التذكرة |
| site_content | key، draft_value، published_value، version، published_by | UNIQUE(key)؛ الزائر لا يقرأ المسودات؛ نشر مدقق |
| audit_logs | actor_id، action، target_type/id، reason، request_id، safe_diff، time | إضافة خادم فقط، قراءة حسب الدور، لا أسرار ولا نصوص العملاء |
| webhook_events | provider، event_id، payload_hash، processing_status، processed_at | UNIQUE(provider,event_id)؛ خادمي فقط، حمولة منقحة قدر الإمكان |

علاقات تطبيق جديدة تشير إلى public.profiles أو UUID للمستخدم؛ لا مرجع مباشر إلى auth.users إلا profiles/user_roles وفق قواعد المنصة. حذف الحساب لا يكفي بمفرده: سياسة حذف بيانات الأعمال والمحاسبة تنفذ صراحة وتختبر.

## 3. قيود تقوية الجداول الحالية
- CHECK لكل العدادات >= 0، وصحة مجموع حالات الرسائل، وUNIQUE(batch_id,position).
- UPDATE على prepared_messages يتحقق من ملكية الدفعة الجديدة أيضاً؛ سياسة حالية تتحقق من user_id فقط بعد التحديث، فتحتاج تقوية لمنع تبديل الأب إلى دفعة أجنبية.
- منع تغيير user_id وbatch_id عبر كتابة عامة؛ الحقول المالية/العدادات/حالة الإرسال الموثقة لا يكتبها المتصفح مباشرة.
- user_id وtemplate_id متوافقان عند إنشاء/تعديل batch؛ استخدام transaction/RPC آمن يؤكد ملكية القالب.
- قواعد البيانات الحالية تمنع مدى batch_size فقط؛ إضافة توافق خطوة 10 عند اعتمادها كقاعدة إلزامية، مع اختبار حفظ القيمة 15 بالرفض.
- إضافة snapshot لنص القالب وإعدادات الأرقام/الربط؛ الحفاظ على الرسائل الحالية دون إعادة توليد.
- فهارس user_id+created_at، batch_id+status+position، أحداث المزود/المحاولة الفريدة؛ اختبار EXPLAIN عند أحجام كبيرة.

## 4. نموذج الحماية
كل إنشاء جدول public بالترتيب: CREATE TABLE ثم GRANT مناسب ثم ENABLE ROW LEVEL SECURITY ثم CREATE POLICY. grants لا تحل محل RLS، والعكس صحيح. authenticated يحصل على العمليات المسموح بها فقط؛ anon لا يقرأ بيانات الحسابات؛ service_role لا يُكشف للواجهة. لا سياسات قراءة عامة لجدول أسرار.
التحقق من الدور عبر وظيفة SECURITY DEFINER ثابتة search_path تتحقق من هوية المستدعي ولا تمنح القدرة على تعديل الدور؛ تُضبط صلاحيات EXECUTE بحيث لا تكون نافذة لكشف أدوار الآخرين. تستخدم الوظيفة داخل سياسات RLS لتجنب recursion. لا تخزين دور في localStorage أو ملف المستخدم أو metadata قابلة للتحرير.
تهيئة أول مالك بعملية موثقة آمنة بعد التحقق من حسابه؛ لا تسجيل عام لدور مالك. منع حذف/تعليق آخر مالك في transaction؛ لا حذف منطقياً ثم محاولة تعويض.

## 5. التعليق والحصص وطرق الكتابة
- واجهة الهاتف وserver functions والوصول المباشر للبيانات جميعها تخضع لحالة الحساب؛ إخفاء زر أو تعطيل صفحة وحده غير كافٍ.
- الحصص والتحقق من انتقالات الحالة تنفذ داخل مسار بيانات آمن؛ صلاحيات الكتابة العامة الحالية تُضيّق حيث قد تتجاوز المعالجة أو الاستحقاق.
- لا تستخدم مفتاحاً مميزاً لتجاوز RLS في قراءات المستخدم العادية. للعمليات المقيدة خدمة/RPC ضيقة تتحقق من المستخدم والمعاملة دون منح تحكم كامل.

## 6. خصوصية وأمن التكاملات
الأصل في الذاكرة ويُتلف بعد الطلب. الرسائل/variables/أرقام الهواتف بيانات محفوظة لها سياسة احتفاظ. تحليل PDF لدى خدمة خارجية يُفصح عنه قبل الرفع، وتراجع شروطها ومكان معالجة البيانات. لا وعد «البيانات لا تغادر الخادم».
أسرار عبر إعدادات Secrets فقط؛ السجلات لا تحتوي Authorization أو tokens أو مفاتيح أو مستندات أو نصوص رسائل. اعتماد قائمة حقول مسموحة للواجهات والتدقيق. حماية SSRF للبوابات تشمل localhost والعناوين الخاصة IPv4/IPv6 والـ redirects وإعادة تحقق الوجهة؛ اختبار عدم تسريب Authorization عند التحويل.
MFA/إعادة تحقق للعمليات الإدارية الحساسة، CSP ورؤوس مناسبة، منع XSS بعرض المحتوى كنص، حماية تصدير CSV من formula injection، عدم إرسال session tokens في URL، CORS للهاتف وفق الأصل المسموح ولا يُعتبر مصادقة.

## 7. الاحتفاظ المقترح للاعتماد
| البيانات | مدة مقترحة وليست سياسة معتمدة | التنفيذ |
|---|---|---|
| المستند الأصلي | مدة الطلب فقط | بلا تخزين |
| معاينة في الهاتف | الجلسة أو مسح المستخدم | مسح عند الخروج |
| رسائل ودفعات | 90 يوماً بعد الاكتمال | حذف محدد، مع حق تصدير/حذف |
| مفاتيح منع تكرار | 24 ساعة كحد أدنى | لا إزالة أثناء محاولة نشطة |
| محاولات/تدقيق | 180 يوماً | بيانات منقحة؛ تمديد حسب السياسة |
| سجلات دفع | حسب التزامات النشاط والمزود | يقرر المالك، لا حذف مخالف للالتزام |

لا تتفعل هذه المدد قبل اعتماد المالك. التنظيف بأحداث أو تشغيل يومي مدعوم؛ لا polling عالي التكرار. طلب حذف الحساب يتحقق من الهوية، يستبعد ما يلزم الاحتفاظ به قانونياً مع إفصاح، ويختبر النسخ الاحتياطية وفترة زوال البيانات منها.

## 8. سياسة الترحيل
ترحيلات إضافية متوافقة، إضافة أعمدة اختيارية/افتراضية ثم backfill ثم تحويل القراءة؛ لا DROP للقديم ضمن الإصدار الأول. لا تعديل ملفات مولدة أو metadata للترحيلات. تدقيق counts وربط المستخدمين قبل الاستيراد. طلب تصدير CSV/JSON آمن دون مفاتيح البوابات في وثائق التسليم، ثم استيرادها عبر مسار أسرار منفصل بإذن المالك.
