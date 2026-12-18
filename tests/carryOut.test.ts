import { CoinsTerm, RentTerm, SecretTerm, TruceTerm, game } from './lib/kinds';
import { Order, carryOut } from '../carryOut';
import Deal from '../Deal';
import DealRuns from '../Rules/DealRuns';
import Effect from '@civ-clone/core-rule/Effect';
import OpenTerm from '../OpenTerm';
import RuleRegistry from '@civ-clone/core-rule/RuleRegistry';
import { TermType } from '../Term';
import TermCarriedOut from '../Rules/TermCarriedOut';
import TermOrder from '../Rules/TermOrder';
import { termIs } from '../criteria';
import { expect } from 'chai';

const order = (ruleRegistry: RuleRegistry, kind: TermType, at: number) =>
  ruleRegistry.register(
    new TermOrder(termIs(kind), new Effect((): number => at))
  );

describe('carryOut', (): void => {
  it('gives each term in order, the one who put the deal first, and what runs last', async (): Promise<void> => {
    const { a, b, log, ruleRegistry } = game(
      CoinsTerm,
      RentTerm,
      SecretTerm,
      TruceTerm
    );

    order(ruleRegistry, TruceTerm, Order.Treaty);
    order(ruleRegistry, CoinsTerm, Order.ThirdPlayer);
    ruleRegistry.register(
      new DealRuns(new Effect((): unknown => log.push('runs')))
    );

    await carryOut(
      new Deal(
        a,
        b,
        new RentTerm(a, b),
        new CoinsTerm(b, a, 1),
        new SecretTerm(b, a, 'fire'),
        new CoinsTerm(a, b, 1),
        new SecretTerm(a, b, 'iron'),
        new TruceTerm(b, a),
        new TruceTerm(a, b),
        new RentTerm(b, a)
      ),
      ruleRegistry
    );

    // The truce, signed by both, is made once; so are what runs, together.
    expect(log).eql([
      'a TruceTerm',
      'a SecretTerm',
      'b SecretTerm',
      'a CoinsTerm',
      'b CoinsTerm',
      'runs',
    ]);
  });

  it('takes the last rule’s word for when a term is given, so a rule set can move it', async (): Promise<void> => {
    const { a, b, log, ruleRegistry } = game(SecretTerm, TruceTerm);

    order(ruleRegistry, TruceTerm, Order.Treaty);
    order(ruleRegistry, TruceTerm, Order.ThirdPlayer);

    await carryOut(
      new Deal(
        a,
        b,
        new TruceTerm(a, b),
        new TruceTerm(b, a),
        new SecretTerm(a, b, 'fire')
      ),
      ruleRegistry
    );

    expect(log).eql(['a SecretTerm', 'a TruceTerm']);
  });

  it('waits for each term before the next', async (): Promise<void> => {
    const { a, b, log, ruleRegistry } = game(CoinsTerm, SecretTerm);

    ruleRegistry.replace(
      'test:CoinsTerm',
      new TermCarriedOut(
        termIs(CoinsTerm),
        new Effect(async (): Promise<void> => {
          await new Promise((resolve) => setImmediate(resolve));

          log.push('paid');
        })
      )
    );

    await carryOut(
      new Deal(a, b, new CoinsTerm(a, b, 1), new SecretTerm(a, b, 'fire')),
      ruleRegistry
    );

    expect(log).eql(['paid', 'a SecretTerm']);
  });

  it('asks nothing of what runs when nothing does', async (): Promise<void> => {
    const { a, b, log, ruleRegistry } = game(CoinsTerm);

    ruleRegistry.register(
      new DealRuns(new Effect((): unknown => log.push('runs')))
    );

    await carryOut(new Deal(a, b, new CoinsTerm(a, b, 1)), ruleRegistry);

    expect(log).eql(['a CoinsTerm']);
  });

  it('won’t carry out a deal with a term still open, or any of it', async (): Promise<void> => {
    const { a, b, log, ruleRegistry } = game(CoinsTerm, SecretTerm);

    let thrown: unknown = null;

    await carryOut(
      new Deal(
        a,
        b,
        new CoinsTerm(a, b, 1),
        new OpenTerm(a, b, [SecretTerm], b)
      ),
      ruleRegistry
    ).catch((error) => (thrown = error));

    expect(thrown).instanceof(TypeError);
    expect(log).eql([]);
  });
});
