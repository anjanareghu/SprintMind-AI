'use server';
/**
 * @fileOverview A Genkit flow for generating an AI-powered sprint summary.
 *
 * - aiSprintSummary - A function that generates a summary of the current sprint's progress.
 * - AiSprintSummaryInput - The input type for the aiSprintSummary function.
 * - AiSprintSummaryOutput - The return type for the aiSprintSummary function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const TaskStatusSchema = z.enum(['Todo', 'In Progress', 'Completed']);
const TaskPrioritySchema = z.enum(['High', 'Medium', 'Low']);

const TaskSchema = z.object({
  title: z.string().describe('The title of the task.'),
  description: z.string().optional().describe('A detailed description of the task.'),
  priority: TaskPrioritySchema.describe('The priority of the task (High, Medium, Low).'),
  status: TaskStatusSchema.describe('The current status of the task (Todo, In Progress, Completed).'),
  dueDate: z.string().optional().describe('The due date of the task in ISO 8601 format (YYYY-MM-DD).'),
});

const AiSprintSummaryInputSchema = z.object({
  tasks: z.array(TaskSchema).describe('An array of tasks in the current sprint.'),
  currentDate: z.string().describe('The current date in ISO 8601 format (YYYY-MM-DD), used to determine overdue tasks.'),
});
export type AiSprintSummaryInput = z.infer<typeof AiSprintSummaryInputSchema>;

const AiSprintSummaryOutputSchema = z.string().describe('A concise, natural language summary of the sprint progress.');
export type AiSprintSummaryOutput = z.infer<typeof AiSprintSummaryOutputSchema>;

export async function aiSprintSummary(input: AiSprintSummaryInput): Promise<AiSprintSummaryOutput> {
  return aiSprintSummaryFlow(input);
}

const prompt = ai.definePrompt({
  name: 'aiSprintSummaryPrompt',
  model: 'googleai/gemini-1.5-flash-latest',
  input: {schema: AiSprintSummaryInputSchema},
  output: {schema: AiSprintSummaryOutputSchema},
  config: {
    safetySettings: [
      {
        category: 'HARM_CATEGORY_HARASSMENT',
        threshold: 'BLOCK_NONE',
      },
      {
        category: 'HARM_CATEGORY_HATE_SPEECH',
        threshold: 'BLOCK_NONE',
      },
      {
        category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT',
        threshold: 'BLOCK_NONE',
      },
      {
        category: 'HARM_CATEGORY_DANGEROUS_CONTENT',
        threshold: 'BLOCK_NONE',
      },
    ],
  },
  system: 'You are an AI assistant specialized in project management and sprint analysis. Your tone is professional, encouraging, and concise.',
  prompt: `Analyze the following list of tasks from the current sprint to provide a high-level progress update.

The current date is: {{{currentDate}}}

{{#if tasks}}
Tasks:
{{#each tasks}}
- Title: {{{title}}}
  Status: {{{status}}}
  Priority: {{{priority}}}
  {{#if dueDate}}Due Date: {{{dueDate}}}{{/if}}
{{/each}}
{{else}}
No tasks provided for this sprint.
{{/if}}

Please generate a summary (3-4 sentences) that highlights:
1. Overall sprint health based on completed vs. remaining tasks.
2. Any overdue tasks that need immediate attention.
3. Potential bottlenecks if a large number of high-priority tasks are still in 'Todo'.
4. A positive concluding remark about the team's momentum.`,
});

const aiSprintSummaryFlow = ai.defineFlow(
  {
    name: 'aiSprintSummaryFlow',
    inputSchema: AiSprintSummaryInputSchema,
    outputSchema: AiSprintSummaryOutputSchema,
  },
  async input => {
    try {
      const response = await prompt(input);
      const result = response.output || response.text;
      if (!result) {
        throw new Error('The AI failed to generate a response. Please try again.');
      }
      return result;
    } catch (error: any) {
      console.error('Genkit flow error:', error);
      throw new Error(`AI Summary Error: ${error.message || 'Unknown error occurred'}`);
    }
  }
);