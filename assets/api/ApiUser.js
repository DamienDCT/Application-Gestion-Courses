import Character from '../object/Character.js';
import Kart from '../object/Kart.js';
import Track from '../object/Track.js';
import User from '../object/User.js';
import { API_BASE } from '../context.js';

export async function fetchUser(username) {
  const response = await fetch(`${API_BASE}/api/user/${username}`);
  const data = await response.json();

  const user = data['user'];
  return new User(user);
}

export async function checkUserConnected() {
  const response = await fetch(`${API_BASE}/api/verify-connection/user/`);
  const data = await response.json();

  const userConnected = data['userConnected'];
  return userConnected;
}


export async function getConnectedUser() {
  const response = await fetch(`${API_BASE}/api/verify-connection/user/`);
  const data = await response.json();

  const user = data['user'];
  return user;
}

export async function fetchMatchingUsers(matchingValue = "") {
  const response = await fetch(`${API_BASE}/api/user/get-matching/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ 
      matchingValue: matchingValue
    })
  });

  const data = await response.json();

  const matchedUsers = data['matchingUsers'];
  return matchedUsers;
}

export async function fetchAllUsers(page, limit){
  const response = await fetch(`${API_BASE}/api/admin/get-all-users/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ 
      // matchingValue: matchingValue
        currentPage: page, 
        limit: limit,
    })
  });

  const data = await response.json();

  let users = [];

  for(const user of data['users']) {
      const characterObject = user.characterId === null ? null : new Character({
        id: user.characterId, 
        name: user.characterName, 
        sprite_path: user.characterSprite
      });

      const kartObject = user.kartId === null ? null : new Kart({
        id: user.kartId, 
        name: user.kartName, 
        sprite_path: user.kartSprite
      });     
      
      const trackObject = user.trackId === null ? null : new Track({
        id: user.trackId, 
        name: user.trackName, 
      });

      const userObject = new User({
        id: user.id,
        email: user.email,
        username: user.username,
        preferredCharacter: characterObject,
        preferredKart: kartObject,
        preferredTrack: trackObject
      })
     
      users.push(new User(userObject));
  }

	return {
		results: users,
		totalPages: data.totalPages || 1,
		currentPage: data.currentPage || page,
		totalCount: data.totalCount || users.length
	};
}

export async function savePreferences(preferences) {
  const response = await fetch(`${API_BASE}/api/user/save-preferences/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ 
        preferences: preferences, 
    })
  });
  const data = await response.json();

  console.log(data);
  const user = data['user'];
  return user;
}