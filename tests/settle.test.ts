import {
  CoinsTerm,
  PactTerm,
  RentTerm,
  SecretTerm,
  TruceTerm,
  game,
} from './lib/kinds';
import { DealFailure, checkDeal, checkSide, settle } from '../settle';
import { Term, TermType } from '../Term';
import Criterion from '@civ-clone/core-rule/Criterion';
import Deal from '../Deal';
import DealRuns from '../Rules/DealRuns';
import DealValid from '../Rules/DealValid';
import Effect from '@civ-clone/core-rule/Effect';
import OpenTerm from '../OpenTerm';
import Player from '@civ-clone/core-player/Player';
import RuleRegistry from '@civ-clone/core-rule/RuleRegistry';
import TermAvailable from '../Rules/TermAvailable';
import TermChoices from '../Rules/TermChoices';
import TermInRules from '../Rules/TermInRules';
import TermPicked from '../Rules/TermPicked';
import TermValid from '../Rules/TermValid';
import { choosing, termIs } from '../criteria';
import { expect } from 'chai';

const secrets = (ruleRegistry: RuleRegistry, known: Map<Player, string[]>) =>
    ruleRegistry.register(
      new TermChoices(
        choosing(SecretTerm),
        new Effect((from: Player, to: Player): Term[] =>
          known
            .get(from)!
            .filter((secret) => !known.get(to)!.includes(secret))
            .map((secret) => new SecretTerm(from, to, secret))
        )
      ),
      new TermValid(
        termIs(SecretTerm),
        new Effect(
          (term: Term): boolean =>
            !known.get(term.to())!.includes((term as SecretTerm).secret)
        )
      )
    ),
  reason = async (
    deal: Deal,
    ruleRegistry: RuleRegistry
  ): Promise<string | null> => {
    const settled = await settle(deal, ruleRegistry);

    return settled instanceof DealFailure ? settled.reason : null;
  },
  given = (deal: Deal | DealFailure, from: Player): string[] =>
    (deal as Deal).terms(from).map((term) => (term as SecretTerm).secret);

