import { CoinsTerm, SecretTerm, game } from './lib/kinds';
import Deal from '../Deal';
import { choicesOf, inRules, valueOf } from '../terms';
import Effect from '@civ-clone/core-rule/Effect';
import Player from '@civ-clone/core-player/Player';
import { Term } from '../Term';
import TermChoices from '../Rules/TermChoices';
import TermInRules from '../Rules/TermInRules';
import TermValue from '../Rules/TermValue';
import { termIs } from '../criteria';
import { expect } from 'chai';

describe('terms', (): void => {
  it('are in the rules once a rule says so, until one says not', (): void => {
    const { ruleRegistry } = game(CoinsTerm);

    expect(inRules(CoinsTerm, ruleRegistry)).true;
    expect(inRules(SecretTerm, ruleRegistry)).false;

    ruleRegistry.register(new TermInRules(new Effect((): boolean => false)));

    expect(inRules(CoinsTerm, ruleRegistry)).false;
  });

  it('can be chosen from every rule’s choices, if the game has the kind', (): void => {
    const { a, b, ruleRegistry } = game(CoinsTerm),
      some = (amount: number) =>
        new TermChoices(
          new Effect((from: Player, to: Player): Term[] => [
            new CoinsTerm(from, to, amount),
          ])
        );

    ruleRegistry.register(some(1), some(2));

    expect(
      choicesOf(a, b, CoinsTerm, ruleRegistry).map(
        (term) => (term as CoinsTerm).amount
      )
    ).eql([1, 2]);
    expect(choicesOf(a, b, SecretTerm, ruleRegistry)).eql([]);
  });

  it('are worth what every rule says, added up, and nothing with none', (): void => {
    const { a, b, ruleRegistry } = game(CoinsTerm),
      coins = new CoinsTerm(a, b, 5);

    expect(valueOf(coins, b, ruleRegistry)).equal(0);

    ruleRegistry.register(
      new TermValue(
        termIs(CoinsTerm),
        new Effect((term: Term, player: Player): number =>
          term.to() === player ? 5 : -5
        )
      ),
      new TermValue(new Effect((): number => 1))
    );

    expect(valueOf(coins, b, ruleRegistry)).equal(6);
    expect(valueOf(coins, a, ruleRegistry)).equal(-4);
  });

  it('may be worth something else beside what else is on the deal', (): void => {
    const { a, b, ruleRegistry } = game(CoinsTerm),
      coins = new CoinsTerm(a, b, 5);

    ruleRegistry.register(
      new TermValue(
        new Effect(
          (term: Term, player: Player, deal: Deal | null): number =>
            deal?.terms().length ?? 0
        )
      )
    );

    expect(valueOf(coins, b, ruleRegistry)).equal(0);
    expect(
      valueOf(
        coins,
        b,
        ruleRegistry,
        new Deal(a, b, coins, new CoinsTerm(a, b, 1))
      )
    ).equal(2);
  });
});
