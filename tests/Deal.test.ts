import { CoinsTerm, SecretTerm, game } from './lib/kinds';
import Deal from '../Deal';
import OpenTerm from '../OpenTerm';
import Player from '@civ-clone/core-player/Player';
import { expect } from 'chai';

describe('Deal', (): void => {
  it('has what the player who put it gives first, each in the order put down', (): void => {
    const { a, b } = game(),
      theirs = new CoinsTerm(b, a, 1),
      first = new SecretTerm(a, b, 'fire'),
      second = new CoinsTerm(a, b, 2),
      deal = new Deal(a, b, theirs, first, second);

    expect(deal.terms()).eql([first, second, theirs]);
    expect(deal.terms(a)).eql([first, second]);
    expect(deal.terms(b)).eql([theirs]);
    expect(deal.players()).eql([a, b]);
  });

  it('may have one player give nothing', (): void => {
    const { a, b } = game();

    expect(new Deal(a, b, new CoinsTerm(b, a, 5)).terms(a)).eql([]);
  });

  it('is between two players, with no terms to or from another', (): void => {
    const { a, b, ruleRegistry } = game(),
      c = new Player(ruleRegistry);

    expect(() => new Deal(a, a)).throw(TypeError);
    expect(() => new Deal(a, b, new CoinsTerm(a, c, 1))).throw(TypeError);
    expect(() => new Deal(a, b, new CoinsTerm(c, b, 1))).throw(TypeError);
    expect(() => new Deal(a, b, new CoinsTerm(a, a, 1))).throw(TypeError);
  });

  it('takes a term once', (): void => {
    const { a, b } = game(),
      open = new OpenTerm(a, b, [SecretTerm], b);

    expect(() => new Deal(a, b, open, open)).throw(TypeError);
  });

  it('isn’t changed by changing the list it was made from, or the one it gives out', (): void => {
    const { a, b } = game(),
      terms = [new CoinsTerm(a, b, 1)],
      deal = new Deal(a, b, ...terms);

    terms.push(new CoinsTerm(b, a, 1));
    deal.terms().pop();

    expect(deal.terms()).length(1);
  });

  it('is open while any term is', (): void => {
    const { a, b } = game();

    expect(new Deal(a, b, new CoinsTerm(a, b, 1)).isOpen()).false;
    expect(new Deal(a, b, new OpenTerm(a, b, [SecretTerm], b)).isOpen()).true;
  });

  it('has open terms filled in by one of its two players', (): void => {
    const { a, b, ruleRegistry } = game(),
      c = new Player(ruleRegistry);

    expect(() => new OpenTerm(a, b, [SecretTerm], c)).throw(TypeError);
  });

  it('sends a page who gives what', (): void => {
    const { a, b } = game(),
      coins = new CoinsTerm(a, b, 1);

    expect(new Deal(a, b, coins).keys()).include.members([
      'by',
      'other',
      'terms',
    ]);
    expect(coins.keys()).include.members(['from', 'to']);
    expect(new OpenTerm(a, b, [SecretTerm], b).keys()).include.members([
      'from',
      'to',
      'filledBy',
      'kinds',
      'optional',
    ]);
  });
});
