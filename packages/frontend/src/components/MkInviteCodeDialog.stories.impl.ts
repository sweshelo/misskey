/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import type { StoryObj } from '@storybook/vue3';
import { inviteCode } from '../../.storybook/fakes.js';
import MkInviteCodeDialog from './MkInviteCodeDialog.vue';

export const Default = {
	args: {
		invite: inviteCode(),
	},
} satisfies StoryObj<typeof MkInviteCodeDialog>;
