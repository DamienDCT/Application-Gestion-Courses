export default class Track {
  constructor({ id, track_name, track_sprite, worldRecord, cup, personalBests, laps }) {
    this.id = id;
    this.cupId = cup;
    this.trackName = track_name;
    this.trackSprite = track_sprite;
    this.worldRecord = worldRecord;
    this.personalBests = personalBests || [];
    this.laps = laps;
  }
  
  /** * @returns {int} the track id
   * @example "1"
   */
  getId()
  {
    return this.id;
  }

  /** * @returns {array} personal bests for the track
   * @example [{id: 1, time: 123456}, {id:
   * 2, time: 789012}]
   */
  getPersonalBests()
  {
    return this.personalBests;  
  }

  /** * @returns {int} the cup where the track is
   * @example "1"  
  */
  getCupId()
  {
    return this.cupId;
  }

  /** * @returns {string} track name
   * @example "Circuit Mario Bros"   
   */
  getTrackName()
  {
    return this.trackName;
  }

  /** * @returns {string} track sprite URL
   * @example "https://example.com/sprites/track1.png"
   */
  getTrackSprite()
  {
    return this.trackSprite;
  }

  /**
   * @returns {string} world record in the format "MM:SS:MS"
   * @example "01:23:456"
   */
  getWorldRecord()
  {
    return this.worldRecord;
  }

  /** * @returns {int} number of laps for the track
   * @example 3
   */
  getLaps()
  {
    return this.laps;
  }
}