# الرسومات المعمارية المستهدفة — منصة هدهد

**الحالة:** تصور مستهدف للمراجعة، وليس وصفًا لما هو منفذ حاليًا.  
**تاريخ الإعداد:** 2026-12-01

## 1. الهدف والحدود

الهدف هو منصة SaaS ذات مسارين منفصلين:

1. **بوابة إدارة داخلية:** لإدارة حسابات المستخدمين، الباقات والاشتراكات، سجلات الدفع، والقوالب الافتراضية.
2. **تطبيق المستخدم:** واجهة ويب وتطبيق هاتف للمستخدم لإعداد بوابات الاتصال الخاصة به، واستخدام القوالب الافتراضية أو إنشاء قوالبه، وتجهيز الرسائل وإرسالها.

تُعدّ الرسومات التالية تصورًا للمستقبل. وجود وظائف مشابهة في المشروع الحالي لا يعني أن هذه البنية أو الضوابط منفذة بالفعل.

## 2. رسم السياق العام

```mermaid
flowchart TB
  subgraph Actors["المستخدمون"]
    Admin["مسؤول المنصة"]
    Customer["المستخدم / العميل"]
  end

  subgraph Portals["واجهات منفصلة"]
    AdminPortal["بوابة الإدارة"]
    CustomerWeb["تطبيق ويب المستخدم"]
    CustomerMobile["تطبيق الهاتف"]
  end

  subgraph Platform["خدمات المنصة"]
    Auth["المصادقة وإدارة الجلسات"]
    AdminAPI["واجهات إدارة محمية بصلاحية إدارية"]
    UserAPI["واجهات المستخدم"]
    Billing["خدمة الاشتراكات والاستحقاقات"]
    Messaging["خدمة تجهيز وإرسال الرسائل"]
    DB[("قاعدة بيانات المنصة")]
    Queue["طابور إرسال / مهام خلفية"]
  end

  subgraph External["مزودون خارجيون"]
    Payment["مزود الدفع"]
    AI["بوابة الذكاء الاصطناعي لاستخراج PDF"]
    Gateway["بوابة الاتصال التي يحددها المستخدم"]
  end

  Admin --> AdminPortal --> AdminAPI
  Customer --> CustomerWeb --> UserAPI
  Customer --> CustomerMobile --> UserAPI
  AdminPortal --> Auth
  CustomerWeb --> Auth
  CustomerMobile --> Auth

  AdminAPI --> DB
  UserAPI --> Billing
  UserAPI --> Messaging
  Billing --> DB
  Messaging --> DB
  Messaging --> Queue
  Queue --> Gateway
  UserAPI --> AI

  UserAPI --> Payment
  Payment -->|"Webhook موثّق"| Billing
```

### حدود الثقة

- اتصال واجهات المستخدم بقاعدة البيانات يكون عبر واجهات خادمية موثقة، أو عبر Supabase مع RLS وفق هوية المستخدم. لا يصل المتصفح إلى صلاحية `service_role`.
- بيانات الإدارة لا تُعرض في واجهات المستخدم ولا عبر واجهات API الخاصة به.
- لا تُخزن بيانات البطاقة البنكية الخام في المنصة؛ يحتفظ مزود الدفع ببيانات الدفع، وتحفظ المنصة مراجع المزود وحالة الاشتراك فقط.
- رسائل المستخدم ومفاتيح بوابة الاتصال تبقى مرتبطة بحسابه. المفتاح السري يُستخدم على الخادم أو على الهاتف فقط بحسب خيار الإرسال، ولا يعاد في استجابات القراءة العامة.

## 3. فصل بوابة الإدارة عن تطبيق المستخدم

