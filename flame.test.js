// Self-check for the maths in flame.html. Run: node flame.test.js
const assert = require('assert'), fs = require('fs');
const src = fs.readFileSync(__dirname + '/flame.html', 'utf8').match(/<script id="core">([\s\S]*?)<\/script>/)[1];
const { NAMES, PARAMS, variation, compile, iterate, newState } =
  new Function(src + 'return { NAMES, PARAMS, variation, compile, iterate, newState };')();

assert.strictEqual(NAMES.length, 49);
const out = [0, 0], m = [.5, .3, .2, -.3, .5, .1];
for (let j = 0; j < 49; j++) {
  variation(j, .7, -.4, m, PARAMS[j], 1, out);
  assert(out.every(Number.isFinite), 'variation ' + NAMES[j] + ' gave ' + out);
}
variation(2, 2, 0, m, null, 1, out); assert(Math.abs(out[0] - .5) < 1e-6);

const id = [1, 0, 0, 0, 1, 0], t = (affine, color) => ({ weight: 1, color, affine, post: id, vars: { 0: { w: 1 } } });
const gasket = { symmetry: 1, final: null, transforms: [t([.5, 0, 0, 0, .5, 0], 0), t([.5, 0, .5, 0, .5, 0], .5), t([.5, 0, 0, 0, .5, .5], 1)] };
let n = 0;
iterate(compile(gasket), newState(), 5000, (x, y, c) => {
  n++;
  assert(x >= -1e-4 && y >= -1e-4 && x + y <= 1 + 1e-4, 'point off the gasket');
  assert(c >= 0 && c <= 1);
});
assert.strictEqual(n, 4980);   // first 20 are not plotted

const rot = compile({ ...gasket, symmetry: 3 });
assert.deepStrictEqual(rot.fns.map(f => f.weight), [1, 1, 1, 3, 3]);
const dih = compile({ ...gasket, symmetry: -3 });
assert.deepStrictEqual(dih.fns.map(f => f.weight), [1, 1, 1, 3, 3, 9]);
assert.strictEqual(dih.fns.filter(f => f.sym).length, 3);
console.log('ok');
