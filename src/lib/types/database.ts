// ─── Raw DB types ─────────────────────────────────────────────────────────────
export interface Database {
	public: {
		Tables: {
			profiles: {
				Row: Profile;
				Insert: Omit<Profile, 'created_at' | 'last_seen'> & { created_at?: string; last_seen?: string };
				Update: Partial<Omit<Profile, 'id' | 'created_at'>>;
			};
			conversations: {
				Row: Conversation;
				Insert: Pick<Conversation, 'user1_id' | 'user2_id'>;
				Update: Pick<Conversation, 'updated_at'>;
			};
			messages: {
				Row: Message;
				Insert: Pick<Message, 'conversation_id' | 'sender_id' | 'content' | 'message_type'>;
				Update: Pick<Message, 'is_read' | 'is_deleted'>;
			};
		};
	};
}

// ─── Domain types ─────────────────────────────────────────────────────────────
export interface Profile {
	id: string;
	username: string;
	full_name: string | null;
	avatar_url: string | null;
	bio: string | null;
	is_online: boolean;
	last_seen: string;
	created_at: string;
}

export interface Conversation {
	id: string;
	user1_id: string;
	user2_id: string;
	created_at: string;
	updated_at: string;
}

export interface Message {
	id: string;
	conversation_id: string;
	sender_id: string;
	content: string;
	message_type: 'text' | 'image' | 'file';
	is_read: boolean;
	is_deleted: boolean;
	created_at: string;
	updated_at: string;
}

// ─── Extended / joined types ──────────────────────────────────────────────────
export interface ConversationWithDetails extends Conversation {
	partner: Profile;
	last_message: Message | null;
	unread_count: number;
}

export interface MessageWithSender extends Message {
	sender: Profile;
}

// ─── Auth types ───────────────────────────────────────────────────────────────
export interface AuthState {
	user: import('@supabase/supabase-js').User | null;
	profile: Profile | null;
	loading: boolean;
}
