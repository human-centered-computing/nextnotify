[English](README.md) · [Türkçe](README.tr.md) · [Deutsch](README.de.md) · [العربية](README.ar.md) · [Kurmancî](README.ku.md) · [Español](README.es.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md)

# NextNotify

[ワークフローとアルゴリズム（英語）](docs/WORKFLOW.md)

> この非公開リポジトリは Framework 仕様を基に作成されています。実装、リリース、運用準備は個別に審査が必要です。Framework の元資料と履歴は保持されています。
>
> [原仕様](https://github.com/human-centered-computing/nextlife-framework/blob/main/NextNotify/README.md) · [計画と分析](https://github.com/human-centered-computing/nextroadmap/tree/main/NextNotify)

> **ローカライズ標準:** 英語が正本・既定・フォールバックです。言語選択から 8 種類の文書を開けます。 [HCC ポリシー](https://github.com/human-centered-computing/.github/blob/main/POLICIES.md#10-multilingual-and-universal-design)

## リポジトリとモジュールの依存関係

- **独立した製品リポジトリ:** [NextNotify](https://github.com/human-centered-computing/nextnotify)
- [Framework リポジトリ一覧](https://github.com/human-centered-computing/nextlife-framework/blob/main/README.md)

**関連するモジュールとリポジトリ（設計上の参照で、実行時の統合を示すものではありません）：**

- [NextIntegration](https://github.com/human-centered-computing/nextintegration) · [Framework 仕様](https://github.com/human-centered-computing/nextlife-framework/blob/main/NextIntegration/README.md)
- [NextMessage](https://github.com/human-centered-computing/nextmessage) · [Framework 仕様](https://github.com/human-centered-computing/nextlife-framework/blob/main/NextMessage/README.md)
- [NextID](https://github.com/human-centered-computing/nextid) · [Framework 仕様](https://github.com/human-centered-computing/nextlife-framework/blob/main/NextID/README.md)

## 目的

イベントで作動するアラート、通知、受信設定を扱う NextLife のアプリ作業領域です。

## 設計と受け入れ基準（案）

イベントの発生源、通信経路、同意、受信設定、再試行、アクセシビリティを定めます。不要または誤解を招く通知を避けます。

## アーキテクチャ

アプリケーション固有の設定、インターフェース、連携はここで管理します。共有のオープンソース Core コンポーネントは独立してバージョン管理し、このモジュールに複製せず [中央 Core カタログ](https://github.com/human-centered-computing/nextlife-framework/blob/main/Core/README.md)から参照します。

## 既存の作業

個人の NextLife リポジトリには [既存のアプリ作業領域 NextNotify](https://github.com/muratdelen/NextLife/tree/main/apps/NextNotify)があります。将来の評価と移行の参考資料であり、**ソースコードや構成はここにコピーされていません**。移行前に依存関係、ライセンス、プライバシー、秘密情報を確認してください。

**状態:** ドキュメントの土台のみです。移行されたアプリケーションの実装はこのリポジトリにはまだありません。

## 実装済み MVP

独立した通知 API、送信元が確認する既読ライフサイクル、連携コントラクトは実装済みです。[実装とデプロイ](docs/IMPLEMENTATION.md)を参照してください。デプロイ前に NextLife と NextSupport の関連変更が必要です。初期の移行メモは過去の土台を記したものです。
