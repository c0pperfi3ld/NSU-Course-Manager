/**
 * Pick the best `count` scores from an array.
 * Returns { bestScores, average, sum }.
 */
export function calculateBestOf(scores, bestCount) {
  if (!scores || scores.length === 0) return { bestScores: [], average: 0, sum: 0 };
  
  const validScores = scores.filter(s => s != null && !isNaN(s));
  if (validScores.length === 0) return { bestScores: [], average: 0, sum: 0 };
  
  const count = bestCount && bestCount > 0 ? Math.min(bestCount, validScores.length) : validScores.length;
  const sorted = [...validScores].sort((a, b) => b - a);
  const bestScores = sorted.slice(0, count);
  const sum = bestScores.reduce((acc, s) => acc + s, 0);
  
  return {
    bestScores,
    average: sum / bestScores.length,
    sum,
  };
}

/**
 * Calculate the total for a single assessment type.
 * 
 * assessment shape:
 * {
 *   typeName: 'Quiz',
 *   enabled: true,
 *   weight: 20,        // percentage of total course grade
 *   bestOf: null,       // null = all, or number
 *   entries: [{ id, label, score, total, notes }]
 * }
 * 
 * Returns { percentage, weightedContribution, entryCount, countedCount }
 */
export function calculateAssessmentTotal(assessment) {
  if (!assessment || !assessment.enabled) {
    return { percentage: 0, weightedContribution: 0, entryCount: 0, countedCount: 0 };
  }

  const entries = assessment.entries || [];
  const validEntries = entries.filter(e => e.score != null && e.total != null && e.total > 0);
  
  if (validEntries.length === 0) {
    return { percentage: 0, weightedContribution: 0, entryCount: entries.length, countedCount: 0 };
  }

  // Calculate percentage for each entry
  const percentages = validEntries.map(e => (e.score / e.total) * 100);
  
  // Apply best-of logic
  const { average, bestScores } = calculateBestOf(percentages, assessment.bestOf);
  
  const weight = assessment.weight || 0;
  const weightedContribution = (average / 100) * weight;

  return {
    percentage: Math.round(average * 100) / 100,
    weightedContribution: Math.round(weightedContribution * 100) / 100,
    entryCount: entries.length,
    countedCount: bestScores.length,
  };
}

/**
 * Calculate the total accumulated score for a course from all assessments.
 * Returns { totalPercentage, totalWeight, coveredWeight, assessmentResults, rawTotalPercentage, curveApplied }
 *
 * options: { curve: number, curveEnabled: boolean }
 *   If curveEnabled and curve > 0, the curve is added to the weighted score
 *   before computing the percentage. This is the "faculty bonus" — adding
 *   extra marks to the total. Result is capped at 100%.
 */
export function calculateCourseTotal(assessments, options = {}) {
  const { curve = 0, curveEnabled = false } = options;

  if (!assessments || assessments.length === 0) {
    return { totalPercentage: 0, totalWeight: 0, coveredWeight: 0, assessmentResults: [], rawTotalPercentage: 0, curveApplied: 0 };
  }

  let totalWeightedScore = 0;
  let totalWeight = 0;
  let coveredWeight = 0;
  const assessmentResults = [];

  for (const assessment of assessments) {
    // Only enabled assessments count toward the total weight — checked-off
    // (disabled) assessments should not affect the weight total.
    if (assessment.enabled) {
      totalWeight += assessment.weight || 0;
    }

    const result = calculateAssessmentTotal(assessment);
    assessmentResults.push({ ...result, typeName: assessment.typeName });

    if (assessment.enabled && result.countedCount > 0) {
      totalWeightedScore += result.weightedContribution;
      coveredWeight += assessment.weight || 0;
    }
  }

  // Raw percentage (no curve) — used for projections so the projection
  // tells the user what they need on remaining assessments to hit a target.
  // The curve is "free marks" the faculty gives on top.
  const rawTotalPercentage = coveredWeight > 0
    ? Math.round((totalWeightedScore / coveredWeight) * 100 * 100) / 100
    : 0;

  // Apply curve (faculty bonus) if enabled
  const curveApplied = (curveEnabled && curve > 0) ? curve : 0;
  const finalWeightedScore = totalWeightedScore + curveApplied;
  let totalPercentage = coveredWeight > 0
    ? Math.min(100, Math.round((finalWeightedScore / coveredWeight) * 100 * 100) / 100)
    : 0;

  return {
    totalPercentage,
    rawTotalPercentage,
    curveApplied: Math.round(curveApplied * 100) / 100,
    totalWeight,
    coveredWeight,
    totalWeightedScore: Math.round(totalWeightedScore * 100) / 100,
    assessmentResults,
  };
}

/**
 * Project what scores are needed on remaining assessments to hit a target percentage.
 */
export function projectNeededScores(assessments, targetPercentage) {
  const { totalWeightedScore, totalWeight, coveredWeight } = calculateCourseTotal(assessments);
  
  const remainingWeight = totalWeight - coveredWeight;
  if (remainingWeight <= 0) {
    return {
      currentPercentage: coveredWeight > 0 ? (totalWeightedScore / coveredWeight) * 100 : 0,
      neededPercentage: 0,
      remainingWeight: 0,
      possible: totalWeightedScore >= (targetPercentage / 100) * totalWeight,
      alreadyAchieved: totalWeightedScore >= (targetPercentage / 100) * totalWeight,
    };
  }

  const neededWeightedScore = (targetPercentage / 100) * totalWeight - totalWeightedScore;
  const neededPercentage = (neededWeightedScore / remainingWeight) * 100;

  return {
    currentPercentage: coveredWeight > 0 ? Math.round((totalWeightedScore / coveredWeight) * 100 * 100) / 100 : 0,
    neededPercentage: Math.round(neededPercentage * 100) / 100,
    remainingWeight,
    possible: neededPercentage <= 100,
    alreadyAchieved: neededPercentage <= 0,
  };
}
