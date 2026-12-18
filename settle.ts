import {
  RuleRegistry,
  instance as ruleRegistryInstance,
} from '@civ-clone/core-rule/RuleRegistry';
import { choicesOf, inRules } from './terms';
import Deal from './Deal';
import DealRuns from './Rules/DealRuns';
import DealValid from './Rules/DealValid';
import OpenTerm from './OpenTerm';
import Term from './Term';
import TermAvailable from './Rules/TermAvailable';
import TermCarriedOut from './Rules/TermCarriedOut';
import TermPicked from './Rules/TermPicked';
import TermValid from './Rules/TermValid';

/**
 * Why a deal can't be made:
 *
 * - `not-in-rules`: the game has no such kind of term;
 * - `unavailable`: its giver may not put it down (`TermAvailable`);
 * - `invalid`: it can't be given now (`TermValid`), or nothing would give it;
 * - `nothing-to-pick`: an open term has nothing it could be filled in with;
 * - `not-picked`: whoever was to fill it in didn't;
 * - `treaty`: a treaty isn't on both players' lists, or there is more than one;
 * - `repeated`: the same thing is given twice;
 * - `together`: the terms can't go together (`DealValid`).
 */
export type DealFailureReason =
  | 'invalid'
  | 'not-in-rules'
  | 'not-picked'
  | 'nothing-to-pick'
  | 'repeated'
  | 'together'
  | 'treaty'
  | 'unavailable';

/** A deal that can't be made, and the term it failed on, if it was one. */
export class DealFailure {
  readonly reason: DealFailureReason;
  readonly term: Term | null;

  constructor(reason: DealFailureReason, term: Term | null = null) {
    this.reason = reason;
    this.term = term;
  }
}

const allow = (answers: boolean[]): boolean =>
    answers.every((answer) => answer),
  termFailure = (
    term: Term,
    deal: Deal,
    ruleRegistry: RuleRegistry
  ): DealFailure | null => {
    if (!inRules(term.sourceClass(), ruleRegistry)) {
      return new DealFailure('not-in-rules', term);
    }

    if (!allow(ruleRegistry.process(TermAvailable, term, deal))) {
      return new DealFailure('unavailable', term);
    }

    const given = term.runs()
      ? ruleRegistry.get(DealRuns).some((rule) => rule.validate(deal))
      : ruleRegistry
          .get(TermCarriedOut)
          .some((rule) => rule.validate(term, deal));

    if (!given || !allow(ruleRegistry.process(TermValid, term, deal))) {
      return new DealFailure('invalid', term);
    }

    return null;
  },
  // What an open term could be filled in with: each choice that could be put down now and isn't on the deal already.
  choicesFor = (
    open: OpenTerm,
    deal: Deal,
    ruleRegistry: RuleRegistry
  ): Term[] =>
    open
      .kinds()
      .flatMap((kind) => choicesOf(open.from(), open.to(), kind, ruleRegistry))
      .filter(
        (choice) =>
          !deal.terms().some((term) => choice.isSameAs(term)) &&
          termFailure(choice, deal, ruleRegistry) === null
      ),
  dealFailure = (
    deal: Deal,
    ruleRegistry: RuleRegistry
  ): DealFailure | null => {
    const terms = deal.terms();

    for (const term of terms) {
      const failure =
        term instanceof OpenTerm
          ? term.optional() || choicesFor(term, deal, ruleRegistry).length > 0
            ? null
            : new DealFailure('nothing-to-pick', term)
          : termFailure(term, deal, ruleRegistry);

      if (failure !== null) {
        return failure;
      }
    }

    const repeated = terms.find((term, index) =>
      terms.slice(0, index).some((earlier) => term.isSameAs(earlier))
    );

    if (repeated !== undefined) {
      return new DealFailure('repeated', repeated);
    }

    const treaties = terms.filter((term) => term.isTreaty()),
      [treaty, countersigned] = treaties;

    if (
      treaty !== undefined &&
      (treaties.length !== 2 ||
        treaty.constructor !== countersigned.constructor ||
        treaty.from() === countersigned.from())
    ) {
      return new DealFailure('treaty', treaty);
    }

    return allow(ruleRegistry.process(DealValid, deal))
      ? null
      : new DealFailure('together');
  };

/**
 * Why `deal` couldn't be made as it stands, or `null` if it could. An open term is checked for having something to be
 *  filled in with. Nothing is asked of anyone and nothing changes.
 */
export const checkDeal = (
  deal: Deal,
  ruleRegistry: RuleRegistry = ruleRegistryInstance
): DealFailure | null => dealFailure(deal, ruleRegistry);

/**
 * Makes `deal` ready to be carried out: checks it, has each open term filled in by whoever it names (`TermPicked`), and
 *  checks it again, as something may have changed meanwhile. Answers the deal to carry out, with every term said
 *  exactly, or why there isn't one. What an open term offers leaves out anything on the deal already.
 *
 * What the player who put the deal gives is filled in first, so whoever accepts has the first pick.
 */
export const settle = async (
  deal: Deal,
  ruleRegistry: RuleRegistry = ruleRegistryInstance
): Promise<Deal | DealFailure> => {
  const failure = dealFailure(deal, ruleRegistry);

  if (failure !== null || !deal.isOpen()) {
    return failure ?? deal;
  }

  let settled = deal;

  for (const term of deal.terms()) {
    if (!(term instanceof OpenTerm)) {
      continue;
    }

    const choices = choicesFor(term, settled, ruleRegistry),
      answers =
        choices.length > 0
          ? await Promise.all(
              ruleRegistry.process(TermPicked, term, choices, settled)
            )
          : [],
      picked = answers[answers.length - 1] ?? null;

    if (picked === null ? !term.optional() : !choices.includes(picked)) {
      return new DealFailure(
        choices.length > 0 ? 'not-picked' : 'nothing-to-pick',
        term
      );
    }

    settled = new Deal(
      deal.by(),
      deal.other(),
      ...settled
        .terms()
        .flatMap((other) =>
          other !== term ? [other] : picked === null ? [] : [picked]
        )
    );
  }

  return dealFailure(settled, ruleRegistry) ?? settled;
};

export default settle;
