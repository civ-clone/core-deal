import { Term, TermType } from '../../Term';
import Effect from '@civ-clone/core-rule/Effect';
import Player from '@civ-clone/core-player/Player';
import RuleRegistry from '@civ-clone/core-rule/RuleRegistry';
import TermCarriedOut from '../../Rules/TermCarriedOut';
import TermInRules from '../../Rules/TermInRules';
import { kindIs, termIs } from '../../criteria';

// Kinds of term that stand in for the real ones: coins for gold, a secret for an advance, a truce for peace, and rent
//  for gold each turn.
export class CoinsTerm extends Term {
  constructor(from: Player, to: Player, readonly amount: number) {
    super(from, to);
  }
}

export class SecretTerm extends Term {
  constructor(from: Player, to: Player, readonly secret: string) {
    super(from, to);
  }

  isSameAs(other: Term): boolean {
    return other instanceof SecretTerm && other.secret === this.secret;
  }
}

export class TruceTerm extends Term {
  isTreaty(): boolean {
    return true;
  }
}

export class PactTerm extends TruceTerm {}

export class RentTerm extends Term {
  runs(): boolean {
    return true;
  }
}

// A game with `kinds`, which writes down each term it carries out in `log`.
export const game = (...kinds: TermType[]) => {
  const ruleRegistry = new RuleRegistry(),
    log: string[] = [],
    a = new Player(ruleRegistry),
    b = new Player(ruleRegistry);

  kinds.forEach((kind) =>
    ruleRegistry.register(
      new TermInRules(kindIs(kind), new Effect((): boolean => true)),
      new TermCarriedOut(
        `test:${kind.name}`,
        termIs(kind),
        new Effect((term: Term): void => {
          log.push(`${term.from() === a ? 'a' : 'b'} ${kind.name}`);
        })
      )
    )
  );

  return { a, b, log, ruleRegistry };
};
