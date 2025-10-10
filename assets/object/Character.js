export default class Character {
    constructor({id, name, sprite_path }) {
        this.id = id;
        this.name = name;
        this.spritePath = sprite_path;
    }

    /** * @returns {int} the kart id
     * @example "1"
     */ 
    getId() {
        return this.id;
    }

    /** * @returns {string} the character name
     * @example "Mario"
     */
    getName() {
        return this.name;
    }

    /** * @returns {string} the character sprite URL
     * @example "/uploads/sprites/characters/mario.png"
     */
    getSpritePath() {
        return this.spritePath;
    }
}