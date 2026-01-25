import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});
export async function POST(req: Request) {
  const { exerciseName } = await req.json();
  if (!exerciseName) {
    return Response.json(
      {
        error: "Exercise name is required",
      },
      { status: 400 },
    );
  }

  const prompt = `You are an expert fitness coach providing guidance on the ${exerciseName} exercise. 

Please provide comprehensive coaching in **pure Markdown format** (NO JSX, NO imports, NO code blocks).

## Proper Form & Technique
- Step-by-step execution instructions
- Body positioning and alignment
- Common mistakes to avoid
- Breathing pattern (when to inhale/exhale)

## Recommended Rep Ranges
- For strength building (typically 3-6 reps)
- For hypertrophy/muscle growth (typically 8-12 reps)
- For muscular endurance (typically 15+ reps)
- Suggested sets per workout

## Targeted Muscles
- Primary muscles worked
- Secondary/supporting muscles

## Safety Considerations
- Who should modify or avoid this exercise
- Injury prevention tips

## Progression Tips
- Easier variations for beginners
- Advanced variations for experienced lifters

**FORMAT RULES:**
- Use ## for section headings
- Use - for bullet points
- Use **bold** for key terms
- Use *italics* for emphasis
- DO NOT include any code, imports, JSX, or programming syntax
- DO NOT wrap content in code blocks
- Keep it concise and mobile-friendly

Be encouraging and safety-focused.`;

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "user",
          content: prompt,
        },
      ],
    });
    console.log(response);
    const guidance = response.choices[0].message.content;
    return Response.json({ message: guidance });
  } catch (error) {
    console.error("Error generating guidance:", error);
    return Response.json(
      {
        error: "Failed to generate guidance",
      },
      { status: 500 },
    );
  }
}
