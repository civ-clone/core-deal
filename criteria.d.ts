import { Term, TermType } from './Term';
import Criterion from '@civ-clone/core-rule/Criterion';
import Player from '@civ-clone/core-player/Player';
/** For a rule about a term (`TermValid`, `TermCarriedOut` and the like): it is of this kind. */
export declare const termIs: (
  kind: TermType
) => Criterion<[term: Term, ...rest: any[]]>;
/** For `TermInRules`: this kind is the one asked about. */
export declare const kindIs: (
  kind: TermType
) => Criterion<[kind: TermType<Term>]>;
/** For `TermChoices`: this kind is the one asked for. */
export declare const choosing: (
  kind: TermType
) => Criterion<[from: Player, to: Player, kind: TermType<Term>]>;
