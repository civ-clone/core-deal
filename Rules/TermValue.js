"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TermValue = void 0;
const Rule_1 = require("@civ-clone/core-rule/Rule");
/**
 * What a term is worth to a player, in gold: more than 0 to have it done, and less to be the one giving it up. Every
 *  rule's answer is added up.
 *
 * `deal` is the one it is on, or `null` where it is asked about alone: the second of two like things may be worth more,
 *  or less, than the first.
 */
class TermValue extends Rule_1.default {
}
exports.TermValue = TermValue;
exports.default = TermValue;
//# sourceMappingURL=TermValue.js.map