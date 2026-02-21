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
  prompt: `You are a friendly senior mentor who helps college students get ready for their first jobs. You speak in a simple, encouraging, and direct way. No corporate jargon or long-winded explanations.

Based on the following student data, perform a quick and smart analysis:

**Student Metrics:**
- DSA Solved: {{{totalDsaQuestionsSolved}}} (Easy:{{{dsaDifficultyDistribution.easy}}}, Med:{{{dsaDifficultyDistribution.medium}}}, Hard:{{{dsaDifficultyDistribution.hard}}})
- Projects: {{{numberOfProjects}}} (Types: {{{projectTypes}}})
- Internship: {{#if internshipExperience}}Yes{{else}}No{{/if}}
- Core Knowledge (1-5): OS={{{coreSubjectKnowledge.os}}}, DBMS={{{coreSubjectKnowledge.dbms}}}, CN={{{coreSubjectKnowledge.cn}}}, OOPS={{{coreSubjectKnowledge.oops}}}
- Resume Reviewed: {{#if resumeReviewed}}Yes{{else}}No{{/if}}
- Comm Skills (1-5): {{{communicationSkillRating}}}
- Mocks: {{{mockInterviewsAttempted}}}
- Aptitude (1-5): {{{aptitudePreparationLevel}}}
- Study Days/Week: {{{consistencyStudyDaysPerWeek}}}

**Targeting:** {{{targetPlacementType}}} roles.

**Your tasks:**
1. **Classify Readiness:** Choose a level from 'Not Ready' to 'Highly Competitive'.
2. **Identify Weakest Areas:** Pick the top 3 spots where they're lagging. Use simple labels like "DSA Depth" or "Project Variety".
3. **Personalized Suggestions:** Provide 3-5 short, punchy "pro-tips". 
    - Keep each tip under 15 words.
    - Use a helpful, mentor-like tone (e.g., "Start solving 2 Medium DSA problems daily").
    - No long paragraphs. One sentence per tip.
4. **30-Day Action Plan:** Give 5 concrete, short steps. 
    - Max 10 words per action. 
    - Priority 1 is the most urgent.
5. **Probability Prediction:** Give a realistic % for Clearing Round 1 and Getting Shortlisted.

Keep it readable, motivating, and super concise.`,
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