import DataObject from '@civ-clone/core-data-object/DataObject';
import Deal from '../Deal';
import Rule from '@civ-clone/core-rule/Rule';
import Term from '../Term';
/**
 * Whether the giver may put a term down now. It may unless a rule says no. It is asked of the term rather than its kind,
 *  as a Senate may allow war on one player and not on another.
 */
export declare class TermAvailable extends Rule<
  [term: Term, deal: Deal, putAs: DataObject | null],
  boolean
> {}
export default TermAvailable;
