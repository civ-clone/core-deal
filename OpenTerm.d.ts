import { Term, TermType } from './Term';
import Player from '@civ-clone/core-player/Player';
/**
 * A term left to be filled in when the deal is accepted: "an advance of yours" is any `AdvanceTerm`, filled in by its
 *  receiver. `kinds` are the kinds it can be filled in with, and `filledBy` is the player who does it. With `optional`,
 *  it can be filled in with nothing, as where an ally is asked for help and gives none.
 */
export declare class OpenTerm extends Term {
  private _filledBy;
  private _kinds;
  private _optional;
  constructor(
    from: Player,
    to: Player,
    kinds: TermType[],
    filledBy: Player,
    optional?: boolean
  );
  filledBy(): Player;
  /** Never: "any two advances" is two open terms that read the same. */
  isSameAs(): boolean;
  kinds(): TermType[];
  optional(): boolean;
}
export default OpenTerm;
