import { use } from 'react';
import PersonalBest from '../object/PersonalBest.js';
import User from '../object/User.js';
import { API_BASE } from '../context.js';

export async function fetchTracks() {
  const response = await fetch('/api/tracks');
  const data = await response.json();

  let tracks = [];
  for(const track of data['tracks']) {
    tracks.push(new Track(track));
  }
  return tracks;
}

export async function fetchPersonalBestsByUser(id, sortBy, flagOldPb, currentPage, limitByPage, trackFilter, statutSortBy) {
	const response = await fetch(`${API_BASE}/api/personal-bests/list/`, {
		method: 'POST',
		headers: {
		'Content-Type': 'application/json'
		},
		body: JSON.stringify({
			username: id,
			sortBy: sortBy,
			flagOldPb: flagOldPb,
			currentPage: currentPage,
			limit: limitByPage,
			trackFilter: trackFilter === null ? "" : trackFilter,
			statutSortBy: statutSortBy,
		})
	});
	const data = await response.json();

	//   const track = data['track'];

		// if (data['error']) {
		// 	throw new Error(data['error']);
		// }
		let personalBests = [];
	const user = {
		id: data['user'].id,
		username: data['user'].username
	}


	const userObject = new User(user);
		for(const pb of data['personalBests']) {
			let _pb = {
				id: pb.id,
				track: pb.track,
				user: userObject,
				time: pb.time,
				splits: pb.splits,
				date: pb.date,
				rank: pb.rank,
				kartSprite: pb.kart,
				characterSprite: pb.character,
				characterName: pb.characterName,
				kartName: pb.kartName
			};
			personalBests.push(new PersonalBest(_pb));
		}
	return {
		results: personalBests,
		totalPages: data.totalPages || 1, // dépend de ton backend
		currentPage: data.currentPage || page,
		totalCount: data.totalCount || personalBests.length
	};
}

export async function fetchPersonalBestsAdmin(sortBy, currentPage, limitByPage, trackFilter, usernameFilter, showOnlyPending) {
	const response = await fetch(`${API_BASE}/api/admin/personal-bests/list/`, {
		method: 'POST',
		headers: {
		'Content-Type': 'application/json'
		},
		body: JSON.stringify({
			sortBy: sortBy,
			currentPage: currentPage,
			limit: limitByPage,
			trackFilter: trackFilter === null ? "" : trackFilter,
			usernameFilter: usernameFilter,
			flagPBValider: showOnlyPending,
		})
	});
	const data = await response.json();

	//   const track = data['track'];

		// if (data['error']) {
		// 	throw new Error(data['error']);
		// }
		let personalBests = [];


		for(const pb of data['personalBests']) {
			// console.log(pb);
			const user = {
				id: null,
				username: pb.username
			}
			let _pb = {
				id: pb.id,
				track: pb.track,
				time: pb.time,
				splits: pb.splits,
				date: pb.date,
				rank: pb.rank,
				kartSprite: pb.kart,
				characterSprite: pb.character,
				characterName: pb.characterName,
				kartName: pb.kartName,
				user: user,
				statut: pb.statut,
			};
			personalBests.push(new PersonalBest(_pb));
		}
		console.log(personalBests);
	return {
		results: personalBests,
		totalPages: data.totalPages || 1, // dépend de ton backend
		currentPage: data.currentPage || page,
		totalCount: data.totalCount || personalBests.length
	};
}

export async function fetchPersonalBestsByTrack(id) {
	const response = await fetch(`${API_BASE}/api/track/personal-best/${id}`);
	const data = await response.json();

	if (data['error']) {
		throw new Error(data['error']);
	}


	const personalBests = data['personalBests'].map(pb => new PersonalBest(pb));

	return personalBests;
}

export async function fetchPersonalBestsHistoryByTrack(id, page, sortBy, limit, flagOldPb, usernameFilter){
	console.log("current page " + page);

	const response = await fetch(`${API_BASE}/api/track/personal-best/get-all/${id}`, {
		method: 'POST',
		headers: {
			'Content-Type': 'application/json'
		},
		body: JSON.stringify({ 
			page: page, 
			limit: limit,
			sortBy: sortBy,
			flagOldPb: flagOldPb,
			usernameFilter: usernameFilter,
			statutSort: "approved",
		})
	});
	const data = await response.json();

	const personalBests = data['personalBests'].map(pb => new PersonalBest(pb));

	return {
		results: personalBests,
		totalPages: data.totalPages || 1, // dépend de ton backend
		currentPage: data.currentPage || page,
		totalCount: data.totalCount || personalBests.length
	};
}

export async function fetchAmountPB(username) {
  	const response = await fetch(username ? `${API_BASE}/api/personal-bests/count/${username}` : `${API_BASE}/api/personal-bests/count`, {
		method: 'POST',
		headers: {
			'Content-Type': 'application/json'
		}
	});
  	const data = await response.json();
  	return data;
}

export async function compareTimesWith(username)
{
	const response = await fetch(`${API_BASE}/api/personal-bests/compare/${username || ''}`, {
		method: 'POST',
		headers: {
			'Content-Type': 'application/json'
		}
	});
  	const data = await response.json();

	return data;
}