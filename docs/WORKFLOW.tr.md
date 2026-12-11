# NextNotify · Kaynak olayından doğrulanan bildirime

[English](WORKFLOW.md) · [Türkçe](WORKFLOW.tr.md) · [Modül sayfası](../README.tr.md)

**Belgelenen MVP · dağıtım anlamına gelmez.** Bu dokümantasyon değişikliği yeni bir çalışma zamanı testi veya dağıtım kanıtı değildir.

![İş akışı ve durma koşulu](../assets/workflow.tr.svg)

## Algoritma

1. **Yetkili kaynak olayını al.** `POST /api/nextnotify/events` sürümlü olayı izinli kaynaktan alır. Kurum kapsamı istem alanından değil, kimliği doğrulanan kaynaktan gelir.
2. **Yalnız izinli alıcılara ulaştır.** Kaynağın yetkili alıcı seçimini ve kişinin tercihlerini uygula; yinelenen olayları tekilleştir, kaynak veriyi koru.
3. **Kişinin kendi kutusunu göster.** `/nextnotify` ile kabuktaki okunmamış sayaç aynı yetkili kutuyu kullanır. Erişilemeyen sayaç sıfır değildir. MVP e-posta veya SMS içermez.
4. **Okundu demeden hedefi yükle.** Kaynak yetkisi ve yükleme başarılı olmalı; `/notifications/{id}/read` için kaynağın eşleşen doğrulaması gerekir. Tıklama, ret veya yükleme hatası okuma değildir.
5. **Okumayı, gizlemeyi ve sonucu ayır.** Yalnız açık istekle gizle; geçmişi okundu işareti vermeden sakla. Bu durumlar kaynak işlemini değiştirmez veya insan faydasını kanıtlamaz.

## Durma koşulu

**Kaynak erişimi doğrulamadı.** Bildirim okunmamış kalsın.

## Önerilen kabul kontrolleri

- Tekrarlanan kurgusal olay her izinli alıcı için tek bildirim üretsin.
- Kaynak yüklenemezse bildirim okunmamış kalsın.
- Gizleme, okundu işareti vermeden geçmişi korusun.

## Kaynak ve kapsam

- İncelenen `main` commit’i: `9c44ef662d11f8e601d0233add340ca4d7ae3d8b`.
- [MVP uygulaması](IMPLEMENTATION.md)
- [NextNotify yol haritası](https://github.com/human-centered-computing/nextroadmap/blob/main/NextNotify/IMPLEMENTATION-ROADMAP.md)
