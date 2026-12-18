import Player from '@civ-clone/core-player/Player';
import Rule from '@civ-clone/core-rule/Rule';
import { Term, TermType } from '../Term';
/**
 * The terms of a kind that `from` could give `to`, such as each advance they know that the other lacks. Every rule's
 *  choices are offered.
 */
export declare class TermChoices extends Rule<
  [from: Player, to: Player, kind: TermType],
  Term[]
> {}
export default TermChoices;
