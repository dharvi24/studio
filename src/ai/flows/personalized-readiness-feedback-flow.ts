'use server';
/**
 * @fileOverview A Genkit flow that analyzes a student's placement readiness metrics
 * and generates a personalized report with weak areas, improvement suggestions,
 * and a prioritized 30-day action plan.
 *
 * - personalizedReadinessFeedback - A function that handles the personalized feedback generation process.
 * - PersonalizedReadinessFeedbackInput - The input type for the personalizedReadinessFeedback function.
 * - PersonalizedReadinessFeedbackOutput - The return type for the personalizedReadinessFeedback function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PersonalizedReadinessFeedbackInputSchema = z.object({
  // Technical
  totalDsaQuestionsSolved: z.number().describe('Total Data Structures and Algorithms questions solved.'),
  dsaDifficultyDistribution: z.object({
    easy: z.number().describe('Number of easy DSA questions solved.'),
    medium: z.number().describe('Number of medium DSA questions solved.'),
    hard: z.number().describe('Number of hard DSA questions solved.'),
  }).describe('Distribution of DSA questions solved by difficulty.'),
  numberOfProjects: z.number().describe('Total number of projects completed.'),
  projectTypes: z.array(z.string()).describe('Types of projects completed (e.g., "CRUD", "Full-stack", "AI-based").'),
  internshipExperience: z.boolean().describe('Whether the student has internship experience.'),
  coreSubjectKnowledge: z.object({
    os: z.number().min(1).max(5).describe('Operating Systems knowledge rating (1-5).'),
    dbms: z.number().min(1).max(5).describe('Database Management Systems knowledge rating (1-5).'),
    cn: z.number().min(1).max(5).describe('Computer Networks knowledge rating (1-5).'),
    oops: z.number().min(1).max(5).describe('Object-Oriented Programming knowledge rating (1-5).'),
  }).describe('Ratings for core subject knowledge (1-5).'),
  resumeReviewed: z.boolean().describe('Whether the student\'s resume has been reviewed by a professional.'),

  // Behavioral
  communicationSkillRating: z.number().min(1).max(5).describe('Communication skill rating (1-5).'),
  mockInterviewsAttempted: z.number().describe('Number of mock interviews attempted.'),
  aptitudePreparationLevel: z.number().min(1).max(5).describe('Aptitude preparation level rating (1-5).'),
  consistencyStudyDaysPerWeek: z.number().min(0).max(7).describe('Consistency in studying: number of study days per week.'),

  // Context for feedback
  targetPlacementType: z.enum(['product-based', 'service-based']).describe('The target type of placement the student is aiming for.'),
});
export type PersonalizedReadinessFeedbackInput = z.infer<typeof PersonalizedReadinessFeedbackInputSchema>;

const PersonalizedReadinessFeedbackOutputSchema = z.object({
  readinessLevel: z.enum(['Not Ready', 'Foundation Level', 'Service Ready', 'Product Ready', 'Highly Competitive']).describe('The classified readiness level of the student.'),
  weakestAreas: z.array(z.string()).max(3).describe('Top 3 weakest areas identified for improvement.'),
  personalizedSuggestions: z.array(z.string()).describe('Specific, personalized suggestions for improvement.'),
  thirtyDayActionPlan: z.array(z.object({
    priority: z.number().describe('Priority level for the action (e.g., 1 for highest).'),
    action: z.string().describe('Specific action to take.'),
    skillArea: z.string().describe('The skill area this action addresses.'),
  })).describe('A prioritized 30-day action plan.'),
  probabilityPrediction: z.object({
    clearingFirstRound: z.number().min(0).max(100).describe('Estimated probability (%) of clearing the first interview round.'),
    gettingShortlisted: z.number().min(0).max(100).describe('Estimated probability (%) of getting shortlisted.'),
  }).describe('Probability predictions for interview success.'),
});
export type PersonalizedReadinessFeedbackOutput = z.infer<typeof PersonalizedReadinessFeedbackOutputSchema>;

export async function personalizedReadinessFeedback(input: PersonalizedReadinessFeedbackInput): Promise<PersonalizedReadinessFeedbackOutput> {
  return personalizedReadinessFeedbackFlow(input);
}

const personalizedReadinessFeedbackPrompt = ai.definePrompt({
  name: 'personalizedReadinessFeedbackPrompt',
  input: {schema: PersonalizedReadinessFeedbackInputSchema},
  output: {schema: PersonalizedReadinessFeedbackOutputSchema},
  prompt: `You are an expert career counselor and AI system designed to help college students prepare for placements. Your goal is to analyze a student's profile, identify their strengths and weaknesses, classify their readiness, and provide a highly personalized, actionable improvement plan.

Based on the following student data, perform a comprehensive analysis:

**Student Metrics:**
- Total DSA questions solved: {{{totalDsaQuestionsSolved}}}
- DSA Difficulty Distribution: Easy={{{dsaDifficultyDistribution.easy}}}, Medium={{{dsaDifficultyDistribution.medium}}}, Hard={{{dsaDifficultyDistribution.hard}}}
- Number of projects: {{{numberOfProjects}}}
- Project types: {{{projectTypes}}}
- Internship experience: {{#if internshipExperience}}Yes{{else}}No{{/if}}
- Core Subject Knowledge (1-5 scale): OS={{{coreSubjectKnowledge.os}}}, DBMS={{{coreSubjectKnowledge.dbms}}}, CN={{{coreSubjectKnowledge.cn}}}, OOPS={{{coreSubjectKnowledge.oops}}}
- Resume reviewed: {{#if resumeReviewed}}Yes{{else}}No{{/if}}
- Communication skill rating (1-5): {{{communicationSkillRating}}}
- Mock interviews attempted: {{{mockInterviewsAttempted}}}
- Aptitude preparation level (1-5): {{{aptitudePreparationLevel}}}
- Consistency (study days per week): {{{consistencyStudyDaysPerWeek}}}

**Target Placement Type:** {{{targetPlacementType}}}

**Your tasks:**
1.  **Analyze and Classify Readiness:** Evaluate the student's overall profile, considering the target placement type ('product-based' or 'service-based'). Assign a readiness level from 'Not Ready', 'Foundation Level', 'Service Ready', 'Product Ready', 'Highly Competitive'.
    *   **Product Ready Criteria (high emphasis):** Strong DSA (especially Medium/Hard), multiple diverse projects (Full-stack/AI-based), internship, high core subject knowledge, good communication. Competitive product roles often look for specialized skills and deep problem-solving abilities. Focus on systems design, advanced algorithms, and practical application in projects.
    *   **Service Ready Criteria (balanced emphasis):** Decent DSA (Easy/Medium), some projects (CRUD is fine), good communication, basic core subject knowledge, mock interviews. Service-based companies often value broader skill sets, client interaction potential, and quick learning ability. Emphasize communication and versatility.
    *   **Foundation Level:** Basic understanding but significant gaps across key areas for both product and service roles. Needs substantial work.
    *   **Not Ready:** Significant gaps across most areas. Requires fundamental skill development before considering placements.
    *   **Highly Competitive:** Exceeds expectations for Product Ready, demonstrating exceptional skills and experience relevant to top-tier roles.
2.  **Identify Weakest Areas:** Determine the top 3 areas where the student needs the most improvement based on the analysis. Focus on impactful areas that would significantly boost their readiness for the {{{targetPlacementType}}} role.
3.  **Personalized Suggestions:** Provide specific, actionable suggestions for each identified weak area. These should be practical and tailored to the student's current profile.
4.  **30-Day Action Plan:** Create a prioritized 30-day action plan with concrete steps. Assign priority 1 to the most critical actions that will yield the most significant immediate improvement.
5.  **Probability Prediction:** Estimate the percentage chance of the student:
    *   Clearing the first interview round.
    *   Getting shortlisted for an interview.
    Base these predictions on the provided metrics and your assessment, assuming industry averages for a typical college placement scenario for their target placement type.

Consider the interplay between skills. For instance, low DSA and few projects might suggest a 'Not Ready' or 'Foundation Level'. High scores in everything with an internship would lean towards 'Highly Competitive'. The \`targetPlacementType\` is crucial for weighting. For product-based, DSA, complex projects, and high core subject knowledge are paramount. For service-based, communication, breadth of knowledge, and consistency are also very important.`,
});

const personalizedReadinessFeedbackFlow = ai.defineFlow(
  {
    name: 'personalizedReadinessFeedbackFlow',
    inputSchema: PersonalizedReadinessFeedbackInputSchema,
    outputSchema: PersonalizedReadinessFeedbackOutputSchema,
  },
  async (input) => {
    const {output} = await personalizedReadinessFeedbackPrompt(input);
    return output!;
  }
);