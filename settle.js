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
const allow = (answers) => answers.every((answer) => answer), 
// `deal` with `open` filled in, or taken off it.
filledIn = (deal, open, picked) => new Deal_1.default(deal.by(), deal.other(), ...deal
    .terms()
    .flatMap((term) => term !== open ? [term] : picked === null ? [] : [picked])), termFailure = (term, deal, { putAs, ruleRegistry }) => {
    if (!(0, terms_1.inRules)(term.sourceClass(), ruleRegistry)) {
        return new DealFailure('not-in-rules', term);
    }
    if (!allow(ruleRegistry.process(TermAvailable_1.default, term, deal, putAs))) {
        return new DealFailure('unavailable', term);
    }
    const given = term.runs()
        ? ruleRegistry.get(DealRuns_1.default).some((rule) => rule.validate(deal, putAs))
        : ruleRegistry
            .get(TermCarriedOut_1.default)
            .some((rule) => rule.validate(term, deal, putAs));
    if (!given || !allow(ruleRegistry.process(TermValid_1.default, term, deal, putAs))) {
        return new DealFailure('invalid', term);
    }
    return null;
}, 
// Whether `picked` can fill in `open`: it is of one of its kinds, is between the same two, isn't on the deal already,
//  and could be given. Never a treaty, as that takes both players to sign.
fits = (picked, open, deal, context) => open.kinds().some((kind) => picked.constructor === kind) &&
    picked.from() === open.from() &&
    picked.to() === open.to() &&
    !picked.isTreaty() &&
    !deal.terms().some((term) => picked.isSameAs(term)) &&
    termFailure(picked, filledIn(deal, open, picked), context) === null, choicesFor = (open, deal, context) => open
    .kinds()
    .flatMap((kind) => (0, terms_1.choicesOf)(open.from(), open.to(), kind, context.ruleRegistry))
    .filter((choice) => fits(choice, open, deal, context)), dealFailure = (deal, context) => {
    const terms = deal.terms();
    for (const term of terms) {
        const failure = term instanceof OpenTerm_1.default
            ? term.optional() || choicesFor(term, deal, context).length > 0
                ? null
                : new DealFailure('nothing-to-pick', term)
            : termFailure(term, deal, context);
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
    return allow(context.ruleRegistry.process(DealValid_1.default, deal, context.putAs))
        ? null
        : new DealFailure('together');
};
/**
 * Why `deal` couldn't be made as it stands, or `null` if it could. An open term is checked for having something to be
 *  filled in with. Nothing is asked of anyone and nothing changes. `putAs` is as `settle` has it.
 */
const checkDeal = (deal, ruleRegistry = RuleRegistry_1.instance, putAs = null) => dealFailure(deal, { putAs, ruleRegistry });
exports.checkDeal = checkDeal;
/**
 * Makes `deal` ready to be carried out: checks it, has each open term filled in by whoever it names (`TermPicked`), and
 *  checks it again, as something may have changed meanwhile. Answers the deal to carry out, with every term said
 *  exactly, or why there isn't one. What an open term offers leaves out anything on the deal already.
 *
 * What the player who put the deal gives is filled in first. So where each fills in what they get, as when exchanging
 *  knowledge, the player it was put to picks first.
 *
 * `putAs` is what the deal was put as, for the rules to tell one sort from another: in a meeting, the proposal.
 */
const settle = async (deal, ruleRegistry = RuleRegistry_1.instance, putAs = null) => {
    var _a, _b;
    const context = { putAs, ruleRegistry }, failure = dealFailure(deal, context);
    if (failure !== null || !deal.isOpen()) {
        return failure !== null && failure !== void 0 ? failure : deal;
    }
    let settled = deal;
    for (const open of deal.terms()) {
        if (!(open instanceof OpenTerm_1.default)) {
            continue;
        }
        const choices = choicesFor(open, settled, context);
        if (choices.length === 0 && !open.optional()) {
            return new DealFailure('nothing-to-pick', open);
        }
        const answers = choices.length > 0
            ? await Promise.all(ruleRegistry.process(TermPicked_1.default, open, choices, settled, putAs))
            : [], picked = (_a = answers[answers.length - 1]) !== null && _a !== void 0 ? _a : null;
        if (picked === null ? !open.optional() : !fits(picked, open, settled, context)) {
            return new DealFailure('not-picked', open);
        }
        settled = filledIn(settled, open, picked);
    }
    return (_b = dealFailure(settled, context)) !== null && _b !== void 0 ? _b : settled;
};
exports.settle = settle;
exports.default = exports.settle;
//# sourceMappingURL=settle.js.map