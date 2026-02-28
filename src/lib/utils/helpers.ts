/**
 * Format a timestamp into human-readable relative time or short time
 */
export function formatTime(iso: string): string {
	const date = new Date(iso);
	const now  = new Date();
	const diff = now.getTime() - date.getTime();
	const mins = Math.floor(diff / 60000);

	if (mins < 1)   return 'just now';
	if (mins < 60)  return `${mins}m ago`;

	const hours = Math.floor(mins / 60);
	if (hours < 24) return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

	const days = Math.floor(hours / 24);
	if (days < 7)   return date.toLocaleDateString([], { weekday: 'short' });

	return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
}

/**
 * Format just the clock time (HH:MM)
 */
export function formatClock(iso: string): string {
	return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

/**
 * Check if two timestamps are on the same calendar day
 */
export function isSameDay(a: string, b: string): boolean {
	return new Date(a).toDateString() === new Date(b).toDateString();
}

/**
 * Format a date as a day divider label
 */
export function dayLabel(iso: string): string {
	const date = new Date(iso);
	const now  = new Date();
	if (date.toDateString() === now.toDateString()) return 'Today';
	const yesterday = new Date(now);
	yesterday.setDate(yesterday.getDate() - 1);
	if (date.toDateString() === yesterday.toDateString()) return 'Yesterday';
	return date.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' });
}

/**
 * Get initials from a username or full name
 */
export function getInitials(name: string): string {
	return name
		.split(/[\s_-]+/)
		.slice(0, 2)
		.map(n => n[0])
		.join('')
		.toUpperCase();
}

/**
 * Debounce a function call
 */
export function debounce<T extends (...args: any[]) => any>(fn: T, delay: number) {
	let timer: ReturnType<typeof setTimeout>;
	return (...args: Parameters<T>) => {
		clearTimeout(timer);
		timer = setTimeout(() => fn(...args), delay);
	};
}

/**
 * Validate email format
 */
export function isValidEmail(email: string): boolean {
	return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/**
 * Validate username: 3-20 chars, alphanumeric + underscores
 */
export function isValidUsername(username: string): boolean {
	return /^[a-zA-Z0-9_]{3,20}$/.test(username);
}