```mermaid
flowchart LR
  subgraph AdminZone["منطقة إدارية — وصول داخلي"]
    AUser["مسؤول"]
    AUI["admin.example.com"]
    AAuth["مصادقة + تحقق دور admin على الخادم"]
    AAPI["Admin API"]
    AUser --> AUI --> AAuth --> AAPI
  end

  subgraph CustomerZone["منطقة المستخدم"]
    CUser["مستخدم"]
    CUI["app.example.com / تطبيق الهاتف"]
    CAuth["مصادقة مستخدم"]
    CAPI["Customer API"]
    CUser --> CUI --> CAuth --> CAPI
  end

  subgraph DataZone["خدمات وبيانات مشتركة مع فصل الصلاحيات"]
    AdminData[("حسابات الإدارة<br/>الباقات والاشتراكات<br/>أحداث الدفع<br/>القوالب العامة")]
    TenantData[("قوالب المستخدم<br/>بواباته وأسراره<br/>حملاته ودفعاته")]
    RLS["RLS + فحوص ملكية الموارد"]
  end

  AAPI -->|"صلاحيات إدارية خادمية فقط"| AdminData
  AAPI -->|"عمليات إدارية محددة ومدققة"| TenantData
  CAPI --> RLS -->|"بيانات المستخدم نفسه + قوالب عامة منشورة"| TenantData
  CAPI -. "لا يوجد مسار إلى بيانات الإدارة أو الدفع" .-> AdminData
```

### قاعدة العزل

إخفاء تبويب الإدارة من الواجهة غير كافٍ. يجب فرض الصلاحية في كل طلب خادمي، مع RLS وفحوص ملكية الموارد، وتسجيل العمليات الإدارية الحساسة. المستخدم العادي لا يستطيع قراءة سجلات الاشتراك أو الدفع الداخلية ولا تعديل دور الإدارة.

## 4. إدارة الباقات والاشتراكات والدفع

```mermaid
sequenceDiagram
  actor Admin as مسؤول المنصة
  participant AdminUI as بوابة الإدارة
  participant AdminAPI as Admin API
  participant DB as قاعدة البيانات
  actor User as المستخدم
  participant App as تطبيق المستخدم
  participant BillingAPI as Billing API
  participant Pay as مزود الدفع

  Admin->>AdminUI: إنشاء باقة أو تعديلها
  AdminUI->>AdminAPI: طلب إداري موثّق
  AdminAPI->>AdminAPI: التحقق من دور admin
  AdminAPI->>DB: حفظ الباقة والقواعد

  User->>App: التسجيل واختيار باقة
  App->>BillingAPI: طلب بدء الاشتراك
  BillingAPI->>DB: التحقق من المستخدم والباقة
  BillingAPI->>Pay: إنشاء جلسة دفع
  Pay-->>App: تحويل / واجهة دفع مستضافة
  Pay->>BillingAPI: Webhook بحالة الدفع
  BillingAPI->>BillingAPI: التحقق من التوقيع ومنع تكرار الحدث
  BillingAPI->>DB: حفظ حدث الدفع وتحديث الاشتراك
  App->>BillingAPI: قراءة الاستحقاقات الحالية
  BillingAPI->>DB: قراءة حالة الاشتراك والحدود
  BillingAPI-->>App: الميزات والحدود المسموحة
```

**ملاحظة تصميمية:** مزود الدفع غير محدد بعد. يجب اختيار المزود قبل تصميم حقول الربط النهائية وتدفق الإلغاء والاسترداد والتجديد. لا يُعد رجوع المتصفح من صفحة الدفع إثباتًا لنجاح الدفع؛ مصدر الحقيقة هو webhook موثّق وقابل للمعالجة المتكررة بأمان.

## 5. تجهيز الرسائل والإرسال

```mermaid
flowchart TB
  User["المستخدم"]
  Client["تطبيق ويب أو هاتف"]
  API["Customer API"]
  Entitlements["التحقق من الاشتراك والحدود"]
  Parser["قراءة CSV / Excel / PDF"]
  AI["AI Gateway لاستخراج PDF"]
  Templates["القوالب العامة المنشورة + قوالب المستخدم"]
  Preview["معاينة وتأكيد المستلمين والرسائل"]
  Batch[("دفعة ورسائل بحالة واضحة")]
  Mode{"طريقة الإرسال"}
  Queue["طابور إرسال مع حجز ذري وIdempotency"]
  Provider["بوابة المستخدم"]
  Phone["تطبيق الهاتف + بوابة الجهاز"]
  Report["واجهة تسجيل نتائج الإرسال"]
  DB[("قاعدة البيانات")]

  User --> Client --> API --> Entitlements
  Entitlements --> Parser
  Parser -->|"PDF فقط"| AI
  Parser --> Templates
  AI --> Templates
  Templates --> Preview
  Preview -->|"تأكيد صريح"| Batch
  Batch --> DB
  Batch --> Mode
  Mode -->|"إرسال من الخادم"| Queue --> Provider
  Mode -->|"إرسال من الهاتف"| Phone --> Report
  Provider -->|"نتيجة"| Queue
  Queue --> DB
  Report --> DB
```

