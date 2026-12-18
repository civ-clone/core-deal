"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.OpenTerm = void 0;
const Term_1 = require("./Term");
/**
 * A term left to be filled in when the deal is accepted: "an advance of yours" is any `AdvanceTerm`, filled in by its
 *  receiver. `kinds` are the kinds it can be filled in with, and `filledBy` is the player who does it. With `optional`,
 *  it can be filled in with nothing, as where an ally is asked for help and gives none.
 */
class OpenTerm extends Term_1.Term {
    constructor(from, to, kinds, filledBy, optional = false) {
        super(from, to);
        if (filledBy !== from && filledBy !== to) {
            throw new TypeError('An open term is filled in by its giver or its receiver.');
        }
        this._filledBy = filledBy;
        this._kinds = kinds;
        this._optional = optional;
        this.addKey('filledBy', 'kinds', 'optional');
    }
    filledBy() {
        return this._filledBy;
    }
    /** Never: "any two advances" is two open terms that read the same. */
    isSameAs() {
        return false;
    }
    kinds() {
        return this._kinds;
    }
    optional() {
        return this._optional;
    }
}
exports.OpenTerm = OpenTerm;
exports.default = OpenTerm;
//# sourceMappingURL=OpenTerm.js.map