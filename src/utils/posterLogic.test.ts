import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeHalftoneDotRadius,
  getPosterFilename,
  getStageDimensions,
  isSafeImageSrc,
  MAX_IMAGE_FILE_BYTES,
  SAMPLE_CUT_INPUT,
  sanitizePosterCopy,
  toggleStampSelection,
  truncateAtWordBoundary,
  validateCutInput,
  validateImageFile,
} from './posterLogic.ts';

test('validateCutInput rejects empty fields and enforces updated limits', () => {
  const invalid = validateCutInput({
    genre: 'Indie Comedy',
    plotTwist: '   ',
    sideQuest: 'Baking sourdough',
    signatureExcuse: '',
    leadName: 'MAYA',
    energyWord: 'UNBOTHERED',
  });

  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.plotTwist);
  assert.ok(invalid.errors.signatureExcuse);
  assert.equal(invalid.errors.sideQuest, undefined);

  const valid = validateCutInput({
    ...SAMPLE_CUT_INPUT,
    leadName: 'A'.repeat(40),
    energyWord: 'B'.repeat(30),
  });
  assert.equal(valid.valid, true);
  assert.equal(valid.sanitized.leadName.length, 26);
  assert.equal(valid.sanitized.energyWord.length, 20);
});

test('sanitizePosterCopy enforces updated strict typographic limits and strips emojis/exclamations', () => {
  const copy = sanitizePosterCopy(
    {
      movieTitle: 'this is a very long movie title exceeding thirty characters!',
      tagline: 'What a crazy year! #2026 🚀 Nobody knew what was happening next at all.',
      criticQuote: 'A wild ride that defies all expectations and keeps going forever and ever!',
      criticSource: 'rolling stone international magazine',
      plotTwistHeadline: 'accidentally joined a hackathon and founded a company',
      sideQuestHeadline: 'learning rust and embedded c++ until four in the morning',
      excuseVerdict: 'chronic phantom network failure confirmed!',
      receiptItems: [
        { item: 'extremely long line item name', cost: '1234567890123' },
        { item: 'coffee', cost: '99 cups!' },
      ],
      creditsBlock: 'X'.repeat(150),
    },
    SAMPLE_CUT_INPUT
  );

  assert.ok(copy.movieTitle.length <= 30);
  assert.equal(copy.movieTitle, copy.movieTitle.toUpperCase());
  assert.ok(copy.tagline.length <= 65);
  assert.ok(!copy.tagline.includes('🚀'));
  assert.ok(!copy.tagline.includes('#2026'));
  assert.ok(!copy.tagline.includes('!'));
  assert.ok(copy.criticQuote.startsWith('"') && copy.criticQuote.endsWith('"'));
  assert.ok(copy.criticQuote.length <= 82);
  assert.ok(copy.criticSource.length <= 25);
  assert.ok(copy.plotTwistHeadline.length <= 32);
  assert.ok(copy.sideQuestHeadline.length <= 32);
  assert.ok(copy.excuseVerdict.length <= 42);
  assert.equal(copy.receiptItems.length, 3);
  for (const row of copy.receiptItems) {
    assert.ok(row.item.length <= 18);
    assert.ok(row.cost.length <= 10);
    assert.equal(row.item, row.item.toUpperCase());
  }
  assert.ok(copy.creditsBlock.length <= 105);
});

test('getStageDimensions returns exact 3x export sizes for 9:16 and 4:5', () => {
  const story = getStageDimensions('9:16');
  assert.deepEqual(story, { width: 360, height: 640, exportWidth: 1080, exportHeight: 1920 });

  const print = getStageDimensions('4:5');
  assert.deepEqual(print, { width: 360, height: 450, exportWidth: 1080, exportHeight: 1350 });
});

