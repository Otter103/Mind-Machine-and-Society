import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

/**
 * Static & policy verification suite for the Dirty Dozen security invariants
 * documented in security_spec.md against firestore.rules.
 */
const rulesPath = fs.existsSync('./firestore.rules') ? './firestore.rules' : './DRAFT_firestore.rules';
const rules = fs.readFileSync(rulesPath, 'utf8');

test('Rule 1: Default-deny catch-all rule is first inside /databases/{database}/documents', () => {
  const matchIdx = rules.indexOf('match /databases/{database}/documents');
  const denyIdx = rules.indexOf('match /{document=**} {');
  assert.ok(matchIdx !== -1 && denyIdx > matchIdx);
  assert.match(rules, /match \/\{document=\*\*\}\s*\{\s*allow read, write: if false;/);
});

test('Rule 2: Enforces rules_version 2 and email_verified on verified writes', () => {
  assert.match(rules, /rules_version\s*=\s*'2';/);
  assert.match(rules, /request\.auth\.token\.email_verified\s*==\s*true/);
});

test('Rule 3: Hardens path variables with isValidId and regex guard', () => {
  assert.match(rules, /function isValidId\(id\)/);
  assert.match(rules, /isValidId\(userId\)/);
  assert.match(rules, /isValidId\(bookId\)/);
});

test('Rule 4: Enforces Validation Blueprint isValidBookProject on both create and update', () => {
  assert.match(rules, /function isValidBookProject\(data,\s*userId\)/);
  assert.match(rules, /allow create:[\s\S]*?isValidBookProject\(incoming\(\),\s*userId\)/);
  assert.match(rules, /allow update:[\s\S]*?isValidBookProject\(incoming\(\),\s*userId\)/);
});

test('Rule 5: Blocks shadow fields via strict hasAll + hasOnly and action-based affectedKeys', () => {
  assert.match(rules, /data\.keys\(\)\.hasAll\(/);
  assert.match(rules, /data\.keys\(\)\.hasOnly\(/);
  assert.match(rules, /incoming\(\)\.diff\(existing\(\)\)\.affectedKeys\(\)\.hasOnly\(/);
});

test('Rule 6: Protects immutable ownerId and createdAt and enforces server timestamps', () => {
  assert.match(rules, /incoming\(\)\.ownerId\s*==\s*existing\(\)\.ownerId/);
  assert.match(rules, /incoming\(\)\.createdAt\s*==\s*existing\(\)\.createdAt/);
  assert.match(rules, /incoming\(\)\.createdAt\s*==\s*request\.time/);
  assert.match(rules, /incoming\(\)\.updatedAt\s*==\s*request\.time/);
});

test('Rule 7: Enforces secure list queries bound to resource.data.ownerId', () => {
  assert.match(rules, /allow list:[\s\S]*?resource\.data\.ownerId\s*==\s*request\.auth\.uid/);
});

test('Rule 8: Enforces total array guarding and map validation for units, backMatter, blueprints, and styles', () => {
  assert.match(rules, /data\.units is list && data\.units\.size\(\) <= 20/);
  assert.match(rules, /data\.backMatter is list && data\.backMatter\.size\(\) <= 10/);
  assert.match(rules, /data\.blueprints is list && data\.blueprints\.size\(\) <= 30/);
  assert.match(rules, /isValidBookStyles\(data\.styles\)/);
  assert.match(rules, /'vocabGlossHeightMm'/);
  assert.match(rules, /'vocabGlossGuide'/);
  assert.match(rules, /'sectionHeadingPt'/);
  assert.match(rules, /'activityHeadingPt'/);
  assert.match(rules, /'activitySubheadingPt'/);
  assert.match(rules, /'activitySubsubheadingPt'/);
  assert.match(rules, /'instructionFontPt'/);
  assert.match(rules, /'writingRowHeightMm'/);
});
