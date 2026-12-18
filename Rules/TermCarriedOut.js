"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TermCarriedOut = void 0;
const Rule_1 = require("@civ-clone/core-rule/Rule");
/**
 * Gives a term. Its criteria should say only which terms it is for, as `settle` takes a term that no rule is for as one
 *  that can't be given: whether it can be given now is `TermValid`'s. It isn't asked of terms that run over time, which
 *  are `DealRuns`'.
 */
class TermCarriedOut extends Rule_1.default {
}
exports.TermCarriedOut = TermCarriedOut;
exports.default = TermCarriedOut;
//# sourceMappingURL=TermCarriedOut.js.map