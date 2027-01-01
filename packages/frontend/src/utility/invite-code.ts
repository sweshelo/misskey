/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { defineAsyncComponent } from 'vue';
import type { entities } from 'misskey-js';
import { i18n } from '@/i18n.js';
import * as os from '@/os.js';

export function showCreatedInviteCodes(invites: entities.InviteCode[]): void {
	// 一括発行時はコード一覧を維持し、各コードの詳細から QR を表示する。
	if (invites.length !== 1) {
		os.alert({
			type: 'success',
			title: i18n.ts.inviteCodeCreated,
			text: invites.map(x => x.code).join('\n'),
		});
		return;
	}

	const { dispose } = os.popup(defineAsyncComponent(() => import('@/components/MkInviteCodeDialog.vue')), {
		invite: invites[0],
	}, {
		closed: () => dispose(),
	});
}
