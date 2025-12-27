import React from 'react'
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { CheckCircle2, XCircle, ChevronDown, ChevronUp } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function InterviewResult({ result, onRetry }) {
  if (!result) return null

  return (
    <div className="space-y-6">
      {/* Overall Score Card */}
      <Card className="border-border bg-card/20">
        <CardHeader>
          <CardTitle className="text-2xl text-white">Interview Feedback</CardTitle>
          <CardDescription>{result.summary}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between">
            <span className="text-lg font-medium">Overall Score</span>
            <span className={`text-3xl font-bold ${result.overallScore >= 70 ? 'text-green-400' : 'text-yellow-400'}`}>
              {result.overallScore}/100
            </span>
          </div>
          <Progress value={result.overallScore} className="h-2" />

          <div className="grid md:grid-cols-2 gap-4 pt-4">
            <div className="bg-green-900/10 p-4 rounded-lg border border-green-900/20">
              <h4 className="font-semibold text-green-400 mb-2 flex items-center"><CheckCircle2 className="w-4 h-4 mr-2"/> Strengths</h4>
              <ul className="list-disc list-inside text-sm space-y-1 text-muted-foreground">
                {result.strengths.map((point, i) => (
                  <li key={i}>{point}</li>
                ))}
              </ul>
            </div>
            <div className="bg-red-900/10 p-4 rounded-lg border border-red-900/20">
              <h4 className="font-semibold text-red-400 mb-2 flex items-center"><XCircle className="w-4 h-4 mr-2"/> Areas for Improvement</h4>
              <ul className="list-disc list-inside text-sm space-y-1 text-muted-foreground">
                {result.weaknesses.map((point, i) => (
                  <li key={i}>{point}</li>
                ))}
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Question Breakdown */}
      <h3 className="text-xl font-medium text-white pt-4">Question Breakdown</h3>
      <div className="space-y-4">
        {result.questionFeedback.map((q, i) => (
          <Card key={i} className="border-border bg-card/10">
            <CardHeader>
              <div className="flex justify-between items-start">
                  <CardTitle className="text-base text-white">Question {q.questionId}</CardTitle>
                  <span className={`px-2 py-1 rounded text-xs font-bold ${q.score >= 8 ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'}`}>{q.score}/10</span>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
                <div>
                   <span className="text-xs font-mono text-muted-foreground block mb-1">FEEDBACK</span>
                   <p className="text-sm text-foreground">{q.feedback}</p>
                </div>
                <div className="bg-white/[0.02] p-3 rounded border border-white/5">
                   <span className="text-xs font-mono text-blue-400 block mb-1">IDEAL APPROACH</span>
                   <p className="text-sm text-muted-foreground">{q.idealAnswer}</p>
                </div>
            </CardContent>
          </Card>
        ))}
      </div>

       <div className="flex justify-center pt-8">
            <Button size="lg" onClick={onRetry} className="bg-white text-black hover:bg-gray-200">Start New Interview</Button>
       </div>
    </div>
  )
}
