"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.carryOut = exports.Order = void 0;
const RuleRegistry_1 = require("@civ-clone/core-rule/RuleRegistry");
const DealRuns_1 = require("./Rules/DealRuns");
const TermCarriedOut_1 = require("./Rules/TermCarriedOut");
const TermOrder_1 = require("./Rules/TermOrder");
/** When each sort of term is given, the lower the sooner. There is room between them for another sort. */
var Order;
(function (Order) {
    /** A treaty between the two, so what follows is between players at peace. */
    Order[Order["Treaty"] = 1000] = "Treaty";
    /** What one hands the other: gold, an advance, a unit, maps. */
    Order[Order["HandedOver"] = 2000] = "HandedOver";
    /** Anything to do with a third player: war on them, or ending a treaty with them. */
    Order[Order["ThirdPlayer"] = 3000] = "ThirdPlayer";
})(Order = exports.Order || (exports.Order = {}));
const orderOf = (term, deal, ruleRegistry, putAs) => {
    var _a;
    const answers = ruleRegistry.process(TermOrder_1.default, term, deal, putAs);
    return (_a = answers[answers.length - 1]) !== null && _a !== void 0 ? _a : Order.HandedOver;
};
/**
 * Carries out a deal, its terms one at a time in order (`TermOrder`). Among those with the same order, what the player
 *  who put the deal gives comes first, in the order it was put down. A treaty is on both players' lists, and is made
 *  once. Terms that run over time are left until last, to `DealRuns`.
 *
 * Nothing is checked here: `settle` does that, unless the rules carry out a deal nobody accepted. A rule that throws
 *  stops it there, with what went before already done. `putAs` is as `settle` has it.
 */
const carryOut = async (deal, ruleRegistry = RuleRegistry_1.instance, putAs = null) => {
    if (deal.isOpen()) {
        throw new TypeError("A deal with a term still open can't be carried out.");
    }
    const terms = deal
        .terms()
        .filter((term, index, all) => !term.runs() &&
        !(term.isTreaty() &&
            all.slice(0, index).some((earlier) => earlier.isTreaty())))
        .map((term) => [
        orderOf(term, deal, ruleRegistry, putAs),
        term,
    ])
        // Stable, so those with the same order stay as `terms()` has them.
        .sort(([a], [b]) => a - b);
    for (const [, term] of terms) {
        await Promise.all(ruleRegistry.process(TermCarriedOut_1.default, term, deal, putAs));
    }
    if (deal.terms().some((term) => term.runs())) {
        await Promise.all(ruleRegistry.process(DealRuns_1.default, deal, putAs));
    }
};
exports.carryOut = carryOut;
exports.default = exports.carryOut;
//# sourceMappingURL=carryOut.js.map