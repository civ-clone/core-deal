import Deal from '../Deal';
import Rule from '@civ-clone/core-rule/Rule';
/**
 * What becomes of a deal's terms that run over time, such as gold each turn, once the rest has been given.
 */
export declare class DealRuns extends Rule<
  [deal: Deal],
  void | Promise<void>
> {}
export default DealRuns;
