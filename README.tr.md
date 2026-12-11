[English](README.md) · [Türkçe](README.tr.md) · [Deutsch](README.de.md) · [العربية](README.ar.md) · [Kurmancî](README.ku.md) · [Español](README.es.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md)

# NextNotify

[İş akışı ve algoritma](docs/WORKFLOW.tr.md)

> Bu özel depo Framework tanımından başlatılmıştır. Geliştirme, sürüm ve işletim hazırlığı ayrı inceleme gerektirir. Asıl Framework malzemesi ve geçmişi korunur.
>
> [Kaynak tanım](https://github.com/human-centered-computing/nextlife-framework/blob/main/NextNotify/README.tr.md) · [Planlama ve analiz](https://github.com/human-centered-computing/nextroadmap/tree/main/NextNotify)

> **README dil standardı:** İngilizce kaynak ve yedek dildir. Sekiz README sürümü yukarıdan seçilebilir. [HCC politikası](https://github.com/human-centered-computing/.github/blob/main/POLICIES.md#10-multilingual-and-universal-design)

## Depo ve modül bağımlılıkları

- **Bağımsız ürün deposu:** [NextNotify](https://github.com/human-centered-computing/nextnotify)
- [Framework depo kataloğu](https://github.com/human-centered-computing/nextlife-framework/blob/main/README.tr.md)

**İlgili modüller ve depolar (tasarım bağlantılarıdır; çalışan entegrasyon kanıtı değildir):**

- [NextIntegration](https://github.com/human-centered-computing/nextintegration) · [Framework tanımı](https://github.com/human-centered-computing/nextlife-framework/blob/main/NextIntegration/README.tr.md)
- [NextMessage](https://github.com/human-centered-computing/nextmessage) · [Framework tanımı](https://github.com/human-centered-computing/nextlife-framework/blob/main/NextMessage/README.tr.md)
- [NextID](https://github.com/human-centered-computing/nextid) · [Framework tanımı](https://github.com/human-centered-computing/nextlife-framework/blob/main/NextID/README.tr.md)

## Amaç

NextNotify, NextLife platformunda olay tetiklemeli uyarılar, bildirimler ve teslim tercihleri için planlanan uygulama çalışma alanıdır.

## Tasarım ve kabul ölçütleri (önerilen)

Olay kaynaklarını, iletişim kanallarını, rızayı, teslim tercihlerini, yeniden denemeleri ve erişilebilirliği belirleyin. Gereksiz veya yanıltıcı bildirimlerden kaçının.

## Mimari

Uygulamaya özgü ayarlar, arayüzler ve entegrasyonlar burada bulunur. Ortak açık kaynak Core bileşenlerini buraya kopyalamak yerine [merkezî Core kataloğundan](https://github.com/human-centered-computing/nextlife-framework/blob/main/Core/README.tr.md) sürümleri belirlenerek kullanırız.

## Mevcut çalışma

Kişisel NextLife deposunda [mevcut NextNotify uygulama klasörü](https://github.com/muratdelen/NextLife/tree/main/apps/NextNotify) bulunuyor. Bu bağlantı ileride inceleme ve uyarlama için referanstır; **kaynak kodlar ve yapılandırmalar bu depoya henüz aktarılmadı**. Taşımadan önce bağımlılıklar, lisanslar, gizlilik ve sır niteliğindeki veriler gözden geçirilmelidir.

**Durum:** Yalnızca başlangıç dokümantasyonu; uygulama kodunun aktarımı yapılmadı.


## Uygulanan ilk sürüm

Bildirim API’si, kaynak doğrulamalı okunma ve entegrasyon sözleşmesi oluşturuldu. [Uygulama ve kurulum](docs/IMPLEMENTATION.md). Yayına geçiş için NextLife ve NextSupport değişiklikleri de gereklidir.
