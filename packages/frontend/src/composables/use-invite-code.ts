/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { computed } from 'vue';
import { useLowresTime } from '@@/js/use-lowres-time.js';
import type { entities } from 'misskey-js';

export function useInviteCode(invite: () => Pick<entities.InviteCode, 'code' | 'used' | 'expiresAt'>) {
	const now = useLowresTime();
	const inviteUrl = computed(() => `${window.location.origin}/?invite=${encodeURIComponent(invite().code)}`);
	const isExpired = computed(() => {
		const { expiresAt } = invite();
		return expiresAt != null && Date.parse(expiresAt) <= now.value;
	});
	const canShare = computed(() => !invite().used && !isExpired.value);

	return { inviteUrl, isExpired, canShare };
}
