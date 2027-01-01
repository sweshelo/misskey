/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { describe, expect, test } from 'vitest';
import * as mfm from 'mfm-js';
import { normalizeReaction, createReactionTracker } from '@/utility/note-reactions.js';
import { extractUrlFromMfm, hasMisleadingLink } from '@/utility/extract-url-from-mfm.js';

describe('Enma reactions', () => {
	test('API とストリームの重複を絵文字ごとに除外する', () => {
		const changed = createReactionTracker();
		expect(changed('a', '🚀', true)).toBe(true);
		expect(changed('a', '🥰', true)).toBe(true);
		expect(changed('a', '🚀', true)).toBe(false);
		expect(changed('b', '🚀', true)).toBe(true);
		expect(changed('a', '🚀', false)).toBe(true);
		expect(changed('a', '🥰', false)).toBe(true);
		expect(changed('a', '🚀', false)).toBe(false);
		expect(changed('a', '🚀', true)).toBe(true);
	});

	test('カスタム絵文字とハートを正規化する', () => {
		expect(normalizeReaction(':a-b:')).toBe(':a-b@.:');
		expect(normalizeReaction(':a@example.org:')).toBe(':a@example.org:');
		expect(normalizeReaction('❤️')).toBe('❤');
	});
});

describe('Enma links', () => {
	test('プレビューを抑制したリンクでもドメインの相違を警告する', () => {
		const nodes = mfm.parse('?[example.org](https://example.net/)');
		expect(hasMisleadingLink(nodes)).toBe(true);
		expect(extractUrlFromMfm(nodes)).toEqual([]);
	});
	test('説明文、同一ホスト、URL のない投稿では警告しない', () => {
		for (const text of ['[詳細](https://example.org)', '[example.org](https://example.org/info)', 'こんにちは']) {
			expect(hasMisleadingLink(mfm.parse(text))).toBe(false);
		}
	});
});
