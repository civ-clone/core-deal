"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Term = void 0;
const DataObject_1 = require("@civ-clone/core-data-object/DataObject");
/**
 * One thing a player gives another as part of a `Deal`. Each kind is a class extending this one, holding what is given,
 *  and the rules in `Rules` say when it may be put down and what giving it does. Its name ends in `Term`, so it can't
 *  clash with what it gives.
 */
class Term extends DataObject_1.DataObject {
    constructor(from, to) {
        super();
        this._from = from;
        this._to = to;
        this.addKey('from', 'to');
    }
    /** The player who gives it. */
    from() {
        return this._from;
    }
    /** The player it is given to. */
    to() {
        return this._to;
    }
    /**
     * Whether `other` gives the same thing, so a deal with one can't take the other. A kind that can be on a deal more
     *  than once, such as an advance, also compares what is given.
     */
    isSameAs(other) {
        return (other.constructor === this.constructor &&
            other.from() === this._from &&
            other.to() === this._to);
    }
    /**
     * Whether it is a treaty between the two, such as peace. Both sign a treaty, so it goes on both players' lists, and a
     *  deal has one treaty at most. It is carried out once for the two of them.
     */
    isTreaty() {
        return false;
    }
    /** Whether it runs over time, such as gold each turn, rather than being given as the deal is made. */
    runs() {
        return false;
    }
}
exports.Term = Term;
exports.default = Term;
//# sourceMappingURL=Term.js.map