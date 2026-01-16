# 🚀 JavaScript Shooting Game

HTML5 Canvas と JavaScript (ES6) で制作した、ブラウザ完結型の2Dシューティングゲームです。

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)

## 🎮 ゲーム概要

シンプルな操作ながら、ボスの弾幕攻撃やライフ回復システムなど、本格的なゲームロジックを搭載しています。外部ライブラリを使用せず、ピュアなJavaScriptのクラス設計で当たり判定やエフェクトを制御しています。

## 🕹 プレイ方法

1. リポジトリをクローンまたはダウンロードします。
2. `shooting_game.html` をブラウザ（Chrome, Edge, Firefoxなど）で開きます。
3. 「ゲーム開始」ボタンをクリックしてスタート！

### 操作ルール
- **左右矢印キー (← / →)**: 自機の移動
- **自動ショット**: 弾は自動で連射されます（敵やボスに集中できます）。

## ✨ 主なシステム

### 👾 敵とボス
- **雑魚敵**: 画面上部からランダムな位置に、ランダムな速度で出現します。
- **ボス出現**: スコアが **200点** に達すると、専用アラートと共にボスが登場します。
  - **円状弾幕**: ボスの中心から全方位に弾を放ちます。
  - **扇状弾幕**: プレイヤーに向かって広範囲の弾を放ちます。

### ❤️ ライフと回復
- **ライフ制**: 敵や弾に当たるとライフが減少します。
- **回復アイテム**: スコアが **50点** と **150点** に達した際、回復用の「緑色のハート」が出現します。
- **無敵時間**: ダメージを受けた後は2秒間の無敵時間（半透明状態）が発生します。

## 📁 ファイル構成

```text
.
├── shooting_game.html        # ゲームの構造・UI要素
├── shooting_game_script.js   # ゲームロジック（クラス設計・描画）
└── shooting_game_style.css   # レイアウト・ボスアラートの装飾
