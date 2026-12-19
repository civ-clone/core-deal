"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.valueOf = exports.choicesOf = exports.inRules = void 0;
const RuleRegistry_1 = require("@civ-clone/core-rule/RuleRegistry");
const TermChoices_1 = require("./Rules/TermChoices");
const TermInRules_1 = require("./Rules/TermInRules");
const TermValue_1 = require("./Rules/TermValue");
/** Whether the game has this kind of term (`TermInRules`). */
const inRules = (kind, ruleRegistry = RuleRegistry_1.instance) => {
    const answers = ruleRegistry.process(TermInRules_1.default, kind);
    return answers.length > 0 && answers.every((answer) => answer);
};
exports.inRules = inRules;
/** The terms of a kind that `from` could give `to` (`TermChoices`), or none if the game doesn't have it. */
const choicesOf = (from, to, kind, ruleRegistry = RuleRegistry_1.instance) => (0, exports.inRules)(kind, ruleRegistry)
    ? ruleRegistry.process(TermChoices_1.default, from, to, kind).flat()
    : [];
exports.choicesOf = choicesOf;
/** What a term is worth to `player`, in gold (`TermValue`), on `deal` if it is on one. */
const valueOf = (term, player, ruleRegistry = RuleRegistry_1.instance, deal = null) => ruleRegistry
    .process(TermValue_1.default, term, player, deal)
    .reduce((total, value) => total + value, 0);
exports.valueOf = valueOf;
//# sourceMappingURL=terms.js.map