/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import type { StoryObj } from '@storybook/vue3';
import MkQrCode from './MkQrCode.vue';

export const Default = {
	args: {
		value: 'https://example.com/users/9gyqzizw77',
	},
} satisfies StoryObj<typeof MkQrCode>;
