# Manabi の Android アプリ化手順

**日本語**

[設計書](DESIGN.md) · [再開手順](RESUME.md) · [Android化手順](ANDROID.md)

> 対象: 静的Webアプリ `manabi_000` を、Android 端末だけで学習できるオフラインアプリにする。既存画面を Kotlin で作り直す手順ではない。
>
> 実装状況: Android プロジェクトは `D:\Grok\manabi_000\android`。Debug APK を作成し、エミュレータの機内モードで学習と履歴保存を確認済み。実機確認は未実施。

## 1. 前提

`manabi_000` は HTML / CSS / JavaScript だけで動く静的Webアプリです。

- 学習データは `src/data/knowledge.js` と `src/data/english.js` に入っている
- 学習ロジックは端末内の JavaScript だけで動く
- アカウント登録なし
- 学習履歴と言語設定は `localStorage` にだけ保存し、サーバーへ送らない
- 画面はスマートフォン幅にも対応済み

アプリ版の完成条件は、**インストール後は機内モードでも学習でき、外部との通信が一度も発生しないこと** です。

最短の作り方は、Android アプリの中に WebView を置き、今のページと学習データをすべて同梱して表示する方法です。

### 1.1 オフラインで足りるもの

学習に必要なものは、すべてアプリの中に入れます。

| 種類 | 置き場所 | 役割 |
| --- | --- | --- |
| 画面 | `index.html` | ホーム、集中学習、リラックス学習 |
| 見た目 | `assets/css/app.css` | レイアウトとテーマ |
| フォント | `assets/fonts/` | 文字の表示。Google Fonts は使わない |
| 学習データ | `src/data/knowledge.js`、`src/data/english.js` | 用語と説明 |
| 学習処理 | `src/*.js` | 出題、評価、間隔反復、保存 |
| 履歴 | アプリ内の `localStorage` | 続きから学習、習得率、連続日数 |

アイコンは `index.html` 内の SVG なので、追加の画像取得は不要です。

### 1.2 フォント

画面の書体は `M PLUS Rounded 1c` と `Noto Sans JP` です。アプリで使う文字だけを抜き出し、本文が約10%太く、少し丸くなるように調整したファイルを、次に置いています。

- 書き出し: `D:\Grok\manabi_000\fonts\subset\`
- 実行用コピー: `assets/fonts/`

`index.html` は Google Fonts を読みません。

開発中の Android Studio、SDK、Gradle の取得は PC 側の作業です。完成したアプリの学習動作とは分けて考えます。

### 1.3 開発環境

この端末では、次の場所に入っています。

| 項目 | 場所 / 内容 |
| --- | --- |
| Android Studio | `D:\android\AndroidStudio`（2026.2.1） |
| 起動ファイル | `D:\android\AndroidStudio\bin\studio64.exe` |
| Android SDK | `D:\android\AndroidSdk` |
| SDK Platform | API 37.0 |
| Build-Tools | 36.0.0 |
| 仮想端末 | 確認に使ったのは `ManabiPhone`（`D:\Grok\android-avd`）。元の `Medium Phone API 37.0` はこの PC では起動が途中で止まった |

SDK の標準候補である `%LOCALAPPDATA%\Android\Sdk` は未完成です。Android Studio では `D:\android\AndroidSdk` を使います。

### 1.4 方針

1. 既存のWeb画面を、通信なしの Android アプリとして同梱する
2. 学習データ、画面、フォント、履歴をすべて端末内に置く
3. 配布範囲は、最初は自分の端末、必要ならあとで Google Play
4. 画面を Kotlin で作り直す作業は、オフライン版が動いたあとに検討する

最初のゴールは、**エミュレータを機内モードにしても「まなび」で学習でき、アプリを閉じても履歴が残ること** です。

---

## ステップ0　オフライン完了の条件を決める

最初に、アプリ版の完了条件を固定します。

1. インストール後は、Wi-Fi もモバイル通信も使わずに学習できる
2. 起動、出題、評価、復習、リラックス学習、言語切替が端末内だけで完結する
3. 学習履歴は端末内に残り、外部へ送らない
4. `AndroidManifest.xml` に `INTERNET` 権限を付けない
5. Google Fonts、GitHub Pages、CDN、API を実行時に読まない

今のWeb版を一度動かし、比較用の基準を残します。

```powershell
cd "C:\Users\大内　慎介\Documents\Codex\manabi_000"
npm test
npm start
```

ブラウザで `http://127.0.0.1:4173` を開き、次を確認します。

- 集中学習
- リラックス学習
- 履歴保存
- 日本語 / 英語切替

