/**
 * Test script to debug OCR parsing with simulated OCR text from Dolo-650 packaging
 */

const { parseMedicineText } = require('./textParser');

// Simulated OCR text from Dolo-650 packaging (common OCR artifacts included)
const simulatedOcrTexts = [
  {
    name: "Clean Dolo-650 OCR",
    text: `Dolo-650
Paracetamol Tablets IP
650 mg
Ipca Laboratories Ltd
Batch No. D240156
MFG 01/2025
EXP 12/2026`
  },
  {
    name: "Noisy OCR with line breaks",
    text: `Dolo - 650
PARACETAMOL TABLETS IP
650mg
IPCA LABORATORIES LTD
BATCH NO D240156
MFG: 01/2025
EXP: 12/2026`
  },
  {
    name: "OCR with promotional text",
    text: `FAST RELIEF
PAIN RELIEVER
Dolo-650 Tablets
Paracetamol 650 mg
Ipca Laboratories Ltd.
Batch No.: D240156
MFD: 01/2025
EXP: 12/2026
MRP: ₹25.00`
  },
  {
    name: "Realistic noisy OCR",
    text: `DOLO - 650
Paracetamol Tablets IP
650 mg
IPCA LABORATORIES LTD
BATCH NO D240156
MFG 01/2025
EXP 12/2026
MRP 25.00
INCL OF ALL TAXES`
  },
  {
    name: "Missing manufacturer",
    text: `Dolo-650
Paracetamol 650 mg
Batch No. D240156
MFG 01/2025
EXP 12/2026`
  },
  {
    name: "Missing batch number",
    text: `Dolo-650
Paracetamol Tablets IP
650 mg
Ipca Laboratories Ltd
MFG 01/2025
EXP 12/2026`
  },
  {
    name: "DD/MM/YYYY dates",
    text: `Dolo-650
Paracetamol Tablets IP
650 mg
Ipca Laboratories Ltd
Batch No. D240156
MFG 01/01/2025
EXP 31/12/2026`
  },
  {
    name: "Different brand - Crocin",
    text: `Crocin Advance
Paracetamol 500 mg
Tablets
GlaxoSmithKline Pharmaceuticals Ltd
Batch No. CRN500
MFG 06/2024
EXP 05/2026`
  },
];

console.log("=== OCR Parsing Test Results ===\n");

for (const testCase of simulatedOcrTexts) {
  console.log(`--- ${testCase.name} ---`);
  console.log(`Input: ${JSON.stringify(testCase.text)}`);

  const result = parseMedicineText(testCase.text);

  console.log("Results:");
  console.log(`  Medicine Name: '${result.medicineName}'`);
  console.log(`  Generic Name: '${result.genericName}'`);
  console.log(`  Strength: '${result.strength}'`);
  console.log(`  Dosage Form: '${result.dosageForm}'`);
  console.log(`  Manufacturer: '${result.manufacturer}'`);
  console.log(`  Batch Number: '${result.batchNumber}'`);
  console.log(`  Manufacturing Date: '${result.manufacturingDate}' (raw: '${result.manufacturingDateRaw}')`);
  console.log(`  Expiry Date: '${result.expiryDate}' (raw: '${result.expiryDateRaw}')`);
  console.log("  Confidence Scores:");
  for (const [key, value] of Object.entries(result.confidenceScores)) {
    console.log(`    ${key}: ${value.toFixed(2)}`);
  }
  console.log(`  Needs Review: ${result.needsReview.length > 0 ? result.needsReview.join(', ') : 'None'}`);
  console.log(`  Overall OCR Confidence: ${result.overallConfidence}`);
  console.log();
}

// Test specific regex issues
console.log("=== Regex Debug ===\n");

const testText = `Dolo-650
Paracetamol Tablets IP
650 mg
Ipca Laboratories Ltd
Batch No. D240156
MFG 01/2025
EXP 12/2026`;

// Test strength regex
const strengthRegex = /\b(\d+(?:\.\d+)?\s*(?:mg|mcg|g|ml|iu|mEq|%)(?:\s*(?:w\/v|w\/w))?)\b/i;
console.log("Strength matches:", testText.match(strengthRegex));

// Test batch regex (updated)
const batchRegex = /\b(?:batch|b\.?\s*no\.?|b\.?n\.?|lot|lot\.?\s*no\.?|b\/n)\s*[:.\-#]?\s*([A-Za-z0-9][A-Za-z0-9\-\/]*)/i;
console.log("Batch matches:", testText.match(batchRegex));

// Test manufacturer regex
const manufacturerRegex = /\b(?:Mfg\.?\s*by|Manufactured\s*by|Mfd\.?\s*by|Marketed\s*by|Made\s*by)\s*[:.\-]?\s*([^\r\n,;]+)/i;
console.log("Manufacturer matches:", testText.match(manufacturerRegex));

// Test expiry regex
const expiryRegex = /\b(?:EXP(?:IRY)?(?:\s*DATE)?|EXPIRATION|USE\s*BEFORE|BEST\s*BEFORE)\s*[:.\-]?\s*([A-Za-z]{3,9}\s*[-/. ]\s*\d{2,4}|\d{1,2}\s*[-/.]\s*\d{1,2}\s*[-/.]\s*\d{2,4}|\d{1,2}\s*[-/.]\s*\d{2,4}|\d{4}\s*[-/.]\s*\d{1,2}\s*[-/.]\s*\d{1,2})/i;
console.log("Expiry matches:", testText.match(expiryRegex));

// Test manufacturing regex
const mfgRegex = /\b(?:(?:MFG|MFD)(?:\s*DATE)?|DATE\s*OF\s*MFG|MANUFACTURED\s*ON?)\s*[:.\-]?\s*([A-Za-z]{3,9}\s*[-/. ]\s*\d{2,4}|\d{1,2}\s*[-/.]\s*\d{1,2}\s*[-/.]\s*\d{2,4}|\d{1,2}\s*[-/.]\s*\d{2,4}|\d{4}\s*[-/.]\s*\d{1,2}\s*[-/.]\s*\d{1,2})/i;
console.log("MFG matches:", testText.match(mfgRegex));