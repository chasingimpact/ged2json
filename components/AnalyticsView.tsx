"use client"

import * as React from "react"
import { GenealogyAnalytics } from "@/lib/analytics"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Users, Heart, Calendar, MapPin, BookOpen, TrendingUp, Award, Globe } from "lucide-react"

interface AnalyticsViewProps {
  analytics: GenealogyAnalytics
}

export function AnalyticsView({ analytics }: AnalyticsViewProps) {
  return (
    <div className="space-y-6">
      {/* Overview Cards */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Individuals</p>
                <p className="text-2xl font-bold">{analytics.overview.totalIndividuals}</p>
              </div>
              <Users className="h-8 w-8 text-primary/50" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Families</p>
                <p className="text-2xl font-bold">{analytics.overview.totalFamilies}</p>
              </div>
              <Heart className="h-8 w-8 text-primary/50" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Sources</p>
                <p className="text-2xl font-bold">{analytics.overview.totalSources}</p>
              </div>
              <BookOpen className="h-8 w-8 text-primary/50" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Completeness</p>
                <p className="text-2xl font-bold">{analytics.completeness.completenessScore}%</p>
              </div>
              <TrendingUp className="h-8 w-8 text-primary/50" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Demographics */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Demographics
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            <div>
              <p className="text-sm text-muted-foreground">Male</p>
              <p className="text-xl font-semibold">{analytics.demographics.maleCount}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Female</p>
              <p className="text-xl font-semibold">{analytics.demographics.femaleCount}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Avg Lifespan</p>
              <p className="text-xl font-semibold">{analytics.demographics.averageLifespan} years</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Date Range</p>
              <p className="text-sm font-semibold">{analytics.demographics.dateRange}</p>
            </div>
          </div>
          {analytics.demographics.longestLived && (
            <div className="rounded-lg bg-muted p-4">
              <div className="flex items-center gap-2">
                <Award className="h-5 w-5 text-primary" />
                <div>
                  <p className="text-sm font-medium">Longest Lived</p>
                  <p className="text-lg">
                    {analytics.demographics.longestLived.name} ({analytics.demographics.longestLived.age} years)
                  </p>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Family Statistics */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Heart className="h-5 w-5" />
            Family Statistics
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            <div>
              <p className="text-sm text-muted-foreground">Avg Children</p>
              <p className="text-xl font-semibold">{analytics.familyStats.averageChildrenPerFamily}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Marriages</p>
              <p className="text-xl font-semibold">{analytics.familyStats.totalMarriages}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Divorces</p>
              <p className="text-xl font-semibold">{analytics.familyStats.totalDivorces}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Generations</p>
              <p className="text-xl font-semibold">{analytics.generations.estimatedGenerations}</p>
            </div>
          </div>
          {analytics.familyStats.largestFamily && (
            <div className="rounded-lg bg-muted p-4">
              <p className="text-sm font-medium">Largest Family</p>
              <p className="text-lg">
                {analytics.familyStats.largestFamily.childrenCount} children
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Surnames */}
      {analytics.surnames.mostCommon.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Most Common Surnames</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {analytics.surnames.mostCommon.slice(0, 5).map((item, idx) => (
                <div key={idx} className="flex items-center justify-between rounded-lg bg-muted p-3">
                  <span className="font-medium">{item.surname}</span>
                  <span className="text-sm text-muted-foreground">{item.count} individuals</span>
                </div>
              ))}
              {analytics.surnames.uniqueCount > 5 && (
                <p className="text-sm text-muted-foreground text-center">
                  + {analytics.surnames.uniqueCount - 5} more unique surnames
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Geography */}
      {analytics.geography.places.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Globe className="h-5 w-5" />
              Geographic Distribution
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="mb-4">
              <p className="text-sm text-muted-foreground">
                {analytics.geography.uniquePlaces} unique places mentioned
              </p>
            </div>
            <div className="space-y-2">
              {analytics.geography.places.slice(0, 5).map((item, idx) => (
                <div key={idx} className="flex items-center justify-between rounded-lg bg-muted p-3">
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                    <span className="font-medium">{item.place}</span>
                  </div>
                  <span className="text-sm text-muted-foreground">{item.count} mentions</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Completeness */}
      <Card>
        <CardHeader>
          <CardTitle>Data Completeness</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span>Birth Dates</span>
              <span className="font-medium">
                {analytics.completeness.individualsWithBirthDate} / {analytics.overview.totalIndividuals}
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
              <div
                className="h-full bg-primary transition-all"
                style={{
                  width: `${(analytics.completeness.individualsWithBirthDate / analytics.overview.totalIndividuals) * 100}%`,
                }}
              />
            </div>
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span>Death Dates</span>
              <span className="font-medium">
                {analytics.completeness.individualsWithDeathDate} / {analytics.overview.totalIndividuals}
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
              <div
                className="h-full bg-primary transition-all"
                style={{
                  width: `${(analytics.completeness.individualsWithDeathDate / analytics.overview.totalIndividuals) * 100}%`,
                }}
              />
            </div>
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span>Sources</span>
              <span className="font-medium">
                {analytics.completeness.individualsWithSources} / {analytics.overview.totalIndividuals}
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
              <div
                className="h-full bg-primary transition-all"
                style={{
                  width: `${(analytics.completeness.individualsWithSources / analytics.overview.totalIndividuals) * 100}%`,
                }}
              />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

