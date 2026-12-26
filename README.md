# まなび

**日本語** | [English](README.en.md)

<p align="center">
  <img src="docs/images/readme/banner-ja.png" alt="まなび。白い画面で、青とピンク。思い出して、また強くなる。" width="880">
</p>

白い画面に、青・黒・ピンクの文字。用語を見て意味を思い出し、答えを開いて、また強くなる学習アプリです。黒い画面に青い文字も選べます。

## 画面

基本は、白い画面に青、黒、ピンクの文字です。

<p align="center">
  <img src="docs/images/readme/ja-home-blue.png" alt="白い画面に青い文字のホーム" width="168">
  <img src="docs/images/readme/ja-home-black.png" alt="白い画面に黒い文字のホーム" width="168">
  <img src="docs/images/readme/ja-home-pink.png" alt="白い画面にピンクの文字のホーム" width="168">
  <img src="docs/images/readme/ja-study-black.png" alt="白い画面に黒い文字の学習画面" width="168">
  <img src="docs/images/readme/ja-study-pink.png" alt="用語を思い出している学習画面" width="168">
  <img src="docs/images/readme/ja-answer-pink.png" alt="答えを開いた学習画面" width="168">
  <img src="docs/images/readme/ja-relax-blue.png" alt="青のリラックス学習" width="168">
</p>

黒い画面に、青い文字の組み合わせもあります。

<p align="center">
  <img src="docs/images/readme/ja-home-dark-blue.png" alt="黒い画面に青い文字のホーム" width="168">
  <img src="docs/images/readme/ja-study-dark-blue.png" alt="黒い画面に青い文字の学習画面" width="168">
  <img src="docs/images/readme/ja-answer-dark-blue.png" alt="黒い画面で答えを開いた学習画面" width="168">
  <img src="docs/images/readme/ja-relax-dark-blue.png" alt="黒い画面に青い文字のリラックス学習" width="168">
</p>

- ホームでは、白い画面の青・黒・ピンクや、黒い画面の青に切り替えられます。
- 学習では、用語を見て意味を思い出してから、ヒントと説明を開きます。
- リラックス学習では、カードがゆっくり流れて、用語を眺められます。

## 公開ページ

**▶ [まなびを開く](https://oouchi1234567890.github.io/manabi_000/)**

GitHub Pages で公開しています。インストール不要で、パソコンでもスマートフォンでもブラウザから利用できます。

- 用語を見て意味を思い出し、ヒント、説明の順に表示してから「覚えた」などで自己評価します。
- 評価に応じて次の復習日が自動で決まり、忘れかけた頃に再び出題されます。
- 右上の `EN` で画面と問題・答えを英語に切り替えられます。`JA` で日本語に戻ります。
- 学習履歴と言語設定は使っているブラウザ内（`localStorage`）にだけ保存され、サーバーには送信されません。別の端末やブラウザとは共有されません。
- `main` ブランチに push すると、1〜2分で公開ページに反映されます。

## プロジェクト情報

- プロジェクト名: manabi_000
- 日本語名: まなび
- Gitリポジトリ名: `manabi_000`
- 既存の `matrix-learning` プロジェクトは別フォルダに保持し、変更しない

## 現在の状態

能動学習MVPを実装済みです。

- 780件の日本語学習データと、対応する英語の問題・答え
- 説明を隠した集中学習（ヒント → 説明）
- 「もう1回」「覚えた」「ばっちり」の3段階評価
- 間隔反復（10分、1日、3日、7日、14日）
- ブラウザ内への履歴保存
- 続きから再開
- 日本語 / 英語の表示切替
- 分野、状態、検索、件数による絞り込み
- お気に入りと苦手復習
- 今日の学習数、習得率、復習待ち、連続学習日数
- マトリックス風のリラックス学習

- [設計書](docs/DESIGN.md)（[English](docs/DESIGN.en.md)）
- [再開手順](docs/RESUME.md)（[English](docs/RESUME.en.md)）

## 起動方法

```powershell
cd manabi_000
npm start
```

ブラウザで `http://127.0.0.1:4173` を開きます。サーバーを止めるときは、起動した画面で `Ctrl+C` を押します。

## テスト

```powershell
npm test
```

## 次の作業

1. Android 実機で、機内モードの学習と履歴保存を確認する。
2. 履歴のJSON書き出し・読み込みを追加する。
3. 4択クイズ用データを設計する。

Android のオフラインアプリは `D:\Grok\manabi_000\android` にあり、エミュレータ確認まで済んでいます。手順は [docs/ANDROID.md](docs/ANDROID.md) です。
