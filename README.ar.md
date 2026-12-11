[English](README.md) · [Türkçe](README.tr.md) · [Deutsch](README.de.md) · [العربية](README.ar.md) · [Kurmancî](README.ku.md) · [Español](README.es.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md)

# NextNotify

[سير العمل والخوارزمية (بالإنجليزية)](docs/WORKFLOW.md)

> تم إعداد هذا المستودع الخاص استنادًا إلى مواصفات إطار العمل. يتطلب التنفيذ والإصدار والجاهزية التشغيلية مراجعة مستقلة. وتُحفظ المواد الأصلية وسجلها في إطار العمل.
>
> [المواصفات المصدرية](https://github.com/human-centered-computing/nextlife-framework/blob/main/NextNotify/README.ar.md) · [التخطيط والتحليل](https://github.com/human-centered-computing/nextroadmap/tree/main/NextNotify)

> **معيار لغة README:** اللغة الإنجليزية هي اللغة المرجعية والاحتياطية. يمكن اختيار اللغات الثماني أعلاه. [سياسة HCC](https://github.com/human-centered-computing/.github/blob/main/POLICIES.md#10-multilingual-and-universal-design)

## المستودع واعتماديات الوحدات

- **مستودع المنتج المستقل:** [NextNotify](https://github.com/human-centered-computing/nextnotify)
- [دليل مستودعات إطار العمل](https://github.com/human-centered-computing/nextlife-framework/blob/main/README.ar.md)

**الوحدات والمستودعات المرتبطة (مراجع تصميمية وليست دليلًا على تكامل عامل):**

- [NextIntegration](https://github.com/human-centered-computing/nextintegration) · [مواصفات إطار العمل](https://github.com/human-centered-computing/nextlife-framework/blob/main/NextIntegration/README.ar.md)
- [NextMessage](https://github.com/human-centered-computing/nextmessage) · [مواصفات إطار العمل](https://github.com/human-centered-computing/nextlife-framework/blob/main/NextMessage/README.ar.md)
- [NextID](https://github.com/human-centered-computing/nextid) · [مواصفات إطار العمل](https://github.com/human-centered-computing/nextlife-framework/blob/main/NextID/README.ar.md)

## الغرض

NextNotify هو مساحة عمل تطبيق ضمن NextLife مخصصة لـالتنبيهات والإشعارات التي تحفزها الأحداث وتفضيلات التسليم.

## معايير التصميم والقبول (مقترحة)

حدّد مصادر الأحداث وقنوات الاتصال والموافقة وتفضيلات التسليم وإعادة المحاولة وإمكانية الوصول. تجنّب التنبيهات غير الضرورية أو المضللة.

## الهندسة المعمارية

تندرج هنا الإعدادات والواجهات والتكاملات الخاصة بالتطبيق. يجب أن تبقى مكونات Core المشتركة مفتوحة المصدر ذات إصدارات مستقلة، وأن تتم الإشارة إليها عبر [دليل Core المركزي](https://github.com/human-centered-computing/nextlife-framework/blob/main/Core/README.md) بدلًا من نسخها إلى هذه الوحدة.

## العمل الحالي

يحتوي مستودع NextLife الشخصي على [مساحة عمل تطبيق NextNotify القائمة](https://github.com/muratdelen/NextLife/tree/main/apps/NextNotify). وهي مرجع للتقييم والترحيل لاحقًا؛ **لم يُنسخ كودها المصدري أو إعداداتها إلى هنا بعد**. راجع التبعيات والتراخيص والخصوصية والأسرار قبل أي ترحيل.

**الحالة:** هيكل توثيقي فقط؛ لا يحتوي هذا المستودع بعد على تنفيذ التطبيق المُرحّل.


## الإصدار الأولي المنفذ

تم تنفيذ واجهة الإشعارات وتأكيد القراءة من المصدر. [التنفيذ والتشغيل](docs/IMPLEMENTATION.md). يتطلب النشر تغييرات NextLife وNextSupport المصاحبة.
