import { generateText } from "ai"
import { NextResponse } from "next/server"

export async function POST(request: Request) {
  try {
    const { text, sourceLang, targetLang } = await request.json()

    if (!text || !sourceLang || !targetLang) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      )
    }

    const sourceLanguage = sourceLang === "en" ? "English" : "Russian"
    const targetLanguage = targetLang === "en" ? "English" : "Russian"

    const { text: translation } = await generateText({
      model: "openai/gpt-4o-mini",
      system: `You are a professional translator. Translate the following text from ${sourceLanguage} to ${targetLanguage}. 
Only provide the translation, nothing else. Do not add explanations or notes. 
Maintain the original tone and style. If the text contains slang or idioms, translate them appropriately.`,
      prompt: text,
    })

    return NextResponse.json({ translation })
  } catch (error) {
    console.error("Translation error:", error)
    return NextResponse.json(
      { error: "Translation failed" },
      { status: 500 }
    )
  }
}
