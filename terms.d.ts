import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import { Term, TermType } from './Term';
import Deal from './Deal';
import Player from '@civ-clone/core-player/Player';
/** Whether the game has this kind of term (`TermInRules`). */
export declare const inRules: (
  kind: TermType,
  ruleRegistry?: RuleRegistry
) => boolean;
/** The terms of a kind that `from` could give `to` (`TermChoices`), or none if the game doesn't have it. */
export declare const choicesOf: (
  from: Player,
  to: Player,
  kind: TermType,
  ruleRegistry?: RuleRegistry
) => Term[];
/** What a term is worth to `player`, in gold (`TermValue`), on `deal` if it is on one. */
export declare const valueOf: (
  term: Term,
  player: Player,
  ruleRegistry?: RuleRegistry,
  deal?: Deal | null
) => number;
