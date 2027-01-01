/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { afterEach, expect, test } from 'vitest';
import { cleanup, render } from '@testing-library/vue';
import { components } from '@/components/index.js';
import { directives } from '@/directives/index.js';
import { DI } from '@/di.js';
import { i18n } from '@/i18n.js';
import MkReaction from '@/components/MkReactionsViewer.reaction.vue';
import MkInviteCodeDialog from '@/components/MkInviteCodeDialog.vue';

afterEach(() => cleanup());

test('絵文字別の件数は読み上げ用に残し、ボタン内には表示しない', () => {
	const view = render(MkReaction, {
		props: {
			noteId: 'note',
			reaction: '🚀',
			reactionEmojis: {},
			myReaction: '🎉',
			myReactions: ['🎉', '🚀'],
			count: 12,
			isInitial: true,
		},
		global: { directives, components, provide: { [DI.mock]: true } },
	});
	const button = view.getByRole('button', { name: '🚀 12', pressed: true });
	expect(button.textContent).not.toContain('12');
});

test('発行直後に QR とコピー操作を表示し、期限切れになると両方を隠す', async () => {
	const invite = { code: 'EXAMPLE', used: false, expiresAt: null };
	const view = render(MkInviteCodeDialog, {
		props: { invite },
		global: {
			directives, components,
			stubs: { MkModal: { template: '<div><slot /></div>' } },
		},
	});
	expect(view.getByRole('img', { name: i18n.ts.qr }).querySelector('svg')).not.toBeNull();
	expect(view.getByText(i18n.ts.copyLink)).toBeTruthy();

	await view.rerender({ invite: { ...invite, expiresAt: new Date(0).toISOString() } });
	expect(view.queryByRole('img', { name: i18n.ts.qr })).toBeNull();
	expect(view.queryByText(i18n.ts.copyLink)).toBeNull();
	expect(view.getByText(i18n.ts.expired)).toBeTruthy();
});
