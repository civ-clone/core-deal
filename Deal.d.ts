import {
  DataObject,
  IDataObject,
} from '@civ-clone/core-data-object/DataObject';
import Player from '@civ-clone/core-player/Player';
import Term from './Term';
export interface IDeal extends IDataObject {
  by(): Player;
  isOpen(): boolean;
  other(): Player;
  players(): [Player, Player];
  terms(from?: Player): Term[];
}
/**
 * What each of two players gives the other, made or not as a whole. Either may give nothing, so a gift and a demand are
 *  deals too. A deal isn't changed once made: one that is filled in or answered differently is another deal.
 */
export declare class Deal extends DataObject implements IDeal {
  private _by;
  private _other;
  private _terms;
  constructor(by: Player, other: Player, ...terms: Term[]);
  /** The player who put it. */
  by(): Player;
  /** Whether any term is still to be filled in. */
  isOpen(): boolean;
  /** The player it was put to. */
  other(): Player;
  players(): [Player, Player];
  /**
   * Every term: those the player who put it gives first, each player's in the order they were put down. With `from`,
   *  only what that player gives.
   */
  terms(from?: Player): Term[];
}
export default Deal;
