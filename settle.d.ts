import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import DataObject from '@civ-clone/core-data-object/DataObject';
import Deal from './Deal';
import Player from '@civ-clone/core-player/Player';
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
 *  filled in with. Nothing is asked of anyone and nothing changes. `putAs` is as `settle` has it.
 */
export declare const checkDeal: (
  deal: Deal,
  ruleRegistry?: RuleRegistry,
  putAs?: DataObject | null
) => DealFailure | null;
/**
 * Why `player` couldn't keep their side of `deal`, or `null` if they could: for putting one to someone who answers later,
 *  when a check of both sides would tell `player` what the other has. The other's terms are only checked for being kinds
 *  the game has, and an open term not at all. Accepting it still needs `checkDeal` or `settle`.
 *
 * The rules are asked about `player`'s terms as ever, so one that looks at whom a term is given to can still say
 *  something of them: `putAs` is how it can tell.
 */
export declare const checkSide: (
  deal: Deal,
  player: Player,
  ruleRegistry?: RuleRegistry,
  putAs?: DataObject | null
) => DealFailure | null;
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
export declare const settle: (
  deal: Deal,
  ruleRegistry?: RuleRegistry,
  putAs?: DataObject | null
) => Promise<Deal | DealFailure>;
export default settle;
