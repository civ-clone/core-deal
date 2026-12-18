import DataObject from '@civ-clone/core-data-object/DataObject';
import Deal from '../Deal';
import Rule from '@civ-clone/core-rule/Rule';
import Term from '../Term';
/**
 * Whether a term can still be given as the deal is accepted: the gold is still there, and the advance hasn't been learnt
 *  since. It can unless a rule says no.
 */
export declare class TermValid extends Rule<
  [term: Term, deal: Deal, putAs: DataObject | null],
  boolean
> {}
export default TermValid;
