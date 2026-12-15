/**
 * Utility function to parse raw OCR text extracted from medicine packaging
 * and identify structured medicine information using regex and pattern recognition.
 */

// Common generic medicine names (expandable list for better recognition)
const GENERIC_MEDICINE_NAMES = [
  // Analgesics/Antipyretics
  "paracetamol",
  "acetaminophen",
  "ibuprofen",
  "aspirin",
  "naproxen",
  "diclofenac",
  "celecoxib",
  "etoricoxib",
  "ketorolac",
  "nimesulide",
  "mefenamic acid",
  // Antibiotics
  "amoxicillin",
  "azithromycin",
  "ciprofloxacin",
  "doxycycline",
  "metronidazole",
  "cefixime",
  "cefpodoxime",
  "levofloxacin",
  "ofloxacin",
  "clarithromycin",
  "clindamycin",
  "erythromycin",
  "penicillin",
  "ampicillin",
  "cloxacillin",
  // Antihistamines
  "cetirizine",
  "loratadine",
  "fexofenadine",
  "diphenhydramine",
  "chlorpheniramine",
  "levocetirizine",
  "desloratadine",
  "bilastine",
  // Antacids/GI
  "omeprazole",
  "pantoprazole",
  "esomeprazole",
  "rabeprazole",
  "lansoprazole",
  "ranitidine",
  "famotidine",
  "domperidone",
  "ondansetron",
  "metoclopramide",
  // Cardiovascular
  "amlodipine",
  "atenolol",
  "metoprolol",
  "losartan",
  "telmisartan",
  "valsartan",
  "hydrochlorothiazide",
  "furosemide",
  "spironolactone",
  "atorvastatin",
  "rosuvastatin",
  // Diabetes
  "metformin",
  "glimepiride",
  "gliclazide",
  "sitagliptin",
  "vildagliptin",
  "pioglitazone",
  // Respiratory
  "salbutamol",
  "levosalbutamol",
  "formoterol",
  "tiotropium",
  "budesonide",
  "fluticasone",
  "montelukast",
  "theophylline",
  // CNS/Neurology
  "diazepam",
  "lorazepam",
  "clonazepam",
  "alprazolam",
  "zolpidem",
  "gabapentin",
  "pregabalin",
  "carbamazepine",
  "valproate",
  "levetiracetam",
  "topiramate",
  // Common brand names in India
  "dolo",
  "crocin",
  "calpol",
  "combiflam",
  "zerodol",
  "voveran",
  "hifenac",
  "taxam",
  "mahacef",
  "zifi",
  "cefoprox",
  "augmentin",
  "mox",
  "clavulin",
  "allegra",
  "zyrtec",
  "avomine",
  "stemetil",
  "perinorm",
  "pantocid",
  "razo",
  "stelara",
  "glucophage",
  "glycomet",
  "glimestar",
  "foracort",
  "seroflo",
  "asthalin",
  "levolin",
  "budecort",
  "telekast",
  "deriphyllin",
  // Vitamins/Supplements
  "vitamin",
  "calcium",
  "iron",
  "folic",
  "b12",
  "d3",
  "multivitamin",
  // Others
  "prednisolone",
  "dexamethasone",
  "hydrocortisone",
  "betamethasone",
  "tramadol",
  "codeine",
  "morphine",
  "fentanyl",
];

// Dosage form keywords to strip from medicine names
const DOSAGE_FORMS = [
  "tablet",
  "tablets",
  "tab",
  "tabs",
  "caplet",
  "caplets",
  "capsule",
  "capsules",
  "cap",
  "caps",
  "softgel",
  "softgels",
  "syrup",
  "syrups",
  "elixir",
  "linctus",
  "injection",
  "injections",
  "infusion",
  "vial",
  "ampoule",
  "ampoules",
  "cream",
  "creams",
  "ointment",
  "gel",
  "liniment",
  "lotion",
  "drop",
  "drops",
  "eye drop",
  "eye drops",
  "ear drop",
  "ear drops",
  "nasal drop",
  "nasal drops",
  "suspension",
  "oral solution",
  "solution",
  "inhaler",
  "respule",
  "respules",
  "rotacap",
  "rotacaps",
  "powder",
  "granules",
  "sachet",
  "sachets",
  "patch",
  "patches",
  "suppository",
  "suppositories",
  "film",
  "films",
  "strip",
  "strips",
];

// Pharmaceutical standards to strip
const PHARMA_STANDARDS = ["ip", "bp", "usp", "ph", "ep", "jp", "chp", "fpc"];

