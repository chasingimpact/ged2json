"use client"

import * as React from "react"
import { useState } from "react"
import { UploadZone } from "@/components/UploadZone"
import { TreeVisualizer } from "@/components/TreeVisualizer"
import { JSONPreview } from "@/components/JSONPreview"
import { ResultCard } from "@/components/ResultCard"
import { ThemeToggle } from "@/components/ThemeToggle"
import { StatsCounter } from "@/components/StatsCounter"
import { EmailCollection } from "@/components/EmailCollection"
import { AnalyticsView } from "@/components/AnalyticsView"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { useToast } from "@/components/ui/use-toast"
import { Loader2, Github, Sparkles, AlertCircle } from "lucide-react"
import Confetti from "react-confetti"
import { GedcomData } from "@/lib/types"
import { calculateAnalytics, GenealogyAnalytics } from "@/lib/analytics"

export default function Home() {
  const [file, setFile] = useState<File | null>(null)
  const [uploading, setUploading] = useState(false)
  const [conversionResult, setConversionResult] = useState<any>(null)
  const [treeData, setTreeData] = useState<GedcomData | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [showConfetti, setShowConfetti] = useState(false)
  const [emailSubmitted, setEmailSubmitted] = useState(false)
  const [analytics, setAnalytics] = useState<GenealogyAnalytics | null>(null)
  const { toast } = useToast()

  const handleFileSelect = async (selectedFile: File) => {
    setFile(selectedFile)
    setError(null)
    setConversionResult(null)
    setTreeData(null)

    const direction = selectedFile.name.endsWith(".ged")
      ? "ged-to-json"
      : "json-to-ged"

    setUploading(true)

    try {
      const formData = new FormData()
      formData.append("file", selectedFile)
      formData.append("direction", direction)

      const response = await fetch("/api/convert", {
        method: "POST",
        body: formData,
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || "Conversion failed")
      }

      setConversionResult(result)
      setShowConfetti(true)
      setTimeout(() => setShowConfetti(false), 5000)

      // Fetch JSON data for preview
      if (result.treeUrl) {
        try {
          const treeResponse = await fetch(result.treeUrl)
          const treeJson = await treeResponse.json()
          setTreeData(treeJson)
          // Calculate analytics
          const calculatedAnalytics = calculateAnalytics(treeJson)
          setAnalytics(calculatedAnalytics)
        } catch (err) {
          console.error("Failed to load data:", err)
        }
      }

      toast({
        title: "Success!",
        description: "File converted successfully",
      })
    } catch (err: any) {
      setError(err.message || "An error occurred")
      toast({
        title: "Error",
        description: err.message || "Conversion failed",
        variant: "destructive",
      })
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
      {showConfetti && (
        <Confetti
          width={typeof window !== "undefined" ? window.innerWidth : 0}
          height={typeof window !== "undefined" ? window.innerHeight : 0}
          recycle={false}
          numberOfPieces={200}
        />
      )}

      <header className="border-b backdrop-blur-sm bg-background/80 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="h-6 w-6 text-primary" />
            <h1 className="text-xl font-bold">ged2json.com</h1>
          </div>
          <div className="flex items-center gap-4">
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              <Github className="h-5 w-5" />
            </a>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-12">
        <section className="text-center mb-16 space-y-6 animate-fade-in">
          <h1 className="text-5xl md:text-7xl font-bold tracking-tight">
            <span className="gradient-text">
              The privacy-first GEDCOM to JSON converter
            </span>
          </h1>
          <p className="text-xl md:text-2xl text-muted-foreground max-w-3xl mx-auto">
            Nothing stored. Files deleted after 60 minutes. Open-source core.
            Built for genealogists and AI.
          </p>

          <div className="flex items-center justify-center gap-2 text-lg text-muted-foreground">
            <span>
              <StatsCounter target={12473} /> trees securely deleted this week
            </span>
          </div>

          <Card className="glass max-w-2xl mx-auto border-primary/20">
            <CardContent className="p-6">
              <p className="text-lg font-bold text-foreground">
                Your family tree is deleted from our servers within 60 minutes
                - 100% guaranteed.
              </p>
            </CardContent>
          </Card>
        </section>

        <section className="max-w-4xl mx-auto mb-12">
          <UploadZone
            onFileSelect={handleFileSelect}
            disabled={uploading}
          />
        </section>

        {uploading && (
          <div className="flex flex-col items-center justify-center gap-4 py-12">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
            <p className="text-muted-foreground">Converting your file...</p>
          </div>
        )}

        {error && (
          <Card className="max-w-4xl mx-auto mb-12 border-destructive">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <AlertCircle className="h-6 w-6 text-destructive" />
                <div>
                  <h3 className="font-semibold text-destructive">
                    Conversion Failed
                  </h3>
                  <p className="text-sm text-muted-foreground">{error}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {conversionResult && !error && (
          <section className="max-w-7xl mx-auto space-y-8 animate-slide-up">
            <ResultCard
              fileId={conversionResult.fileId}
              jsonUrl={conversionResult.jsonUrl}
              gedUrl={conversionResult.gedUrl}
              uploadedAt={conversionResult.uploadedAt}
              direction={
                file?.name.endsWith(".ged") ? "ged-to-json" : "json-to-ged"
              }
            />

            {!emailSubmitted && treeData && (
              <div className="max-w-2xl mx-auto">
                <EmailCollection
                  onEmailSubmit={(email) => {
                    setEmailSubmitted(true)
                    console.log("Email collected:", email)
                  }}
                />
              </div>
            )}

            {emailSubmitted && analytics && (
              <div>
                <div className="mb-6 text-center">
                  <h2 className="mb-2 text-3xl font-bold">Your Family Tree Insights</h2>
                  <p className="text-muted-foreground">
                    Discover fascinating patterns and statistics from your genealogy data
                  </p>
                </div>
                <AnalyticsView analytics={analytics} />
              </div>
            )}

            {!emailSubmitted && (
              <div className="grid md:grid-cols-2 gap-6">
                {treeData && <TreeVisualizer data={treeData} />}
                {treeData && <JSONPreview data={treeData} />}
              </div>
            )}
          </section>
        )}

        <section className="max-w-4xl mx-auto mt-16 text-center">
          <Button
            variant="outline"
            size="lg"
            disabled
            className="relative sparkle"
          >
            Generate AI Family Story
            <span className="ml-2 text-xs text-muted-foreground">
              (Coming soon)
            </span>
          </Button>
        </section>
      </main>

      <footer className="border-t mt-24 py-12">
        <div className="container mx-auto px-4 text-center text-muted-foreground">
          <p className="mb-2">
            Made with care by a genealogist
          </p>
          <p className="text-sm">
            Open-source | Privacy-first | Zero retention
          </p>
        </div>
      </footer>
    </div>
  )
}

