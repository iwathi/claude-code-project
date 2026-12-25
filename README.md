# claude-code-project

## へやバト

スマホ2台で遊ぶ、カメラを使った対戦シューティングゲームです。カメラに映った相手の体を照準に合わせて撃ち、先に3回倒したほうが勝ちです。

- `heyabato/index.html` 画面、通信、対戦のルール、人の検出、音、武器の性能（`WEAPONS`）
- `heyabato/gun.js` 銃の立体モデルと、発砲・リロードの動き
- `heyabato/peer-room.js` Claude の外で2台をつなぐ通信
- `heyabato/guns/`、`gun.png` 武器の画像
- `heyabato/` のその他のファイルは外部の部品です。three.js 0.160.0（MIT）、PeerJS 1.5.4（MIT）、MediaPipe Tasks Vision 0.10.21 と Pose Landmarker Lite（Apache-2.0）。ライセンスは `heyabato/licenses/` にあります。

### 遊ぶ

https://iwathi.github.io/claude-code-project/

1. 2台とも Safari か Chrome で開き、「カメラを起動」を押します。
2. 2台で同じ番号（4〜8けた）を入れるか、1台目の「もう1台にリンクを送る」で送ったリンクを開きます。
3. 2台とも「対戦スタート」を押します。

### 2台の通信

- GitHub Pages などでは `peer-room.js` を使います。PeerJS の公開サーバーが2台を引き合わせ、対戦データは WebRTC で送ります。カメラ映像は送りません。
- 番号を知っている人は誰でも入れます。推測されにくい番号を使ってください。つないだ相手には、通信の仕組み上 IP アドレスが伝わります。
- Claude のアーティファクトとして開いたときは、番号なしで Claude の `room` 機能を使います。

カメラを使うため、HTTPS か localhost で開く必要があります。

### テスト

Playwright（Chromium）と ffmpeg が必要です。`web-room.js` には `npm i peer` も必要です（`REAL=1` なら不要）。

```sh
sh tests/prepare.sh
node tests/weapons.js                    # 武器の発砲とリロード
node tests/match.js                      # ハンデモード、ATフィールド、勝敗
node tests/start-sync.js 8153 37000 60   # 2台のスタートのズレ（ポート、時計の差ms、通信の遅れms）
node tests/web-room.js                   # 番号でつなぐ通信（REAL=1 で本物の PeerJS サーバーを使用）
```

結果は画面に表示され、画像は `tests/out/` に保存されます。
