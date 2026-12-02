# Eyes in the shadows

画面上にランダム配置された多数の「目」が、マウスカーソルが近づくと開き、視線がカーソルを追従するインタラクティブなスケッチです。Processing（`.pde`）で作成した作品を p5.js（`.js`）へ移植しています。

## プレビュー & オンラインデモ

[![デモプレビュー](./preview.gif)](https://Swingray350.github.io/eyes_in_the_shadows/)

> 上の画像をクリックするとブラウザ上で実際に動かせます。

## ファイル構成

- `index.html` : GitHub Pages / ブラウザ実行用のエントリーページ（p5.js CDN と `eye.js` を読み込みます）
- `eye.js` : p5.js 用のスケッチ本体
- `Eyes_in_the_shadows.pde` : 元の Processing（Java）版スケッチ

## ローカルでの実行方法

- **p5.js（ブラウザ）版**:
  ローカルサーバー（VS Code の Live Server 拡張や `python -m http.server` など）経由で `index.html` を開いてください。
- **Processing（PDE）版**:
  `Eyes_in_the_shadows.pde` を Processing IDE で開いて実行してください。

## 主なパラメータ（`eye.js` 先頭）

| 変数名 | 初期値 | 説明 |
| --- | --- | --- |
| `frameScale` | `25` | 枠の基準サイズ |
| `eyeScale` | `10` | 目の描画スケール |
| `eyeNumRate` | `0.8` | 枠数に対する目の数の割合 |
| `eyeReactionDistance` | `300` | 目が開くマウスとの反応距離（px） |