// Promotional/marketing text to reject
const PROMOTIONAL_KEYWORDS = [
  "relief",
  "fast",
  "quick",
  "rapid",
  "instant",
  "effective",
  "powerful",
  "strong",
  "gentle",
  "mild",
  "safe",
  "natural",
  "herbal",
  "ayurvedic",
  "homeopathic",
  "fever",
  "pain",
  "cold",
  "cough",
  "flu",
  "allergy",
  "headache",
  "migraine",
  "stomach",
  "gastric",
  "acidity",
  "indigestion",
  "nausea",
  "vomiting",
  "inflammation",
  "swelling",
  "joint",
  "muscle",
  "backache",
  "bodyache",
  "immunity",
  "boost",
  "energy",
  "vitality",
  "wellness",
  "health",
  "doctor",
  "recommended",
  "prescribed",
  "trusted",
  "no.1",
  "number 1",
  "clinically",
  "proven",
  "tested",
  "approved",
  "certified",
  "action",
  "formula",
  "technology",
  "advanced",
  "new",
  "improved",
  "extra",
  "maximum",
  "strength",
  "double",
  "triple",
  "plus",
  "forte",
];

// Known brand names (Indian market) - for brand name detection
// These don't necessarily have hyphens or numbers
const KNOWN_BRANDS = [
  "dolo",
  "crocin",
  "calpol",
  "combiflam",
  "zerodol",
  "voveran",
  "hifenac",
  "taxam",
  "mahacef",
  "zifi",
  "cefoprox",
  "augmentin",
  "mox",
  "clavulin",
  "allegra",
  "zyrtec",
  "avomine",
  "stemetil",
  "perinorm",
  "pantocid",
  "razo",
  "stelara",
  "glucophage",
  "glycomet",
  "glimestar",
  "foracort",
  "seroflo",
  "asthalin",
  "levolin",
  "budecort",
  "telekast",
  "deriphyllin",
  "advance",
  "rapid",
  "plus",
  "forte",
  "total",
  "cold",
  "flu",
  "max",
  "relief",
  "pain",
  "fever",
  "cough",
  "allergy",
  "synex",
  "cheston",
  "sinarest",
  "wikoryl",
  "maxtra",
  "zyrtec",
  "allegra",
  "avomine",
];

// Known pharmaceutical company suffixes for manufacturer detection
const PHARMA_COMPANY_SUFFIXES = [
  "ltd",
  "limited",
  "laboratories",
  "laboratory",
  "pharma",
  "pharmaceuticals",
  "pharmaceutical",
  "healthcare",
  "biotech",
  "biotechnology",
  "life sciences",
  "medicines",
  "drugs",
  "remedies",
  "therapeutics",
  "pvt",
  "private",
  "inc",
  "incorporated",
  "corp",
  "corporation",
  "co",
  "company",
  "llp",
  "llc",
  "gmbh",
  "ag",
  "sa",
  "nv",
  "bv",
];

// Build regex for company suffix detection
const COMPANY_SUFFIX_REGEX = new RegExp(
  `\\b(${PHARMA_COMPANY_SUFFIXES.join("|")})\\.?$`,
  "i",
);

