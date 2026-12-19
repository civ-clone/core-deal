import {
  RuleRegistry,
  instance as ruleRegistryInstance,
} from '@civ-clone/core-rule/RuleRegistry';
import { Term, TermType } from './Term';
import Deal from './Deal';
import Player from '@civ-clone/core-player/Player';
import TermChoices from './Rules/TermChoices';
import TermInRules from './Rules/TermInRules';
import TermValue from './Rules/TermValue';

/** Whether the game has this kind of term (`TermInRules`). */
export const inRules = (
  kind: TermType,
  ruleRegistry: RuleRegistry = ruleRegistryInstance
): boolean => {
  const answers = ruleRegistry.process(TermInRules, kind);

  return answers.length > 0 && answers.every((answer) => answer);
};

/** The terms of a kind that `from` could give `to` (`TermChoices`), or none if the game doesn't have it. */
export const choicesOf = (
  from: Player,
  to: Player,
  kind: TermType,
  ruleRegistry: RuleRegistry = ruleRegistryInstance
): Term[] =>
  inRules(kind, ruleRegistry)
    ? ruleRegistry.process(TermChoices, from, to, kind).flat()
    : [];

/** What a term is worth to `player`, in gold (`TermValue`), on `deal` if it is on one. */
export const valueOf = (
  term: Term,
  player: Player,
  ruleRegistry: RuleRegistry = ruleRegistryInstance,
  deal: Deal | null = null
): number =>
  ruleRegistry
    .process(TermValue, term, player, deal)
    .reduce((total, value) => total + value, 0);
