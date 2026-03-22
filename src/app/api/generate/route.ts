import OpenAI from "openai";
import { NextRequest, NextResponse } from "next/server";

const client = new OpenAI({
  baseURL: "https://api.deepseek.com/v1",
  apiKey: process.env.DEEPSEEK_API_KEY || "",
});

export async function POST(req: NextRequest) {
  try {
    const { review, rating, businessType, tone } = await req.json();
    if (!review?.trim()) {
      return NextResponse.json({ error: "Review text is required." }, { status: 400 });
    }

    const completion = await client.chat.completions.create({
      model: "deepseek-chat",
      messages: [
        {
          role: "system",
          content: `You are a customer success specialist who crafts warm, genuine, brand-aligned review responses. Never sound robotic, defensive, or over-apologetic.`,
        },
        {
          role: "user",
          content: `Write 3 review response variants for the following customer review:

**Review:** "${review}"
**Star Rating:** ${rating || "Not specified"} stars
**Business Type:** ${businessType || "General business"}
**Preferred Tone:** ${tone || "Warm and professional"}

For each variant provide:
- Tone label (e.g., Warm & Grateful, Professional & Solution-Focused, Personal & Storytelling)
- The full response (1-3 paragraphs)

If 5 stars: Lead with genuine gratitude, reference something specific they mentioned, invite continued engagement.
If 4 stars: Thank them, acknowledge the positive, gently invite feedback on any minor issues.
If 1-3 stars: Lead with empathy (not defensiveness), validate their frustration, offer a concrete next step without being pushy.

All responses should sound like a real human wrote them — specific, warm, not template-ish.`,
        },
      ],
      max_tokens: 1200,
      temperature: 0.7,
    });

    const result = completion.choices[0]?.message?.content || "";
    return NextResponse.json({ result });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Generation failed." }, { status: 500 });
  }
}
