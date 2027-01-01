/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { describe, expect, test } from 'vitest';
import { reactive } from 'vue';
import * as mfm from 'mfm-js';
import { useInviteCode } from '@/composables/use-invite-code.js';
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

describe('Enma invitations', () => {
	test('コピーと QR で同じ招待 URL を使い、登録フォームで元のコードを復元できる', () => {
		const invite = { code: 'a+b&c#d', expiresAt: null, used: false };
		const { inviteUrl, canShare } = useInviteCode(() => invite);
		const link = new URL(inviteUrl.value);
		expect(link.origin).toBe(window.location.origin);
		expect(link.pathname).toBe('/');
		expect(link.searchParams.get('invite')).toBe(invite.code);
		expect(canShare.value).toBe(true);
	});

	test('使用済みと期限切れの招待コードは共有しない', () => {
		const invite = reactive({ code: 'ABC', used: true, expiresAt: new Date(Date.now() + 60_000).toISOString() });
		const { canShare } = useInviteCode(() => invite);
		expect(canShare.value).toBe(false);
		invite.used = false;
		expect(canShare.value).toBe(true);
		invite.expiresAt = new Date(0).toISOString();
		expect(canShare.value).toBe(false);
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
