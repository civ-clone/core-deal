import DataObject from '@civ-clone/core-data-object/DataObject';
import Deal from '../Deal';
import Rule from '@civ-clone/core-rule/Rule';
import Term from '../Term';
/**
 * When in a deal a term is given: the lower, the sooner (`Order` has the usual places). The last rule to answer is the
 *  one that counts, and with none it is `Order.HandedOver`.
 */
export declare class TermOrder extends Rule<
  [term: Term, deal: Deal, putAs: DataObject | null],
  number
> {}
export default TermOrder;