const parseMedicineText = (text, tesseractConfidence = null) => {
  const emptyResult = {
    medicineName: "",
    genericName: "",
    strength: "",
    dosageForm: "",
    manufacturer: "",
    batchNumber: "",
    manufacturingDate: "",
    manufacturingDateRaw: "",
    expiryDate: "",
    expiryDateRaw: "",
    confidenceScores: {
      medicineName: 0,
      genericName: 0,
      strength: 0,
      dosageForm: 0,
      manufacturer: 0,
      batchNumber: 0,
      manufacturingDate: 0,
      expiryDate: 0,
    },
    needsReview: [],
    overallConfidence: tesseractConfidence || 0,
  };

  if (!text || typeof text !== "string") {
    return emptyResult;
  }

  const lines = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  let medicineName = "";
  let genericName = "";
  let strength = "";
  let dosageForm = "";
  let manufacturer = "";
  let batchNumber = "";
  let manufacturingDate = "";
  let manufacturingDateRaw = "";
  let expiryDate = "";
  let expiryDateRaw = "";

  // 1. Strength - extract first, as it helps identify medicine lines
  // But validate it's not a date (year > 1000)

  // 1. Strength extraction
  const strengthUnits = "mg|mcg|μg|g|ml|iu|meq|%";

  const normalStrengthRegex = new RegExp(
    `\\b(\\d+(?:\\.\\d+)?)\\s*(${strengthUnits})\\b`,
    "gi",
  );

  const splitStrengthRegex = new RegExp(
    `\\b(\\d{1,3})\\s+(\\d{2,3})\\s+[^\\d]{0,10}?(${strengthUnits})\\b`,
    "gi",
  );

  const strengthCandidates = [];

  for (const match of text.matchAll(normalStrengthRegex)) {
    const value = Number(match[1]);

    if (value > 0 && value < 1000) {
      strengthCandidates.push(`${match[1]} ${match[2]}`);
    }
  }

  for (const match of text.matchAll(splitStrengthRegex)) {
    const value = Number(`${match[1]}${match[2]}`);

    if (value > 0 && value < 1000) {
      strengthCandidates.push(`${value} ${match[3]}`);
    }
  }

  strength = strengthCandidates[0] || "";

  const strengthRegex =
    /\b(\d+(?:\.\d+)?\s*(?:mg|mcg|g|ml|iu|mEq|%)(?:\s*(?:w\/v|w\/w))?)\b/gi;

  const strengthMatches = [...text.matchAll(strengthRegex)];
  for (const match of strengthMatches) {
    const candidate = match[1].replace(/\s+/g, " ").trim();
    // Validate: strength value should not be a year (1000+)
    const numMatch = candidate.match(/^(\d+(?:\.\d+)?)/);
    if (numMatch) {
      const num = parseFloat(numMatch[1]);
      if (num < 1000) {
        // Not a year
        strength = candidate;
        break;
      }
    }
  }

  // 2. Dosage form
  const dosageForms = [
    {
      name: "Tablet",
      regex: /\b(?:tablets?|tabs?|caplets?|dispersible tablets?)\b/i,
    },
    { name: "Capsule", regex: /\b(?:capsules?|caps?|softgels?)\b/i },
    { name: "Syrup", regex: /\b(?:syrups?|elixir|linctus)\b/i },
    { name: "Injection", regex: /\b(?:injections?|infusion|vial|ampoule)\b/i },
    { name: "Cream", regex: /\b(?:creams?|ointment|gel|liniment|lotion)\b/i },
    { name: "Drops", regex: /\b(?:eye drops?|ear drops?|nasal drops?)\b/i },
    { name: "Suspension", regex: /\b(?:suspension|oral solution|solution)\b/i },
    { name: "Inhaler", regex: /\b(?:inhaler|respules?|rotacaps?)\b/i },
    { name: "Powder", regex: /\b(?:powder|granules|sachet)\b/i },
    { name: "Patch", regex: /\b(?:patch|transdermal)\b/i },
    { name: "Suppository", regex: /\b(?:suppository|suppositories)\b/i },
    { name: "Film", regex: /\b(?:film|strip)\b/i },
  ];

  for (const item of dosageForms) {
    if (item.regex.test(text)) {
      dosageForm = item.name;
      break;
    }
  }

  // 3. Batch number - label-aware regex to capture actual value after label
  // Matches: Batch No., Batch No, Batch:, B.No., B.No, Lot No., Lot, etc.
  // Requires separator (space, :, ., -, #) after label before capturing value
  const batchRegex =
    /\b(?:batch\s*(?:no\.?)?|b\.?\s*no\.?|b\.?n\.?|lot\s*(?:no\.?)?|lot\.?\s*no\.?|b\/n)[\s:.\-#]+\s*([A-Za-z0-9][A-Za-z0-9\-\/]{2,})/i;

  const batchMatch = text.match(batchRegex);
  if (batchMatch?.[1]) {
    const value = batchMatch[1].trim();
    // Reject label fragments (only NO, BATCH, LOT)
    if (!/^(MFG|MFD|EXP|DATE|PRICE|RS|MRP|NO|BATCH|LOT)$/i.test(value)) {
      batchNumber = value;
    }
  }

  // 4. Date normalizer
  const normalizeDate = (value, useEndOfMonth = false) => {
    if (!value) return { normalized: "", raw: "" };

    const dateStr = value.trim().replace(/,/g, "");
    const raw = dateStr; // Keep original for display

    const months = {
      jan: "01",
      january: "01",
      feb: "02",
      february: "02",
      mar: "03",
      march: "03",
      apr: "04",
      april: "04",
      may: "05",
      jun: "06",
      june: "06",
      jul: "07",
      july: "07",
      aug: "08",
      august: "08",
      sep: "09",
      sept: "09",
      september: "09",
      oct: "10",
      october: "10",
      nov: "11",
      november: "11",
      dec: "12",
      december: "12",
    };

    const toYear = (yearText) => {
      const year = Number(yearText);
      return yearText.length === 2 ? 2000 + year : year;
    };

    const formatMonthYear = (year, month) => {
      if (month < 1 || month > 12) return "";
      const day = useEndOfMonth ? new Date(year, month, 0).getDate() : 1;
      return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    };

    // Example: MAY 2026, MAY-26
    const namedMonthMatch = dateStr.match(
      /^([A-Za-z]{3,9})[\/.\-\s]+(\d{2,4})$/i,
    );
    if (namedMonthMatch) {
      const month = months[namedMonthMatch[1].toLowerCase()];
      const year = toYear(namedMonthMatch[2]);
      if (month) {
        return { normalized: formatMonthYear(year, Number(month)), raw };
      }
    }

    // Example: 05/2026, 05-26
    const monthYearMatch = dateStr.match(/^(\d{1,2})[\/.\-](\d{2,4})$/);
    if (monthYearMatch) {
      const month = Number(monthYearMatch[1]);
      const year = toYear(monthYearMatch[2]);
      return { normalized: formatMonthYear(year, month), raw };
    }

    // Example: 2026-05-12
    const isoMatch = dateStr.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
    if (isoMatch) {
      const [, year, month, day] = isoMatch;
      const date = new Date(Number(year), Number(month) - 1, Number(day));
      if (
        date.getFullYear() === Number(year) &&
        date.getMonth() === Number(month) - 1 &&
        date.getDate() === Number(day)
      ) {
        return {
          normalized: `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`,
          raw,
        };
      }
      return { normalized: "", raw };
    }

    // Indian packaging commonly uses DD/MM/YYYY.
    // Try exact match first
    let fullDateMatch = dateStr.match(
      /^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{2,4})$/,
    );
    // If not exact, try to extract from within a string
    if (!fullDateMatch) {
      fullDateMatch = dateStr.match(
        /(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{2,4})/,
      );
    }

    if (fullDateMatch) {
      const day = Number(fullDateMatch[1]);
      const month = Number(fullDateMatch[2]);
      const year = toYear(fullDateMatch[3]);

      const date = new Date(year, month - 1, day);
      if (
        month >= 1 &&
        month <= 12 &&
        date.getFullYear() === year &&
        date.getMonth() === month - 1 &&
        date.getDate() === day
      ) {
        return {
          normalized: `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`,
          raw,
        };
      }
    }

    return { normalized: "", raw };
  };

  // 5. Expiry date - with label context
  const expiryMatch = text.match(
    /\b(?:EXP(?:IRY)?(?:\s*DATE)?|EXPIRATION|USE\s*BEFORE|BEST\s*BEFORE)\s*[:.\-]?\s*([A-Za-z]{3,9}\s*[-/. ]\s*\d{2,4}|\d{1,2}\s*[-/.]\s*\d{1,2}\s*[-/.]\s*\d{2,4}|\d{1,2}\s*[-/.]\s*\d{2,4}|\d{4}\s*[-/.]\s*\d{1,2}\s*[-/.]\s*\d{1,2})/i,
  );

  if (expiryMatch?.[1]) {
    const result = normalizeDate(expiryMatch[1], true);
    expiryDate = result.normalized;
    expiryDateRaw = result.raw;
  }

  // 6. Manufacturing date - with label context

  // 6. Manufacturing date - improved label detection

  const manufacturingMatch = text.match(
    /\b(?:(?:MFG|MFD)(?:[\s.:-]*DATE)?|DATE[\s.:-]*OF[\s.:-]*MFG|MANUFACTURING[\s.:-]*DATE|MANUFACTURED[\s.:-]*ON?)\s*[:.\-]?\s*([A-Za-z]{3,9}\s*[-/. ]\s*\d{2,4}|\d{1,2}\s*[-/.]\s*\d{1,2}\s*[-/.]\s*\d{2,4}|\d{1,2}\s*[-/.]\s*\d{2,4}|\d{4}\s*[-/.]\s*\d{1,2}\s*[-/.]\s*\d{1,2})/i,
  );

  if (manufacturingMatch?.[1]) {
    const result = normalizeDate(manufacturingMatch[1], false);

    manufacturingDate = result.normalized;
    manufacturingDateRaw = result.raw;
  }

  // 7. Manufacturer - improved multi-strategy extraction

  const isValidManufacturer = (value) => {
    if (!value) return false;

    const candidate = value
      .replace(/^[^A-Za-z]+/, "")
      .replace(/[|,;]+$/g, "")
      .replace(/\s+/g, " ")
      .trim();

    if (candidate.length < 4 || candidate.length > 80) return false;

    if (!/[A-Za-z]{3}/.test(candidate)) return false;
    if (/^\d+$/.test(candidate)) return false;

    if (/^(no|date|batch|mrp|price|qty)$/i.test(candidate)) {
      return false;
    }

    return candidate;
  };

  // Strategy 1: Explicit manufacturer labels
  const manufacturerMatch = text.match(
    /\b(?:Mfg|Mig|Manufactured|Mfd|Marketed|Made)\.?\s*by\s*[:.\-]?\s*([^\r\n]+)/i,
  );

  if (manufacturerMatch?.[1]) {
    const candidate = isValidManufacturer(manufacturerMatch[1]);

    if (candidate && COMPANY_SUFFIX_REGEX.test(candidate)) {
      manufacturer = candidate;
    }
  }

  // Strategy 2: Search company-name lines
  if (!manufacturer) {
    for (const line of lines) {
      const candidate = line
        .replace(/[|]+/g, " ")
        .replace(/^[^A-Za-z]+/, "")
        .replace(/[^A-Za-z0-9&().,\s-]/g, "")
        .replace(/\s+/g, " ")
        .trim();

      if (candidate.length < 4 || candidate.length > 80) continue;

      if (!/[A-Za-z]{3}/.test(candidate)) continue;

      if (/^\d/.test(candidate)) continue;

      if (
        /^(MFG|MFD|EXP|BATCH|MRP|PRICE|QTY|NET|TABLET|CAPSULE|SYRUP|INJECTION|CREAM|DROP)/i.test(
          candidate,
        )
      ) {
        continue;
      }

      if (COMPANY_SUFFIX_REGEX.test(candidate)) {
        manufacturer = candidate;
        break;
      }
    }
  }

  // 8. Medicine name and generic name - IMPROVED ALGORITHM
  const nameResult = extractMedicineNames(lines, text, strength, dosageForm);
  medicineName = nameResult.brandName;
  genericName = nameResult.genericName;

  // 9. Calculate meaningful confidence scores
  const confidenceScores = calculateConfidenceScores(
    {
      medicineName,
      genericName,
      strength,
      dosageForm,
      manufacturer,
      batchNumber,
      manufacturingDate,
      expiryDate,
      manufacturingDateRaw,
      expiryDateRaw,
    },
    text,
    tesseractConfidence,
  );

  // Determine fields needing review
  const needsReview = [];
  if (confidenceScores.medicineName < 0.6) needsReview.push("medicineName");
  if (confidenceScores.genericName < 0.6) needsReview.push("genericName");
  if (confidenceScores.strength < 0.6) needsReview.push("strength");
  if (confidenceScores.manufacturer < 0.5) needsReview.push("manufacturer");
  if (confidenceScores.batchNumber < 0.5) needsReview.push("batchNumber");
  if (confidenceScores.manufacturingDate < 0.5)
    needsReview.push("manufacturingDate");
  if (confidenceScores.expiryDate < 0.5) needsReview.push("expiryDate");

  return {
    medicineName,
    genericName,
    strength,
    dosageForm,
    manufacturer,
    batchNumber,
    manufacturingDate,
    manufacturingDateRaw,
    expiryDate,
    expiryDateRaw,
    confidenceScores,
    needsReview,
    overallConfidence: tesseractConfidence || 0,
  };
};

