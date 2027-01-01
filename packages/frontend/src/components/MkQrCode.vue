<!--
SPDX-FileCopyrightText: syuilo and misskey-project
SPDX-License-Identifier: AGPL-3.0-only
-->

<template>
<span :class="$style.root" role="img" :aria-label="i18n.ts.qr" v-html="qrSvg"></span>
</template>

<script lang="ts" setup>
import { computed } from 'vue';
import tinycolor from 'tinycolor2';
import { qrcode } from 'etiket/qr';
import { url } from '@@/js/config.js';
import { instance } from '@/instance.js';
import { i18n } from '@/i18n.js';
import { getStaticImageUrl } from '@/utility/media-proxy.js';
import { defaultQrThemeColor, qrOptions } from '@/utility/qr-code.js';

const props = defineProps<{
	value: string;
}>();

const qrSvg = computed(() => {
	const { h } = tinycolor(instance.themeColor ?? defaultQrThemeColor).toHsl();
	return qrcode(props.value, {
		...qrOptions,
		size: 600,
		margin: 3,
		color: tinycolor(`hsl(${h}, 100, 18)`).toRgbString(),
		background: tinycolor(`hsl(${h}, 100, 97)`).toRgbString(),
		logo: {
			imageUrl: instance.iconUrl ? getStaticImageUrl(instance.iconUrl) : `${url}/favicon.ico`,
			size: 0.25,
			margin: 16,
		},
	});
});
</script>

<style lang="scss" module>
.root {
	display: block;
	margin: 0 auto;
	width: 100%;
	max-width: 230px;
	border-radius: var(--MI-radius);
	overflow: clip;
	aspect-ratio: 1;

	> svg {
		display: block;
		width: 100%;
		height: 100%;
	}
}
</style>
