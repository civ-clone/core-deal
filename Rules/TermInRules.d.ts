import Rule from '@civ-clone/core-rule/Rule';
import { TermType } from '../Term';
/**
 * Whether a game has a kind of term at all. Civilization has no ceasefire. It does if a rule says so and none says it
 *  doesn't.
 */
export declare class TermInRules extends Rule<[kind: TermType], boolean> {}
export default TermInRules;
