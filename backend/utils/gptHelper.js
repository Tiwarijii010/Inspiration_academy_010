import openai from '../config/gpt.js';

export const generateStepsWithGPT = async ({ title }) => {
  try {
    const prompt = `Break down the following math question into step-by-step solution steps with hints. 
Return JSON like:
[
  {"stepNumber": 1, "content": "...", "hint": "..."},
  ...
]

Question: "${title}"`;

    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini', // or 'gpt-4'
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.2,
    });

    // Parse GPT response
    const steps = JSON.parse(response.choices[0].message.content.trim());
    return steps;
  } catch (error) {
    console.error('GPT Generation Error:', error.message);
    return [];
  }
};
