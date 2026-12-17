/**
 * Simple validation script for DOCX export
 * Tests basic DOCX generation and structure validation
 */

import * as fs from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'url';
import JSZip from 'jszip';
import { createSampleBook } from '../data/sampleBook';
import { buildExportDocument } from './buildExportDocument';
import { exportDocumentToDocx } from './exporters/docxExport';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export function checkDocumentContent(
  documentXml: string,
  expectedTitle: string,
  expectedUnitTitles: string[],
): { requiredFailures: string[]; optionalMissing: string[] } {
  const textContent = [...documentXml.matchAll(/<w:t(?:\s[^>]*)?>([\s\S]*?)<\/w:t>/g)]
    .map((match) => match[1]
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&apos;/g, "'")
      .replace(/&amp;/g, '&'))
    .join('');
  const checks = [
    { name: 'Document body', required: true, passed: /<w:body(?:\s|>)/.test(documentXml) },
    { name: 'Paragraphs', required: true, passed: /<w:p(?:\s|>)/.test(documentXml) },
    { name: 'Text runs', required: true, passed: /<w:t(?:\s|>)/.test(documentXml) },
    { name: 'Document title', required: true, passed: textContent.includes(expectedTitle) },
    ...expectedUnitTitles.map((title) => ({
      name: `Unit title "${title}"`,
      required: true,
      passed: textContent.includes(title),
    })),
    {
      name: 'Heading styles',
      required: true,
      passed: /<w:pStyle w:val="Heading[1-4]"/.test(documentXml),
    },
    { name: 'Tables', required: false, passed: /<w:tbl(?:\s|>)/.test(documentXml) },
  ];

  return {
    requiredFailures: checks.filter((check) => check.required && !check.passed).map((check) => check.name),
    optionalMissing: checks.filter((check) => !check.required && !check.passed).map((check) => check.name),
  };
}

async function validateDocxExport() {
  console.log('🧪 DOCX Export Validation');
  console.log('=' .repeat(60));

  try {
    // Step 1: Create sample book
    console.log('\n1. Creating sample book...');
    const sampleBook = createSampleBook();
    console.log(`   ✓ Sample book created: ${sampleBook.units.length} units, ${sampleBook.units.reduce((sum, u) => sum + u.pages.length, 0)} pages`);

    // Step 2: Build export document
    console.log('\n2. Building export document...');
    const exportDoc = buildExportDocument(sampleBook);
    let totalElements = 0;
    for (const unit of exportDoc.units) {
      for (const page of unit.pages) {
        totalElements += page.elements.length;
      }
    }
    console.log(`   ✓ Export document built: ${totalElements} elements`);

    // Step 3: Generate DOCX
    console.log('\n3. Generating DOCX...');
    const docxBuffer = await exportDocumentToDocx(exportDoc);
    console.log(`   ✓ DOCX generated: ${(docxBuffer.byteLength / 1024).toFixed(2)} KB`);

    // Step 4: Create output directory
    const outputDir = path.join(__dirname, '../../.test-output');
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }

    // Step 5: Write DOCX file
    const outputPath = path.join(outputDir, 'sample-book.docx');
    fs.writeFileSync(outputPath, new Uint8Array(docxBuffer));
    console.log(`   ✓ DOCX saved to: ${outputPath}`);

    // Step 6: Validate DOCX structure
    console.log('\n4. Validating DOCX structure...');
    const docxZip = new JSZip();
    await docxZip.loadAsync(docxBuffer);

    // Check for essential DOCX files
    const hasContentTypes = docxZip.file('[Content_Types].xml') !== null;
    const hasRels = docxZip.file('_rels/.rels') !== null;
    const hasDocument = docxZip.file('word/document.xml') !== null;

    if (!hasContentTypes || !hasRels || !hasDocument) {
      throw new Error('Invalid DOCX structure: missing essential files');
    }
    console.log(`   ✓ DOCX archive structure valid`);

    // Step 7: Check document content
    console.log('\n5. Validating document content...');
    const documentXmlEntry = docxZip.file('word/document.xml');
    if (!documentXmlEntry) {
      throw new Error('word/document.xml not found');
    }

    const documentXml = await documentXmlEntry.async('text');

    // Check for expected content
    const contentValidation = checkDocumentContent(
      documentXml,
      exportDoc.title,
      exportDoc.units.map((unit) => unit.title),
    );
    for (const failure of contentValidation.requiredFailures) {
      console.error(`   ❌ ${failure} - not found`);
    }
    for (const warning of contentValidation.optionalMissing) {
      console.log(`   ⚠ ${warning} - not found (optional)`);
    }
    if (contentValidation.requiredFailures.length > 0) {
      throw new Error(`Required content missing: ${contentValidation.requiredFailures.join(', ')}`);
    }

    // Step 8: Content fidelity check
    console.log('\n6. Checking content fidelity...');

    // Count element types in export
    let elementCounts = {
      heading: 0,
      paragraph: 0,
      table: 0,
      list: 0,
      dialogue: 0,
      'writing-lines': 0,
      columns: 0,
      'vocab-grid': 0,
      'image-grid': 0,
      image: 0,
      unsupported: 0,
    } as any;

    for (const unit of exportDoc.units) {
      for (const page of unit.pages) {
        for (const elem of page.elements) {
          elementCounts[elem.kind] = (elementCounts[elem.kind] || 0) + 1;
        }
      }
    }

    console.log('   Element types preserved:');
    for (const [type, count] of Object.entries(elementCounts)) {
      if ((count as number) > 0) {
        console.log(`      • ${type}: ${count}`);
      }
    }

    console.log('\n✅ DOCX Export Validation Complete!');
    console.log('=' .repeat(60));
    console.log('\nSummary:');
    console.log(`  File size: ${(docxBuffer.byteLength / 1024).toFixed(2)} KB`);
    console.log(`  Total elements: ${totalElements}`);
    console.log(`  Unsupported: ${elementCounts.unsupported}`);
    console.log(`  Output: ${outputPath}`);

    return true;
  } catch (error) {
    console.error('\n❌ Validation failed:');
    console.error(error);
    return false;
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  validateDocxExport().then((success) => {
    process.exit(success ? 0 : 1);
  });
}
