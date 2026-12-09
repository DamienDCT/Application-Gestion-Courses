import PersonalBest from '../object/PersonalBest.js';
import User from '../object/User.js';
import { API_BASE } from '../context.js';

// ---------- Helpers ----------

async function postJson(url, body, signal) {
	const response = await fetch(url, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify(body),
		signal,
	});
	const data = await response.json().catch(() => null);
	if (!response.ok) {
		throw new Error(data?.error || data?.message || `Erreur ${response.status}`);
	}
	return data;
}

function toPersonalBest(pb, user) {
	return new PersonalBest({
		id: pb.id,
		track: pb.track,
		user,
		time: pb.time,
		splits: pb.splits,
		date: pb.date,
		rank: pb.rank,
		kartSprite: pb.kart,
		characterSprite: pb.character,
		characterName: pb.characterName,
		kartName: pb.kartName,
		statut: pb.statut,
	});
}

function toPage(data, results, currentPage) {
	return {
		results,
		totalPages: data.totalPages || 1,
		currentPage: data.currentPage || currentPage,
		totalCount: data.totalCount ?? results.length,
	};
}

// ---------- API ----------

export async function fetchPersonalBestsByUser(
	username, sortBy, flagOldPb, currentPage, limitByPage, trackFilter, statutSortBy, signal
) {
	const data = await postJson(`${API_BASE}/api/personal-bests/list/`, {
		username,
		sortBy,
		flagOldPb,
		currentPage,
		limit: limitByPage,
		trackFilter: trackFilter ?? '',
		statutSortBy,
	}, signal);

	const user = new User({ id: data.user.id, username: data.user.username });
	const results = data.personalBests.map((pb) => toPersonalBest(pb, user));

	return toPage(data, results, currentPage);
}

export async function fetchPersonalBestsAdmin(
	sortBy, currentPage, limitByPage, trackFilter, usernameFilter, showOnlyPending, signal
) {
	const data = await postJson(`${API_BASE}/api/admin/personal-bests/list/`, {
		sortBy,
		currentPage,
		limit: limitByPage,
		trackFilter: trackFilter ?? '',
		usernameFilter,
		flagPBValider: showOnlyPending,
	}, signal);

	const results = data.personalBests.map((pb) =>
		toPersonalBest(pb, { id: null, username: pb.username })
	);

	return toPage(data, results, currentPage);
}