/**
 * Extract both brand name and generic name from OCR lines
 */
function extractMedicineNames(lines, fullText, strength, dosageForm) {
  const brandCandidates = [];
  const genericCandidates = [];

  // Build regex patterns
  const genericNamePattern = new RegExp(
    `\\b(${GENERIC_MEDICINE_NAMES.join("|")})\\b`,
    "i",
  );
  const promotionalPattern = new RegExp(
    `\\b(${PROMOTIONAL_KEYWORDS.join("|")})\\b`,
    "i",
  );
  const pharmaStandardPattern = new RegExp(
    `\\b(${PHARMA_STANDARDS.join("|")})\\b`,
    "i",
  );
  const dosageFormPattern = new RegExp(
    `\\b(${DOSAGE_FORMS.join("|")})\\b`,
    "i",
  );

  // Pattern for brand names: words with hyphens, numbers, or capitalized words
  // e.g., Dolo-650, Crocin, Calpol-500
  const brandNamePattern = /\b([A-Z][a-zA-Z]*[-]?[A-Za-z0-9]+)\b/;

  for (const line of lines) {
    const cleaned = cleanCandidate(line);

    if (cleaned.length < 3 || cleaned.length > 60) continue;
    if (isNoiseLine(cleaned)) continue;
    if (promotionalPattern.test(cleaned)) continue;

    // Check for generic name
    if (genericNamePattern.test(cleaned)) {
      const score = scoreGenericNameCandidate(
        cleaned,
        genericNamePattern,
        dosageFormPattern,
        pharmaStandardPattern,
        strength,
        fullText,
      );
      if (score > 0) {
        genericCandidates.push({ name: cleaned, score, originalLine: line });
      }
    }

    // Check for brand name (contains hyphen, number, or is a known brand)
    // Known brands that might not match generic patterns
    const hasBrandCharacteristics =
      /[-]/.test(cleaned) ||
      /\d/.test(cleaned) ||
      KNOWN_BRANDS.some((b) => cleaned.toLowerCase().includes(b));

    if (hasBrandCharacteristics || brandNamePattern.test(cleaned)) {
      const score = scoreBrandNameCandidate(
        cleaned,
        genericNamePattern,
        dosageFormPattern,
        pharmaStandardPattern,
        strength,
        fullText,
      );
      if (score > 0) {
        brandCandidates.push({ name: cleaned, score, originalLine: line });
      }
    }
  }

  // Also check compound candidates
  const compoundCandidates = extractCompoundCandidates(
    fullText,
    genericNamePattern,
    dosageFormPattern,
    pharmaStandardPattern,
    strength,
  );
  for (const c of compoundCandidates) {
    // Classify as brand or generic based on content
    // Contains known brand names from KNOWN_BRANDS list
    const isKnownBrand = KNOWN_BRANDS.some((b) =>
      c.name.toLowerCase().includes(b),
    );
    // Contains hyphen or number suggests brand (like Dolo-650)
    const hasBrandChars = /[-]/.test(c.name) || /\d/.test(c.name);
    // Starts with capital and not all generic pattern
    const startsWithCapital = /^[A-Z]/.test(c.name);

    if (
      isKnownBrand ||
      hasBrandChars ||
      (startsWithCapital && !genericNamePattern.test(c.name))
    ) {
      brandCandidates.push(c);
    } else {
      genericCandidates.push(c);
    }
  }

  // Sort and pick best
  brandCandidates.sort((a, b) => b.score - a.score);
  genericCandidates.sort((a, b) => b.score - a.score);

  let brandName = "";
  let genericName = "";

  if (brandCandidates.length > 0) {
    const best = brandCandidates[0];
    brandName = cleanMedicineName(
      best.name,
      dosageFormPattern,
      pharmaStandardPattern,
      true,
    );
  }

  if (genericCandidates.length > 0) {
    const best = genericCandidates[0];
    genericName = cleanMedicineName(
      best.name,
      dosageFormPattern,
      pharmaStandardPattern,
      false,
    );
  }

  // If no brand name but we have generic, use generic as fallback
  if (!brandName && genericName) {
    brandName = genericName;
  }

  return { brandName, genericName };
}

