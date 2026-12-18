import Deal from '../Deal';
import Rule from '@civ-clone/core-rule/Rule';
/**
 * Whether a deal's terms can go together: what gold a player gives in all is no more than they have. They can unless a
 *  rule says no.
 */
export declare class DealValid extends Rule<[deal: Deal], boolean> {}
export default DealValid;
