"use client"

import * as React from "react"
import { Clock } from "lucide-react"
import { Progress } from "@/components/ui/progress"

interface CountdownTimerProps {
  uploadedAt: number
  durationMinutes?: number
}

export function CountdownTimer({ uploadedAt, durationMinutes = 60 }: CountdownTimerProps) {
  const [timeRemaining, setTimeRemaining] = React.useState(0)
  const totalMs = durationMinutes * 60 * 1000

  React.useEffect(() => {
    const updateTimer = () => {
      const elapsed = Date.now() - uploadedAt
      const remaining = Math.max(0, totalMs - elapsed)
      setTimeRemaining(remaining)
    }

    updateTimer()
    const interval = setInterval(updateTimer, 1000)

    return () => clearInterval(interval)
  }, [uploadedAt, totalMs])

  const minutes = Math.floor(timeRemaining / 60000)
  const seconds = Math.floor((timeRemaining % 60000) / 1000)
  const progress = ((totalMs - timeRemaining) / totalMs) * 100

  if (timeRemaining <= 0) {
    return (
      <div className="flex items-center gap-2 text-destructive">
        <Clock className="h-4 w-4" />
        <span className="text-sm font-medium">File has been deleted</span>
      </div>
    )
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <Clock className="h-4 w-4 text-muted-foreground" />
        <span className="text-sm font-medium">
          This file deletes in {minutes}:{seconds.toString().padStart(2, "0")}
        </span>
      </div>
      <Progress value={progress} className="h-2" />
    </div>
  )
}

