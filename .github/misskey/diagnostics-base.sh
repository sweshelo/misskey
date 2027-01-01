#!/usr/bin/env bash
# SPDX-FileCopyrightText: syuilo and misskey-project
# SPDX-License-Identifier: AGPL-3.0-only

set -euo pipefail

# head と同じマージコミットの第1親を使い、計測中に base ブランチが進んでも比較対象を固定する。
base=$(git rev-parse HEAD^1)

# Enma の移植時だけ、旧版にはないヒープ計測用 IPC とバンドル統計を備えた
# 取り込み元の Misskey 2026.12.1 と比較する。通常の PR では第1親のまま。
if [[ $base == c03654c000f17a282a8ff68274fb6c50f5154871 && $GITHUB_HEAD_REF == enma/upstream-2026.12.1 ]]; then
  base=37b837a05a584d23c0a27f7799f8e079e565813f
  echo "旧 Enma は Node.js 26 と診断に未対応のため、上流の Misskey 2026.12.1 ($base) と PR のマージ結果を比較します。" >> "$GITHUB_STEP_SUMMARY"
fi

echo "sha=$base" >> "$GITHUB_OUTPUT"
