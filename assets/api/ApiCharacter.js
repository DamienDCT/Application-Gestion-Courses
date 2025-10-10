import Character from '../object/Character.js';

export async function fetchCharacters() {
  const response = await fetch('/api/characters/get-all-characters');
  const data = await response.json();

  let characters = [];
  for(const character of data['characters']) {
    characters.push(new Character(character));
  }
  return characters;
}