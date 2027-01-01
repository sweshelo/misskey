/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */

export function normalizeReaction(name: string): string {
	const reaction = name.replace(/^:([\w+-]+):$/, ':$1@.:');
	return reaction.includes('\u200d') ? reaction : reaction.replace(/\ufe0f/g, '');
}

// 同じ操作が API の成功時とストリームの両方から届く。別の絵文字の操作は独立して扱う。
export function createReactionTracker() {
	const latest = new Map<string, boolean>();
	return (userId: string, reaction: string, added: boolean): boolean => {
		const key = userId + '/' + reaction;
		if (latest.get(key) === added) return false;
		latest.set(key, added);
		return true;
	};
}