/**
 * Score a generic name candidate
 */
function scoreGenericNameCandidate(
  cleaned,
  genericNamePattern,
  dosageFormPattern,
  pharmaStandardPattern,
  strength,
  fullText,
) {
  let score = 0;
  const words = cleaned.split(/\s+/);
  const lowerCleaned = cleaned.toLowerCase();

  const meaningfulWords = words.filter((w) => w.length >= 3);
  if (meaningfulWords.length === 0) return 0;

  // STRONG POSITIVE: Contains a known generic medicine name
  if (genericNamePattern.test(cleaned)) {
    score += 50;
    const firstWord = words[0].toLowerCase();
    if (GENERIC_MEDICINE_NAMES.includes(firstWord)) {
      score += 10;
    }
  }

  // POSITIVE: Contains strength info
  if (
    strength &&
    cleaned.toLowerCase().includes(strength.toLowerCase().replace(/\s+/g, ""))
  ) {
    score += 15;
  }

  // POSITIVE: Contains dosage form
  if (dosageFormPattern.test(cleaned)) {
    score += 10;
  }

  // POSITIVE: Line appears early
  const lineIndex = fullText
    .split(/\r?\n/)
    .findIndex((l) => l.trim() === cleaned || l.trim().includes(cleaned));
  if (lineIndex >= 0 && lineIndex < 5) {
    score += 5;
  }

  // POSITIVE: Reasonable word count
  if (words.length >= 2 && words.length <= 4) {
    score += 5;
  } else if (words.length === 1 && words[0].length >= 5) {
    score += 3;
  }

  // POSITIVE: Alphabetic primarily
  if (/^[A-Za-z\s\-\.\(\)\/]+$/.test(cleaned)) {
    score += 3;
  }

  // NEGATIVE: Contains pharmaceutical standard
  if (pharmaStandardPattern.test(cleaned)) {
    score -= 5;
  }

  // NEGATIVE: Too many words
  if (words.length > 5) {
    score -= 10;
  }

  // NEGATIVE: All caps short words
  if (
    words.length <= 2 &&
    words.every((w) => w === w.toUpperCase() && w.length <= 3)
  ) {
    score -= 15;
  }

  // NEGATIVE: Promotional keywords
  if (PROMOTIONAL_KEYWORDS.some((kw) => lowerCleaned.includes(kw))) {
    score -= 20;
  }

  // NEGATIVE: Contains numbers (generic names typically don't have numbers)
  if (/\d/.test(cleaned)) {
    score -= 10;
  }

  return score;
}

