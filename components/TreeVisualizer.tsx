"use client"

import * as React from "react"
import { GedcomData } from "@/lib/types"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

interface TreeVisualizerProps {
  data: GedcomData | null
}

export function TreeVisualizer({ data }: TreeVisualizerProps) {
  if (!data || !data.individuals || data.individuals.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Family Tree</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex h-[400px] items-center justify-center text-muted-foreground">
            <p>No family tree data available</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  const totalIndividuals = data.individuals?.length || 0
  const totalFamilies = data.families?.length || 0
  const totalSources = data.sources?.length || 0

  return (
    <Card>
      <CardHeader>
        <CardTitle>Family Tree Summary</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-3 gap-4">
          <div className="text-center p-4 rounded-lg bg-muted">
            <div className="text-2xl font-bold text-primary">{totalIndividuals}</div>
            <div className="text-sm text-muted-foreground">Individuals</div>
          </div>
          <div className="text-center p-4 rounded-lg bg-muted">
            <div className="text-2xl font-bold text-primary">{totalFamilies}</div>
            <div className="text-sm text-muted-foreground">Families</div>
          </div>
          <div className="text-center p-4 rounded-lg bg-muted">
            <div className="text-2xl font-bold text-primary">{totalSources}</div>
            <div className="text-sm text-muted-foreground">Sources</div>
          </div>
        </div>
        <div className="text-sm text-muted-foreground">
          <p>Tree visualization coming soon. Your data has been successfully converted!</p>
        </div>
      </CardContent>
    </Card>
  )
}