サーバーを止めるときは、起動した画面で `Ctrl+C` を押します。

---

## ステップ1　Android Studio を起動して環境を確認する

1. `D:\android\AndroidStudio\bin\studio64.exe` を起動する
2. **More Actions → SDK Manager** を開く
3. SDK Location が `D:\android\AndroidSdk` であることを確認する
4. 次が入っていることを確認する
   - Android SDK Platform 37.0
   - Android SDK Build-Tools
   - Android SDK Platform-Tools
   - Android Emulator
   - Google APIs の system image（API 37）
5. **Device Manager** で仮想端末が起動できることを確認する。この PC では、ユーザーフォルダ配下の `Medium Phone API 37.0` は起動途中で止まった。確認には ASCII のパス `D:\Grok\android-avd` に作った `ManabiPhone` を使った

SDK の場所が違う場合は、先にここを直します。プロジェクト作成後に直すと Gradle が失敗しやすいです。

このステップは PC 上の開発準備です。完成アプリの学習には使いません。

---

## ステップ2　Web資産を端末内完結の形に整える

Android に入れる前に、実行時の外部依存をなくします。

1. **フォントをアプリ内に置く**  
   `M PLUS Rounded 1c` と `Noto Sans JP` から、アプリで使う文字だけを抜き出した WOFF2 を使います。  
   書き出し先は `D:\Grok\manabi_000\fonts\subset\` です。実行用のコピーは `assets/fonts/` に置きます。  
   `index.html` は Google Fonts を読まず、`assets/fonts/fonts.css` だけを読みます。  
   ライセンス文はフォントと一緒に同梱します。
2. **学習データを同梱する**  
   780件の用語と英語データは、すでに `src/data/` にあります。起動時にネットから取りに行く処理は足しません。
3. **相対パスを維持する**  
   CSS / JS / フォントは `assets/css/app.css`、`src/app.js`、`assets/fonts/...` のような相対パスにします。
4. **保存先を端末内に固定する**  
   履歴は今どおり `localStorage` を使います。同期、ログイン、解析送信は入れません。
5. **スマホ幅を確認する**  
   ブラウザの幅を 320px 前後にして、ヘッダー、学習カード、リラックス学習の操作が押せるか見ます。
6. **コピー対象を決める**  
   アプリに入れるのは次です。
   - `index.html`
   - `assets/`（CSS とフォント）
   - `src/`（画面用 JS と学習データ）

`tests/`、`tools/serve.js`、`docs/` は Android アプリ本体には入れません。

フォント同梱後は、ブラウザの開発者ツールで Network を見ます。学習操作中に `fonts.googleapis.com` や `fonts.gstatic.com` が出なければ、Web資産側の準備は完了です。

---

## ステップ3　Android の空プロジェクトを作る

1. Android Studio で **New Project**
2. **Empty Views Activity** を選ぶ（最初は XML + Kotlin の方が WebView を置きやすい）
3. 設定例
   - Name: `Manabi`
   - Package name: 例 `jp.manabi.app`
   - Save location: `D:\Grok\manabi_000\android`
   - Language: **Kotlin**
   - Minimum SDK: API 26 以上（目安）
4. Finish して、Gradle 同期が終わるまで待つ

既存の `manabi_000` フォルダの中に Android プロジェクトを混ぜず、別フォルダにします。Web の更新は今のリポジトリで行い、Android 側へコピーします。

---

## ステップ4　学習に必要なファイルをすべて assets に入れる

Android プロジェクト側で次を作ります。

```text
app/src/main/assets/
  index.html
  assets/css/app.css
  assets/fonts/
  src/app.js
  src/storage.js
  src/data/knowledge.js
  src/data/english.js
  ...
```

`index.html` からの相対パスが、今のフォルダ構成と同じになるように置きます。学習データもここに含めます。起動後に GitHub Pages や別サーバーから取り直す構成にはしません。

読み込みには **WebViewAssetLoader** を使います。パスハンドラは `/` にし、表示 URL は次の形です。

```text
https://appassets.androidplatform.net/index.html
```

`index.html` が assets の直下にあるので、`/index.html` を開きます。`/assets/index.html` ではありません。この URL は見た目が HTTPS ですが、端末内の assets を読むためのものです。インターネット上のサイトへは接続しません。古い `file:///android_asset/index.html` より、CSS / JS / フォントの相対読み込みが安定します。

---

## ステップ5　通信なしの WebView にする

`MainActivity` で WebView を画面いっぱいに置き、次を設定します。

