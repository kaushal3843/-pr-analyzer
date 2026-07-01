interface ParsedAnalysis {
  summary: string;
  highRiskChanges: string;
  security: string;
  potentialBugs: string;
  testing: string;
  riskScore: number;
}

export function parseReviewReport(
  raw: string,
  dbSummary: string,
  dbSecurity: string,
  dbTesting: string,
  dbRiskScore: number
): ParsedAnalysis {
  if (!raw) {
    return {
      summary: dbSummary || '',
      highRiskChanges: '',
      security: dbSecurity || '',
      potentialBugs: '',
      testing: dbTesting || '',
      riskScore: dbRiskScore || 5,
    };
  }

  const extractSection = (header: string, nextHeaders: string[]): string => {
    const escHeader = header.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
    const nextPattern = nextHeaders
      .map((h) => h.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&'))
      .join('|');
    const regex = new RegExp(`${escHeader}\\s*([\\s\\S]*?)(?:${nextPattern}|$)`, 'i');
    const match = raw.match(regex);
    return match ? match[1].trim() : '';
  };

  const summary = extractSection('SUMMARY:', [
    'HIGH_RISK_CHANGES:',
    'SECURITY:',
    'POTENTIAL_BUGS:',
    'TESTING:',
    'RISK_SCORE:',
  ]);
  const highRiskChanges = extractSection('HIGH_RISK_CHANGES:', [
    'SECURITY:',
    'POTENTIAL_BUGS:',
    'TESTING:',
    'RISK_SCORE:',
  ]);
  const security = extractSection('SECURITY:', [
    'POTENTIAL_BUGS:',
    'TESTING:',
    'RISK_SCORE:',
  ]);
  const potentialBugs = extractSection('POTENTIAL_BUGS:', [
    'TESTING:',
    'RISK_SCORE:',
  ]);
  const testing = extractSection('TESTING:', ['RISK_SCORE:']);

  let riskScore = dbRiskScore;
  const riskMatch = raw.match(/RISK_SCORE:\s*(\d+)/i);
  if (riskMatch) {
    const parsedScore = parseInt(riskMatch[1], 10);
    if (!isNaN(parsedScore)) {
      riskScore = parsedScore;
    }
  }

  return {
    summary: summary || dbSummary || '',
    highRiskChanges: highRiskChanges || '',
    security: security || dbSecurity || '',
    potentialBugs: potentialBugs || '',
    testing: testing || dbTesting || '',
    riskScore: riskScore || dbRiskScore || 5,
  };
}
