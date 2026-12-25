# claude-code-project

## へやバト

スマホ2台で遊ぶ、カメラを使った対戦シューティングゲームです。カメラに映った相手の体を照準に合わせて撃ち、先に3回倒したほうが勝ちです。

- `heyabato/index.html` 画面、通信、対戦のルール、人の検出、音、武器の性能（`WEAPONS`）
- `heyabato/gun.js` 銃の立体モデルと、発砲・リロードの動き
- `heyabato/guns/`、`gun.png` 武器の画像
- `heyabato/` のその他のファイルは外部の部品です。three.js 0.160.0（MIT）、MediaPipe Tasks Vision 0.10.21 と Pose Landmarker Lite（Apache-2.0）。ライセンスは `heyabato/licenses/` にあります。

2台の通信には Claude のアーティファクトの `room` 機能を使っています。ほかの場所に置いた場合、動くのは「ひとりで試し撃ち」だけです。カメラを使うため、HTTPS か localhost で開いてください。

### テスト

Playwright（Chromium）と ffmpeg が必要です。通信はテスト内の模擬で行います。

```sh
sh tests/prepare.sh
node tests/weapons.js                    # 武器の発砲とリロード
node tests/match.js                      # ハンデモード、ATフィールド、勝敗
node tests/start-sync.js 8153 37000 60   # 2台のスタートのズレ（ポート、時計の差ms、通信の遅れms）
```

結果は画面に表示され、画像は `tests/out/` に保存されます。
