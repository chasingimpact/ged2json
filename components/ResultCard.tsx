"use client"

import * as React from "react"
import { FileJson, FileText } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { CountdownTimer } from "./CountdownTimer"

interface ResultCardProps {
  fileId: string
  jsonUrl?: string
  gedUrl?: string
  uploadedAt?: number
  direction: "ged-to-json" | "json-to-ged"
}

export function ResultCard({
  fileId,
  jsonUrl,
  gedUrl,
  uploadedAt,
  direction,
}: ResultCardProps) {
  return (
    <Card className="backdrop-blur-sm bg-card/50">
      <CardHeader>
        <CardTitle>Conversion Complete</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {uploadedAt && <CountdownTimer uploadedAt={uploadedAt} />}

        <div className="flex flex-wrap gap-2">
          {jsonUrl && (
            <Button
              variant="default"
              onClick={() => {
                const a = document.createElement("a")
                a.href = jsonUrl
                a.download = "converted.json"
                document.body.appendChild(a)
                a.click()
                document.body.removeChild(a)
              }}
              className="flex items-center gap-2"
            >
              <FileJson className="h-4 w-4" />
              Download JSON
            </Button>
          )}
          {gedUrl && (
            <Button
              variant="default"
              onClick={() => {
                const a = document.createElement("a")
                a.href = gedUrl
                a.download = "converted.ged"
                document.body.appendChild(a)
                a.click()
                document.body.removeChild(a)
              }}
              className="flex items-center gap-2"
            >
              <FileText className="h-4 w-4" />
              Download GEDCOM
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