1. JavaScript を有効にする  
   このアプリは JS が本体なので必須です。
2. **DOM Storage を有効にする**  
   これがないと `localStorage` が使えず、学習履歴が残りません。
3. `WebViewClient` で AssetLoader 経由の読み込みにする
4. AssetLoader が扱わない URL は読み込まない  
   外部サイト、Google Fonts、GitHub Pages への遷移を止めます。
5. 戻るボタンで、WebView 内の履歴があれば戻し、なければアプリを終了する
6. 必要ならステータスバー色を、今の `theme-color`（ライト `#f3f8f4` / ダーク `#07120d`）に合わせる

`AndroidManifest.xml` では次を守ります。

- `android.permission.INTERNET` を書かない
- クリアテキスト通信を許可しない
- 学習に不要な権限（位置情報、連絡先など）を付けない

フォント、HTML、CSS、JS、学習データがすべて assets にあれば、インターネット権限なしで学習できます。

---

## ステップ6　エミュレータでオフライン確認する

仮想端末を起動し、最初に通信を切ります。確認に使った端末は `ManabiPhone` です。

1. エミュレータを機内モードにする
2. ホームが表示される
3. 集中学習で、説明表示 → 3段階評価 → 次のカード
4. アプリを終了して再起動し、「続きから学習」が残る
5. リラックス学習のカード操作
6. `EN` / `JA`、ダークモード
7. 文字が端末内フォントで表示される

2026-12-26 のエミュレータ確認では、上の項目はすべて通りました。APK の権限は `INTERNET` なしで、`jp.manabi.app.DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION` だけでした。起動直後の数秒は WebView の準備中で、背景色だけの画面になることがあります。そのあとにホームが出れば、外部 URL 待ちではありません。

あわせて、次も見ます。

- 履歴が消える場合は、DOM Storage 未設定を疑う
- CSS や JS が当たらない場合は、assets の置き場所と相対パスを見る
- 文字だけ崩れる場合は、フォント同梱と `@font-face` のパスを見る
- 起動時に通信待ちのまま真っ白が続く場合は、まだ外部 URL を読んでいる

---

## ステップ7　実機で確認する

1. スマホの開発者向けオプションで USB デバッグをオンにする
2. PC に接続する
3. Android Studio の実行先に実機を選んで Run
4. インストール後、USB を外す
5. 機内モードにして、タップ、戻る、画面回転、縦長画面、履歴保存を確認する

確認の合格条件は、**PC にもネットにもつながっていない状態で、学習の開始から履歴の再開までできること** です。

---

## ステップ8　配布用ファイルを作る

自分用なら Debug APK でも足ります。

1. **Build → Build Bundle(s) / APK(s) → Build APK(s)**
2. できた APK を端末に入れてインストールする
3. インストール後は、配布元サイトへ再接続しなくても学習できることを確認する

人に配る、または Play に出す場合は次です。

1. 署名用キーストアを作る
2. **Build → Generate Signed Bundle / APK**
3. Play 向けは **AAB** を選ぶ
4. アイコン、アプリ名「まなび」、バージョンを整える

説明文には、次を書きます。

- 学習データはアプリ内に入っている
- 学習履歴は端末内に保存する
- アカウント登録は不要
- 学習のためにサーバーへ送らない

---

## ステップ9　更新のしかたを決める

問題の追加や画面修正は、今までどおり `manabi_000` で行います。完成アプリが自分で更新を取りに行くことはしません。

1. `manabi_000` で修正し、`npm test` とブラウザ確認
2. 外部 URL を読んでいないことを確認
3. 更新した `index.html` / `assets` / `src` を Android の `assets` へコピー
4. 機内モードのエミュレータと実機で再確認
5. バージョン番号を上げて APK / AAB を作り直す
6. 利用者が新しいアプリを入れ直す

GitHub Pages を更新しただけでは、同梱型 Android アプリの中身は変わりません。アプリ側の assets を更新してビルドし直します。

---

## 作業の目安

| 段階 | 内容 | 目安 |
| --- | --- | --- |
| 0〜1 | オフライン条件の固定と環境確認 | 30分 |
| 2 | フォント同梱と外部依存の除去 | 半日 |
| 3〜5 | プロジェクト作成と通信なし WebView | 半日〜1日 |
| 6〜7 | 機内モードでのエミュレータと実機確認 | 半日 |
| 8〜9 | APK 作成と、再インストールによる更新手順の固定 | 2〜3時間 |

## 次の作業

1. USB 接続した実機で、機内モードの学習と履歴保存を確認する
2. 必要なら署名付き APK / AAB を作る
