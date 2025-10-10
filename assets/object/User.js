export default class User {
  constructor({ id, username, email, preferredKart, preferredTrack, preferredCharacter }) {
    this.id = id;
    this.username = username;
    this.email = email;
    this.preferredCharacter = preferredCharacter;
    this.preferredKart = preferredKart;
    this.preferredTrack = preferredTrack;
  }
  
  /** * @returns {int} the track id
   * @example "1"
   */
  getId()
  {
    return this.id;
  }

  /** * @returns {int} the track id
   * @example "1"
   */
  getUsername()
  {
    return this.username;
  }

  getEmail()
  {
    return this.email;
  }

  getPreferredKart()
  {
    return this.preferredKart;
  }

  getPreferredTrack()
  {
    return this.preferredTrack;
  }

  getPreferredCharacter()
  {
    return this.preferredCharacter;
  }
  
}