import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import {
  parseImageDataUrl,
  getImageBinaryData,
  estimateImageDimensions,
  validateImage,
  generateMediaFilename,
} from './imageEmbedding.js';

test('Image embedding utilities', async (t) => {
  await t.test('parseImageDataUrl extracts format and data from JPEG data URL', () => {
    const jpegDataUrl =
      'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEAYABgAAD/2wBDAA==';
    const result = parseImageDataUrl(jpegDataUrl);

    assert.equal(result.format, 'jpeg');
    assert(result.binaryData.length > 0);
  });

  await t.test('parseImageDataUrl extracts format and data from PNG data URL', () => {
    const pngDataUrl = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
    const result = parseImageDataUrl(pngDataUrl);

    assert.equal(result.format, 'png');
    assert(result.binaryData.length > 0);
  });

  await t.test('parseImageDataUrl returns unknown format for invalid data URL', () => {
    const invalidUrl = 'not-a-data-url';
    const result = parseImageDataUrl(invalidUrl);
    assert.equal(result.format, 'unknown');
  });

  await t.test('parseImageDataUrl returns unknown for unsupported image format', () => {
    const unsupportedUrl = 'data:image/webp;base64,ABC123';
    const result = parseImageDataUrl(unsupportedUrl);
    assert.equal(result.format, 'unknown');
  });

  await t.test('getImageBinaryData converts valid JPEG data URL to binary', () => {
    const jpegDataUrl = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEAYABgAAD/2wBDAA==';
    const binary = getImageBinaryData(jpegDataUrl);

    assert(binary !== null);
    assert(binary.data.length > 0);
    assert.equal(binary.format, 'jpeg');
  });

  await t.test('getImageBinaryData returns null for invalid data URL', () => {
    const invalid = 'not-a-data-url';
    const result = getImageBinaryData(invalid);
    assert.equal(result, null);
  });

  await t.test('generateMediaFilename creates PNG filename', () => {
    const filename = generateMediaFilename('png', 0);
    assert.equal(filename, 'image1.png');
  });

  await t.test('generateMediaFilename creates JPEG filename', () => {
    const filename = generateMediaFilename('jpeg', 2);
    assert.equal(filename, 'image3.jpg');
  });

  await t.test('estimateImageDimensions returns null for invalid data URL', () => {
    const result = estimateImageDimensions('not-a-data-url');
    assert.equal(result, null);
  });

  await t.test('validateImage returns valid for well-formed JPEG data URL', () => {
    const jpegDataUrl = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEAYABgAAD/2wBDAA==';
    const result = validateImage(jpegDataUrl);

    assert.equal(result.valid, true);
  });

  await t.test('validateImage returns invalid for unsupported format', () => {
    const unsupportedUrl = 'data:image/webp;base64,ABC123';
    const result = validateImage(unsupportedUrl);

    assert.equal(result.valid, false);
  });
});
