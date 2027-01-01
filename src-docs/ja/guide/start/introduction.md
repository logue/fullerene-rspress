---
description: Logue の Rspress テーマの概要、含まれるもの、CSS の構成について説明します。
---

# 概要

Fullerene は、[IBM Carbon](https://carbondesignsystem.com/) をベースにした、Logue による [Rspress](https://rspress.rs/) 用テーマです。Carbon の公式テーマではありません。

## テーマに含まれるもの

- [IBM Plex](https://www.ibm.com/plex/) フォント（Sans、Mono、Sans JP、Sans KR、Sans SC、Sans TC）と、絵文字用の [Twemoji](https://github.com/jdecked/twemoji)。
- Carbon のタイプスタイルと、`cds--type-body-01` などのタイポグラフィ用ユーティリティクラス。
- Carbon の `white` テーマの `--cds-*` トークン。Rspress がダークモード（`html.rp-dark`）のときは `g100` テーマのトークンになります。
- これらのトークンと Rspress の CSS 変数（`--rp-*`）の対応付け。色、`:::tip` などのコンテナ、コードブロック、Shiki の構文の色が対象です。

テーマが読み込むのは、Carbon のうちこれらの部分だけです。Carbon のコンポーネント用 CSS、グリッド、リセットは含みません。

## トークンの命名

- Carbon 由来のトークンは、Carbon の名前（`--cds-*`）のままです。`@carbon/web-components` など、Carbon 自身のコンポーネントも同じトークンを参照します。
- Fullerene が追加するトークンには `--c60-*` という接頭辞が付きます。今後の Carbon で追加されるトークンと衝突することはありません。

Carbon は過去に、メジャーバージョン間でトークンの名前を変更したことがあります。そのため `@carbon/styles` のメジャーバージョンは固定しており、メジャーアップグレードの際にはトークン名の確認が必要です。

## Web Components

トークンは、カスタムプロパティとして `html` 要素に設定されます。カスタムプロパティは Shadow DOM にも継承されるため、ページ上の Web Component は `var(--cds-text-primary)` を参照するだけで、追加のコードなしにライトテーマとダークテーマに連動します。