test('toggleStampSelection enforces maximum 2 active editorial stamps', () => {
  let active = toggleStampSelection([], 'directors-cut');
  assert.deepEqual(active, ['directors-cut']);

  active = toggleStampSelection(active, 'true-story');
  assert.deepEqual(active, ['directors-cut', 'true-story']);

  // Adding a 3rd shifts out the oldest
  active = toggleStampSelection(active, 'real-chaos');
  assert.deepEqual(active, ['true-story', 'real-chaos']);

  // Clicking an existing one removes it
  active = toggleStampSelection(active, 'true-story');
  assert.deepEqual(active, ['real-chaos']);
});

test('computeHalftoneDotRadius scales darkness monotonically within cell bounds', () => {
  const darkRadius = computeHalftoneDotRadius(0, 6);
  const midRadius = computeHalftoneDotRadius(128, 6);
  const lightRadius = computeHalftoneDotRadius(255, 6);

  assert.ok(darkRadius > midRadius);
  assert.ok(midRadius > lightRadius);
  assert.equal(lightRadius, 0);
  assert.ok(darkRadius <= 6 * 0.48);
});

test('truncateAtWordBoundary preserves whole words when possible', () => {
  assert.equal(truncateAtWordBoundary('SHORT TITLE', 30), 'SHORT TITLE');
  assert.equal(truncateAtWordBoundary('THE MIDNIGHT COMPILER CHRONICLES', 24), 'THE MIDNIGHT COMPILER');
});

test('getPosterFilename includes aspect ratio slug', () => {
  assert.equal(getPosterFilename('ABDULLAH O.', 'vinyl', '4:5'), 'cut-26-abdullah-o-vinyl-4x5.png');
  assert.equal(getPosterFilename('!!!', 'receipt', '9:16'), 'cut-26-archive-receipt-9x16.png');
});

test('validateCutInput and sanitizePosterCopy safely handle non-string payloads and control chars', () => {
  const malformedPayload = {
    genre: 'Indie Comedy',
    plotTwist: { $gt: '' },
    sideQuest: 12345,
    signatureExcuse: ['array-excuse'],
    leadName: 'MAYA\x00\n\t',
    energyWord: 'CALM\r\n',
  } as unknown as Parameters<typeof validateCutInput>[0];

  const result = validateCutInput(malformedPayload);
  assert.equal(result.valid, false);
  assert.ok(result.errors.plotTwist);
  assert.ok(result.errors.sideQuest);
  assert.ok(result.errors.signatureExcuse);
  assert.equal(result.sanitized.leadName, 'MAYA');
  assert.equal(result.sanitized.energyWord, 'CALM');

  const nullResult = validateCutInput(null as unknown as Parameters<typeof validateCutInput>[0]);
  assert.equal(nullResult.valid, false);

  const sanitized = sanitizePosterCopy(
    {
      movieTitle: { bad: true },
      tagline: 'Line one\u0000\nLine two',
      receiptItems: [{ item: 42, cost: null }],
    } as unknown as Parameters<typeof sanitizePosterCopy>[0],
    SAMPLE_CUT_INPUT
  );
  assert.equal(sanitized.movieTitle, 'UNTITLED 2026');
  assert.equal(sanitized.tagline, 'Line one Line two');
  assert.equal(sanitized.receiptItems.length, 3);
});

test('validateImageFile and isSafeImageSrc enforce raster image constraints', () => {
  assert.equal(validateImageFile({ type: 'image/png', size: 1024 }).valid, true);
  assert.equal(validateImageFile({ type: 'image/svg+xml', size: 512 }).valid, false);
  assert.equal(validateImageFile({ type: 'application/pdf', size: 1024 }).valid, false);
  assert.equal(validateImageFile({ type: 'image/jpeg', size: 0 }).valid, false);
  assert.equal(validateImageFile({ type: 'image/jpeg', size: MAX_IMAGE_FILE_BYTES + 1 }).valid, false);

  assert.equal(isSafeImageSrc('data:image/png;base64,AAAA'), true);
  assert.equal(isSafeImageSrc('blob:http://localhost:3000/abc'), true);
  assert.equal(isSafeImageSrc('data:image/svg+xml,<svg/>'), false);
  assert.equal(isSafeImageSrc('javascript:alert(1)'), false);
  assert.equal(isSafeImageSrc('http://example.com/photo.jpg'), false);
});
