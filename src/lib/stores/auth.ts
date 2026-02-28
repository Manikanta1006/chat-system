import { writable, derived, get } from 'svelte/store';
 import type { User, Session } from '@supabase/supabase-js';
import type { Profile } from '$lib/types/database';
import { profileStore } from './profile';
import { supabase } from '$lib/supabase';

// ─── State ────────────────────────────────────────────────────────────────────
export const authUser    = writable<User | null>(null);
export const authSession = writable<Session | null>(null);
export const authLoading = writable<boolean>(true);
export const authError   = writable<string | null>(null);

export const isAuthenticated = derived(authUser, ($u) => !!$u);

// ─── Initialize ───────────────────────────────────────────────────────────────
export async function initAuth(): Promise<void> {
	authLoading.set(true);
	try {
		const { data: { session } } = await supabase.auth.getSession();
		authSession.set(session);
		authUser.set(session?.user ?? null);
		if (session?.user) {
			await profileStore.load(session.user.id);
		}
	} finally {
		authLoading.set(false);
	}

	// Listen for auth changes
	supabase.auth.onAuthStateChange(async (event, session) => {
		authSession.set(session);
		authUser.set(session?.user ?? null);

		if (event === 'SIGNED_IN' && session?.user) {
			await profileStore.load(session.user.id);
			await profileStore.setOnline(session.user.id, true);
		}
		if (event === 'SIGNED_OUT') {
			profileStore.clear();
		}
	});
}

// ─── Sign Up ─────────────────────────────────────────────────────────────────
export async function signUp(email: string, password: string, username: string, fullName: string): Promise<{ error: string | null }> {
	authError.set(null);
	const { error } = await supabase.auth.signUp({
		email,
		password,
		options: {
			data: { username: username.toLowerCase().trim(), full_name: fullName.trim() }
		}
	});
	if (error) {
		const msg = error.message;
		authError.set(msg);
		return { error: msg };
	}
	return { error: null };
}

// ─── Sign In ─────────────────────────────────────────────────────────────────
export async function signIn(email: string, password: string): Promise<{ error: string | null }> {
	authError.set(null);
	const { error } = await supabase.auth.signInWithPassword({ email, password });
	if (error) {
		const msg = error.message;
		authError.set(msg);
		return { error: msg };
	}
	return { error: null };
}

// ─── Sign Out ─────────────────────────────────────────────────────────────────
export async function signOut(): Promise<void> {
	const user = get(authUser);
	if (user) await profileStore.setOnline(user.id, false);
	await supabase.auth.signOut();
}

// ─── Reset Password ───────────────────────────────────────────────────────────
export async function resetPassword(email: string): Promise<{ error: string | null }> {
	const { error } = await supabase.auth.resetPasswordForEmail(email, {
		redirectTo: `${window.location.origin}/auth/reset`
	});
	return { error: error?.message ?? null };
}
