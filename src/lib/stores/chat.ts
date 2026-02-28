import { writable, derived, get } from 'svelte/store';
import { supabase } from '$lib/supabase';
import type { RealtimeChannel } from '@supabase/supabase-js';
import type { ConversationWithDetails, MessageWithSender, Profile } from '$lib/types/database';

// ─── State ────────────────────────────────────────────────────────────────────
export const conversations     = writable<ConversationWithDetails[]>([]);
export const activeConvId      = writable<string | null>(null);
export const messages          = writable<MessageWithSender[]>([]);
export const onlineUsers       = writable<Set<string>>(new Set());
export const isLoadingConvs    = writable(false);
export const isLoadingMessages = writable(false);
export const typingUsers       = writable<Set<string>>(new Set());

// ─── Derived ─────────────────────────────────────────────────────────────────
export const activeConversation = derived(
	[conversations, activeConvId],
	([$convs, $id]) => $convs.find(c => c.id === $id) ?? null
);

export const totalUnread = derived(
	conversations,
	($convs) => $convs.reduce((sum, c) => sum + c.unread_count, 0)
);

// ─── Channels ─────────────────────────────────────────────────────────────────
let msgChannel: RealtimeChannel | null = null;
let presenceChannel: RealtimeChannel | null = null;
let typingChannel: RealtimeChannel | null = null;

// ─── Conversations ────────────────────────────────────────────────────────────
export async function loadConversations(userId: string): Promise<void> {
	isLoadingConvs.set(true);
	const { data } = await supabase
		.from('conversations')
		.select(`
			*,
			user1:profiles!conversations_user1_id_fkey(*),
			user2:profiles!conversations_user2_id_fkey(*),
			messages(id, content, sender_id, is_read, is_deleted, created_at, message_type)
		`)
		.or(`user1_id.eq.${userId},user2_id.eq.${userId}`)
		.order('updated_at', { ascending: false });

	if (data) {
		const enriched: ConversationWithDetails[] = data.map((conv: any) => {
			const partner: Profile = conv.user1_id === userId ? conv.user2 : conv.user1;
			const msgs = (conv.messages as any[])
				.filter(m => !m.is_deleted)
				.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
			return {
				...conv,
				partner,
				last_message: msgs[0] ?? null,
				unread_count: msgs.filter(m => !m.is_read && m.sender_id !== userId).length
			};
		});
		conversations.set(enriched);
	}
	isLoadingConvs.set(false);
}

export async function getOrCreateConversation(userId: string, partnerId: string): Promise<string | null> {
	// Try to find existing
	const { data: existing } = await supabase
		.from('conversations')
		.select('id')
		.or(
			`and(user1_id.eq.${userId},user2_id.eq.${partnerId}),` +
			`and(user1_id.eq.${partnerId},user2_id.eq.${userId})`
		)
		.maybeSingle();

	if (existing) return existing.id;

	// Create new
	const { data: created, error } = await supabase
		.from('conversations')
		.insert({ user1_id: userId, user2_id: partnerId })
		.select('id')
		.single();

	if (created) {
		await loadConversations(userId);
		return created.id;
	}
	console.error('Failed to create conversation:', error);
	return null;
}

// ─── Messages ─────────────────────────────────────────────────────────────────
export async function loadMessages(convId: string, userId: string): Promise<void> {
	isLoadingMessages.set(true);
	activeConvId.set(convId);

	const { data } = await supabase
		.from('messages')
		.select(`*, sender:profiles!messages_sender_id_fkey(*)`)
		.eq('conversation_id', convId)
		.order('created_at', { ascending: true });

	if (data) messages.set(data as MessageWithSender[]);
	isLoadingMessages.set(false);

	await markAllRead(convId, userId);
	subscribeMessages(convId, userId);
}

export async function sendMessage(convId: string, senderId: string, content: string): Promise<void> {
	if (!content.trim()) return;

	const { data, error } = await supabase
		.from('messages')
		.insert({ conversation_id: convId, sender_id: senderId, content: content.trim(), message_type: 'text' })
		.select(`*, sender:profiles!messages_sender_id_fkey(*)`)
		.single();

	if (!error && data) {
		messages.update(msgs => {
			if (msgs.find(m => m.id === data.id)) return msgs;
			return [...msgs, data as MessageWithSender];
		});
	}
}