/**
 * Score a brand name candidate
 */
function scoreBrandNameCandidate(
  cleaned,
  genericNamePattern,
  dosageFormPattern,
  pharmaStandardPattern,
  strength,
  fullText,
) {
  let score = 0;
  const words = cleaned.split(/\s+/);
  const lowerCleaned = cleaned.toLowerCase();

  const meaningfulWords = words.filter((w) => w.length >= 3);
  if (meaningfulWords.length === 0) return 0;

  // STRONG POSITIVE: Known brand name pattern (hyphen + number like Dolo-650)
  if (/[A-Za-z]+-\d+/.test(cleaned)) {
    score += 60;
  }

  // STRONG POSITIVE: Contains known brand name
  if (KNOWN_BRANDS.some((b) => lowerCleaned.includes(b))) {
    score += 50;
  }

  // POSITIVE: Contains strength info
  if (
    strength &&
    cleaned.toLowerCase().includes(strength.toLowerCase().replace(/\s+/g, ""))
  ) {
    score += 15;
  }

  // POSITIVE: Contains dosage form
  if (dosageFormPattern.test(cleaned)) {
    score += 10;
  }

  // POSITIVE: Line appears early
  const lineIndex = fullText
    .split(/\r?\n/)
    .findIndex((l) => l.trim() === cleaned || l.trim().includes(cleaned));
  if (lineIndex >= 0 && lineIndex < 5) {
    score += 5;
  }

  // POSITIVE: Reasonable word count (1-3 words typical for brand names)
  if (words.length >= 1 && words.length <= 3) {
    score += 5;
  }

  // POSITIVE: Title case or mixed case (brand names usually capitalized)
  if (/^[A-Z][a-zA-Z0-9\-]*(\s+[A-Z][a-zA-Z0-9\-]*)*$/.test(cleaned)) {
    score += 5;
  }

  // NEGATIVE: Contains pharmaceutical standard
  if (pharmaStandardPattern.test(cleaned)) {
    score -= 5;
  }

  // NEGATIVE: Too many words
  if (words.length > 4) {
    score -= 10;
  }

  // NEGATIVE: All caps short words
  if (
    words.length <= 2 &&
    words.every((w) => w === w.toUpperCase() && w.length <= 3)
  ) {
    score -= 15;
  }

  // NEGATIVE: Promotional keywords
  if (PROMOTIONAL_KEYWORDS.some((kw) => lowerCleaned.includes(kw))) {
    score -= 20;
  }

  // NEGATIVE: Is a known generic name (prefer brand over generic)
  if (genericNamePattern.test(cleaned) && !/\d|[-]/.test(cleaned)) {
    score -= 15;
  }

  return score;
}

