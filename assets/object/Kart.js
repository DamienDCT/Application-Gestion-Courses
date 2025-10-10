export default class Kart {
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

    /** * @returns {string} the kart name
     * @example "Standard Kart"
     */
    getName() {
        return this.name;
    }

    /** * @returns {string} the kart sprite URL
     * @example "/uploads/sprites/karts/standard_kart.png"
     */
    getSpritePath() {
        return this.spritePath;
    }
}