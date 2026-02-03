"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import { Play, Pause, RotateCcw, Flame, MapPin, Clock } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export default function PedometerView() {
  const [steps, setSteps] = useState(0)
  const [isTracking, setIsTracking] = useState(false)
  const [dailyGoal] = useState(10000)
  const [elapsedTime, setElapsedTime] = useState(0)
  const [permissionDenied, setPermissionDenied] = useState(false)
  const [useManualMode, setUseManualMode] = useState(false)

  const lastAcceleration = useRef({ x: 0, y: 0, z: 0 })
  const stepThreshold = useRef(1.2)
  const lastStepTime = useRef(0)
  const timerRef = useRef<NodeJS.Timeout | null>(null)

  // Step detection algorithm
  const detectStep = useCallback((acceleration: { x: number; y: number; z: number }) => {
    const { x, y, z } = acceleration
    const prevAcc = lastAcceleration.current

    const delta = Math.sqrt(
      Math.pow(x - prevAcc.x, 2) +
      Math.pow(y - prevAcc.y, 2) +
      Math.pow(z - prevAcc.z, 2)
    )

    const now = Date.now()
    const timeSinceLastStep = now - lastStepTime.current

    // Require minimum time between steps (prevents double counting)
    if (delta > stepThreshold.current && timeSinceLastStep > 300) {
      setSteps((prev) => prev + 1)
      lastStepTime.current = now
    }

    lastAcceleration.current = { x, y, z }
  }, [])

  // Handle device motion
  useEffect(() => {
    if (!isTracking || useManualMode) return

    const handleMotion = (event: DeviceMotionEvent) => {
      const acc = event.accelerationIncludingGravity
      if (acc && acc.x !== null && acc.y !== null && acc.z !== null) {
        detectStep({
          x: acc.x,
          y: acc.y,
          z: acc.z,
        })
      }
    }

    // Request permission for iOS 13+
    const requestPermission = async () => {
      if (typeof (DeviceMotionEvent as any).requestPermission === "function") {
        try {
          const permission = await (DeviceMotionEvent as any).requestPermission()
          if (permission === "granted") {
            window.addEventListener("devicemotion", handleMotion)
          } else {
            setPermissionDenied(true)
            setUseManualMode(true)
          }
        } catch {
          setPermissionDenied(true)
          setUseManualMode(true)
        }
      } else {
        // Non-iOS or older browsers
        window.addEventListener("devicemotion", handleMotion)
        
        // Check if accelerometer is actually available
        setTimeout(() => {
          if (lastAcceleration.current.x === 0 && 
              lastAcceleration.current.y === 0 && 
              lastAcceleration.current.z === 0) {
            setUseManualMode(true)
          }
        }, 1000)
      }
    }

    requestPermission()

    return () => {
      window.removeEventListener("devicemotion", handleMotion)
    }
  }, [isTracking, detectStep, useManualMode])

  // Timer
  useEffect(() => {
    if (isTracking) {
      timerRef.current = setInterval(() => {
        setElapsedTime((prev) => prev + 1)
      }, 1000)
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current)
      }
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current)
      }
    }
  }, [isTracking])

  const toggleTracking = () => {
    setIsTracking(!isTracking)
  }

  const resetSteps = () => {
    setSteps(0)
    setElapsedTime(0)
    setIsTracking(false)
  }

  const addManualStep = () => {
    if (isTracking && useManualMode) {
      setSteps((prev) => prev + 1)
    }
  }

  // Calculate stats
  const progress = Math.min((steps / dailyGoal) * 100, 100)
  const calories = Math.round(steps * 0.04) // ~0.04 kcal per step
  const distance = (steps * 0.762 / 1000).toFixed(2) // avg step ~76.2cm

  const formatTime = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600)
    const mins = Math.floor((seconds % 3600) / 60)
    const secs = seconds % 60
    return `${hrs.toString().padStart(2, "0")}:${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`
  }

  return (
    <div className="flex flex-col h-full p-4">
      <header className="text-center py-4">
        <h1 className="text-2xl font-bold text-foreground">Шагомер</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Цель: {dailyGoal.toLocaleString()} шагов
        </p>
      </header>

      {/* Progress Ring */}
      <div className="flex justify-center my-6">
        <div className="relative w-64 h-64">
          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
            {/* Background circle */}
            <circle
              cx="50"
              cy="50"
              r="45"
              fill="none"
              stroke="currentColor"
              strokeWidth="8"
              className="text-secondary"
            />
            {/* Progress circle */}
            <circle
              cx="50"
              cy="50"
              r="45"
              fill="none"
              stroke="currentColor"
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={`${progress * 2.83} 283`}
              className="text-primary transition-all duration-300"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-5xl font-bold text-foreground">{steps.toLocaleString()}</span>
            <span className="text-sm text-muted-foreground">шагов</span>
            <span className="text-xs text-muted-foreground mt-1">{progress.toFixed(1)}%</span>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        <div className="bg-card rounded-2xl p-4 text-center shadow-sm border border-border">
          <Flame className="w-6 h-6 mx-auto mb-2 text-destructive" />
          <span className="text-xl font-bold text-foreground">{calories}</span>
          <p className="text-xs text-muted-foreground">ккал</p>
        </div>
        <div className="bg-card rounded-2xl p-4 text-center shadow-sm border border-border">
          <MapPin className="w-6 h-6 mx-auto mb-2 text-primary" />
          <span className="text-xl font-bold text-foreground">{distance}</span>
          <p className="text-xs text-muted-foreground">км</p>
        </div>
        <div className="bg-card rounded-2xl p-4 text-center shadow-sm border border-border">
          <Clock className="w-6 h-6 mx-auto mb-2 text-accent" />
          <span className="text-lg font-bold text-foreground">{formatTime(elapsedTime)}</span>
          <p className="text-xs text-muted-foreground">время</p>
        </div>
      </div>

      {/* Manual Mode Notice */}
      {useManualMode && (
        <div className="bg-muted rounded-xl p-3 mb-4 text-center">
          <p className="text-sm text-muted-foreground">
            {permissionDenied 
              ? "Доступ к акселерометру запрещён. Используйте ручной режим."
              : "Акселерометр недоступен. Нажимайте кнопку для подсчёта шагов."}
          </p>
        </div>
      )}

      {/* Controls */}
      <div className="flex justify-center gap-4 mt-auto mb-4">
        <Button
          onClick={resetSteps}
          variant="outline"
          size="lg"
          className="w-16 h-16 rounded-full bg-transparent"
        >
          <RotateCcw className="w-6 h-6" />
        </Button>

        {useManualMode && isTracking ? (
          <Button
            onClick={addManualStep}
            size="lg"
            className="w-24 h-24 rounded-full bg-accent hover:bg-accent/90 text-accent-foreground"
          >
            <span className="text-2xl font-bold">+1</span>
          </Button>
        ) : null}

        <Button
          onClick={toggleTracking}
          size="lg"
          className={cn(
            "w-16 h-16 rounded-full",
            isTracking
              ? "bg-destructive hover:bg-destructive/90 text-destructive-foreground"
              : "bg-primary hover:bg-primary/90 text-primary-foreground"
          )}
        >
          {isTracking ? (
            <Pause className="w-6 h-6" />
          ) : (
            <Play className="w-6 h-6" />
          )}
        </Button>
      </div>
    </div>
  )
}
