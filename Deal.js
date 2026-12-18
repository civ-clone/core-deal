"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Deal = void 0;
const DataObject_1 = require("@civ-clone/core-data-object/DataObject");
const OpenTerm_1 = require("./OpenTerm");
/**
 * What each of two players gives the other, made or not as a whole. Either may give nothing, so a gift and a demand are
 *  deals too. A deal isn't changed once made: one that is filled in or answered differently is another deal.
 */
class Deal extends DataObject_1.DataObject {
    constructor(by, other, ...terms) {
        super();
        if (by === other) {
            throw new TypeError('A deal is between two players.');
        }
        if (new Set(terms).size !== terms.length) {
            throw new TypeError('A term goes on a deal once.');
        }
        const players = [by, other];
        terms.forEach((term) => {
            if (!players.includes(term.from()) ||
                !players.includes(term.to()) ||
                term.from() === term.to()) {
                throw new TypeError(`${term.constructor.name} isn't between the deal's two players.`);
            }
        });
        this._by = by;
        this._other = other;
        this._terms = terms;
        this.addKey('by', 'other', 'terms');
    }
    /** The player who put it. */
    by() {
        return this._by;
    }
    /** Whether any term is still to be filled in. */
    isOpen() {
        return this._terms.some((term) => term instanceof OpenTerm_1.default);
    }
    /** The player it was put to. */
    other() {
        return this._other;
    }
    players() {
        return [this._by, this._other];
    }
    /**
     * Every term: those the player who put it gives first, each player's in the order they were put down. With `from`,
     *  only what that player gives.
     */
    terms(from) {
        const given = (player) => this._terms.filter((term) => term.from() === player);
        return from === undefined
            ? [...given(this._by), ...given(this._other)]
            : given(from);
    }
}
exports.Deal = Deal;
exports.default = Deal;
//# sourceMappingURL=Deal.js.map