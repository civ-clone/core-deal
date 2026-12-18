import DataObject from '@civ-clone/core-data-object/DataObject';
import Deal from '../Deal';
import OpenTerm from '../OpenTerm';
import Rule from '@civ-clone/core-rule/Rule';
import Term from '../Term';
/**
 * What an open term is filled in with, from `choices`: whoever fills it in is asked. It may be another term of one of
 *  its kinds, such as less gold than a player has, if that could be given. The last rule to answer is the one that
 *  counts, and `null` is nothing. In a meeting, `putAs` is the proposal, and its `answering()` the answer being given.
 */
export declare class TermPicked extends Rule<
  [term: OpenTerm, choices: Term[], deal: Deal, putAs: DataObject | null],
  Term | null | Promise<Term | null>
> {}
export default TermPicked;
