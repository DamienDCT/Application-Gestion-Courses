export default class PersonalBest {
    constructor({ id, track, user, time, splits, date, rank, kartSprite, characterSprite, characterName, kartName, statut }) {
        this.id = id;
        this.track = track;
        this.user = user;
        this.time = time;
        this.splits = splits;
        this.kartSprite = kartSprite; 
        this.characterSprite = characterSprite;
        this.date = date;
        this.rank = rank;
        this.characterName = characterName; 
        this.kartName = kartName;
        this.statut = statut;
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
    getUser()
    {
        return this.user;
    }
    getTrack() {
        return this.track; // Returns the Track object
    }

    getTime() {
        return this.time; // Returns the time in seconds
    }

    getSplits() {
        return this.splits; // Returns the array of split times in seconds
    }

    getDate() {
        return this.date; // Returns the date of the personal best
    }

    getRank() {
        return this.rank; // Returns the rank of the personal best
    }   

    getKartSprite() {
        return this.kartSprite; // Returns the kart sprite path
    }

    getCharacterSprite() {
        return this.characterSprite; // Returns the character sprite path
    }

    getCharacterName() {
        return this.characterName; // Returns the character name
    }

    getKartName() {
        return this.kartName; // Returns the kart name
    }

    getStatut() {
        return this.statut; // Returns the statut of the pb (admin only)
    }

    formatTime() {
        const totalMs = this.time;

        const minutes = Math.floor(totalMs / 60000);
        const seconds = Math.floor((totalMs % 60000) / 1000);
        const milliseconds = totalMs % 1000;

        const paddedMinutes = String(minutes).padStart(2, '0');
        const paddedSeconds = String(seconds).padStart(2, '0');
        const paddedMilliseconds = String(milliseconds).padStart(3, '0');

        return `${paddedMinutes}:${paddedSeconds}.${paddedMilliseconds}`;
    }
}