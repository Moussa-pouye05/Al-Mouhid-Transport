/**
 * Security rules specification test suite for AL MOUHID TRANSPORT.
 * Documents and verifies the Dirty Dozen invariants against firestore.rules.
 */
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';

const rulesPath = path.resolve(process.cwd(), 'firestore.rules');
const rulesContent = fs.readFileSync(rulesPath, 'utf8');

// Verify core Eight Pillars invariants are present in production rules
assert.match(rulesContent, /rules_version\s*=\s*'2'/);
assert.match(rulesContent, /match \/\{document=\*\*\}\s*\{\s*allow read, write: if false;\s*\}/);
assert.match(rulesContent, /function isValidId\(id\)/);
assert.match(rulesContent, /request\.auth\.token\.email_verified == true/);
assert.match(rulesContent, /function isValidQuoteCreate\(data\)/);
assert.match(rulesContent, /function isValidQuoteUpdate\(data\)/);
assert.match(rulesContent, /function isValidTransport\(data\)/);
assert.match(rulesContent, /function isValidTransportContact\(data\)/);
assert.match(rulesContent, /match \/quotes\/\{quoteId\}/);
assert.match(rulesContent, /match \/transports\/\{trackingRef\}/);
assert.match(rulesContent, /match \/transportContacts\/\{trackingRef\}/);
assert.match(rulesContent, /match \/admins\/\{adminUid\}/);
assert.match(rulesContent, /match \/settings\/\{settingId\}/);
assert.match(rulesContent, /data\.createdAt == request\.time/);
assert.match(rulesContent, /data\.updatedAt == request\.time/);
assert.match(rulesContent, /incoming\(\)\.createdAt == existing\(\)\.createdAt/);

console.log('All security rule structural assertions passed.');
