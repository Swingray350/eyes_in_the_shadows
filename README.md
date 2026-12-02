# Eye Sketch

画面上にランダム配置された多数の「目」が、マウスカーソルが近づくと開き、視線（黒目）がカーソルを追従するインタラクティブなスケッチです。Processing（`.pde`）で作成した作品を p5.js（`.js`）へ移植しています。

## プレビュー & オンラインデモ

<!--
  1. 画面録画した GIF（preview.gif）をこのフォルダに置くと自動で表示されます。
  2. GitHub Pages を有効化したあと、<ユーザー名> と <リポジトリ名> を書き換えてください。
  ※ MP4動画を貼りたい場合は、GitHubのブラウザ編集画面からREADME内に直接ドラッグ＆ドロップすると埋め込めます。
-->

[![デモプレビュー](./preview.gif)](https://Swingray350.github.io/eyes_in_the_shadows/)

> 上の画像をクリックするとブラウザ上で実際に動かせます（URLは GitHub Pages 公開後に差し替えてください）。

## ファイル構成

- `index.html` : GitHub Pages / ブラウザ実行用のエントリーページ（p5.js CDN と `eye.js` を読み込みます）
- `eye.js` : p5.js 用のスケッチ本体
- `Eye_2darray_randomset_listtype_quarterframe_2_opensystem2.pde` : 元の Processing（Java）版スケッチ

## GitHub Pages での公開手順

1. このフォルダ内のファイル（`index.html`, `eye.js`, `README.md` など）を GitHub リポジトリにプッシュします。
2. リポジトリページの **Settings** → 左メニューの **Pages** を開きます。
3. **Build and deployment** の **Source** を `Deploy from a branch` にし、**Branch** で `main`（または公開したいブランチ）と `/ (root)` を選択して **Save** を押します。
4. 数分待つと `https://<ユーザー名>.github.io/<リポジトリ名>/` で公開されます。

## ローカルでの実行方法

- **p5.js（ブラウザ）版**:
  ローカルサーバー（VS Code の Live Server 拡張や `python -m http.server` など）経由で `index.html` を開いてください。
- **Processing（PDE）版**:
  `Eye_2darray_randomset_listtype_quarterframe_2_opensystem2.pde` を Processing IDE で開いて実行してください。

## 主なパラメータ（`eye.js` 先頭）

| 変数名 | 初期値 | 説明 |
| --- | --- | --- |
| `frameScale` | `25` | 枠の基準サイズ |
| `eyeScale` | `10` | 目の描画スケール |
| `eyeNumRate` | `0.8` | 枠数に対する目の数の割合 |
| `eyeReactionDistance` | `300` | 目が開くマウスとの反応距離（px） |
