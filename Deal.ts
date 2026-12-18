import {
  DataObject,
  IDataObject,
} from '@civ-clone/core-data-object/DataObject';
import OpenTerm from './OpenTerm';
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
export class Deal extends DataObject implements IDeal {
  private _by: Player;
  private _other: Player;
  private _terms: Term[];

  constructor(by: Player, other: Player, ...terms: Term[]) {
    super();

    if (by === other) {
      throw new TypeError('A deal is between two players.');
    }

    if (new Set(terms).size !== terms.length) {
      throw new TypeError('A term goes on a deal once.');
    }

    const players = [by, other];

    terms.forEach((term) => {
      if (
        !players.includes(term.from()) ||
        !players.includes(term.to()) ||
        term.from() === term.to()
      ) {
        throw new TypeError(
          `${term.constructor.name} isn't between the deal's two players.`
        );
      }
    });

    this._by = by;
    this._other = other;
    this._terms = terms;

    this.addKey('by', 'other', 'terms');
  }

  /** The player who put it. */
  by(): Player {
    return this._by;
  }

  /** Whether any term is still to be filled in. */
  isOpen(): boolean {
    return this._terms.some((term) => term instanceof OpenTerm);
  }

  /** The player it was put to. */
  other(): Player {
    return this._other;
  }

  players(): [Player, Player] {
    return [this._by, this._other];
  }

  /**
   * Every term: those the player who put it gives first, each player's in the order they were put down. With `from`,
   *  only what that player gives.
   */
  terms(from?: Player): Term[] {
    const given = (player: Player): Term[] =>
      this._terms.filter((term) => term.from() === player);

    return from === undefined
      ? [...given(this._by), ...given(this._other)]
      : given(from);
  }
}

export default Deal;
