# core-deal

What two players agree to give each other, made or not as a whole. This package is the concept only: it has no kinds of
term, knows nothing of talks, and depends on players and rules alone.

- **`Term`** is one thing given, from one player to the other. Each kind is a class extending it.
- **`OpenTerm`** is a term left for one of the two to fill in when the deal is accepted: "an advance of your choice".
- **`Deal`** is the two players, which of them put it, and what each gives. Either may give nothing.
- **`settle(deal)`** checks a deal, has its open terms filled in, and checks it again. It answers the deal to carry out,
  or a `DealFailure`. `checkDeal(deal)` only checks, and `checkSide(deal, player)`
  checks one player's side, for a deal someone answers later.
- **`carryOut(deal)`** gives each term, in order. It checks nothing, so settle a deal first, unless the rules carry out
  one that nobody accepted.

## Adding a kind of term

Extend `Term`, with a name ending in `Term`, and register rules for it:

| Rule             | Says                                                       | With no rule                         |
| ---------------- | ---------------------------------------------------------- | ------------------------------------ |
| `TermInRules`    | whether the game has this kind at all (every answer: yes)   | it doesn't                           |
| `TermAvailable`  | whether its giver may put it down now (every answer: yes)   | they may                             |
| `TermValid`      | whether it can still be given (every answer: yes)           | it can                               |
| `DealValid`      | whether a deal's terms can go together (every answer: yes)  | they can                             |
| `TermChoices`    | what of this kind a player could give another              | nothing                              |
| `TermValue`      | what it is worth to a player on a deal, in gold (added up) | nothing                              |
| `TermOrder`      | when in the deal it is given (the last answer)             | `Order.HandedOver`                   |
| `TermCarriedOut` | gives it                                                   | it can't be given, so no deal has it |
| `TermPicked`     | what an open term is filled in with (the last answer)      | nothing                              |
| `DealRuns`       | what becomes of terms that run over time                   | they can't be given                  |

Rules about a deal are also given what it was put as (`putAs`, such as the proposal in a meeting), or `null`, so a rule
set can treat its own deals differently.

A kind is one exact class. A term whose class extends another kind's is a kind of its own, though the other's rules are
for it too (`termIs` is `instanceof`).

Two checks are `settle`'s own, not rules, as a deal makes no sense without them: the same thing isn't given twice, and a
treaty is signed by both, one to a deal at most.

Give each rule an id, so a rule set can replace it with its own. The rules that belong to one kind should be for terms of
that class only, in their criteria: `termIs(kind)`, `kindIs(kind)` and `choosing(kind)` say so.

The classes are saved by name, so register each kind with the game's `classes`.
