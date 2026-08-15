import { NSU_GRADING_SCALE } from './constants';
import { calculateCourseTotal } from './scoring';

/**
 * Resolve a course's final percentage regardless of how it was enriched.
 * Prefers the pre-computed _calculatedPercentage (Sidebar); falls back to
 * _percentage (Dashboard); finally derives from raw assessments.
 * Returns { percentage, hasScores }.
 */
function resolveCourseScore(course) {
  // Pre-computed by the Sidebar's coursesWithPercentages memo
  if (course._calculatedPercentage != null && course._hasScores != null) {
    return { percentage: course._calculatedPercentage, hasScores: course._hasScores };
  }
  // Pre-computed by the Dashboard's enriched memo
  if (course._percentage != null && course._hasScores != null) {
    return { percentage: course._percentage, hasScores: course._hasScores };
  }
  // Derive from raw assessments
  if (course.assessments) {
    const { totalPercentage, assessmentResults } = calculateCourseTotal(course.assessments, {
      curve: course.curve || 0,
      curveEnabled: !!course.curveEnabled,
    });
    const countedEntries = (assessmentResults || []).reduce((sum, r) => sum + (r.countedCount || 0), 0);
    return { percentage: totalPercentage, hasScores: countedEntries > 0 };
  }
  return { percentage: 0, hasScores: false };
}

/**
 * Get letter grade and grade points for a numeric score.
 */
export function getLetterGrade(score, scale = NSU_GRADING_SCALE) {
  if (score == null || isNaN(score)) return { letter: '-', points: 0 };
  const rounded = Math.round(score * 100) / 100;
  for (const tier of scale) {
    if (rounded >= tier.min && rounded <= tier.max) {
      return { letter: tier.letter, points: tier.points };
    }
  }
  return { letter: 'F', points: 0 };
}

/**
 * Get the minimum score needed for a target letter grade.
 */
export function getMinScoreForGrade(targetLetter, scale = NSU_GRADING_SCALE) {
  const tier = scale.find(t => t.letter === targetLetter);
  return tier ? tier.min : null;
}

/**
 * Calculate weighted GPA for a list of courses.
 * Only considers courses with valid scores and credits.
 * Courses with no scored entries yet are excluded (don't drag GPA to 0).
 * Works with courses in any enrichment state (Sidebar, Dashboard, or raw).
 */
export function calculateGPA(courses, scale = NSU_GRADING_SCALE) {
  let totalPoints = 0;
  let totalCredits = 0;

  for (const course of courses) {
    if (course.credits <= 0) continue;
    const { percentage, hasScores } = resolveCourseScore(course);
    if (!hasScores) continue;
    const { points } = getLetterGrade(percentage, scale);
    totalPoints += points * course.credits;
    totalCredits += course.credits;
  }

  return totalCredits > 0 ? Math.round((totalPoints / totalCredits) * 100) / 100 : 0;
}

/**
 * Calculate CGPA across all semesters.
 * Only counts Doing/Done courses with at least one scored entry.
 */
export function calculateCGPA(allCourses, scale = NSU_GRADING_SCALE) {
  const gradedCourses = allCourses.filter(c => c.status === 'Done' || c.status === 'Doing');
  return calculateGPA(gradedCourses, scale);
}

/**
 * Calculate GPA for a specific semester.
 */
export function calculateSemesterGPA(allCourses, semester, scale = NSU_GRADING_SCALE) {
  const semCourses = allCourses.filter(
    c => c.semester === semester && (c.status === 'Done' || c.status === 'Doing')
  );
  return calculateGPA(semCourses, scale);
}

/**
 * Calculate what score is needed on remaining assessments to achieve a target grade.
 * Returns the required percentage on remaining weight, or null if impossible/already achieved.
 */
export function getRequiredScore(currentPercentage, currentWeight, targetLetter, totalWeight, scale = NSU_GRADING_SCALE) {
  const targetMin = getMinScoreForGrade(targetLetter, scale);
  if (targetMin == null) return null;

  // Edge case: no assessments configured. Any grade is trivially achievable
  // because there is no work to do. Show as "achieved" so the user isn't confused.
  if (totalWeight <= 0) {
    return { needed: 0, possible: true, alreadyAchieved: true };
  }

  const remainingWeight = totalWeight - currentWeight;

  // All assessments scored already — check current standing
  if (remainingWeight <= 0) {
    return currentPercentage >= targetMin
      ? { needed: 0, possible: true, alreadyAchieved: true }
      : { needed: Infinity, possible: false, alreadyAchieved: false };
  }

  // Solve: (currentPercentage * currentWeight + neededScore * remainingWeight) / totalWeight = targetMin
  // → neededScore = (targetMin * totalWeight - currentPercentage * currentWeight) / remainingWeight
  const earnedSoFar = (currentPercentage / 100) * currentWeight;
  const totalNeeded = (targetMin / 100) * totalWeight;
  const neededScore = ((totalNeeded - earnedSoFar) / remainingWeight) * 100;

  if (neededScore <= 0) {
    return { needed: 0, possible: true, alreadyAchieved: true };
  }
  if (neededScore > 100) {
    return { needed: Math.round(neededScore * 100) / 100, possible: false, alreadyAchieved: false };
  }
  return { needed: Math.round(neededScore * 100) / 100, possible: true, alreadyAchieved: false };
}
