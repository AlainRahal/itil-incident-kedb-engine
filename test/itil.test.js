import test from 'node:test';
import assert from 'node:assert/strict';
import { classifyIncidentPriority, matchKnownError, generateStakeholderUpdate } from '../src/itil.js';

test('classifyIncidentPriority maps ITIL impact and urgency to P1-P4 and SLA targets', () => {
  const p1 = classifyIncidentPriority({ impact: 'high', urgency: 'high' });
  assert.equal(p1.priority, 'P1');
  assert.equal(p1.responseMinutes, 15);

  const p4 = classifyIncidentPriority({ impact: 'low', urgency: 'low' });
  assert.equal(p4.priority, 'P4');
  assert.equal(p4.targetResolutionHours, 72);

  assert.throws(() => classifyIncidentPriority({ impact: 'invalid', urgency: 'high' }), RangeError);
});

test('matchKnownError ranks matching KEDB records by symptom keyword overlap', () => {
  const matches = matchKnownError('Endpoint hit 802.1x drop and stp tcn loop with crc errors');
  assert.equal(matches.length, 1);
  assert.equal(matches[0].entry.id, 'KEDB-002');
  assert.ok(matches[0].score >= 3);
});

test('generateStakeholderUpdate produces both ITIL metadata and jargon-free plain-language summary', () => {
  const out = generateStakeholderUpdate({
    title: 'Web Portal Certificate Error',
    impact: 'high',
    urgency: 'medium',
    symptom: 'Browser shows ERR_CERT_AUTHORITY_INVALID and 502',
    verifiedFix: true
  });
  assert.equal(out.itil.priority, 'P2');
  assert.equal(out.itil.matchedKedbId, 'KEDB-003');
  assert.match(out.plainUpdate, /Resolved & Verified/);
  assert.match(out.plainUpdate, /What happened \(in plain language\):/);
});


test('classifyIncidentPriority covers all P1-P4 matrix boundaries and case normalization', () => {
  assert.equal(classifyIncidentPriority({ impact: 'HIGH', urgency: 'HIGH' }).priority, 'P1');
  assert.equal(classifyIncidentPriority({ impact: 'high', urgency: 'medium' }).priority, 'P2');
  assert.equal(classifyIncidentPriority({ impact: 'medium', urgency: 'high' }).priority, 'P2');
  assert.equal(classifyIncidentPriority({ impact: 'medium', urgency: 'medium' }).priority, 'P3');
  assert.equal(classifyIncidentPriority({ impact: 'high', urgency: 'low' }).priority, 'P3');
  assert.equal(classifyIncidentPriority({ impact: 'low', urgency: 'low' }).priority, 'P4');
  assert.throws(() => classifyIncidentPriority({ impact: 'low', urgency: 'invalid' }), RangeError);
});

test('matchKnownError returns empty array and generateStakeholderUpdate falls back cleanly on zero match', () => {
  const matches = matchKnownError('unrelated coffee machine firmware beep');
  assert.deepEqual(matches, []);

  const out = generateStakeholderUpdate({
    title: 'Unknown Peripheral Issue',
    impact: 'low',
    urgency: 'medium',
    symptom: 'unrelated coffee machine firmware beep',
    verifiedFix: false
  });
  assert.equal(out.itil.matchedKedbId, null);
  assert.equal(typeof out.plainUpdate, 'string');
  assert.ok(out.plainUpdate.length > 0);
});
