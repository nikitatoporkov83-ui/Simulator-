// Verification of answer checking and safe progress import. No browser required.
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const context = { window: {} };
vm.createContext(context);
for (const file of ['reverse-course.js', 'campaign.js']) {
  vm.runInContext(fs.readFileSync(path.join(root, 'dist', file), 'utf8'), context);
}
const { matches, clean, tokens } = context.window.ReverseCampaign;
const levels = context.window.REVERSE_COURSE.levels;
for (const l of levels) {
  assert(matches(l.expected, l.expected, l.kind), l.id);
  assert(!matches('incorrect', l.expected, l.kind), l.id);
  assert(!matches('', l.expected, l.kind), l.id);
  assert.equal(fs.readFileSync(path.join(root, 'reverse-examples', l.id + '.cpp'), 'utf8'), l.code);
  assert.equal(l.steps.length, 3);
  assert.equal(l.dialogue.length, 3);
  assert(!JSON.stringify(l).includes('\\u0000'), l.id + ': hidden null');
}
assert(matches('0X000000000000002A', '0x2a', 'hex'));
assert(!matches('2a', '0x2a', 'hex'));
assert(!matches('0x2a trailing', '0x2a', 'hex'));
assert(matches('0X42', '42', 'byte'));
assert(!matches('042', '42', 'byte'));
assert(matches('calibrate( int , int )', 'calibrate(int,int)'));
const source = fs.readFileSync(path.join(root, 'reverse-examples/book-original.cpp'), 'utf8');
assert(matches(source.replaceAll('    ', '\t'), source));
assert(matches('// copied by hand\n' + source, source));
assert(!matches(source.replace('return 0;', 'return 0'), source));
assert(!matches(source.replace('Hello World', 'Hello  World'), source));
assert(!matches(source.replace('<<', '< <'), source));
assert(!matches(source.replace('\\n', 'n'), source));
assert.equal(tokens('"// stays inside a string"')[0].value, '"// stays inside a string"');
const imported = clean({last: 'unknown', quiz: {r01: true, r02: 'true', unknown: true}, tasks: {r01: true}, slides: {r01: 90, r02: -9}, transcripts: {book: source, invalid: 'x'}});
assert.equal(imported.last, 'r01');
assert.equal(imported.quiz.r01, true);
assert.equal(imported.quiz.r02, undefined);
assert.equal(imported.quiz.unknown, undefined);
assert.equal(imported.slides.r01, 2);
assert.equal(imported.slides.r02, 0);
assert.equal(imported.transcripts.book, source);
assert.equal(imported.transcripts.invalid, undefined);
assert.equal(Object.keys(clean(undefined).tasks).length, 0);
const old = JSON.parse(fs.readFileSync(path.join(root, 'course.json'))).lessons;
for (const l of levels) {
  assert(!old.some(x => x.task === l.task), l.id + ': duplicate old assignment');
  assert(!old.some(x => x.code === l.code), l.id + ': duplicate old program');
}
console.log('Passed: 18 answer types, transcription errors, progress import, old/new assignment comparison.');
