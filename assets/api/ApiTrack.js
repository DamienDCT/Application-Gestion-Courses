import Track from '../object/Track.js';

export async function fetchTracks() {
  const response = await fetch('/api/tracks');
  const data = await response.json();

  let tracks = [];
  for(const track of data['tracks']) {
    tracks.push(new Track(track));
  }
  return tracks;
}

export async function fetchTrack(id) {
  const response = await fetch('/api/track/' + id + '/true');
  const data = await response.json();

  // Fusionne les données dans un seul objet
  const trackData = {
    ...data['track'],                  // contient id, name, etc.
    personalBests: data['personalBests'] || []  // tu injectes manuellement les PB
  };

  return new Track(trackData);
}

export async function fetchTrackDataOnly(id) {
  const response = await fetch('/api/track/' + id + '/false');
  const data = await response.json();
  // Fusionne les données dans un seul objet
  const trackData = {
    ...data['track'],                  // contient id, name, etc.
    personalBests: data['personalBests'],
  };

  return new Track(trackData);
}


export async function fetchMatchingTracks(trackName){
  const response = await fetch('/api/track/get-matching/', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ 
      matchingValue: trackName
    })
  });
  const data = await response.json();

  const matchedTracks = data['matchedTracks'];
  return matchedTracks;
}