/**
 * Number formatter utilities for bill numbers, receipt numbers, etc.
 */

/**
 * Parse a formatted number (e.g., "BIL-202603-00001")
 * Returns components: prefix, year, month, date, sequence
 */
export interface ParsedNumber {
  prefix: string;
  year?: string;
  month?: string;
  date?: string;
  sequence: string;
  full: string;
}

export const parseFormattedNumber = (formattedNumber: string): ParsedNumber | null => {
  // Common pattern: PREFIX-YYYYMM-##### or PREFIX-YYYY-##### or PREFIX-#####
  const patterns = [
    /^([A-Z]+)-(\d{4})(\d{2})-(\d+)$/, // BIL-202603-00001
    /^([A-Z]+)-(\d{4})-(\d+)$/, // BIL-2026-00001
    /^([A-Z]+)-(\d+)$/, // BIL-00001
  ];

  for (const pattern of patterns) {
    const match = formattedNumber.match(pattern);
    if (match) {
      if (match.length === 5) {
        // Pattern: PREFIX-YYYYMM-SEQUENCE
        return {
          prefix: match[1],
          year: match[2],
          month: match[3],
          sequence: match[4],
          full: formattedNumber,
        };
      } else if (match.length === 4) {
        // Pattern: PREFIX-YYYY-SEQUENCE
        return {
          prefix: match[1],
          year: match[2],
          sequence: match[3],
          full: formattedNumber,
        };
      } else if (match.length === 3) {
        // Pattern: PREFIX-SEQUENCE
        return {
          prefix: match[1],
          sequence: match[2],
          full: formattedNumber,
        };
      }
    }
  }

  return null;
};

/**
 * Format a bill number with styling
 * Returns JSX-compatible object with parts for styling
 */
export interface FormattedNumberParts {
  prefix: string;
  period?: string;
  sequence: string;
  separator: string;
}

export const getNumberParts = (formattedNumber: string): FormattedNumberParts => {
  const parsed = parseFormattedNumber(formattedNumber);
  
  if (!parsed) {
    return {
      prefix: '',
      sequence: formattedNumber,
      separator: '',
    };
  }

  let period = '';
  if (parsed.year && parsed.month) {
    period = `${parsed.year}${parsed.month}`;
  } else if (parsed.year) {
    period = parsed.year;
  }

  return {
    prefix: parsed.prefix,
    period,
    sequence: parsed.sequence,
    separator: '-',
  };
};

/**
 * Validate bill number format
 */
export const isValidNumberFormat = (
  number: string,
  expectedPrefix?: string
): boolean => {
  const parsed = parseFormattedNumber(number);
  
  if (!parsed) {
    return false;
  }

  if (expectedPrefix && parsed.prefix !== expectedPrefix) {
    return false;
  }

  return true;
};

/**
 * Extract sequence number
 */
export const getSequenceNumber = (formattedNumber: string): number | null => {
  const parsed = parseFormattedNumber(formattedNumber);
  if (!parsed) return null;
  
  return parseInt(parsed.sequence, 10);
};

/**
 * Extract period (YYYYMM)
 */
export const getPeriod = (formattedNumber: string): string | null => {
  const parsed = parseFormattedNumber(formattedNumber);
  if (!parsed) return null;
  
  if (parsed.year && parsed.month) {
    return `${parsed.year}-${parsed.month}`;
  }
  
  if (parsed.year) {
    return parsed.year;
  }
  
  return null;
};

/**
 * Compare two bill numbers (for sorting)
 */
export const compareNumbers = (a: string, b: string): number => {
  const parsedA = parseFormattedNumber(a);
  const parsedB = parseFormattedNumber(b);

  if (!parsedA || !parsedB) {
    return a.localeCompare(b);
  }

  // Compare prefix
  if (parsedA.prefix !== parsedB.prefix) {
    return parsedA.prefix.localeCompare(parsedB.prefix);
  }

  // Compare year
  if (parsedA.year && parsedB.year && parsedA.year !== parsedB.year) {
    return parsedA.year.localeCompare(parsedB.year);
  }

  // Compare month
  if (parsedA.month && parsedB.month && parsedA.month !== parsedB.month) {
    return parsedA.month.localeCompare(parsedB.month);
  }

  // Compare sequence
  const seqA = parseInt(parsedA.sequence, 10);
  const seqB = parseInt(parsedB.sequence, 10);
  return seqA - seqB;
};

/**
 * Format sample number based on config
 */
export const buildSampleNumber = (
  prefix: string,
  includeYear: boolean,
  includeMonth: boolean,
  separator: string,
  sequenceLength: number
): string => {
  const parts: string[] = [prefix];
  
  const now = new Date();
  if (includeYear && includeMonth) {
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    parts.push(`${year}${month}`);
  } else if (includeYear) {
    parts.push(String(now.getFullYear()));
  }
  
  const sequence = '1'.padStart(sequenceLength, '0');
  parts.push(sequence);
  
  return parts.join(separator);
};

/**
 * Get display format string
 */
export const buildFormatString = (
  prefix: string,
  includeYear: boolean,
  includeMonth: boolean,
  separator: string,
  sequenceLength: number
): string => {
  const parts: string[] = [prefix];
  
  if (includeYear && includeMonth) {
    parts.push('YYYYMM');
  } else if (includeYear) {
    parts.push('YYYY');
  }
  
  const hashmarks = '#'.repeat(sequenceLength);
  parts.push(hashmarks);
  
  return parts.join(separator);
};
