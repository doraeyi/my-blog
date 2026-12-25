import { kindLabel, listEntries, type ContentEntry } from '$lib/server/content-index';
import * as watchService from '$lib/server/services/watch-service';
import { posterUrl } from '$lib/server/services/tmdb-service';
import { listProjects } from '$lib/server/services/projects-service';
import * as friendsService from '$lib/server/services/friends-service';
import { list as listThoughts } from '$lib/server/services/thoughts-service';
import { gear } from '$lib/collections';
import { photoUrl } from '$lib/gear-photos';
import type { HomeData, HomeEntry } from '$lib/home';

const toEntry = (e: ContentEntry): HomeEntry => ({
	title: e.title,
	href: e.path,
	date: e.date,
	kind: e.kind,
	kindLabel: kindLabel[e.kind],
	excerpt: e.excerpt || e.text.slice(0, 120)
});

/** The homepage's real content; a part that can't load is left out, never faked. */
export async function loadHome(): Promise<HomeData> {
	const [entries, current, watched, projects, friends, thoughts] = await Promise.all([
		listEntries(),
		watchService.getCurrentlyWatching().catch(() => null),
		watchService.listWatched().catch(() => []),
		listProjects().catch(() => []),
		friendsService.listPublic().catch(() => []),
		listThoughts().catch(() => [])
	]);
	const mood = entries.find((e) => e.kind === 'mood');
	const show = (w: (typeof watched)[number], watching: boolean) => ({
		title: w.title,
		href: `/watch/${w.id}`,
		poster: posterUrl(w.posterPath, 'w342'),
		watching
	});

	return {
		latest: entries.slice(0, 8).map(toEntry),
		mood: mood ? toEntry(mood) : null,
		shows: [
			...(current ? [show(current, true)] : []),
			...watched.slice(0, 8).map((w) => show(w, false))
		],
		projects: projects.slice(0, 6).map((p) => ({
			name: p.githubRepo.split('/').pop() ?? p.githubRepo,
			description: p.description ?? '',
			href: `/portfolio/${p.id}`,
			stars: p.starCount
		})),
		gear: gear
			.flatMap((g) => g.items)
			.filter((g) => g.photo || g.model)
			.map((g) => ({ name: g.name, spec: g.spec ?? '', photo: photoUrl(g.name) })),
		thought: thoughts[0] ? { body: thoughts[0].body, date: thoughts[0].createdAt } : null,
		friends: friends.filter((f) => !f.lost).map((f) => ({ name: f.name, url: f.url })),
		counts: {
			posts: entries.length,
			shows: watched.length + (current ? 1 : 0),
			projects: projects.length,
			friends: friends.filter((f) => !f.lost).length,
			thoughts: thoughts.length
		}
	};
}
