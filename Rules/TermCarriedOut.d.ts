import DataObject from '@civ-clone/core-data-object/DataObject';
import Deal from '../Deal';
import Rule from '@civ-clone/core-rule/Rule';
import Term from '../Term';
/**
 * Gives a term. Its criteria should say only which terms it is for, as `settle` takes a term that no rule is for as one
 *  that can't be given: whether it can be given now is `TermValid`'s. It isn't asked of terms that run over time, which
 *  are `DealRuns`'.
 */
export declare class TermCarriedOut extends Rule<
  [term: Term, deal: Deal, putAs: DataObject | null],
  void | Promise<void>
> {}
export default TermCarriedOut;
