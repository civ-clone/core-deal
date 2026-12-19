import Deal from '../Deal';
import Player from '@civ-clone/core-player/Player';
import Rule from '@civ-clone/core-rule/Rule';
import Term from '../Term';
/**
 * What a term is worth to a player, in gold: more than 0 to have it done, and less to be the one giving it up. Every
 *  rule's answer is added up.
 *
 * `deal` is the one it is on, or `null` where it is asked about alone: the second of two like things may be worth more,
 *  or less, than the first.
 */
export declare class TermValue extends Rule<
  [term: Term, player: Player, deal: Deal | null],
  number
> {}
export default TermValue;
