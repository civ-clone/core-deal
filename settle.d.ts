import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import Deal from './Deal';
import Term from './Term';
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
export declare class DealFailure {
  readonly reason: DealFailureReason;
  readonly term: Term | null;
  constructor(reason: DealFailureReason, term?: Term | null);
}
/**
 * Why `deal` couldn't be made as it stands, or `null` if it could. An open term is checked for having something to be
 *  filled in with. Nothing is asked of anyone and nothing changes.
 */
export declare const checkDeal: (
  deal: Deal,
  ruleRegistry?: RuleRegistry
) => DealFailure | null;
/**
 * Makes `deal` ready to be carried out: checks it, has each open term filled in by whoever it names (`TermPicked`), and
 *  checks it again, as something may have changed meanwhile. Answers the deal to carry out, with every term said
 *  exactly, or why there isn't one. What an open term offers leaves out anything on the deal already.
 *
 * What the player who put the deal gives is filled in first, so whoever accepts has the first pick.
 */
export declare const settle: (
  deal: Deal,
  ruleRegistry?: RuleRegistry
) => Promise<Deal | DealFailure>;
export default settle;
