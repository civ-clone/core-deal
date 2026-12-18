import Player from '@civ-clone/core-player/Player';
import Rule from '@civ-clone/core-rule/Rule';
import Term from '../Term';
/**
 * What a term is worth to a player, in gold: more than 0 to have it done, and less to be the one giving it up. Every
 *  rule's answer is added up.
 */
export declare class TermValue extends Rule<
  [term: Term, player: Player],
  number
> {}
export default TermValue;
