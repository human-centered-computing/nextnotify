[English](README.md) · [Türkçe](README.tr.md) · [Deutsch](README.de.md) · [العربية](README.ar.md) · [Kurmancî](README.ku.md) · [Español](README.es.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md)

# NextNotify

[Ablauf und Algorithmus (Englisch)](docs/WORKFLOW.md)

> Dieses private Repository wurde anhand der Framework-Spezifikation eingerichtet. Implementierung, Veröffentlichung und Betriebsreife erfordern eine gesonderte Prüfung. Originalmaterial und Historie bleiben im Framework erhalten.
>
> [Quellspezifikation](https://github.com/human-centered-computing/nextlife-framework/blob/main/NextNotify/README.de.md) · [Planung und Analyse](https://github.com/human-centered-computing/nextroadmap/tree/main/NextNotify)

> **README-Sprachstandard:** Englisch ist die maßgebliche Sprache und der Rückfall. Die acht README-Sprachen sind oben auswählbar. [HCC-Richtlinie](https://github.com/human-centered-computing/.github/blob/main/POLICIES.md#10-multilingual-and-universal-design)

## Repository und Modulabhängigkeiten

- **Eigenständiges Produkt-Repository:** [NextNotify](https://github.com/human-centered-computing/nextnotify)
- [Framework-Repository-Katalog](https://github.com/human-centered-computing/nextlife-framework/blob/main/README.de.md)

**Verbundene Module und Repositories (Entwurfsreferenzen, kein Nachweis laufender Integrationen):**

- [NextIntegration](https://github.com/human-centered-computing/nextintegration) · [Framework-Spezifikation](https://github.com/human-centered-computing/nextlife-framework/blob/main/NextIntegration/README.de.md)
- [NextMessage](https://github.com/human-centered-computing/nextmessage) · [Framework-Spezifikation](https://github.com/human-centered-computing/nextlife-framework/blob/main/NextMessage/README.de.md)
- [NextID](https://github.com/human-centered-computing/nextid) · [Framework-Spezifikation](https://github.com/human-centered-computing/nextlife-framework/blob/main/NextID/README.de.md)

## Zweck

NextNotify ist der NextLife-Anwendungsarbeitsbereich für ereignisgesteuerte Warnungen, Mitteilungen und Zustellpräferenzen.

## Entwurfs- und Abnahmekriterien (vorgeschlagen)

Definieren Sie Ereignisquellen, Kommunikationskanäle, Einwilligung, Zustellpräferenzen, Wiederholungsversuche und Barrierefreiheit. Vermeiden Sie unnötige oder irreführende Warnungen.

## Architektur

Anwendungsspezifische Konfiguration, Schnittstellen und Integrationen gehören hierher. Gemeinsame Open-Source-Core-Komponenten bleiben unabhängig versioniert und werden über den zentralen [Core-Katalog](https://github.com/human-centered-computing/nextlife-framework/blob/main/Core/README.md) referenziert, statt in dieses Modul kopiert zu werden.

## Bestehende Arbeiten

Das persönliche NextLife-Repository enthält einen [bestehenden NextNotify-Anwendungsarbeitsbereich](https://github.com/muratdelen/NextLife/tree/main/apps/NextNotify). Er dient als Referenz für spätere Bewertung und Migration; **sein Quellcode und seine Konfiguration wurden noch nicht hierher kopiert**. Prüfen Sie Abhängigkeiten, Lizenzen, Datenschutz und Geheimnisse vor jeder Migration.

**Status:** Nur Dokumentationsgerüst; dieses Repository enthält noch keine migrierte Anwendungsimplementierung.


## Implementiertes MVP

Benachrichtigungs-API und quellbestätigter Lesestatus sind implementiert. [Implementierung und Betrieb](docs/IMPLEMENTATION.md). Die zugehörigen NextLife- und NextSupport-Änderungen sind vor der Bereitstellung erforderlich.
