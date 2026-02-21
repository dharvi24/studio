import { PersonalizedReadinessFeedbackInput } from "@/ai/flows/personalized-readiness-feedback-flow";

export type ReadinessScores = {
  productScore: number;
  serviceScore: number;
  shortlistProb: number;
  interviewProb: number;
};

export function calculateReadinessScores(input: PersonalizedReadinessFeedbackInput): ReadinessScores {
  // 1. PRODUCT READINESS SCORE (0-100)
  // DSA (40%): Medium/Hard questions carry more weight
  const dsaProduct = Math.min(100, (input.dsaDifficultyDistribution.medium * 1.5 + input.dsaDifficultyDistribution.hard * 3) / 2);
  
  // Projects (25%): AI/Fullstack > CRUD
  const projectWeights = input.projectTypes.reduce((acc, type) => {
    if (type.toLowerCase().includes('ai') || type.toLowerCase().includes('full-stack')) return acc + 20;
    return acc + 10;
  }, 0);
  const projectProduct = Math.min(100, projectWeights + (input.internshipExperience ? 30 : 0));

  // Core Subjects (20%): Average of OS, DBMS, CN, OOPS
  const coreProduct = (input.coreSubjectKnowledge.os + input.coreSubjectKnowledge.dbms + input.coreSubjectKnowledge.cn + input.coreSubjectKnowledge.oops) * 5;

  // Behavioral/Resume (15%)
  const behavioralProduct = (input.communicationSkillRating * 10) + (input.resumeReviewed ? 50 : 0);

  const productScore = (dsaProduct * 0.4) + (projectProduct * 0.25) + (coreProduct * 0.2) + (behavioralProduct * 0.15);

  // 2. SERVICE READINESS SCORE (0-100)
  // DSA Easy (20%)
  const dsaService = Math.min(100, input.dsaDifficultyDistribution.easy * 2);
  
  // Aptitude & Communication (40%)
  const softService = (input.aptitudePreparationLevel * 10) + (input.communicationSkillRating * 10);
  
  // Consistency & Mock (40%)
  const effortService = (input.consistencyStudyDaysPerWeek * 10) + (input.mockInterviewsAttempted * 10);

  const serviceScore = (dsaService * 0.2) + (softService * 0.4) + (effortService * 0.4);

  // 3. PROBABILITY PREDICTIONS
  // Simplified logic based on readiness scores
  const primaryScore = input.targetPlacementType === 'product-based' ? productScore : serviceScore;
  
  // Shortlist Chance: Base 30% + Readiness contribution
  const shortlistProb = Math.min(95, 30 + (primaryScore * 0.6));
  
  // First Round Clear Chance: Base 20% + Readiness contribution + Mock weight
  const interviewProb = Math.min(95, 20 + (primaryScore * 0.5) + (input.mockInterviewsAttempted * 2));

  return {
    productScore: Math.round(productScore),
    serviceScore: Math.round(serviceScore),
    shortlistProb: Math.round(shortlistProb),
    interviewProb: Math.round(interviewProb)
  };
}