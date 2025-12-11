"use client"

import * as React from "react"
import { Mail, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useToast } from "@/components/ui/use-toast"

interface EmailCollectionProps {
  onEmailSubmit: (email: string) => void
}

export function EmailCollection({ onEmailSubmit }: EmailCollectionProps) {
  const [email, setEmail] = React.useState("")
  const [submitted, setSubmitted] = React.useState(false)
  const { toast } = useToast()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (email.trim()) {
      try {
        await fetch('/api/email', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: email.trim() }),
        })
      } catch (err) {
        console.error('Failed to save email:', err)
      }
      
      onEmailSubmit(email.trim())
      setSubmitted(true)
      toast({
        title: "Thank you!",
        description: "We&apos;ll keep you updated with fascinating insights.",
      })
    }
  }

  if (submitted) {
    return (
      <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-primary/10">
        <CardContent className="p-6 text-center">
          <div className="mb-4 flex justify-center">
            <div className="rounded-full bg-primary/20 p-3">
              <Sparkles className="h-6 w-6 text-primary" />
            </div>
          </div>
          <h3 className="mb-2 text-lg font-semibold">You&apos;re all set!</h3>
          <p className="text-sm text-muted-foreground">
            We promise to only send you 2 emails per year with amazing genealogy insights.
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-primary/10">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Mail className="h-5 w-5 text-primary" />
          Unlock Deep Insights
        </CardTitle>
        <CardDescription>
          Get fascinating analytics about your family tree
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <p className="mb-3 text-sm text-muted-foreground">
              We respect your privacy. We&apos;ll only send you:
            </p>
            <ul className="mb-4 space-y-1 text-sm text-muted-foreground">
              <li className="flex items-center gap-2">
                <span className="text-primary">-</span>
                One yearly update with cool genealogy insights
              </li>
              <li className="flex items-center gap-2">
                <span className="text-primary">-</span>
                Maybe a Christmas greeting (if we're feeling festive!)
              </li>
            </ul>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your@email.com"
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
            <p className="mt-2 text-xs text-muted-foreground">
              No validation required. We trust you.
            </p>
          </div>
          <Button type="submit" className="w-full" disabled={!email.trim()}>
            Show Me Insights
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}

