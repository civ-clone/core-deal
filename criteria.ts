import { Term, TermType } from './Term';
import Criterion from '@civ-clone/core-rule/Criterion';
import Player from '@civ-clone/core-player/Player';

/** For a rule about a term (`TermValid`, `TermCarriedOut` and the like): it is of this kind. */
export const termIs = (
  kind: TermType
): Criterion<[term: Term, ...rest: any[]]> =>
  new Criterion((term: Term): boolean => term instanceof kind);

/** For `TermInRules`: this kind is the one asked about. */
export const kindIs = (kind: TermType): Criterion<[kind: TermType]> =>
  new Criterion((asked: TermType): boolean => asked === kind);

/** For `TermChoices`: this kind is the one asked for. */
export const choosing = (
  kind: TermType
): Criterion<[from: Player, to: Player, kind: TermType]> =>
  new Criterion(
    (from: Player, to: Player, asked: TermType): boolean => asked === kind
  );
