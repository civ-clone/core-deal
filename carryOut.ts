import {
  RuleRegistry,
  instance as ruleRegistryInstance,
} from '@civ-clone/core-rule/RuleRegistry';
import DataObject from '@civ-clone/core-data-object/DataObject';
import Deal from './Deal';
import DealRuns from './Rules/DealRuns';
import Term from './Term';
import TermCarriedOut from './Rules/TermCarriedOut';
import TermOrder from './Rules/TermOrder';

/** When each sort of term is given, the lower the sooner. There is room between them for another sort. */
export enum Order {
  /** A treaty between the two, so what follows is between players at peace. */
  Treaty = 1000,
  /** What one hands the other: gold, an advance, a unit, maps. */
  HandedOver = 2000,
  /** Anything to do with a third player: war on them, or ending a treaty with them. */
  ThirdPlayer = 3000,
}

const orderOf = (
  term: Term,
  deal: Deal,
  ruleRegistry: RuleRegistry,
  putAs: DataObject | null
): number => {
  const answers = ruleRegistry.process(TermOrder, term, deal, putAs);

  return answers[answers.length - 1] ?? Order.HandedOver;
};

/**
 * Carries out a deal, its terms one at a time in order (`TermOrder`). Among those with the same order, what the player
 *  who put the deal gives comes first, in the order it was put down. A treaty is on both players' lists, and is made
 *  once. Terms that run over time are left until last, to `DealRuns`.
 *
 * Nothing is checked here: `settle` does that, unless the rules carry out a deal nobody accepted. A rule that throws
 *  stops it there, with what went before already done. `putAs` is as `settle` has it.
 */
export const carryOut = async (
  deal: Deal,
  ruleRegistry: RuleRegistry = ruleRegistryInstance,
  putAs: DataObject | null = null
): Promise<void> => {
  if (deal.isOpen()) {
    throw new TypeError("A deal with a term still open can't be carried out.");
  }

  const terms = deal
    .terms()
    .filter(
      (term, index, all) =>
        !term.runs() &&
        !(
          term.isTreaty() &&
          all.slice(0, index).some((earlier) => earlier.isTreaty())
        )
    )
    .map((term): [number, Term] => [
      orderOf(term, deal, ruleRegistry, putAs),
      term,
    ])
    // Stable, so those with the same order stay as `terms()` has them.
    .sort(([a], [b]) => a - b);

  for (const [, term] of terms) {
    await Promise.all(ruleRegistry.process(TermCarriedOut, term, deal, putAs));
  }

  if (deal.terms().some((term) => term.runs())) {
    await Promise.all(ruleRegistry.process(DealRuns, deal, putAs));
  }
};

export default carryOut;
