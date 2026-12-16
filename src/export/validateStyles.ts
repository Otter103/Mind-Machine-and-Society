import * as fs from 'fs';
import JSZip from 'jszip';

async function validateDocxStyles(filePath: string) {
  console.log('🔍 Detailed DOCX Style Validation');
  console.log('=' .repeat(60));

  const buffer = fs.readFileSync(filePath);
  const zip = new JSZip();
  await zip.loadAsync(buffer);

  // Extract styles.xml
  const stylesEntry = zip.file('word/styles.xml');
  if (!stylesEntry) {
    console.log('❌ No styles.xml found');
    return;
  }

  const stylesXml = await stylesEntry.async('text');

  // Count style definitions
  const styleMatches = stylesXml.match(/<w:style[^>]*w:styleId="([^"]*)"/g) || [];
  console.log(`\n✓ Found ${styleMatches.length} styles defined`);

  // Check for custom styles
  const customStyles = ['BodyText', 'Instruction', 'Callout'];
  console.log('\n📋 Custom Styles:');
  for (const style of customStyles) {
    if (stylesXml.includes(`w:styleId="${style}"`)) {
      console.log(`  ✓ ${style}`);
    } else {
      console.log(`  ❌ ${style} - NOT FOUND`);
    }
  }

  // Check for heading styles
  const headingStyles = ['Heading1', 'Heading2', 'Heading3', 'Heading4', 'Heading5'];
  console.log('\n📊 Heading Styles:');
  for (const style of headingStyles) {
    if (stylesXml.includes(`w:styleId="${style}"`)) {
      console.log(`  ✓ ${style}`);
    } else {
      console.log(`  ❌ ${style} - NOT FOUND`);
    }
  }

  // Extract document.xml to check style usage
  const docEntry = zip.file('word/document.xml');
  if (!docEntry) {
    console.log('❌ No document.xml found');
    return;
  }

  const docXml = await docEntry.async('text');

  // Count style usage
  console.log('\n📝 Style Usage in Document:');
  const styleUsageMap: Record<string, number> = {};

  const styleRefMatches = docXml.matchAll(/<w:pStyle w:val="([^"]*)"/g);
  for (const match of styleRefMatches) {
    const styleId = match[1];
    styleUsageMap[styleId] = (styleUsageMap[styleId] || 0) + 1;
  }

  // Sort by count
  const sortedUsage = Object.entries(styleUsageMap).sort((a, b) => b[1] - a[1]);
  for (const [style, count] of sortedUsage.slice(0, 15)) {
    console.log(`  ${style}: ${count} times`);
  }

  // Check for custom style references
  console.log('\n🎯 Custom Style References:');
  for (const style of customStyles) {
    const count = styleUsageMap[style] || 0;
    if (count > 0) {
      console.log(`  ✓ ${style}: ${count} paragraphs`);
    } else {
      console.log(`  ⚠ ${style}: ${count} paragraphs (not used yet)`);
    }
  }

  // Check for text runs with formatting
  const boldRuns = (docXml.match(/<w:b\/>/g) || []).length;
  const italicRuns = (docXml.match(/<w:i\/>/g) || []).length;
  const underlineRuns = (docXml.match(/<w:u /g) || []).length;

  console.log('\n✨ Character Formatting:');
  console.log(`  Bold runs: ${boldRuns}`);
  console.log(`  Italic runs: ${italicRuns}`);
  console.log(`  Underline runs: ${underlineRuns}`);

  // Check document structure
  const paragraphs = (docXml.match(/<w:p>/g) || []).length;
  const tables = (docXml.match(/<w:tbl>/g) || []).length;

  console.log('\n📐 Document Structure:');
  console.log(`  Paragraphs: ${paragraphs}`);
  console.log(`  Tables: ${tables}`);

  console.log('\n' + '=' .repeat(60));
}

// Run from command line
const filePath = process.argv[2] || './.test-output/sample-book.docx';
validateDocxStyles(filePath).catch(console.error);
