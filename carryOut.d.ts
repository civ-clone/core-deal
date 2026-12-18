import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import DataObject from '@civ-clone/core-data-object/DataObject';
import Deal from './Deal';
/** When each sort of term is given, the lower the sooner. There is room between them for another sort. */
export declare enum Order {
  /** A treaty between the two, so what follows is between players at peace. */
  Treaty = 1000,
  /** What one hands the other: gold, an advance, a unit, maps. */
  HandedOver = 2000,
  /** Anything to do with a third player: war on them, or ending a treaty with them. */
  ThirdPlayer = 3000,
}
/**
 * Carries out a deal, its terms one at a time in order (`TermOrder`). Among those with the same order, what the player
 *  who put the deal gives comes first, in the order it was put down. A treaty is on both players' lists, and is made
 *  once. Terms that run over time are left until last, to `DealRuns`.
 *
 * Nothing is checked here: `settle` does that, unless the rules carry out a deal nobody accepted. A rule that throws
 *  stops it there, with what went before already done. `putAs` is as `settle` has it.
 */
export declare const carryOut: (
  deal: Deal,
  ruleRegistry?: RuleRegistry,
  putAs?: DataObject | null
) => Promise<void>;
export default carryOut;
