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
  model: 'googleai/gemini-1.5-flash',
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
  prompt: `You are an AI assistant specialized in analyzing project sprint data and providing concise, natural language summaries.
Your goal is to quickly understand the team's performance and identify potential bottlenecks without manually reviewing all tasks.

The current date is: {{{currentDate}}}

Analyze the following list of tasks from the current sprint:

{{#if tasks}}
Tasks:
{{#each tasks}}
- Title: {{{title}}}
  Description: {{{description}}}
  Status: {{{status}}}
  Priority: {{{priority}}}
  {{#if dueDate}}Due Date: {{{dueDate}}}{{/if}}
{{/each}}
{{else}}
No tasks provided for this sprint.
{{/if}}

Based on the provided tasks and the current date, generate a concise sprint summary that covers:
- Overall progress.
- Number of tasks in each status category (Todo, In Progress, Completed).
- Identify any overdue tasks, highlighting their titles. A task is overdue if its 'dueDate' is before the 'currentDate' and its status is not 'Completed'.
- General status distribution and potential areas of delay or bottlenecks.
- Mention key accomplishments or concerns.

Keep the summary brief and to the point, no more than 3-4 sentences.
Example output format: "Overall, the sprint is progressing well with X tasks completed. Y tasks are in progress, and Z tasks are still in the todo list. Task 'Fix critical bug' is overdue. Consider addressing the bottleneck in feature X."
`,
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