export async function deleteMessage(messageId: string): Promise<void> {
	await supabase.from('messages').update({ is_deleted: true }).eq('id', messageId);
	messages.update(msgs => msgs.filter(m => m.id !== messageId));
}

async function markAllRead(convId: string, userId: string): Promise<void> {
	await supabase
		.from('messages')
		.update({ is_read: true })
		.eq('conversation_id', convId)
		.neq('sender_id', userId)
		.eq('is_read', false);

	conversations.update(convs =>
		convs.map(c => c.id === convId ? { ...c, unread_count: 0 } : c)
	);
}

// ─── Realtime: Messages ───────────────────────────────────────────────────────
function subscribeMessages(convId: string, userId: string): void {
	if (msgChannel) msgChannel.unsubscribe();

	msgChannel = supabase
		.channel(`conv:${convId}`)
		.on('postgres_changes', {
			event: 'INSERT',
			schema: 'public',
			table: 'messages',
			filter: `conversation_id=eq.${convId}`
		}, async (payload) => {
			const { data } = await supabase
				.from('messages')
				.select(`*, sender:profiles!messages_sender_id_fkey(*)`)
				.eq('id', payload.new.id)
				.single();

			if (data) {
				messages.update(msgs => {
					if (msgs.find(m => m.id === data.id)) return msgs;
					return [...msgs, data as MessageWithSender];
				});
				if ((data as MessageWithSender).sender_id !== userId) {
					await markAllRead(convId, userId);
				}
			}

			// Refresh conversations sidebar
			await loadConversations(userId);
		})
		.subscribe();
}

// ─── Realtime: Presence ───────────────────────────────────────────────────────
export function subscribePresence(userId: string): void {
	if (presenceChannel) presenceChannel.unsubscribe();

	presenceChannel = supabase.channel('global-presence', {
		config: { presence: { key: userId } }
	});

	presenceChannel
		.on('presence', { event: 'sync' }, () => {
			const state = presenceChannel!.presenceState();
			onlineUsers.set(new Set(Object.keys(state)));
		})
		.on('presence', { event: 'join' }, ({ key }: { key: string }) => {
			onlineUsers.update(s => { s.add(key); return new Set(s); });
		})
		.on('presence', { event: 'leave' }, ({ key }: { key: string }) => {
			onlineUsers.update(s => { s.delete(key); return new Set(s); });
		})
		.subscribe(async (status) => {
			if (status === 'SUBSCRIBED') {
				await presenceChannel!.track({ user_id: userId, online_at: new Date().toISOString() });
			}
		});
}

// ─── Realtime: Typing ─────────────────────────────────────────────────────────
export function subscribeTyping(convId: string): void {
	if (typingChannel) typingChannel.unsubscribe();
	typingChannel = supabase
		.channel(`typing:${convId}`)
		.on('broadcast', { event: 'typing' }, ({ payload }: { payload: { user_id: string; is_typing: boolean } }) => {
			typingUsers.update(s => {
				if (payload.is_typing) s.add(payload.user_id);
				else s.delete(payload.user_id);
				return new Set(s);
			});
		})
		.subscribe();
}

export async function broadcastTyping(convId: string, userId: string, isTyping: boolean): Promise<void> {
	if (!typingChannel) return;
	await typingChannel.send({
		type: 'broadcast',
		event: 'typing',
		payload: { user_id: userId, is_typing: isTyping }
	});
}

// ─── Cleanup ──────────────────────────────────────────────────────────────────
export async function unsubscribeAll(): Promise<void> {
	await msgChannel?.unsubscribe();
	await presenceChannel?.unsubscribe();
	await typingChannel?.unsubscribe();
	msgChannel = null;
	presenceChannel = null;
	typingChannel = null;
	conversations.set([]);
	messages.set([]);
	activeConvId.set(null);
}
