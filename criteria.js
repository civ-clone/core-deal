"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.choosing = exports.kindIs = exports.termIs = void 0;
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
/** For a rule about a term (`TermValid`, `TermCarriedOut` and the like): it is of this kind. */
const termIs = (kind) => new Criterion_1.default((term) => term instanceof kind);
exports.termIs = termIs;
/** For `TermInRules`: this kind is the one asked about. */
const kindIs = (kind) => new Criterion_1.default((asked) => asked === kind);
exports.kindIs = kindIs;
/** For `TermChoices`: this kind is the one asked for. */
const choosing = (kind) => new Criterion_1.default((from, to, asked) => asked === kind);
exports.choosing = choosing;
//# sourceMappingURL=criteria.js.map