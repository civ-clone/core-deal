import {
  DataObject,
  IDataObject,
} from '@civ-clone/core-data-object/DataObject';
import Player from '@civ-clone/core-player/Player';

/** A kind of term: a class extending `Term`. Not `typeof Term`, as each kind's constructor takes what it needs. */
export type TermType<T extends Term = Term> = new (...args: any[]) => T;

export interface ITerm extends IDataObject {
  from(): Player;
  isSameAs(other: Term): boolean;
  isTreaty(): boolean;
  runs(): boolean;
  to(): Player;
}

/**
 * One thing a player gives another as part of a `Deal`. Each kind is a class extending this one, holding what is given,
 *  and the rules in `Rules` say when it may be put down and what giving it does. Its name ends in `Term`, so it can't
 *  clash with what it gives.
 */
export class Term extends DataObject implements ITerm {
  private _from: Player;
  private _to: Player;

  constructor(from: Player, to: Player) {
    super();

    this._from = from;
    this._to = to;

    this.addKey('from', 'to');
  }

  /** The player who gives it. */
  from(): Player {
    return this._from;
  }

  /** The player it is given to. */
  to(): Player {
    return this._to;
  }

  /**
   * Whether `other` gives the same thing, so a deal with one can't take the other. A kind that can be on a deal more
   *  than once, such as an advance, also compares what is given.
   */
  isSameAs(other: Term): boolean {
    return (
      other.constructor === this.constructor &&
      other.from() === this._from &&
      other.to() === this._to
    );
  }

  /**
   * Whether it is a treaty between the two, such as peace. Both sign a treaty, so it goes on both players' lists, and a
   *  deal has one treaty at most. It is carried out once for the two of them.
   */
  isTreaty(): boolean {
    return false;
  }

  /** Whether it runs over time, such as gold each turn, rather than being given as the deal is made. */
  runs(): boolean {
    return false;
  }
}

export default Term;
