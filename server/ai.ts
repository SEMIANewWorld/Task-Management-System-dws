import { invokeLLM } from "./_core/llm";

/**
 * Generate AI summary from weekly achievements and goals
 */
export async function generateWeeklySummary(achievements: string, goals: string): Promise<string> {
  try {
    const response = await invokeLLM({
      messages: [
        {
          role: "system",
          content: "You are a project management assistant. Analyze weekly updates and provide concise, actionable insights."
        },
        {
          role: "user",
          content: `Analyze this week's project update and provide a brief summary with key insights:

Achievements This Week:
${achievements}

Goals for Next Week:
${goals}

Provide a 2-3 sentence summary highlighting progress, potential blockers, and recommendations.`
        }
      ]
    });

    const content = response.choices[0]?.message?.content;
    return (typeof content === 'string' ? content : null) || "Unable to generate summary";
  } catch (error) {
    console.error("Error generating weekly summary:", error);
    return "Summary generation failed";
  }
}

/**
 * Generate AI insights for analytics dashboard
 */
export async function generateAnalyticsInsights(data: {
  totalProjects: number;
  activeProjects: number;
  completedProjects: number;
  totalTasks: number;
  completedTasks: number;
  inProgressTasks: number;
  overdueTasks: number;
  completionRate: number;
}): Promise<string[]> {
  try {
    const response = await invokeLLM({
      messages: [
        {
          role: "system",
          content: "You are a data analyst specializing in project management metrics. Provide actionable insights and recommendations."
        },
        {
          role: "user",
          content: `Analyze these project management metrics and provide 3-5 specific, actionable recommendations:

Total Projects: ${data.totalProjects}
Active Projects: ${data.activeProjects}
Completed Projects: ${data.completedProjects}

Total Tasks: ${data.totalTasks}
Completed Tasks: ${data.completedTasks}
In Progress Tasks: ${data.inProgressTasks}
Overdue Tasks: ${data.overdueTasks}
Completion Rate: ${data.completionRate.toFixed(1)}%

Provide insights as a JSON array of strings, each being one recommendation.`
        }
      ],
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "analytics_insights",
          strict: true,
          schema: {
            type: "object",
            properties: {
              insights: {
                type: "array",
                items: { type: "string" },
                description: "Array of actionable recommendations"
              }
            },
            required: ["insights"],
            additionalProperties: false
          }
        }
      }
    });

    const content = response.choices[0]?.message?.content;
    if (content && typeof content === 'string') {
      const parsed = JSON.parse(content);
      return parsed.insights || [];
    }
    return ["Unable to generate insights at this time"];
  } catch (error) {
    console.error("Error generating analytics insights:", error);
    return ["Insights generation failed"];
  }
}

/**
 * Generate task priority suggestions based on description
 */
export async function suggestTaskPriority(title: string, description: string): Promise<"low" | "medium" | "high"> {
  try {
    const response = await invokeLLM({
      messages: [
        {
          role: "system",
          content: "You are a task prioritization assistant. Analyze task details and suggest priority level."
        },
        {
          role: "user",
          content: `Analyze this task and suggest a priority level (low, medium, or high):

Title: ${title}
Description: ${description || "No description provided"}

Return JSON with priority field.`
        }
      ],
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "priority_suggestion",
          strict: true,
          schema: {
            type: "object",
            properties: {
              priority: {
                type: "string",
                enum: ["low", "medium", "high"],
                description: "Suggested priority level"
              }
            },
            required: ["priority"],
            additionalProperties: false
          }
        }
      }
    });

    const content = response.choices[0]?.message?.content;
    if (content && typeof content === 'string') {
      const parsed = JSON.parse(content);
      return parsed.priority || "medium";
    }
    return "medium";
  } catch (error) {
    console.error("Error suggesting task priority:", error);
    return "medium";
  }
}
