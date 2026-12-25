import { browser } from '$app/environment';
import { pages } from './pages';

const KEY = 'ordered';

/** What this visitor has ordered so far: the pages opened during this visit. */
class Table {
	ordered = $state<string[]>([]);

	restore() {
		try {
			const saved = JSON.parse(sessionStorage.getItem(KEY) ?? '[]');
			this.ordered = pages.map((p) => p.id).filter((id) => saved.includes(id));
		} catch {
			// Storage is off: the slip just starts clean on every page.
		}
	}
	order(id: string | undefined) {
		if (!browser || !id || this.ordered.includes(id)) return;
		this.ordered = [...this.ordered, id];
		try {
			sessionStorage.setItem(KEY, JSON.stringify(this.ordered));
		} catch {
			// Same as above.
		}
	}
	clear() {
		this.ordered = [];
		try {
			sessionStorage.removeItem(KEY);
		} catch {
			// Same as above.
		}
	}
}
export const table = new Table();
