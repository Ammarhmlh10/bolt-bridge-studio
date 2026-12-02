# عقد واجهة الهاتف والخادم
الإصدار 1.0 — 2 ديسمبر 2026. ملف OpenAPI المصاحب يصف النقاط الموجودة في الشفرة، لا النقاط المخططة. لا يقدم ضمان تشغيل منشور دون اختبار.

## 1. الأساس والمصادقة
القاعدة النسبية: /api/public/v1. التطبيق يضبط أصل المنصة المنشورة في إعداد آمن؛ لا يُثبت رابط المعاينة داخل التطبيق المنتج.
Authorization: Bearer مع access token مستخدم. جلسة جديدة/تجديد عبر خدمة هوية Lovable Cloud؛ لا endpoint دخول مخصص في هذا العقد. /health وحده عام. OPTIONS للتوافق؛ كل عملية خاصة تتحقق بنفسها من المستخدم لأن /api/public لا يوفر حماية تلقائية.
طلب file يستخدم multipart/form-data؛ لا تضبط Content-Type يدوياً حتى لا تفقد boundary. الطلبات الأخرى JSON UTF-8.

## 2. النقاط الحالية
| الطريقة/المسار | الطلب | الرد الناجح | ملاحظات |
|---|---|---|---|
| GET /health | لا شيء | 200 {ok:true} | فحص حياة فقط، لا فحص كل الخدمات |
| GET /templates | Bearer | 200 {templates:[...]} | id/title/body/is_default/updated_at/variables |
| POST /documents/parse | file | 200 source_type/source_name/columns/records/count/detected_fields | معاينة بلا حفظ؛ أول ورقة Excel فقط حالياً |
| POST /batches | JSON: template_id، records، source_name/type اختياريان؛ أو file+template_id | 201 batch/messages/missing_variables، وcolumns لمسار الملف | سجلات JSON 1–2000، قيم نص/رقم/منطق/null |
| GET /batches | Bearer | 200 {batches:[...]} | آخر 50، لا pagination حالياً |
| GET /batches/{id} | status اختياري | 200 {batch,messages} | pending/sent/failed/skipped، حد 2000 للرسائل |
| DELETE /batches/{id} | UUID | 200 {deleted:true} | حذف الرسائل التابعة؛ لا 204 في العقد الحالي |
| POST /batches/{id}/report | results: id/status/error اختياري | 200 updated/ignored/batch | حتى 500، status=sent/failed/pending |
| POST /batches/{id}/send | connection_id | 200 sent/failed/remaining/batch | مسار خادم موجود؛ تكرار نداءات حتى remaining=0، غير معتمد كمسار الهاتف الأساسي |

## 3. مثال إعداد من بيانات تمت معاينتها
```json
{"template_id":"2dbf155d-1a55-4c80-9d5d-537e47f7f002","source_name":"فاتورة اختبار مأذون","source_type":"xlsx","records":[{"الاسم":"عميل اختبار","الجوال":"+966500000000","المبلغ":150}]}
```
المعرف والرقم توضيحيان لا يُستخدمان لإرسال حقيقي. استخدم template_id من حسابك ورقم اختبار تملكه فعلياً.

## 4. دلالة الردود الحالية
batch.status: ready عند وجود pending دون نتائج، sending بعد نتائج مع بقاء pending، completed عندما لا يبقى pending ولو وجدت رسائل failed/skipped. ready_count يعبر عن المتبقي pending لا نجاح الاستخراج التاريخي.
message.status: pending/sent/failed/skipped؛ missing_variables قائمة مجمعة عبر الصفوف، لا تفصيل ناقص لكل صف حالياً. sent ليس إيصال تسليم.
updated/ignored في report عدادات محاولة التحديث الحالية، لا ضمان dedup؛ تكرار نفس id داخل طلب قد ينتج عدادات غير ملائمة، لذلك يلزم التحسين المقترح.

## 5. الأخطاء
شكل ثابت: {"error":{"code":"bad_request","message":"رسالة عربية","details":{}}}؛ details اختياري.
| HTTP | code شائع | استجابة العميل |
|---|---|---|
| 400 | bad_request | صحح المخطط/القيم؛ لا إعادة تلقائية |
| 401 | unauthorized | تجديد مرة واحدة ثم الدخول، لا حلقة إعادة |
| 404 | not_found | المورد غير موجود أو غير مرئي؛ لا كشف ملكية أخرى |
| 413 | payload_too_large | تقليل الملف |
| 415 | unsupported_file | صيغة مدعومة |
| 422 | unprocessable | ملف غير صالح/صفوف/قراءة PDF |
| 402/403 | ai_credits | توضيح تعذر التحليل، دون عرض مفاتيح أو معلومات حساب مزود |
| 429 | rate_limited | انتظار؛ Retry-After مطلوب عند إضافة ضبط المعدل |
| 500/502 | server_error | خطأ منقح ومعرف تتبع مطلوب |

403 forbidden و409 conflict وrequest_id تحسينات مخططة غير متوفرة كعقد عام كامل حالياً؛ تُضاف مع tests وتحديث OpenAPI.

## 6. توسعات P0 المطلوبة قبل اعتماد العقد للإنتاج
- Idempotency-Key لإنشاء دفعة، وإضافة event_id/attempt_id/evidence للتقارير، وتوثيق 409 للحمولة المتعارضة.
- country وfield_mapping للمعالجة/التجهيز، validation على الخادم؛ لا الوثوق بمعاينة المتصفح وحدها.
- request_id، paging cursor عند الحاجة، Retry-After للمعدل، error details لا تتضمن PII.
- الربط بإيقاف الحساب والحصة لجميع النقاط؛ اختبارات وصول مباشر لقاعدة البيانات تمنع التجاوز.
- تقارير انتقال حالات آمنة ومعاملات ذرية؛ إضافة حالة handoff/unknown عبر توسع متوافق أو إصدار v2 إذا تغيرت دلالة status.
- مهلة تحليل وحد PDF موحد وتبليغ truncation كفشل/تحذير صريح لا نجاح ناقص.

## 7. وظائف ويب مقترحة منفصلة
ليس كل شيء endpoint هاتف: إدارة القوالب/حسابات/أدوار/باقات/محتوى/دعم عبر server functions داخل الموقع. جميعها حماية جلسة ودور؛ الإدارة لا تتلقى مفاتيح البوابات. إذا احتاج الهاتف CRUD جديداً للقوالب يُضاف بعقد واختبارات، ولا يُدّعى أن GET /templates يغطي الإنشاء والتعديل.
Webhook دفع مستقل يتحقق من raw body وتوقيع المزود والتكرار؛ لا Bearer مستخدم ولا تحقق role للطلبات الموقعة؛ الاسم والمسار النهائي بعد اختيار المزود.

## 8. التوافق والإصدارات
حافظ على v1 خلال انتقال الهاتف. إضافة حقول اختيارية متوافقة، أما تغيير enum أو معنى sent أو حذف حقل فإصدار جديد/تفاوض قدرات وخطة انتقال. عقد OpenAPI الحالي baseline يجب تحديثه في نفس تغيير الخادم؛ اختبارات contract تمنع الانحراف.