/**
 * Extract compound candidates like "Paracetamol Tablets IP" or "Amoxicillin 500 mg"
 */
function extractCompoundCandidates(
  fullText,
  genericNamePattern,
  dosageFormPattern,
  pharmaStandardPattern,
  strength,
) {
  const candidates = [];
  const lines = fullText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  for (const line of lines) {
    const match = line.match(
      new RegExp(
        `\\b(${GENERIC_MEDICINE_NAMES.join("|")})` + // Generic name
          `(?:\\s+\\d+(?:\\.\\d+)?\\s*(?:mg|mcg|g|ml|iu|mEq|%))?` + // Optional strength
          `(?:\\s+(?:${DOSAGE_FORMS.join("|")}))?` + // Optional dosage form
          `(?:\\s+(?:${PHARMA_STANDARDS.join("|")}))?` + // Optional pharma standard
          `\\b`,
        "i",
      ),
    );

    if (match) {
      const candidate = match[0].trim();
      if (candidate.length >= 5 && candidate.length <= 60) {
        let score = 40;
        if (genericNamePattern.test(candidate)) score += 20;
        if (
          strength &&
          candidate
            .toLowerCase()
            .includes(strength.toLowerCase().replace(/\s+/g, ""))
        )
          score += 10;
        if (dosageFormPattern.test(candidate)) score += 5;

        candidates.push({ name: candidate, score, originalLine: line });
      }
    }
  }

  return candidates;
}

/**
 * Clean a candidate line for evaluation
 */
