"use client"

import { useState } from "react"
import { Delete } from "lucide-react"
import { cn } from "@/lib/utils"

type Operator = "+" | "-" | "*" | "/" | null

export default function CalculatorView() {
  const [display, setDisplay] = useState("0")
  const [firstOperand, setFirstOperand] = useState<number | null>(null)
  const [operator, setOperator] = useState<Operator>(null)
  const [waitingForSecond, setWaitingForSecond] = useState(false)

  const inputDigit = (digit: string) => {
    if (waitingForSecond) {
      setDisplay(digit)
      setWaitingForSecond(false)
    } else {
      setDisplay(display === "0" ? digit : display + digit)
    }
  }

  const inputDecimal = () => {
    if (waitingForSecond) {
      setDisplay("0.")
      setWaitingForSecond(false)
      return
    }
    if (!display.includes(".")) {
      setDisplay(display + ".")
    }
  }

  const clear = () => {
    setDisplay("0")
    setFirstOperand(null)
    setOperator(null)
    setWaitingForSecond(false)
  }

  const deleteLast = () => {
    if (display.length === 1 || (display.length === 2 && display.startsWith("-"))) {
      setDisplay("0")
    } else {
      setDisplay(display.slice(0, -1))
    }
  }

  const performOperation = (nextOperator: Operator) => {
    const inputValue = parseFloat(display)

    if (firstOperand === null) {
      setFirstOperand(inputValue)
    } else if (operator) {
      const result = calculate(firstOperand, inputValue, operator)
      setDisplay(String(result))
      setFirstOperand(result)
    }

    setWaitingForSecond(true)
    setOperator(nextOperator)
  }

  const calculate = (first: number, second: number, op: Operator): number => {
    switch (op) {
      case "+":
        return first + second
      case "-":
        return first - second
      case "*":
        return first * second
      case "/":
        return second !== 0 ? first / second : 0
      default:
        return second
    }
  }

  const handleEquals = () => {
    if (operator === null || firstOperand === null) return

    const inputValue = parseFloat(display)
    const result = calculate(firstOperand, inputValue, operator)
    setDisplay(String(result))
    setFirstOperand(null)
    setOperator(null)
    setWaitingForSecond(false)
  }

  const toggleSign = () => {
    const value = parseFloat(display)
    setDisplay(String(-value))
  }

  const percentage = () => {
    const value = parseFloat(display)
    setDisplay(String(value / 100))
  }

  const buttons = [
    { label: "C", action: clear, type: "function" },
    { label: "+/-", action: toggleSign, type: "function" },
    { label: "%", action: percentage, type: "function" },
    { label: "/", action: () => performOperation("/"), type: "operator", active: operator === "/" },
    { label: "7", action: () => inputDigit("7"), type: "number" },
    { label: "8", action: () => inputDigit("8"), type: "number" },
    { label: "9", action: () => inputDigit("9"), type: "number" },
    { label: "*", action: () => performOperation("*"), type: "operator", active: operator === "*" },
    { label: "4", action: () => inputDigit("4"), type: "number" },
    { label: "5", action: () => inputDigit("5"), type: "number" },
    { label: "6", action: () => inputDigit("6"), type: "number" },
    { label: "-", action: () => performOperation("-"), type: "operator", active: operator === "-" },
    { label: "1", action: () => inputDigit("1"), type: "number" },
    { label: "2", action: () => inputDigit("2"), type: "number" },
    { label: "3", action: () => inputDigit("3"), type: "number" },
    { label: "+", action: () => performOperation("+"), type: "operator", active: operator === "+" },
    { label: "0", action: () => inputDigit("0"), type: "number", wide: true },
    { label: ".", action: inputDecimal, type: "number" },
    { label: "=", action: handleEquals, type: "equals" },
  ]

  return (
    <div className="flex flex-col h-full p-4">
      <header className="text-center py-4">
        <h1 className="text-2xl font-bold text-foreground">Калькулятор</h1>
      </header>

      {/* Display */}
      <div className="bg-card rounded-2xl p-6 mb-4 shadow-sm border border-border">
        <div className="flex justify-end items-center">
          <button
            onClick={deleteLast}
            className="mr-auto text-muted-foreground hover:text-foreground transition-colors"
          >
            <Delete className="w-6 h-6" />
          </button>
          <span className="text-4xl font-light text-foreground overflow-x-auto">
            {display}
          </span>
        </div>
      </div>

      {/* Buttons Grid */}
      <div className="grid grid-cols-4 gap-3 flex-1">
        {buttons.map((btn, index) => (
          <button
            key={index}
            onClick={btn.action}
            className={cn(
              "rounded-2xl text-xl font-medium transition-all active:scale-95",
              btn.wide && "col-span-2",
              btn.type === "number" && "bg-secondary text-secondary-foreground hover:bg-secondary/80",
              btn.type === "function" && "bg-muted text-foreground hover:bg-muted/80",
              btn.type === "operator" && !btn.active && "bg-primary text-primary-foreground hover:bg-primary/90",
              btn.type === "operator" && btn.active && "bg-primary/80 text-primary-foreground ring-2 ring-primary",
              btn.type === "equals" && "bg-accent text-accent-foreground hover:bg-accent/90"
            )}
            style={{ aspectRatio: btn.wide ? "2/1" : "1/1" }}
          >
            {btn.label === "*" ? "×" : btn.label === "/" ? "÷" : btn.label}
          </button>
        ))}
      </div>
    </div>
  )
}
