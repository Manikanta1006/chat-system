import { writable, get } from 'svelte/store';
import { supabase } from '$lib/supabase';
import type { Profile } from '$lib/types/database';

// ─── State ────────────────────────────────────────────────────────────────────
const _profile = writable<Profile | null>(null);
const _loading = writable(false);

// ─── Actions ─────────────────────────────────────────────────────────────────
async function load(userId: string): Promise<void> {
	_loading.set(true);
	const { data } = await supabase
		.from('profiles')
		.select('*')
		.eq('id', userId)
		.single();
	_profile.set(data ?? null);
	_loading.set(false);
}

async function update(userId: string, updates: Partial<Pick<Profile, 'username' | 'full_name' | 'bio' | 'avatar_url'>>): Promise<{ error: string | null }> {
	const { error } = await supabase
		.from('profiles')
		.update(updates)
		.eq('id', userId);
	if (!error) {
		_profile.update(p => p ? { ...p, ...updates } : p);
	}
	return { error: error?.message ?? null };
}

async function setOnline(userId: string, online: boolean): Promise<void> {
	await supabase
		.from('profiles')
		.update({ is_online: online, last_seen: new Date().toISOString() })
		.eq('id', userId);
	_profile.update(p => p ? { ...p, is_online: online } : p);
}

async function search(query: string, excludeId: string): Promise<Profile[]> {
	if (query.length < 2) return [];
	const { data } = await supabase
		.from('profiles')
		.select('*')
		.ilike('username', `%${query}%`)
		.neq('id', excludeId)
		.limit(10);
	return data ?? [];
}

function clear(): void {
	_profile.set(null);
}

// ─── Exported store ───────────────────────────────────────────────────────────
export const profileStore = {
	subscribe: _profile.subscribe,
	load,
	update,
	setOnline,
	search,
	clear,
	get: () => get(_profile),
	loading: { subscribe: _loading.subscribe }
};
