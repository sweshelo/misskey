# Enma 2026.12.1-enma-1 更新ガイド

[Enma 2024.11.0-enma-5](https://github.com/sweshelo/misskey/commit/c03654c000f17a282a8ff68274fb6c50f5154871) の独自機能を [Misskey 安定版 2026.12.1](https://github.com/misskey-dev/misskey/commit/37b837a05a584d23c0a27f7799f8e079e565813f) に移植しました。サーバー本体と同じリポジトリにある `packages/misskey-js` の型も更新しています。

## 最初に確認すること

1. 本番のソースで `git rev-parse HEAD` と `git status --short` を確認し、上記の旧版と異なる変更があれば別に保存します。
2. 更新候補を検証環境にチェックアウトし、以下のコマンドで上流の安定版に対する独自差分を確認します。次回の更新でも上流との共通祖先をたどれるよう、マージ時には両方のコミット履歴を残してください。

```sh
git diff --stat 37b837a05a584d23c0a27f7799f8e079e565813f HEAD
git diff 37b837a05a584d23c0a27f7799f8e079e565813f HEAD -- packages/backend/src/core/ReactionService.ts
```

## 独自機能と次回の確認箇所

| 機能 | 維持した動作と変更点 | 主なファイル |
| --- | --- | --- |
| 複数リアクション | 同一人・同一投稿・同一絵文字のみ重複禁止。表示中の自分の絵文字を押すとそれだけ解除。「いいねのみ」はハートの切り替えを維持。旧 NodeInfo の公称値 128 件を実際の上限に合わせ、並行追加も制御 | ReactionService.ts、NoteReaction.ts、notes/reactions、NodeinfoServerService.ts |
| 表示と同期 | 自分の反応を配列で保持。単一ノート、一覧、リノート、ポーリング、ストリームで共用。Redis から複数絵文字を同時に書き戻した際の集計も修正。旧版のストリーム 7 箇所の処理を上流の共通メソッドに集約 | NoteEntityService.ts、ReactionsBufferingService.ts、use-note-capture.ts、note-reactions.ts |
| 連合 | Like に対応した絵文字を Undo で指定。対象が分からない複数件からは削除しない。相手実装が単一リアクションだけを扱う場合、全件が反映される保証はない | ApInboxService.ts、ReactionService.ts |
| リアクション欄 | 絵文字と最大 10 人のアイコン。絵文字別の件数は読み上げ用に維持。表示領域に入った後だけ取得し、アバターのデータ節約時は取得を抑制 | MkReactionsViewer*.vue |
| リモート絵文字 | 権限のある利用者が投稿からインポート、またはインポート後にリアクション。ホスト・名前を照合し、同名のローカル絵文字がある場合は停止 | MkCustomEmoji.vue、mfm-renderer.ts |
| 投稿と TL | 複数行 CW、チャンネルの公開範囲指定。Web 投稿は従来どおりチャンネル内でローカル限定。API クライアントでは localOnly を明示する。公開リストの HTTP タイムラインは閲覧者自身の権限を使用。専用ストリームの所有者制限は旧版と同じ | MkPostForm.vue、NoteCreateService.ts、FanoutTimelineEndpointService.ts、channels/timeline.ts、notes/user-list-timeline.ts |
| MFM・表示 | `$[crop.top=10,right=5,bottom=10,left=5 内容]`、猫化無効スイッチ、旧端末設定の引き継ぎ、表示 URL とリンク先のホスト相違の警告。画像の拡張子除去は WebP 読込失敗時だけ再試行 | mfm-renderer.ts、preferences.ts、extract-url-from-mfm.ts、MkAvatar.vue |
| 招待 | 単発発行時と一覧の詳細に `/qr` と同じデザインの QR を表示。招待リンクのコピーと `?invite=` の入力補助に対応 | MkInviteCode*.vue、MkQrCode.vue、MkSignupDialog.form.vue |
| 運用 | 旧版のメンションスパム判定、非表示設定を尊重した外部ユーザーのオンライン推定、Discord の新規投稿 Webhook。リンクに自サーバー URL を使い、Discord のメンション展開を抑制 | ApNoteService.ts、UserEntityService.ts、UserWebhookDeliverProcessorService.ts |

旧版のコメントだけのメディアプロキシ差分、デバッグ出力、重複 UI、古い自動生成型は持ち込んでいません。翻訳は上流の運用に合わせ日本語を原文とし、旧版独自の英語 denyaize 1 行は移植していません。対応翻訳がない表示は日本語にフォールバックします。

## API 互換性

- `notes/reactions/create` は異なる絵文字を追加します。重複は `ALREADY_REACTED`、上限超過は `TOO_MANY_REACTIONS` です。
- `notes/show` などの `myReactions` が自分の反応一覧です。従来の `myReaction` は先頭の 1 件です。未ログインや反応なしでは配列を省略する場合があります。クライアントは欠落時に空配列として扱えます。
- `notes/reactions/delete` は `{"noteId":"投稿ID","reaction":":enma@.:"}` のように解除対象を渡します。自分の反応が 1 件なら省略可能、複数件で省略すると `NO_REACTION_SPECIFIED`、対象が無い場合は `NOT_REACTED` です。旧クライアントの一括解除は行いません。
- 旧版の migration `1710500319651-update-note-reactions-unique-constraint.js` はハッシュが一致します。履歴名は `UpdateNoteReactionsUniqueConstraint1710499309897` です。ファイル名の数値と異なるため、履歴を手作業で変更しないでください。

## 本番移行前のリハーサル

1. 本番と分離した PostgreSQL・Redis・ストレージを用意し、DB バックアップを復元します。外部への連合配信・Webhook・メールを遮断し、元サーバーと同じキューやオブジェクトへの書き込みを避けます。
2. 同梱の [CHANGELOG.md](CHANGELOG.md) と [.config/example.yml](.config/example.yml) に沿って、現行設定から検証用の `.config/default.yml` を作ります。特に `trustProxy` と実際のプロキシ構成、YAML の配列インデント、Meilisearch 利用時の `fulltextSearch.provider`、Sentry 利用時の設定を確認します。センシティブ判定を利用している場合、別サービス sensitive-detector の準備と接続先の設定が必要です。x86_64 なら SSE4.2 対応も確認します。
3. Node.js 26.15.1、pnpm 12.30.0 で検証しました。上流は Node.js 24.24.0 以降の 24 系にも対応します。検証用設定が **復元先だけ** を指すことを確認してから、リポジトリのルートで実行します。

```sh
pnpm install --frozen-lockfile
pnpm build
pnpm migrate
pnpm --filter backend check-migrations
```

4. 移行の前後で同じ DB に次の読み取り専用 SQL を実行し、行数と複数件の組数を比較します。最後の検索結果には userId・noteId・reaction の 3 列の一意インデックスが必要です。2 列の旧一意インデックスが残っている場合は切替を止め、履歴を確認します。

```sql
SELECT count(*) FROM note_reaction;
SELECT count(*) FROM (
  SELECT "userId", "noteId" FROM note_reaction
  GROUP BY "userId", "noteId" HAVING count(*) > 1
) AS multi;
SELECT name FROM migrations WHERE name LIKE 'UpdateNoteReactionsUniqueConstraint%';
SELECT indexname, indexdef FROM pg_indexes
WHERE tablename = 'note_reaction' AND indexdef LIKE 'CREATE UNIQUE INDEX%';
```

5. 検証サーバーで旧投稿の表示、異なる絵文字の追加・個別解除、別タブと再読込、第三者から見たチャンネル投稿、公開と非公開リスト、QR からの登録画面、絵文字権限を確認します。連合と Discord は検証専用の相手先に限定して別途確認します。
6. 本番切替では停止時間を確保し、書き込みと全ワーカーを止めて最終バックアップを取ります。DB・Redis・設定・ファイルと旧版のソースを同じ時点に戻せることを確認します。マイグレーションは一つのプロセスで実行します。失敗時は新版を止め、切替前のスナップショットと旧版を一緒に復元します。複数リアクションを含む DB を 2 列一意に戻す down は失敗し得るため、`pnpm revert` の連打やデータ削除で解消しないでください。

## 今後の上流追従

次回は更新済みの master から新しい作業ブランチを切り、上流の安定版ごとに取り込みます。以下では `upstream` が `https://github.com/misskey-dev/misskey.git` を指すことを前提にしています。自動生成物は API・スキーマの変更を先に統合してから再生成します。

```sh
git fetch upstream master
git switch -c enma/next-stable
git merge --no-commit --no-ff upstream/master
git diff --name-only --diff-filter=U
```

API の変更時はビルドできる設定を用意してから `pnpm --filter misskey-js build` と `pnpm build-misskey-js-with-types` を順に実行します。検証 DB のみを指す `.config/test.yml` は [.github/misskey/test.yml](.github/misskey/test.yml) を元に作成します。**テストは DB スキーマを初期化するため、本番と移行検証用の復元先のどちらとも別の DB が必要です。**

```sh
pnpm --filter backend typecheck
pnpm --filter frontend typecheck
pnpm --filter backend test --run test/unit/ReactionService.ts test/unit/NoteCreateService.ts test/unit/entities/UserEntityService.ts
pnpm --filter backend test:e2e --run test/e2e/endpoints.ts test/e2e/channel.ts -t 'notes/reactions|Enma visibility|Channel'
pnpm --filter frontend test test/unit/enma.test.ts test/unit/note.test.ts
```

## 検証記録

| 項目 | 結果 |
| --- | --- |
| 依存・ビルド | WSL Ubuntu、Node.js 26.15.1、pnpm 12.30.0。固定 lockfile でインストール、全体ビルド、SDK 再生成、両側の型検査、変更した 5 パッケージの ESLint が成功 |
| DB | PostgreSQL 16.16、Redis 7.0.15 の独立した環境を使用。空 DB からの構築と、旧 Enma のマイグレーション 303 件を適用した DB からの追加 52 件を検証。どちらも未反映 DDL は 0 件 |
| 既存データ | 同一人・同一投稿に 🚀 と `:enma:` を保存したテストデータで、移行後も両方の行・集計値・キャッシュを確認 |
| 選択テスト | サーバー単体 39 件、API とチャンネル 18 件、タイムライン 130 件、フロントエンド単体 9 件、合計 196 件成功。タイムラインは `test/e2e/timelines.ts -t 'Channel TL\|User List TL\|visibility: followers\|visibility: specified'` を選択 |
| 旧版由来の既知の指摘 | `node scripts/check-spdx.mjs` が旧マイグレーション 1 件のヘッダー欠落を報告。上流からの差分検査では同ファイル末尾の空行も指摘。既に適用済みのマイグレーションを変更しない規約を優先し、旧版の Git blob `365bac5b36d7ee00862e19bff95c610f87ab4c4f` をそのまま維持。自動書き換えを行う統合チェックは避け、各項目を個別に検査 |
| 未検証 | 稼働中 DB の規模・独自変更・設定、実ブラウザでの一連の操作、異なる連合先との相互運用、実 Discord 配信、全テストスイート |

変更履歴候補 — Enma の複数リアクションと投稿・表示・運用の独自機能を Misskey 2026.12.1 に移植し、絵文字ごとの解除と再読み込み時の同期に対応しました。
