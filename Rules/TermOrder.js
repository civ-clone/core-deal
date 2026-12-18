"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TermOrder = void 0;
const Rule_1 = require("@civ-clone/core-rule/Rule");
/**
 * When in a deal a term is given: the lower, the sooner (`Order` has the usual places). The last rule to answer is the
 *  one that counts, and with none it is `Order.HandedOver`.
 */
class TermOrder extends Rule_1.default {
}
exports.TermOrder = TermOrder;
exports.default = TermOrder;
//# sourceMappingURL=TermOrder.js.map