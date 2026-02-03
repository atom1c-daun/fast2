"use client"

import { useState, useCallback } from "react"
import { ArrowRightLeft, Copy, Volume2, Check, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

type Language = "en" | "ru"

const languageNames: Record<Language, string> = {
  en: "English",
  ru: "Русский",
}

export default function TranslatorView() {
  const [sourceText, setSourceText] = useState("")
  const [translatedText, setTranslatedText] = useState("")
  const [sourceLang, setSourceLang] = useState<Language>("en")
  const [targetLang, setTargetLang] = useState<Language>("ru")
  const [isLoading, setIsLoading] = useState(false)
  const [copied, setCopied] = useState(false)
  const [error, setError] = useState("")

  const swapLanguages = () => {
    setSourceLang(targetLang)
    setTargetLang(sourceLang)
    setSourceText(translatedText)
    setTranslatedText(sourceText)
  }

  const translate = useCallback(async () => {
    if (!sourceText.trim()) {
      setTranslatedText("")
      return
    }

    setIsLoading(true)
    setError("")

    try {
      const response = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: sourceText,
          sourceLang,
          targetLang,
        }),
      })

      if (!response.ok) {
        throw new Error("Translation failed")
      }

      const data = await response.json()
      setTranslatedText(data.translation)
    } catch {
      setError("Ошибка перевода. Попробуйте снова.")
    } finally {
      setIsLoading(false)
    }
  }, [sourceText, sourceLang, targetLang])

  const copyToClipboard = async () => {
    if (!translatedText) return
    await navigator.clipboard.writeText(translatedText)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const speak = (text: string, lang: Language) => {
    if (!text || typeof window === "undefined" || !("speechSynthesis" in window)) return
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = lang === "en" ? "en-US" : "ru-RU"
    speechSynthesis.speak(utterance)
  }

  return (
    <div className="flex flex-col h-full p-4">
      <header className="text-center py-4">
        <h1 className="text-2xl font-bold text-foreground">Переводчик</h1>
        <p className="text-sm text-muted-foreground mt-1">Английский / Русский</p>
      </header>

      {/* Language Selector */}
      <div className="flex items-center justify-center gap-4 mb-4">
        <button
          className={cn(
            "px-4 py-2 rounded-xl font-medium transition-all",
            sourceLang === "en"
              ? "bg-primary text-primary-foreground"
              : "bg-secondary text-secondary-foreground"
          )}
          onClick={() => {
            setSourceLang("en")
            setTargetLang("ru")
          }}
        >
          {languageNames.en}
        </button>

        <button
          onClick={swapLanguages}
          className="p-2 rounded-full bg-card border border-border hover:bg-secondary transition-colors"
        >
          <ArrowRightLeft className="w-5 h-5 text-foreground" />
        </button>

        <button
          className={cn(
            "px-4 py-2 rounded-xl font-medium transition-all",
            sourceLang === "ru"
              ? "bg-primary text-primary-foreground"
              : "bg-secondary text-secondary-foreground"
          )}
          onClick={() => {
            setSourceLang("ru")
            setTargetLang("en")
          }}
        >
          {languageNames.ru}
        </button>
      </div>

      {/* Source Text */}
      <div className="bg-card rounded-2xl p-4 mb-4 shadow-sm border border-border">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-muted-foreground">
            {languageNames[sourceLang]}
          </span>
          <button
            onClick={() => speak(sourceText, sourceLang)}
            className="text-muted-foreground hover:text-foreground transition-colors"
            disabled={!sourceText}
          >
            <Volume2 className="w-5 h-5" />
          </button>
        </div>
        <Textarea
          placeholder="Введите текст для перевода..."
          value={sourceText}
          onChange={(e) => setSourceText(e.target.value)}
          className="min-h-[120px] border-0 p-0 resize-none focus-visible:ring-0 bg-transparent text-foreground"
        />
      </div>

      {/* Translate Button */}
      <Button
        onClick={translate}
        disabled={isLoading || !sourceText.trim()}
        className="w-full mb-4 h-12 rounded-xl text-base font-medium"
      >
        {isLoading ? (
          <>
            <Loader2 className="w-5 h-5 mr-2 animate-spin" />
            Перевод...
          </>
        ) : (
          "Перевести"
        )}
      </Button>

      {/* Translated Text */}
      <div className="bg-card rounded-2xl p-4 shadow-sm border border-border flex-1">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-muted-foreground">
            {languageNames[targetLang]}
          </span>
          <div className="flex gap-2">
            <button
              onClick={() => speak(translatedText, targetLang)}
              className="text-muted-foreground hover:text-foreground transition-colors"
              disabled={!translatedText}
            >
              <Volume2 className="w-5 h-5" />
            </button>
            <button
              onClick={copyToClipboard}
              className="text-muted-foreground hover:text-foreground transition-colors"
              disabled={!translatedText}
            >
              {copied ? (
                <Check className="w-5 h-5 text-accent" />
              ) : (
                <Copy className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>
        <div className="min-h-[120px] text-foreground whitespace-pre-wrap">
          {error ? (
            <span className="text-destructive">{error}</span>
          ) : (
            translatedText || (
              <span className="text-muted-foreground">Перевод появится здесь...</span>
            )
          )}
        </div>
      </div>
    </div>
  )
}
