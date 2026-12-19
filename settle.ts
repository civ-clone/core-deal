import {
  RuleRegistry,
  instance as ruleRegistryInstance,
} from '@civ-clone/core-rule/RuleRegistry';
import { choicesOf, inRules } from './terms';
import DataObject from '@civ-clone/core-data-object/DataObject';
import Deal from './Deal';
import DealRuns from './Rules/DealRuns';
import DealValid from './Rules/DealValid';
import OpenTerm from './OpenTerm';
import Player from '@civ-clone/core-player/Player';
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

// What the checks are made with: the rules, and what the deal was put as.
type Context = { putAs: DataObject | null; ruleRegistry: RuleRegistry };

const allow = (answers: boolean[]): boolean =>
    answers.every((answer) => answer),
  // `deal` with `open` filled in, or taken off it.
  filledIn = (deal: Deal, open: OpenTerm, picked: Term | null): Deal =>
    new Deal(
      deal.by(),
      deal.other(),
      ...deal
        .terms()
        .flatMap((term) =>
          term !== open ? [term] : picked === null ? [] : [picked]
        )
    ),
  termFailure = (
    term: Term,
    deal: Deal,
    { putAs, ruleRegistry }: Context
  ): DealFailure | null => {
    if (!inRules(term.sourceClass(), ruleRegistry)) {
      return new DealFailure('not-in-rules', term);
    }

    if (!allow(ruleRegistry.process(TermAvailable, term, deal, putAs))) {
      return new DealFailure('unavailable', term);
    }

    const given = term.runs()
      ? ruleRegistry.get(DealRuns).some((rule) => rule.validate(deal, putAs))
      : ruleRegistry
          .get(TermCarriedOut)
          .some((rule) => rule.validate(term, deal, putAs));

    if (!given || !allow(ruleRegistry.process(TermValid, term, deal, putAs))) {
      return new DealFailure('invalid', term);
    }

    return null;
  },
  // Whether `picked` can fill in `open`: it is of one of its kinds, is between the same two, isn't on the deal already,
  //  and could be given. Never a treaty, as that takes both players to sign.
  fits = (
    picked: Term,
    open: OpenTerm,
    deal: Deal,
    context: Context
  ): boolean =>
    open.kinds().some((kind) => picked.constructor === kind) &&
    picked.from() === open.from() &&
    picked.to() === open.to() &&
    !picked.isTreaty() &&
    !deal.terms().some((term) => picked.isSameAs(term)) &&
    termFailure(picked, filledIn(deal, open, picked), context) === null,
  choicesFor = (open: OpenTerm, deal: Deal, context: Context): Term[] =>
    open
      .kinds()
      .flatMap((kind) =>
        choicesOf(open.from(), open.to(), kind, context.ruleRegistry)
      )
      .filter((choice) => fits(choice, open, deal, context)),
  // What is wrong with how it is written down, whatever anyone has.
  shapeFailure = (deal: Deal): DealFailure | null => {
    const terms = deal.terms(),
      repeated = terms.find((term, index) =>
        terms.slice(0, index).some((earlier) => term.isSameAs(earlier))
      );

    if (repeated !== undefined) {
      return new DealFailure('repeated', repeated);
    }

    const treaties = terms.filter((term) => term.isTreaty()),
      [treaty, countersigned] = treaties;

    return treaty !== undefined &&
      (treaties.length !== 2 ||
        treaty.constructor !== countersigned.constructor ||
        treaty.from() === countersigned.from())
      ? new DealFailure('treaty', treaty)
      : null;
  },
  togetherFailure = (
    deal: Deal,
    { putAs, ruleRegistry }: Context
  ): DealFailure | null =>
    allow(ruleRegistry.process(DealValid, deal, putAs))
      ? null
      : new DealFailure('together'),
  dealFailure = (deal: Deal, context: Context): DealFailure | null => {
    const terms = deal.terms();

    for (const term of terms) {
      const failure =
        term instanceof OpenTerm
          ? term.optional() || choicesFor(term, deal, context).length > 0
            ? null
            : new DealFailure('nothing-to-pick', term)
          : termFailure(term, deal, context);

      if (failure !== null) {
        return failure;
      }
    }

    return shapeFailure(deal) ?? togetherFailure(deal, context);
  };

/**
 * Why `deal` couldn't be made as it stands, or `null` if it could. An open term is checked for having something to be
 *  filled in with. Nothing is asked of anyone and nothing changes. `putAs` is as `settle` has it.
 */
export const checkDeal = (
  deal: Deal,
  ruleRegistry: RuleRegistry = ruleRegistryInstance,
  putAs: DataObject | null = null
): DealFailure | null => dealFailure(deal, { putAs, ruleRegistry });

/**
 * Why `player` couldn't keep their side of `deal`, or `null` if they could: for putting one to someone who answers later,
 *  when a check of both sides would tell `player` what the other has. The other's terms are only checked for being kinds
 *  the game has, and an open term not at all. Accepting it still needs `checkDeal` or `settle`.
 *
 * The rules are asked about `player`'s terms as ever, so one that looks at whom a term is given to can still say
 *  something of them: `putAs` is how it can tell.
 */
export const checkSide = (
  deal: Deal,
  player: Player,
  ruleRegistry: RuleRegistry = ruleRegistryInstance,
  putAs: DataObject | null = null
): DealFailure | null => {
  const context = { putAs, ruleRegistry },
    closed = deal.terms().filter((term) => !(term instanceof OpenTerm)),
    unknown = closed.find((term) => !inRules(term.sourceClass(), ruleRegistry));

  if (unknown !== undefined) {
    return new DealFailure('not-in-rules', unknown);
  }

  for (const term of closed) {
    const failure =
      term.from() === player ? termFailure(term, deal, context) : null;

    if (failure !== null) {
      return failure;
    }
  }

  return (
    shapeFailure(deal) ??
    togetherFailure(
      new Deal(
        deal.by(),
        deal.other(),
        ...closed.filter((term) => term.from() === player || term.isTreaty())
      ),
      context
    )
  );
};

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
export const settle = async (
  deal: Deal,
  ruleRegistry: RuleRegistry = ruleRegistryInstance,
  putAs: DataObject | null = null
): Promise<Deal | DealFailure> => {
  const context = { putAs, ruleRegistry },
    failure = dealFailure(deal, context);

  if (failure !== null || !deal.isOpen()) {
    return failure ?? deal;
  }

  let settled = deal;

  for (const open of deal.terms()) {
    if (!(open instanceof OpenTerm)) {
      continue;
    }

    const choices = choicesFor(open, settled, context);

    if (choices.length === 0 && !open.optional()) {
      return new DealFailure('nothing-to-pick', open);
    }

    const answers =
        choices.length > 0
          ? await Promise.all(
              ruleRegistry.process(TermPicked, open, choices, settled, putAs)
            )
          : [],
      picked = answers[answers.length - 1] ?? null;

    if (
      picked === null ? !open.optional() : !fits(picked, open, settled, context)
    ) {
      return new DealFailure('not-picked', open);
    }

    settled = filledIn(settled, open, picked);
  }

  return dealFailure(settled, context) ?? settled;
};

export default settle;
