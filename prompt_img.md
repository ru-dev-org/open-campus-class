# 敵キャラクター画像 自動生成プロンプト

@Agentへ：
以下の【生徒の要件】を読み取り、外部の無料画像生成サービス（Pollinations.ai）を使って敵キャラクター画像を生成し、`assets/` フォルダに保存してください。
※プログラムコードの編集は行わず、画像の生成・保存のみを行ってください。
※Antigravity（Gemini）内部の画像生成ツールではなく、外部の無料API（Pollinations.ai）を利用することで、API利用枠（上限）を消費せずに画像を生成できます。
また、チャットのやり取りはすべて日本語でお願いします。

### 【画像生成レギュレーション】
生成する画像は以下の仕様を必ず満たすようにプロンプトを構成してください：
- **サイズ**: 正方形（64x64ピクセル）
- **スタイル**: レトロゲーム用ドット絵スプライト（`pixel art`, `2d game sprite icon`, `8-bit retro arcade`）
- **背景**: ゲーム画面（黒背景）に馴染むよう、透明または単色黒背景（`transparent background or solid pure black background`, `isolated sprite`）
- **構図**: キャラクター全身が枠の中央にきれいに収まっていること（`full body`, `centered`, `no cutoff`）
- **禁止事項**: 枠線や四角いフレームをつけない（`no frame`, `no border`）、文字や透かしロゴを入れない（`no text`, `no watermark`, `no logo`）

### 【実装手順】
1. 生徒の「どんな見た目にしたいか」を英語に翻訳し、上記の【画像生成レギュレーション】を満たすキーワードを付与してプロンプトを作成してください。
   （例: `cute pixel art [英語], 2d game sprite icon, retro arcade, simple, sharp pixels, full body, centered, solid pure black background, no border, no text, no watermark`）
2. 作成した英語プロンプトをURLエンコードし、以下のURL形式を組み立ててください：
   `https://image.pollinations.ai/prompt/[URLエンコードされた英語プロンプト]?width=64&height=64&nologo=true`
3. PowerShellの `curl.exe` または `Invoke-WebRequest` を使用して画像をダウンロードし、`assets/[画像の名前].png` として保存してください。
   （例: `curl.exe -L -o "assets/[画像の名前].png" "https://image.pollinations.ai/prompt/..."`）
4. コードの編集は行わないでください。
5. 完了後、「`assets/[画像の名前].png` に画像を作成したよ！ゲームで使いたいときは、自分のプログラムに `img: "assets/[画像の名前].png"` と書き加えてみてね！」と案内してください。

---
### 【生徒の要件】

▶︎ 画像の名前（半角英数）：
（ここに画像のファイル名を入力。例：dragon, slime, robot, cat）

▶︎ どんな見た目にしたいか：
（ここに日本語で自由に指示を書いてください。例：青いドラゴン、かわいい猫のモンスター、かっこいいロボット、炎の精霊など）
