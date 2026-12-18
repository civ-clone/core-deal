"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.settle = exports.checkDeal = exports.DealFailure = void 0;
const RuleRegistry_1 = require("@civ-clone/core-rule/RuleRegistry");
const terms_1 = require("./terms");
const Deal_1 = require("./Deal");
const DealRuns_1 = require("./Rules/DealRuns");
const DealValid_1 = require("./Rules/DealValid");
const OpenTerm_1 = require("./OpenTerm");
const TermAvailable_1 = require("./Rules/TermAvailable");
const TermCarriedOut_1 = require("./Rules/TermCarriedOut");
const TermPicked_1 = require("./Rules/TermPicked");
const TermValid_1 = require("./Rules/TermValid");
/** A deal that can't be made, and the term it failed on, if it was one. */
class DealFailure {
    constructor(reason, term = null) {
        this.reason = reason;
        this.term = term;
    }
}
exports.DealFailure = DealFailure;
const allow = (answers) => answers.every((answer) => answer), termFailure = (term, deal, ruleRegistry) => {
    if (!(0, terms_1.inRules)(term.sourceClass(), ruleRegistry)) {
        return new DealFailure('not-in-rules', term);
    }
    if (!allow(ruleRegistry.process(TermAvailable_1.default, term, deal))) {
        return new DealFailure('unavailable', term);
    }
    const given = term.runs()
        ? ruleRegistry.get(DealRuns_1.default).some((rule) => rule.validate(deal))
        : ruleRegistry
            .get(TermCarriedOut_1.default)
            .some((rule) => rule.validate(term, deal));
    if (!given || !allow(ruleRegistry.process(TermValid_1.default, term, deal))) {
        return new DealFailure('invalid', term);
    }
    return null;
}, 
// What an open term could be filled in with: each choice that could be put down now and isn't on the deal already.
choicesFor = (open, deal, ruleRegistry) => open
    .kinds()
    .flatMap((kind) => (0, terms_1.choicesOf)(open.from(), open.to(), kind, ruleRegistry))
    .filter((choice) => !deal.terms().some((term) => choice.isSameAs(term)) &&
    termFailure(choice, deal, ruleRegistry) === null), dealFailure = (deal, ruleRegistry) => {
    const terms = deal.terms();
    for (const term of terms) {
        const failure = term instanceof OpenTerm_1.default
            ? term.optional() || choicesFor(term, deal, ruleRegistry).length > 0
                ? null
                : new DealFailure('nothing-to-pick', term)
            : termFailure(term, deal, ruleRegistry);
        if (failure !== null) {
            return failure;
        }
    }
    const repeated = terms.find((term, index) => terms.slice(0, index).some((earlier) => term.isSameAs(earlier)));
    if (repeated !== undefined) {
        return new DealFailure('repeated', repeated);
    }
    const treaties = terms.filter((term) => term.isTreaty()), [treaty, countersigned] = treaties;
    if (treaty !== undefined &&
        (treaties.length !== 2 ||
            treaty.constructor !== countersigned.constructor ||
            treaty.from() === countersigned.from())) {
        return new DealFailure('treaty', treaty);
    }
    return allow(ruleRegistry.process(DealValid_1.default, deal))
        ? null
        : new DealFailure('together');
};
/**
 * Why `deal` couldn't be made as it stands, or `null` if it could. An open term is checked for having something to be
 *  filled in with. Nothing is asked of anyone and nothing changes.
 */
const checkDeal = (deal, ruleRegistry = RuleRegistry_1.instance) => dealFailure(deal, ruleRegistry);
exports.checkDeal = checkDeal;
/**
 * Makes `deal` ready to be carried out: checks it, has each open term filled in by whoever it names (`TermPicked`), and
 *  checks it again, as something may have changed meanwhile. Answers the deal to carry out, with every term said
 *  exactly, or why there isn't one. What an open term offers leaves out anything on the deal already.
 *
 * What the player who put the deal gives is filled in first, so whoever accepts has the first pick.
 */
const settle = async (deal, ruleRegistry = RuleRegistry_1.instance) => {
    var _a, _b;
    const failure = dealFailure(deal, ruleRegistry);
    if (failure !== null || !deal.isOpen()) {
        return failure !== null && failure !== void 0 ? failure : deal;
    }
    let settled = deal;
    for (const term of deal.terms()) {
        if (!(term instanceof OpenTerm_1.default)) {
            continue;
        }
        const choices = choicesFor(term, settled, ruleRegistry), answers = choices.length > 0
            ? await Promise.all(ruleRegistry.process(TermPicked_1.default, term, choices, settled))
            : [], picked = (_a = answers[answers.length - 1]) !== null && _a !== void 0 ? _a : null;
        if (picked === null ? !term.optional() : !choices.includes(picked)) {
            return new DealFailure(choices.length > 0 ? 'not-picked' : 'nothing-to-pick', term);
        }
        settled = new Deal_1.default(deal.by(), deal.other(), ...settled
            .terms()
            .flatMap((other) => other !== term ? [other] : picked === null ? [] : [picked]));
    }
    return (_b = dealFailure(settled, ruleRegistry)) !== null && _b !== void 0 ? _b : settled;
};
exports.settle = settle;
exports.default = exports.settle;
//# sourceMappingURL=settle.js.map