describe('settle', (): void => {
  it('answers the deal itself when there is nothing to fill in', async (): Promise<void> => {
    const { a, b, ruleRegistry } = game(CoinsTerm),
      deal = new Deal(a, b, new CoinsTerm(a, b, 1));

    expect(await settle(deal, ruleRegistry)).equal(deal);
    expect(checkDeal(deal, ruleRegistry)).null;
  });

  it('refuses a kind of term the game doesn’t have, or that a rule says it doesn’t', async (): Promise<void> => {
    const { a, b, ruleRegistry } = game(CoinsTerm),
      coins = new Deal(a, b, new CoinsTerm(a, b, 1));

    expect(
      await reason(new Deal(a, b, new TruceTerm(a, b)), ruleRegistry)
    ).equal('not-in-rules');

    ruleRegistry.register(new TermInRules(new Effect((): boolean => false)));

    expect(await reason(coins, ruleRegistry)).equal('not-in-rules');
  });

  it('refuses a term that any rule says its giver may not put down, or can’t give, and says which', async (): Promise<void> => {
    for (const [Rule, why] of [
      [TermAvailable, 'unavailable'],
      [TermValid, 'invalid'],
    ] as const) {
      const { a, b, ruleRegistry } = game(CoinsTerm, SecretTerm),
        bad = new CoinsTerm(a, b, 1);

      ruleRegistry.register(
        new Rule(new Effect((): boolean => true)),
        new Rule(termIs(CoinsTerm), new Effect((): boolean => false))
      );

      const failure = (await settle(
        new Deal(a, b, new SecretTerm(a, b, 'fire'), bad),
        ruleRegistry
      )) as DealFailure;

      expect(failure.reason).equal(why);
      expect(failure.term).equal(bad);
    }
  });

  it('refuses a term that nothing would carry out', async (): Promise<void> => {
    const { a, b, ruleRegistry } = game(CoinsTerm, RentTerm);

    ruleRegistry.disableById('test:CoinsTerm');

    expect(
      await reason(new Deal(a, b, new CoinsTerm(a, b, 1)), ruleRegistry)
    ).equal('invalid');
    // One that runs is carried out by `DealRuns` alone.
    expect(
      await reason(new Deal(a, b, new RentTerm(a, b)), ruleRegistry)
    ).equal('invalid');

    ruleRegistry.register(new DealRuns(new Effect((): void => {})));

    expect(await reason(new Deal(a, b, new RentTerm(a, b)), ruleRegistry)).null;
  });

  it('refuses terms that can’t go together', async (): Promise<void> => {
    const { a, b, ruleRegistry } = game(CoinsTerm);

    ruleRegistry.register(new DealValid(new Effect((): boolean => false)));

    expect(
      await reason(new Deal(a, b, new CoinsTerm(a, b, 1)), ruleRegistry)
    ).equal('together');
  });

  it('takes a treaty only with both players signing the same one, and one at most', async (): Promise<void> => {
    const { a, b, ruleRegistry } = game(TruceTerm, PactTerm),
      truce = (from: Player, to: Player) => new TruceTerm(from, to),
      pact = (from: Player, to: Player) => new PactTerm(from, to);

    expect(await reason(new Deal(a, b, truce(a, b), truce(b, a)), ruleRegistry))
      .null;
    expect(await reason(new Deal(a, b, truce(a, b)), ruleRegistry)).equal(
      'treaty'
    );
    expect(
      await reason(new Deal(a, b, truce(a, b), pact(b, a)), ruleRegistry)
    ).equal('treaty');
    expect(
      await reason(
        new Deal(a, b, truce(a, b), truce(b, a), pact(a, b), pact(b, a)),
        ruleRegistry
      )
    ).equal('treaty');
  });

  it('refuses the same thing twice', async (): Promise<void> => {
    const { a, b, ruleRegistry } = game(CoinsTerm, SecretTerm),
      fire = () => new SecretTerm(a, b, 'fire');

    expect(await reason(new Deal(a, b, fire(), fire()), ruleRegistry)).equal(
      'repeated'
    );
    expect(
      await reason(
        new Deal(a, b, new CoinsTerm(a, b, 1), new CoinsTerm(a, b, 2)),
        ruleRegistry
      )
    ).equal('repeated');
    expect(
      await reason(
        new Deal(a, b, fire(), new SecretTerm(a, b, 'steam')),
        ruleRegistry
      )
    ).null;
    // Each giving the other some is two things.
    expect(
      await reason(
        new Deal(a, b, new CoinsTerm(a, b, 1), new CoinsTerm(b, a, 1)),
        ruleRegistry
      )
    ).null;
  });

  it('tells the rules what the deal was put as, so they can tell one from another', async (): Promise<void> => {
    const { a, b, ruleRegistry } = game(CoinsTerm),
      favourite = new Deal(a, b),
      deal = new Deal(a, b, new CoinsTerm(a, b, 1));

    ruleRegistry.register(
      new TermValid(
        new Effect(
          (term: Term, deal: Deal, putAs: unknown): boolean =>
            putAs === favourite
        )
      )
    );

    expect(await settle(deal, ruleRegistry, favourite)).equal(deal);
    expect(await reason(deal, ruleRegistry)).equal('invalid');
  });

  describe('with open terms', (): void => {
    const exchange = (theirs: string[], ours: string[]) => {
      const setup = game(SecretTerm),
        { a, b, ruleRegistry } = setup,
        known = new Map([
          [a, ours],
          [b, theirs],
        ]),
        asked: [Player, string[]][] = [];

      secrets(ruleRegistry, known);

      ruleRegistry.register(
        new TermPicked(
          'test:picked',
          new Effect(
            async (term: OpenTerm, choices: Term[]): Promise<Term | null> => {
              asked.push([
                term.filledBy(),
                choices.map((choice) => (choice as SecretTerm).secret),
              ]);

              return choices[0];
            }
          )
        )
      );

      return { ...setup, asked, known };
    };

    it('asks whoever each one names, the player it was put to first, and answers another deal', async (): Promise<void> => {
      const { a, asked, b, ruleRegistry } = exchange(
          ['steam', 'sail'],
          ['fire', 'iron']
        ),
        deal = new Deal(
          a,
          b,
          new OpenTerm(b, a, [SecretTerm], a),
          new OpenTerm(a, b, [SecretTerm], b)
        ),
        settled = await settle(deal, ruleRegistry);

      expect(asked.map(([player]) => player === b)).eql([true, false]);
      expect(asked.map(([, choices]) => choices)).eql([
        ['fire', 'iron'],
        ['steam', 'sail'],
      ]);
      expect(given(settled, a)).eql(['fire']);
      expect(given(settled, b)).eql(['steam']);
      expect((settled as Deal).isOpen()).false;
      expect((settled as Deal).by()).equal(a);
      expect(deal.isOpen()).true;
    });

    it('offers nothing that is on the deal already, so two are filled in differently', async (): Promise<void> => {
      const { a, asked, b, ruleRegistry } = exchange(
          [],
          ['fire', 'iron', 'sail']
        ),
        open = () => new OpenTerm(a, b, [SecretTerm], b);

      expect(
        given(
          await settle(
            new Deal(a, b, open(), new SecretTerm(a, b, 'fire'), open()),
            ruleRegistry
          ),
          a
        )
      ).eql(['iron', 'fire', 'sail']);
      expect(asked.map(([, choices]) => choices)).eql([
        ['iron', 'sail'],
        ['sail'],
      ]);
    });

    it('refuses when there is nothing to pick from, asking nobody', async (): Promise<void> => {
      const { a, asked, b, ruleRegistry } = exchange(
          ['fire'],
          ['fire', 'iron']
        ),
        open = () => new OpenTerm(a, b, [SecretTerm], b);

      expect(
        await reason(
          new Deal(a, b, new OpenTerm(b, a, [SecretTerm], a)),
          ruleRegistry
        )
      ).equal('nothing-to-pick');
      expect(asked).length(0);
      // The first takes the last there was.
      expect(await reason(new Deal(a, b, open(), open()), ruleRegistry)).equal(
        'nothing-to-pick'
      );
    });

    it('refuses when nobody picks, or with something that couldn’t be given', async (): Promise<void> => {
      const { a, b, ruleRegistry } = exchange([], ['fire']),
        deal = () => new Deal(a, b, new OpenTerm(a, b, [SecretTerm], b));

      for (const answer of [null, new TruceTerm(a, b)]) {
        ruleRegistry.replace(
          'test:picked',
          new TermPicked('test:picked', new Effect((): Term | null => answer))
        );

        expect(await reason(deal(), ruleRegistry)).equal('not-picked');
      }

      ruleRegistry.unregister(ruleRegistry.getById('test:picked')!);

      expect(await reason(deal(), ruleRegistry)).equal('not-picked');
    });

    it('takes a pick that wasn’t offered if it could be given, such as fewer coins', async (): Promise<void> => {
      const { a, b, ruleRegistry } = game(CoinsTerm, SecretTerm),
        settled = async (pick: Term) => {
          ruleRegistry
            .filter((rule) => rule instanceof TermPicked)
            .forEach((rule) => ruleRegistry.unregister(rule));
          ruleRegistry.register(new TermPicked(new Effect((): Term => pick)));

          return settle(
            new Deal(a, b, new OpenTerm(a, b, [CoinsTerm], a)),
            ruleRegistry
          );
        },
        few = new CoinsTerm(a, b, 50);

      ruleRegistry.register(
        new TermChoices(
          choosing(CoinsTerm),
          new Effect((from: Player, to: Player): Term[] => [
            new CoinsTerm(from, to, 100),
          ])
        ),
        new TermValid(
          termIs(CoinsTerm),
          new Effect((term: Term): boolean => (term as CoinsTerm).amount <= 100)
        )
      );

      expect(((await settled(few)) as Deal).terms()).eql([few]);

      // Too many, from the other player, or of another kind.
      for (const pick of [
        new CoinsTerm(a, b, 101),
        new CoinsTerm(b, a, 50),
        new SecretTerm(a, b, 'fire'),
      ]) {
        expect(((await settled(pick)) as DealFailure).reason).equal(
          'not-picked'
        );
      }
    });

    it('can be filled in with something that runs, but never a treaty', async (): Promise<void> => {
      const { a, b, ruleRegistry } = game(RentTerm, TruceTerm);

      ruleRegistry.register(
        new TermChoices(
          new Effect((from: Player, to: Player, kind: TermType): Term[] => [
            new kind(from, to),
          ])
        ),
        new DealRuns(
          new Criterion((deal: Deal): boolean =>
            deal.terms().some((term) => term.runs())
          ),
          new Effect((): void => {})
        )
      );

      expect(
        checkDeal(
          new Deal(a, b, new OpenTerm(a, b, [RentTerm], b)),
          ruleRegistry
        )
      ).null;
      expect(
        checkDeal(
          new Deal(a, b, new OpenTerm(a, b, [TruceTerm], b)),
          ruleRegistry
        )!.reason
      ).equal('nothing-to-pick');
    });

    it('lets an optional one be filled in with nothing, which takes it off the deal', async (): Promise<void> => {
      const { a, b, ruleRegistry } = exchange([], ['fire']),
        help = (from: Player, to: Player) =>
          new Deal(b, a, new OpenTerm(from, to, [SecretTerm], from, true));

      ruleRegistry.replace(
        'test:picked',
        new TermPicked(new Effect((): null => null))
      );

      expect(((await settle(help(a, b), ruleRegistry)) as Deal).terms()).eql(
        []
      );
      // With nothing to give, too.
      expect(((await settle(help(b, a), ruleRegistry)) as Deal).terms()).eql(
        []
      );
    });

    it('checks it all again once filled in, as things may have changed', async (): Promise<void> => {
      const { a, b, known, ruleRegistry } = exchange([], ['fire', 'iron']);

      ruleRegistry.replace(
        'test:picked',
        new TermPicked(
          new Effect(async (term: OpenTerm, choices: Term[]): Promise<Term> => {
            known.get(b)!.push('iron');

            return choices[0];
          })
        )
      );

      const failure = (await settle(
        new Deal(
          a,
          b,
          new SecretTerm(a, b, 'iron'),
          new OpenTerm(a, b, [SecretTerm], b)
        ),
        ruleRegistry
      )) as DealFailure;

      expect(failure.reason).equal('invalid');
      expect((failure.term as SecretTerm).secret).equal('iron');
    });

    it('is checked, and asks nobody, by checkDeal', (): void => {
      const { a, asked, b, ruleRegistry } = exchange([], ['fire']);

      expect(
        checkDeal(
          new Deal(a, b, new OpenTerm(a, b, [SecretTerm], b)),
          ruleRegistry
        )
      ).null;
      expect(asked).length(0);
    });

    it('offers only kinds the game has, and only what may be put down', async (): Promise<void> => {
      const { a, asked, b, ruleRegistry } = exchange([], ['fire', 'iron']);

      ruleRegistry.register(
        new TermChoices(
          new Effect((from: Player, to: Player, kind: TermType): Term[] =>
            kind === CoinsTerm ? [new CoinsTerm(from, to, 1)] : []
          )
        ),
        new TermAvailable(
          termIs(SecretTerm),
          new Effect(
            (term: Term): boolean => (term as SecretTerm).secret !== 'fire'
          )
        )
      );

      await settle(
        new Deal(a, b, new OpenTerm(a, b, [CoinsTerm, SecretTerm], b)),
        ruleRegistry
      );

      expect(asked.map(([, choices]) => choices)).eql([['iron']]);
    });
  });

  describe('checkSide', (): void => {
    const why = (
      deal: Deal,
      player: Player,
      ruleRegistry: RuleRegistry
    ): string | null => checkSide(deal, player, ruleRegistry)?.reason ?? null;

    it('checks what one player gives, and says nothing of what the other can', (): void => {
      const { a, b, ruleRegistry } = game(CoinsTerm),
        purse = new Map([
          [a, 5],
          [b, 1],
        ]),
        coins = (from: Player, to: Player, amount: number) =>
          new CoinsTerm(from, to, amount);

      ruleRegistry.register(
        new TermValid(
          termIs(CoinsTerm),
          new Effect(
            (term: Term): boolean =>
              (term as CoinsTerm).amount <= purse.get(term.from())!
          )
        )
      );

      const deal = new Deal(a, b, coins(a, b, 5), coins(b, a, 2));

      expect(why(deal, a, ruleRegistry)).null;
      expect(why(deal, b, ruleRegistry)).equal('invalid');
      expect(checkDeal(deal, ruleRegistry)!.reason).equal('invalid');
      expect(why(new Deal(a, b, coins(a, b, 6)), a, ruleRegistry)).equal(
        'invalid'
      );
    });

    it('refuses a kind the game doesn’t have on either side, and a deal written down wrongly', (): void => {
      const { a, b, ruleRegistry } = game(CoinsTerm, TruceTerm);

      expect(
        why(new Deal(a, b, new SecretTerm(b, a, 'x')), a, ruleRegistry)
      ).equal('not-in-rules');
      expect(why(new Deal(a, b, new TruceTerm(a, b)), a, ruleRegistry)).equal(
        'treaty'
      );
      expect(
        why(
          new Deal(a, b, new CoinsTerm(b, a, 1), new CoinsTerm(b, a, 1)),
          a,
          ruleRegistry
        )
      ).equal('repeated');
    });

    it('asks whether the deal holds together of their side, and the treaties on it', (): void => {
      const { a, b, ruleRegistry } = game(CoinsTerm, TruceTerm),
        asked: string[][] = [];

      ruleRegistry.register(
        new DealValid(
          new Effect((deal: Deal): boolean => {
            asked.push(deal.terms().map((term) => term.constructor.name));

            return false;
          })
        )
      );

      expect(
        why(
          new Deal(
            a,
            b,
            new TruceTerm(a, b),
            new TruceTerm(b, a),
            new CoinsTerm(b, a, 1)
          ),
          a,
          ruleRegistry
        )
      ).equal('together');
      expect(asked).eql([['TruceTerm', 'TruceTerm']]);
    });

    it('leaves an open term to whoever fills it in', (): void => {
      const { a, b, ruleRegistry } = game(SecretTerm);

      expect(
        why(
          new Deal(
            a,
            b,
            new OpenTerm(a, b, [SecretTerm] as TermType[], b),
            new OpenTerm(b, a, [SecretTerm] as TermType[], a)
          ),
          a,
          ruleRegistry
        )
      ).null;
    });
  });
});
