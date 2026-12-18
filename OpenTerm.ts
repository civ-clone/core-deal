import { Term, TermType } from './Term';
import Player from '@civ-clone/core-player/Player';

/**
 * A term left to be filled in when the deal is accepted: "an advance of yours" is any `AdvanceTerm`, filled in by its
 *  receiver. `kinds` are the kinds it can be filled in with, and `filledBy` is the player who does it. With `optional`,
 *  it can be filled in with nothing, as where an ally is asked for help and gives none.
 */
export class OpenTerm extends Term {
  private _filledBy: Player;
  private _kinds: TermType[];
  private _optional: boolean;

  constructor(
    from: Player,
    to: Player,
    kinds: TermType[],
    filledBy: Player,
    optional: boolean = false
  ) {
    super(from, to);

    if (filledBy !== from && filledBy !== to) {
      throw new TypeError(
        'An open term is filled in by its giver or its receiver.'
      );
    }

    this._filledBy = filledBy;
    this._kinds = kinds;
    this._optional = optional;

    this.addKey('filledBy', 'kinds', 'optional');
  }

  filledBy(): Player {
    return this._filledBy;
  }

  /** Never: "any two advances" is two open terms that read the same. */
  isSameAs(): boolean {
    return false;
  }

  kinds(): TermType[] {
    return this._kinds;
  }

  optional(): boolean {
    return this._optional;
  }
}

export default OpenTerm;
