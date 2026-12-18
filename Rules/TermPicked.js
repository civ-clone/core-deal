"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TermPicked = void 0;
const Rule_1 = require("@civ-clone/core-rule/Rule");
/**
 * What an open term is filled in with, from `choices`: whoever fills it in is asked. It may be another term of one of
 *  its kinds, such as less gold than a player has, if that could be given. The last rule to answer is the one that
 *  counts, and `null` is nothing. In a meeting, `putAs` is the proposal, and its `answering()` the answer being given.
 */
class TermPicked extends Rule_1.default {
}
exports.TermPicked = TermPicked;
exports.default = TermPicked;
//# sourceMappingURL=TermPicked.js.map