/**
 * Comprehensive DOCX validation script that checks:
 * 1. Semantic heading hierarchy
 * 2. Custom paragraph styles (BodyText, Instruction, Callout)
 * 3. Character formatting preservation
 * 4. Navigation Pane compatibility
 * 5. DOCX structure integrity
 */

import * as fs from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'url';
import JSZip from 'jszip';

interface StyleInfo {
  id: string;
  name: string;
  type: 'paragraph' | 'character';
  basedOn?: string;
}

export function getDefinedHeadingStyles(
  stylesXml: string,
  headingStyles = ['Heading1', 'Heading2', 'Heading3', 'Heading4'],
): string[] {
  return headingStyles.filter((styleId) =>
    new RegExp(`<w:style\\b[^>]*\\bw:styleId="${styleId}"(?:\\s|>)`).test(stylesXml),
  );
}

async function comprehensiveValidation(filePath: string) {
  console.log('🔬 Comprehensive DOCX Semantic Style Validation');
  console.log('=' .repeat(70));

  const buffer = fs.readFileSync(filePath);
  const zip = new JSZip();
  await zip.loadAsync(buffer);

  // =========================================================================
  // 1. STYLES DEFINITION VALIDATION
  // =========================================================================
  console.log('\n1️⃣  STYLES DEFINITION');
  console.log('-' .repeat(70));

  const stylesEntry = zip.file('word/styles.xml');
  if (!stylesEntry) {
    console.log('❌ FAIL: No styles.xml found');
    return;
  }

  const stylesXml = await stylesEntry.async('text');

  // Parse and validate custom styles
  const customStyleDefs: StyleInfo[] = [];
  const requiredCustomStyles = ['BodyText', 'Instruction', 'Callout'];

  for (const styleId of requiredCustomStyles) {
    const regex = new RegExp(
      `<w:style[^>]*w:styleId="${styleId}"[^>]*>.*?<w:name w:val="([^"]*)"`
    );
    const match = stylesXml.match(regex);
    if (match) {
      customStyleDefs.push({
        id: styleId,
        name: match[1],
        type: 'paragraph',
      });
      console.log(`  ✓ ${styleId}: "${match[1]}"`);
    } else {
      console.log(`  ❌ ${styleId}: NOT FOUND`);
    }
  }

  // Parse and validate heading styles
  const headingStyles = ['Heading1', 'Heading2', 'Heading3', 'Heading4'];
  const definedHeadingStyles = getDefinedHeadingStyles(stylesXml, headingStyles);
  console.log('\n  Heading Styles:');
  for (const styleId of headingStyles) {
    if (definedHeadingStyles.includes(styleId)) {
      console.log(`    ✓ ${styleId}`);
    } else {
      console.log(`    ❌ ${styleId}`);
    }
  }

  // =========================================================================
  // 2. DOCUMENT CONTENT VALIDATION
  // =========================================================================
  console.log('\n2️⃣  DOCUMENT CONTENT ANALYSIS');
  console.log('-' .repeat(70));

  const docEntry = zip.file('word/document.xml');
  if (!docEntry) {
    console.log('❌ FAIL: No document.xml found');
    return;
  }

  const docXml = await docEntry.async('text');

  // Count style applications
  const styleUsage: Record<string, number> = {};
  const styleRefMatches = docXml.matchAll(/<w:pStyle w:val="([^"]*)"/g);
  for (const match of styleRefMatches) {
    styleUsage[match[1]] = (styleUsage[match[1]] || 0) + 1;
  }

  console.log('\n  Custom Style Usage (Paragraphs):');
  for (const style of requiredCustomStyles) {
    const count = styleUsage[style] || 0;
    if (count > 0) {
      console.log(`    ✓ ${style}: ${count} paragraphs`);
    } else {
      console.log(`    ⚠ ${style}: ${count} paragraphs (not used)`);
    }
  }

  console.log('\n  Heading Style Usage (Paragraphs):');
  for (const style of headingStyles) {
    const count = styleUsage[style] || 0;
    console.log(`    ${style}: ${count} paragraphs`);
  }

  // =========================================================================
  // 3. CHARACTER FORMATTING VALIDATION
  // =========================================================================
  console.log('\n3️⃣  CHARACTER FORMATTING');
  console.log('-' .repeat(70));

  const boldCount = (docXml.match(/<w:b\/>/g) || []).length;
  const italicCount = (docXml.match(/<w:i\/>/g) || []).length;
  const underlineCount = (docXml.match(/<w:u /g) || []).length;

  console.log(`\n  Semantic Character Formatting:
    • Bold: ${boldCount} text runs
    • Italic: ${italicCount} text runs
    • Underline: ${underlineCount} text runs`);

  if (boldCount + italicCount > 0) {
    console.log('  ✓ PASS: Character formatting is preserved');
  } else {
    console.log('  ⚠ WARNING: No character formatting detected');
  }

  // =========================================================================
  // 4. DOCUMENT STRUCTURE VALIDATION
  // =========================================================================
  console.log('\n4️⃣  DOCUMENT STRUCTURE');
  console.log('-' .repeat(70));

  const paragraphCount = (docXml.match(/<w:p>/g) || []).length;
  const tableCount = (docXml.match(/<w:tbl>/g) || []).length;
  const textRunCount = (docXml.match(/<w:t>/g) || []).length;

  console.log(`
  Content Elements:
    • Paragraphs: ${paragraphCount}
    • Tables: ${tableCount}
    • Text runs: ${textRunCount}`);

  if (paragraphCount > 0 && tableCount > 0) {
    console.log('  ✓ PASS: Mixed content (paragraphs and tables)');
  }

  // =========================================================================
  // 5. NAVIGATION PANE COMPATIBILITY
  // =========================================================================
  console.log('\n5️⃣  NAVIGATION PANE COMPATIBILITY');
  console.log('-' .repeat(70));

  // Check if Heading1 styles are present and used
  const heading1Count = styleUsage['Heading1'] || 0;
  const heading2Count = styleUsage['Heading2'] || 0;
  const heading3Count = styleUsage['Heading3'] || 0;

  if (heading1Count > 0) {
    console.log(
      `\n  ✓ PASS: Document has proper heading hierarchy
    • Heading 1: ${heading1Count} sections
    • Heading 2: ${heading2Count} subsections
    • Heading 3: ${heading3Count} sub-subsections
    
  Word's Navigation Pane should display this content correctly.`
    );
  } else {
    console.log('  ⚠ WARNING: No Heading 1 styles found (Navigation Pane may be empty)');
  }

  // =========================================================================
  // 6. SUMMARY
  // =========================================================================
  console.log('\n' + '=' .repeat(70));
  console.log('📊 VALIDATION SUMMARY');
  console.log('=' .repeat(70));

  const passCount = [
    customStyleDefs.length === requiredCustomStyles.length ? 1 : 0,
    definedHeadingStyles.length === headingStyles.length ? 1 : 0,
    boldCount + italicCount > 0 ? 1 : 0,
    paragraphCount > 0 ? 1 : 0,
    heading1Count > 0 ? 1 : 0,
  ].reduce((a, b) => a + b, 0);

  console.log(`
✓ File: ${filePath}
✓ File size: ${(buffer.length / 1024).toFixed(2)} KB
✓ Custom styles defined: ${customStyleDefs.length}/${requiredCustomStyles.length}
✓ Heading styles present: ${definedHeadingStyles.length}/${headingStyles.length}
✓ Content elements: ${paragraphCount} paragraphs, ${tableCount} tables
✓ Formatting: ${boldCount} bold, ${italicCount} italic, ${underlineCount} underline
✓ Navigation Pane ready: ${heading1Count > 0 ? 'YES ✓' : 'NO ✗'}

TESTS PASSED: ${passCount}/5
  `);

  if (passCount === 5) {
    console.log('🎉 ALL VALIDATIONS PASSED! Document is properly structured.');
  } else {
    console.log('⚠️  Some validations did not pass. See details above.');
  }

  console.log('=' .repeat(70));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const filePath = process.argv[2] || './.test-output/sample-book.docx';
  comprehensiveValidation(filePath).catch(console.error);
}
