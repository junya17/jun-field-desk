# JUN FIELD DESK

大工のためのスマホ対応の現場計算ツール。寸法出し・材料拾い・納まり確認をひとつのアプリで行えます。

A mobile-first field calculation toolkit for carpenters.

## 主な機能 / Features

- 建具枠：芯芯寸法・柱幅・ボード厚から左右の納まり、調整材、床基準から高さと上側の隙間を計算
- 天井高・天井下地：仕上がり高さ、野縁、レーザー墨出し、吊り木の加工寸法
- 勾配：水平距離・高低差から寸勾配、角度、斜辺、設計勾配候補、逆算
- 階段：直階段、90度回り階段、蹴込み板
- 材料拾い：ボード、間柱・下地、釘・ビス
- 2D寸法図と対象機能の簡易3D模式図
- 保存・再利用・JSONバックアップ（端末のブラウザ内）

## 起動 / Quick start

Node.jsは計算テスト用、Python 3はローカルサーバー用です。アプリ自体はHTML/CSS/JavaScriptで動作し、外部APIや追加パッケージは不要です。

```sh
git clone https://github.com/junya17/jun-field-desk.git
cd jun-field-desk
python3 -m http.server 8000 --directory dist
```

ブラウザで http://localhost:8000 を開いてください。

## 計算テスト / Tests

```sh
node tests.cjs
```

現在のバージョンでは499項目の計算アサーションが通過しています。

## 注意事項 / Limitations

寸法は原則mm。施工・構造・法令適合を保証するものではありません。メーカーの施工説明書、実測寸法、施工図で最終確認してください。メーカー品番による寸法自動取得は未実装です。

保存データはブラウザのローカル保存領域にあり、サーバーへ送信されません。端末移行時はJSONバックアップを使用してください。

## Technical notes

A mobile-first field calculation desk. Static HTML, JavaScript, Canvas and browser-local storage; independent of existing precut/stair CAD projects. All lengths are millimetres unless specified. Calculators provide geometry/quantity estimates, not engineered construction or code compliance drawings.
- `dist/calc.js`: pure calculators
- `dist/app.js`: mobile UI, Canvas diagrams, 3D, records and backups
- `tests.cjs`: calculation verification (`node tests.cjs`)

## Ceiling calculator
CH and substrate-to-furring underside conversion, laser marks referenced to substrate or finished floor, furring top and beam clearance. Direct-hanger blank length = positive beam-to-furring-top gap + explicit upper/lower extensions. Not a structural design; no cut length if the gap is zero or negative.

## Slope calculator
Measure horizontal run and vertical rise (mm or legal shaku/sun conversion, 1 shaku = 10000/33 mm). Calculate pitch, angle, diagonal length and percent, or reverse-calculate run/rise. Nearest design-grid candidate (0.1/0.25/0.5/1 sun, upper on a tie) and measured-minus-theoretical rise are estimates, not a design or installation determination.

## Frame opening adjustment
Manual left/right added filler thickness or automatic calculation from desired remaining total clearance and distribution (equal/left/right). Frame placement is relative to the adjusted inner faces. Legacy saved records default to no adjustment. Clearance is geometry, not a prescribed installation tolerance.

## Frame height adjustment
Optional vertical fit: enter the header underside before lining, measured from the subfloor or finished floor. The model normalizes elevations to the subfloor; frame bottom = floor finish thickness + signed offset from finished floor. Remaining top gap = header underside − upper board − upper filler − frame top. Automatically size a nonnegative upper filler for the desired top gap, or input its thickness manually. The elevation and 3D views show the height relationship. Legacy records without height inputs remain width-only. Floor steps below substrate and manufacturer-specific fixing/clearances are not modeled.