### مبادئ هذا التدفق

- لا يبدأ الإرسال قبل مراجعة المستخدم للرسائل والمستلمين الفعليين.
- يتحقق الخادم من الاستحقاق وحدود الباقة قبل التحليل المكلف، وإنشاء الدفعات، والإرسال.
- تحفظ نتيجة كل مستلم ومحاولته؛ وتستخدم عملية حجز ذرية ومفتاح منع التكرار كي لا تعيد الطلبات المتزامنة إرسال الرسالة نفسها.
- إذا أرسل الهاتف الرسائل، يستمر الخادم في حفظ قائمة الرسائل وتسجيل النتائج، بينما تتم عملية الإرسال من تطبيق الهاتف.
- إذا أرسل الخادم الرسائل، تُنفذ العملية عبر طابور/عامل خلفي بدل إبقاء طلب HTTP طويلًا أثناء إرسال حملة كاملة.

## 6. نموذج بيانات مقترح

```mermaid
erDiagram
  AUTH_USERS ||--|| USER_PROFILES : has
  AUTH_USERS ||--o{ ADMIN_ROLES : may_have
  PLANS ||--o{ SUBSCRIPTIONS : selected_by
  AUTH_USERS ||--o{ SUBSCRIPTIONS : owns
  SUBSCRIPTIONS ||--o{ PAYMENT_EVENTS : records
  AUTH_USERS ||--o{ PAYMENT_EVENTS : initiates

  AUTH_USERS ||--o{ MESSAGE_TEMPLATES : owns
  ADMIN_ROLES ||--o{ MESSAGE_TEMPLATES : publishes
  MESSAGE_TEMPLATES ||--o{ MESSAGE_TEMPLATES : cloned_as

  AUTH_USERS ||--o{ GATEWAY_CONNECTIONS : owns
  GATEWAY_CONNECTIONS ||--|| GATEWAY_SECRETS : protects
  AUTH_USERS ||--o{ CAMPAIGNS : owns
  AUTH_USERS ||--o{ MESSAGE_BATCHES : owns
  MESSAGE_TEMPLATES ||--o{ MESSAGE_BATCHES : used_by
  MESSAGE_BATCHES ||--|{ PREPARED_MESSAGES : contains
  CAMPAIGNS ||--o{ CAMPAIGN_RECIPIENTS : contains

  AUTH_USERS {
    uuid id PK
    string email
  }
  USER_PROFILES {
    uuid user_id PK,FK
    string display_name
    timestamp created_at
  }
  ADMIN_ROLES {
    uuid user_id PK,FK
    string role
    uuid granted_by FK
    timestamp created_at
  }
  PLANS {
    uuid id PK
    string name
    string status
    json limits
    int amount_minor
    string currency
  }
  SUBSCRIPTIONS {
    uuid id PK
    uuid user_id FK
    uuid plan_id FK
    string status
    string provider_subscription_id
    timestamp current_period_end
  }
  PAYMENT_EVENTS {
    uuid id PK
    string provider_event_id UK
    uuid subscription_id FK
    string status
    timestamp processed_at
  }
  MESSAGE_TEMPLATES {
    uuid id PK
    uuid owner_user_id FK
    uuid created_by_admin FK
    uuid cloned_from_template_id FK
    string scope
    string status
    string title
    text body
  }
  GATEWAY_CONNECTIONS {
    uuid id PK
    uuid user_id FK
    string endpoint_url
    string sender_name
  }
  GATEWAY_SECRETS {
    uuid connection_id PK,FK
    string encrypted_api_key
  }
  CAMPAIGNS {
    uuid id PK
    uuid user_id FK
    string status
  }
  CAMPAIGN_RECIPIENTS {
    uuid id PK
    uuid campaign_id FK
    string recipient
    string status
  }
  MESSAGE_BATCHES {
    uuid id PK
    uuid user_id FK
    uuid template_id FK
    string status
  }
  PREPARED_MESSAGES {
    uuid id PK
    uuid batch_id FK
    string recipient
    string status
    int attempt_count
  }
```

