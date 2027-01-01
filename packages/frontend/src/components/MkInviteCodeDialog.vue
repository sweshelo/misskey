<!--
SPDX-FileCopyrightText: syuilo and misskey-project
SPDX-License-Identifier: AGPL-3.0-only
-->

<template>
<MkDialog type="success" :title="i18n.ts.inviteCodeCreated" :text="invite.code" @closed="emit('closed')">
	<div v-if="canShare" class="_gaps_s" :class="$style.content">
		<MkQrCode :value="inviteUrl"/>
		<div class="_caption">{{ i18n.ts.qrcodeToInvite }}</div>
		<MkButton inline rounded @click="copyToClipboard(inviteUrl)"><i class="ti ti-link"></i> {{ i18n.ts.copyLink }}</MkButton>
	</div>
	<div v-else :class="$style.content">{{ invite.used ? i18n.ts.used : i18n.ts.expired }}</div>
</MkDialog>
</template>

<script lang="ts" setup>
import type { entities } from 'misskey-js';
import MkButton from '@/components/MkButton.vue';
import MkDialog from '@/components/MkDialog.vue';
import MkQrCode from '@/components/MkQrCode.vue';
import { i18n } from '@/i18n.js';
import { copyToClipboard } from '@/utility/copy-to-clipboard.js';
import { useInviteCode } from '@/composables/use-invite-code.js';

const props = defineProps<{
	invite: Pick<entities.InviteCode, 'code' | 'used' | 'expiresAt'>;
}>();

const emit = defineEmits<{
	(ev: 'closed'): void;
}>();

const { inviteUrl, canShare } = useInviteCode(() => props.invite);
</script>

<style lang="scss" module>
.content {
	margin-top: var(--MI-margin);
	align-items: center;
}
</style>
