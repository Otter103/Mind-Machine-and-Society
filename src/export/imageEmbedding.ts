/**
 * Image Embedding for DOCX Export
 *
 * Handles extraction and embedding of images in Word documents.
 * Supports:
 * - Base64 data URLs (data:image/png;base64,...)
 * - PNG and JPEG formats
 * - Missing image handling
 * - Media relationship management
 */

export interface MediaAsset {
  dataUrl: string;
  name?: string;
  format?: 'png' | 'jpeg';
}

export type MediaMap = Record<string, MediaAsset>;

/**
 * Extract format and binary data from a data URL.
 *
 * Returns:
 * - format: 'png' | 'jpeg' | 'unknown'
 * - binaryData: Uint8Array
 * - mimeType: 'image/png' | 'image/jpeg' | 'unknown'
 */
export function parseImageDataUrl(
  dataUrl: string,
): { format: 'png' | 'jpeg' | 'unknown'; binaryData: Uint8Array; mimeType: string } {
  if (!dataUrl || !dataUrl.startsWith('data:')) {
    return { format: 'unknown', binaryData: new Uint8Array(0), mimeType: 'unknown' };
  }

  // Parse data URL: data:image/png;base64,<data>
  const match = dataUrl.match(/^data:([^;]+);base64,(.+)$/);
  if (!match) {
    return { format: 'unknown', binaryData: new Uint8Array(0), mimeType: 'unknown' };
  }

  const mimeType = match[1];
  const base64Data = match[2];

  // Decode base64
  let format: 'png' | 'jpeg' | 'unknown' = 'unknown';
  if (mimeType === 'image/png') {
    format = 'png';
  } else if (mimeType === 'image/jpeg' || mimeType === 'image/jpg') {
    format = 'jpeg';
  }

  // Convert base64 to binary
  const binaryString = atob(base64Data);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }

  return { format, binaryData: bytes, mimeType };
}

/**
 * Generate media filename based on format and sequence.
 */
export function generateMediaFilename(format: 'png' | 'jpeg' | 'unknown', index: number): string {
  const extension = format === 'png' ? 'png' : format === 'jpeg' ? 'jpg' : 'bin';
  return `image${index + 1}.${extension}`;
}

/**
 * Convert image data URL to binary data for docx ImageRun.
 *
 * Returns the binary data and format information.
 * Returns null if image format is unsupported or data is missing.
 */
export function getImageBinaryData(
  dataUrl: string,
): { data: Uint8Array; format: 'png' | 'jpeg' | 'unknown' } | null {
  const { format, binaryData, mimeType } = parseImageDataUrl(dataUrl);

  if (format === 'unknown' || binaryData.length === 0) {
    return null;
  }

  return { data: binaryData, format };
}

/**
 * Estimate image dimensions from base64 data.
 *
 * This is a simplified approach that works for some image formats.
 * PNG: Check dimensions in IHDR chunk (bytes 16-24)
 * JPEG: Requires more complex SOI/SOF marker parsing
 *
 * Returns { width, height } in pixels, or null if unable to determine.
 */
export function estimateImageDimensions(dataUrl: string): { width: number; height: number } | null {
  const { format, binaryData } = parseImageDataUrl(dataUrl);

  if (format === 'png' && binaryData.length >= 24) {
    // PNG IHDR chunk at bytes 8-24
    // Bytes 16-20: width (big-endian)
    // Bytes 20-24: height (big-endian)
    try {
      const width = new DataView(binaryData.buffer, 16, 4).getUint32(0, false);
      const height = new DataView(binaryData.buffer, 20, 4).getUint32(0, false);
      return { width, height };
    } catch {
      return null;
    }
  }

  // JPEG parsing would be more complex, skipping for now
  return null;
}

/**
 * Calculate effective resolution (DPI) for an image.
 *
 * DPI = pixel_dimension / displayed_width_in_inches
 *
 * Example: 1200px wide displayed at 4 inches = 300 DPI
 *
 * Returns null if dimensions cannot be determined.
 */
export function calculateEffectiveDpi(
  dataUrl: string,
  displayWidthInches: number,
): { dpi: number; suffientForPrinting: boolean } | null {
  const dimensions = estimateImageDimensions(dataUrl);
  if (!dimensions) {
    return null;
  }

  const dpi = Math.round(dimensions.width / displayWidthInches);
  const sufficientForPrinting = dpi >= 300; // Standard print quality

  return { dpi, suffientForPrinting: sufficientForPrinting };
}

/**
 * Validate image data for DOCX embedding.
 *
 * Returns object with validation result and any warnings.
 */
export function validateImage(
  dataUrl: string,
  options?: { maxSizeMb?: number },
): { valid: boolean; warnings: string[]; errors: string[] } {
  const { format, binaryData } = parseImageDataUrl(dataUrl);
  const warnings: string[] = [];
  const errors: string[] = [];

  if (format === 'unknown') {
    errors.push('Unsupported image format. Only PNG and JPEG are supported.');
  }

  if (binaryData.length === 0) {
    errors.push('No image data found in data URL.');
  }

  const sizeMb = binaryData.length / (1024 * 1024);
  const maxSizeMb = options?.maxSizeMb || 10;
  if (sizeMb > maxSizeMb) {
    errors.push(`Image size (${sizeMb.toFixed(2)} MB) exceeds limit (${maxSizeMb} MB).`);
  }

  // Check for printing resolution
  const dpiInfo = calculateEffectiveDpi(dataUrl, 4);
  if (dpiInfo && !dpiInfo.suffientForPrinting) {
    warnings.push(
      `Image effective resolution (${dpiInfo.dpi} DPI at 4" width) may be insufficient for high-quality printing.`,
    );
  }

  return {
    valid: errors.length === 0,
    warnings,
    errors,
  };
}
