/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import * as mfm from 'mfm-js';
import { unique } from '@/utility/array.js';

// unique without hash
// [ http://a/#1, http://a/#2, http://b/#3 ] => [ http://a/#1, http://b/#3 ]
const removeHash = (x: string) => x.replace(/#[^#]*$/, '');

export function extractUrlFromMfm(nodes: mfm.MfmNode[], respectSilentFlag = true): string[] {
	const urlNodes = mfm.extract(nodes, (node) => {
		return (node.type === 'url') || (node.type === 'link' && (!respectSilentFlag || !node.props.silent));
	}) as mfm.MfmUrl[];
	const urls: string[] = unique(urlNodes.map(x => x.props.url));

	return urls.reduce((array, url) => {
		const urlWithoutHash = removeHash(url);
		if (!array.map(x => removeHash(x)).includes(urlWithoutHash)) array.push(url);
		return array;
	}, [] as string[]);
}

// プレビューを出さないリンクも検査する。通常の説明文は URL と見なさない。
export function hasMisleadingLink(nodes: mfm.MfmNode[]): boolean {
	return mfm.extract(nodes, node => node.type === 'link').some(link => {
		if (link.type !== 'link') return false;
		const label = mfm.extract(link.children, n => n.type === 'text')
			.map(n => n.type === 'text' ? n.props.text : '').join('').trim();
		if (!/^(?:https?:\/\/|[^\s/:]+\.[^\s/:]+(?:[/:]|$))/i.test(label)) return false;

		try {
			const displayed = new URL(/^https?:\/\//i.test(label) ? label : 'https://' + label);
			return displayed.hostname !== new URL(link.props.url).hostname;
		} catch {
			return false;
		}
	});
}