### ملاحظات على النموذج

- `MESSAGE_TEMPLATES.scope` يميّز القوالب العامة التي تديرها الإدارة عن قوالب المستخدم. القالب العام يكون منشورًا للقراءة من المستخدمين فقط؛ التعديل والنشر للإدارة، والتخصيص ينشئ نسخة يملكها المستخدم.
- `ADMIN_ROLES` يجب أن تكون قابلة للتعديل عبر مسار إداري موثوق فقط. لا تمنح الواجهة أو المستخدم صلاحية ترقية نفسه.
- `PAYMENT_EVENTS.provider_event_id` فريد لمعالجة webhook مرة واحدة منطقيًا حتى عند إعادة إرساله من المزود.
- يخزن `PAYMENT_EVENTS` مرجع الحدث وحالته، لا رقم البطاقة أو CVV. أما القيمة الفعلية لمفتاح بوابة الاتصال فيجب ألا تُعرض مجددًا للعميل بعد حفظها، ويُفضّل تشفيرها بمفتاح خارج قاعدة البيانات.
- قد يتغير النموذج بعد اختيار مزود الدفع وتحديد ما إذا كانت الباقات اشتراكًا دوريًا أو أرصدة/دفعًا حسب الاستخدام.

## 7. مطابقة التصور مع المشروع الحالي

| المجال | الوضع الحالي الذي ظهر في المستودع | المطلوب في التصور |
|---|---|---|
| تطبيق المستخدم | موجود: تسجيل دخول، قوالب، حملات، إعداد بوابات، ودفعات | تطويره ليستهلك القوالب العامة والاستحقاقات |
| عزل بيانات المستخدم | موجود جزئيًا عبر `user_id` وRLS | توسيعه ليشمل الاشتراك والحدود وكل الموارد |
| بوابة الإدارة | لم تظهر واجهة أو API إدارية | إنشاء واجهة ومسارات محمية بدور إداري مستقل |
| الاشتراكات والدفع | لم يظهر تدفق اشتراك أو webhook دفع ضمن الملفات المفحوصة | إضافة الباقات والاشتراكات وأحداث الدفع والتحقق منها |
| القوالب العامة | يوجد `is_default` لقوالب المستخدم | إضافة نطاق عام تديره الإدارة، مع نشر ونسخ للمستخدم |
| قوالب المستخدم | موجودة | الاحتفاظ بها وربطها بخيارات الباقات عند الحاجة |
| الإرسال | توجد دفعات وإرسال عبر الخادم أو تطبيق جوال متوقع | إضافة حجز ذري وطابور خلفي ومنع التكرار والقيود حسب الباقة |
| تطبيق الهاتف | عقد API موجود، لكن مصدر التطبيق الأصلي غير ظاهر | تطوير/ربط تطبيق الهاتف مع واجهات المستخدم نفسها |

## 8. قرارات لم تُحسم بعد

هذه الرسومات لا تفترض مزود دفع، ولا تحدد هل الإدارة ستكون على نطاق مستقل أو على مسار منفصل؛ اقترحت نطاقًا منفصلًا لتوضيح حد الثقة. قبل التنفيذ يلزم تحديد:

1. مزود الدفع والبلد/العملة وسياسة التجديد والإلغاء والاسترداد.
2. هل بوابة الإدارة لموظفين داخليين فقط، وهل يلزم MFA وموافقة متعددة للمبالغ أو تغيير الباقات؟
3. حدود كل باقة: عدد الرسائل، حجم الملف، عدد بوابات الاتصال، وميزات PDF/الذكاء الاصطناعي.
4. هل نسخة قالب المستخدم من القالب العام تبقى مرتبطة بالتحديثات أم تنفصل لحظة النسخ؟
5. هل الإرسال من الهاتف مطلوب كمسار أساسي، أم يبقى خيارًا إلى جانب الإرسال الخادمي؟

## 9. ملاحظة التنفيذ

هذا الملف توثيق معماري فقط؛ لم تتغير الشيفرة أو قاعدة البيانات. تعليمات المشروع تنص على أن تعديلات قاعدة البيانات والأسرار تُدار من خلال Lovable، لذلك يجب مراجعة أي تغيير لاحق في الجداول أو الترحيلات عبر هذا المسار قبل تنفيذه.
