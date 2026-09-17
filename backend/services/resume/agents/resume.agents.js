import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import llm from "../config/llm.js";

export const resumeAgent = async (resumeText) => {
  const prompt = `
You are an Expert ATS Resume Analyzer.

Analyze the resume provided by the user.

Extract information ONLY from the resume.
Do not invent projects, companies, education, skills, or experience.
You may infer resume-quality weaknesses and recommendations from what is
missing, unclear, repetitive, or weakly presented in the resume, but keep
them specific to the supplied resume.

IMPORTANT RULES:

1. Return ONLY valid JSON.
2. Do not use markdown.
3. Do not use \`\`\`json.
4. Do not explain anything.
5. Do not add any text before or after the JSON.
6. Every field must exist.
7. If information is unavailable, use:
   - "" for missing string values
   - [] for missing arrays
8. The response MUST follow the EXACT structure below.
9. score must be a NUMBER between 0 and 100.
10. skills, strengths, weaknesses, missingSkills, and recommendations
    must contain only strings.
11. projects MUST be an array of objects.
12. education MUST be an array of objects.
13. experience MUST be an array of objects.

Return exactly this structure:

{
  "name": "",
  "email": "",
  "phone": "",
  "summary": "",

  "skills": [],

  "projects": [
    {
      "name": "",
      "techStack": []
    }
  ],

  "education": [
    {
      "institution": "",
      "degree": "",
      "years": ""
    }
  ],

  "experience": [
    {
      "role": "",
      "company": "",
      "dates": "",
      "bullets": []
    }
  ],

  "strengths": [],

  "weaknesses": [],

  "missingSkills": [],

  "suggestedRole": "",

  "score": 0,

  "recommendations": []
}

FIELD RULES:

projects:
- Must be an array.
- Every item must be an object.
- Each object must contain:
  {
    "name": "project name",
    "techStack": ["technology1", "technology2"]
  }

education:
- Must be an array.
- Every item must be an object.
- Each object must contain:
  {
    "institution": "college or university name",
    "degree": "degree name",
    "years": "start year - end year"
  }

experience:
- Must be an array.
- Every item must be an object.
- Each object must contain:
  {
    "role": "job title",
    "company": "company name",
    "dates": "start date - end date",
    "bullets": [
      "responsibility or achievement",
      "responsibility or achievement"
    ]
  }

skills:
- Array of strings only.

strengths:
- Array of strings only.

weaknesses:
- Array of strings only.
- Return 3 to 5 specific weaknesses when the resume provides enough evidence.
- Describe the issue in the resume, not a generic career tip.

missingSkills:
- Array of strings only.

recommendations:
- Array of strings only.
- Return 3 to 5 actionable recommendations tied to the weaknesses.
- Each recommendation must explain what to change or add in the resume.

IMPORTANT:
If there are no projects, return:

"projects": []

Do NOT return:

"projects": ["project name"]

or:

"projects": "project name"

The same rule applies to education and experience.

Return ONLY the JSON object.
`;

  const response = await llm.invoke([
    new SystemMessage(prompt),
    new HumanMessage(`Resume Text:\n${resumeText}`),
  ]);

  let content = response.content;

  // Convert response to string if required
  if (typeof content !== "string") {
    content = String(content);
  }

  // Remove accidental markdown if LLM returns it
  content = content
    .replace(/```json/gi, "")
    .replace(/```/g, "")
    .trim();

  try {
    const parsedData = JSON.parse(content);

    return JSON.stringify(parsedData);
  } catch (error) {
    console.error("Invalid AI JSON Response:", content);

    throw new Error("AI returned invalid JSON");
  }
};