function cleanCandidate(line) {
  return line
    .replace(/[^a-zA-Z0-9\s\-\.\(\)\/]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Check if a line is obvious noise
 */
function isNoiseLine(line) {
  const noisePatterns = [
    /^(MFG|MFD|EXP|EXPIRY|BATCH|LOT|PRICE|MRP|RS)$/i,
    /^(KEEP|STORE|DOSAGE|SCHEDULE|WARNING|PRESCRIPTION)$/i,
    /^(COMPOSITION|MANUFACTURED|MARKETED|NET|QTY|QUANTITY)$/i,
    /^(DATE|USE BEFORE|BEST BEFORE)$/i,
    /^[\d\s\-\/\.]+$/, // Only numbers and separators
    /^[^a-zA-Z]*$/, // No letters at all
  ];

  return noisePatterns.some((pattern) => pattern.test(line));
}

/**
 * Clean the final medicine name by removing dosage forms and pharma standards
 */
function cleanMedicineName(
  name,
  dosageFormPattern,
  pharmaStandardPattern,
  isBrand = false,
) {
  let cleaned = name;

  // Remove pharma standards (IP, BP, USP, etc.)
  cleaned = cleaned.replace(pharmaStandardPattern, "").trim();

  // Remove dosage forms (Tablets, Capsules, etc.)
  cleaned = cleaned.replace(dosageFormPattern, "").trim();

  // Remove strength patterns (e.g., "650 mg", "500mg")
  cleaned = cleaned
    .replace(/\b\d+(?:\.\d+)?\s*(?:mg|mcg|g|ml|iu|mEq|%)\b/gi, "")
    .trim();

  // Remove concentration patterns (e.g., "5mg/5ml", "75mg/3ml")
  cleaned = cleaned
    .replace(
      /\b\d+(?:\.\d+)?\s*(?:mg|mcg|g|ml|iu|mEq|%)\s*\/\s*\d+(?:\.\d+)?\s*(?:mg|mcg|g|ml|iu|mEq|%)\b/gi,
      "",
    )
    .trim();

  // Clean up extra spaces, slashes, and punctuation
  cleaned = cleaned
    .replace(/\s+/g, " ")
    .replace(/[\/\|\\]+/g, " ")
    .replace(/^[\s\-\.\/\\\|]+|[\s\-\.\/\\\|]+$/g, "")
    .trim();

  // Remove any remaining single-character artifacts
  cleaned = cleaned.replace(/\b\w\b/g, "").trim();

  // Title case the result (but preserve brand name casing like Dolo-650)
  if (isBrand && /[A-Za-z]+-\d+/.test(cleaned)) {
    // Already has brand format, preserve it
    return (
      cleaned.charAt(0).toUpperCase() +
      cleaned
        .slice(1)
        .toLowerCase()
        .replace(/-\d+/, (m) => m.toUpperCase())
    );
  }
  return toTitleCase(cleaned);
}

/**
 * Convert string to title case
 */
function toTitleCase(str) {
  return str.replace(/\b\w+/g, (word) => {
    // Keep certain abbreviations uppercase
    const upperCases = [
      "ip",
      "bp",
      "usp",
      "ph",
      "mg",
      "mcg",
      "ml",
      "iu",
      "meq",
      "od",
      "bd",
      "tds",
      "hs",
      "iv",
      "im",
      "sc",
      "pr",
    ];
    const lower = word.toLowerCase();
    if (upperCases.includes(lower)) return lower.toUpperCase();
    return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
  });
}

/**
 * Calculate meaningful confidence scores
 */
function calculateConfidenceScores(fields, fullText, tesseractConfidence) {
  const scores = {
    medicineName: 0,
    genericName: 0,
    strength: 0,
    dosageForm: 0,
    manufacturer: 0,
    batchNumber: 0,
    manufacturingDate: 0,
    expiryDate: 0,
  };

  const lines = fullText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  const hasLabels = {
    manufacturer: /\b(Mfg|Manufactured|Marketed|Made)\b/i.test(fullText),
    batchNumber: /\b(Batch|Lot|B\.?\s*No)\b/i.test(fullText),
    manufacturingDate: /\b(MFG|MFD)\b/i.test(fullText),
    expiryDate: /\b(EXP|Expiry)\b/i.test(fullText),
  };

  // Medicine name confidence
  if (fields.medicineName) {
    let score = 0.3;
    const lowerName = fields.medicineName.toLowerCase();

    // Boost for brand name pattern (hyphen + number)
    if (/[A-Za-z]+-\d+/.test(fields.medicineName)) score += 0.3;

    // Boost for known brand
    const knownBrands = [
      "dolo",
      "crocin",
      "calpol",
      "combiflam",
      "zerodol",
      "voveran",
    ];
    if (knownBrands.some((b) => lowerName.includes(b))) score += 0.25;

    // Boost for known generic
    if (GENERIC_MEDICINE_NAMES.some((n) => lowerName.includes(n))) score += 0.2;

    // Boost for early position
    const idx = lines.findIndex((l) => l.toLowerCase().includes(lowerName));
    if (idx >= 0 && idx < 3) score += 0.15;

    // Boost if label context exists (not directly applicable but check proximity to strength)
    if (
      fields.strength &&
      fullText.toLowerCase().includes(fields.strength.toLowerCase())
    )
      score += 0.1;

    scores.medicineName = Math.min(score, 0.95);
  }

  // Generic name confidence
  if (fields.genericName) {
    let score = 0.3;
    if (
      GENERIC_MEDICINE_NAMES.some((n) =>
        fields.genericName.toLowerCase().includes(n),
      )
    )
      score += 0.3;
    if (
      fields.strength &&
      fullText.toLowerCase().includes(fields.strength.toLowerCase())
    )
      score += 0.15;
    scores.genericName = Math.min(score, 0.9);
  }

  // Strength confidence
  if (fields.strength) {
    let score = 0.5;
    // Higher if label-like context (mg, ml, etc. present)
    if (/\d+\s*(mg|mcg|g|ml|iu|mEq|%)\b/i.test(fullText)) score += 0.25;
    // Higher if not confused with date (value < 1000)
    const num = parseFloat(fields.strength);
    if (!isNaN(num) && num < 1000) score += 0.2;
    scores.strength = Math.min(score, 0.95);
  }

  // Dosage form confidence
  if (fields.dosageForm) {
    scores.dosageForm = 0.8; // High confidence when pattern matched
  }

  // Manufacturer confidence

  // Manufacturing date confidence - already extracted in main parseMedicineText function

  if (fields.manufacturer) {
    let score = 0.3;

    if (COMPANY_SUFFIX_REGEX.test(fields.manufacturer)) {
      score += 0.3;
    }

    if (fields.manufacturer.length > 5) {
      score += 0.2;
    }

    scores.manufacturer = Math.min(score, 0.9);
  }

  if (fields.manufacturingDate) {
    let score = 0.4;
    if (hasLabels.manufacturingDate) score += 0.3;
    if (fields.manufacturingDateRaw) score += 0.15;
    scores.manufacturingDate = Math.min(score, 0.9);
  }

  if (fields.manufacturingDate) {
    let score = 0.4;
    if (hasLabels.manufacturingDate) score += 0.3;
    if (fields.manufacturingDateRaw) score += 0.15;
    scores.manufacturingDate = Math.min(score, 0.9);
  }

  // Expiry date confidence
  if (fields.expiryDate) {
    let score = 0.4;
    if (hasLabels.expiryDate) score += 0.3;
    if (fields.expiryDateRaw) score += 0.15;
    scores.expiryDate = Math.min(score, 0.9);
  }

  return scores;
}

module.exports = { parseMedicineText };
