// node tests/test-katzenkick.js – alle Pläne samt Spiegelungen, Abzweigen und Abwehr
const assert = require('node:assert/strict');
const { PLAENE, platz, linie, ziele, bank, loesung } = require('../js/katzenkick');
const p = platz(1, 0);
assert.deepEqual(linie(p, 'f1', 'c4'), { figur: 'B', hindernis: 'd3' });
assert.equal(linie(p, 'f1', 'h2').figur, 'N');
assert.equal(linie(p, 'h2', 'd2').figur, 'R');
assert.equal(linie(p, 'a1', 'b5').figur, undefined);
assert.equal(linie(p, 'a1', 'a1').figur, undefined);
assert.equal(linie(p, 'b2', 'f2').hindernis, 'd2');
assert.equal(linie(p, 'd2', 'e4').figur, 'N'); // über das Hütchen
let count = 0;
for (const [stufe, liste] of PLAENE.entries()) {
  for (let nr = 0; nr < liste.length * 2; nr++) {
    const plan = platz(stufe, nr);
    const start = [plan.start];
    assert.equal(plan.besetzt.size, plan.alle.length + plan.block.length);
    assert.equal(plan.start[1], '1');
    assert.equal(plan.tor[1], '8');
    assert.equal(plan.anzahl, [3, 5, 7, 5][stufe]);
    for (const q of plan.besetzt) assert.match(q, /^[a-h][1-8]$/);
    const weg = loesung(plan, start);
    assert.ok(weg, 'Unlösbarer Plan ' + stufe + '/' + nr);
    assert.equal(weg.length, plan.anzahl + 1);
    assert.equal(new Set(weg).size, weg.length);
    assert.equal(weg.at(-1), plan.tor);
    for (let i = 1; i < weg.length; ++i) {
      const prefix = weg.slice(0, i), z = ziele(plan, prefix);
      assert.ok(z.includes(weg[i]));
      assert.equal(z.includes(plan.tor), i === plan.anzahl);
      assert.ok(z.every(q => !prefix.includes(q)));
      const { figur, hindernis } = linie(plan, weg[i - 1], weg[i]);
      assert.ok(bank(plan, prefix)[figur] > 0 && !hindernis);
      if (!plan.frei && z.length > 1) {
        const alt = z.find(q => q !== weg[i]);
        assert.ok(plan.block.includes(linie(plan, weg[i - 1], alt).hindernis));
      }
    }
    assert.equal(Object.values(bank(plan, weg)).reduce((a,b) => a+b), plan.frei ? 4 : 0);
    count++;
  }
}
console.log(count + ' Katzenkick-Felder geprüft.');
