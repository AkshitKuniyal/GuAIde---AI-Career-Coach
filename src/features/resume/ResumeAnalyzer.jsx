import { useState, useEffect } from 'react'
import { useUser } from '@clerk/clerk-react'
import { supabase } from '@/lib/supabase'
import { AiService } from '@/lib/ai'
import { ANALYSIS_PROMPT } from '@/lib/prompts'
import { extractTextFromPdf } from '@/lib/pdf'
import BackToDashboard from '@/components/BackToDashboard'
import { FileUploader } from './FileUploader'
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Separator } from "@/components/ui/separator"
import { Upload, AlertCircle, CheckCircle, FileText, Loader2, Sparkles, ChevronRight } from "lucide-react"
import { motion, AnimatePresence } from 'framer-motion'

export default function ResumeAnalyzer() {
  const { user } = useUser()
  const [profile, setProfile] = useState(null)
  const [analyzing, setAnalyzing] = useState(false)
  const [analysis, setAnalysis] = useState(null)
  
  useEffect(() => {
    async function loadProfile() {
      if (!user) return
      
      const { data: userData } = await supabase.from('users').select('id').eq('clerk_id', user.id).maybeSingle()
      if (userData) {
        const { data: profileData } = await supabase.from('career_profiles').select('*').eq('user_id', userData.id).limit(1).maybeSingle()
        setProfile(profileData)
      }
    }
    loadProfile()
  }, [user])

  const handleFileUpload = async (file) => {
    if (!file || !profile) return
    setAnalyzing(true)
    setAnalysis(null)

    try {
      // 1. Extract Text
      let text = ""
      if (file.type === "application/pdf") {
        text = await extractTextFromPdf(file)
      } else {
        text = await file.text()
      }

      // 2. AI Analysis
      const result = await AiService.analyzeResume(text, profile)
      setAnalysis(result)

      // 3. Save to DB
      const { data: userData } = await supabase.from('users').select('id').eq('clerk_id', user.id).single()
      if (userData) {
        await supabase.from('resume_analyses').insert({
          user_id: userData.id,
          original_text: text.slice(0, 5000), // Limit storage
          resume_score: result.score,
          suggestions: result,
          missing_skills: result.missingSkills,
          ats_compatibility_score: result.atsCompatibility
        })
      }

    } catch (error) {
      console.error("Analysis Failed", error)
      alert(`Failed to analyze resume. ${error.message || ""}`)
    } finally {
      setAnalyzing(false)
    }
  }

  if (!profile) {
     return (
        <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-4 p-8">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p>Loading Profile...</p>
            <p className="text-sm text-muted-foreground">If this takes too long, please <a href="/onboarding" className="underline">complete onboarding</a>.</p>
        </div>
     )
  }

  return (
    <div className="container mx-auto p-6 max-w-4xl space-y-8">
      <BackToDashboard />
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Resume Analyzer</h1>
        <p className="text-muted-foreground mt-2">
          Targeting: <span className="font-semibold text-primary">{profile.career_goal}</span> ({profile.experience_level})
        </p>
      </div>

      {!analysis && (
        <Card>
          <CardHeader>
            <CardTitle>Upload Your Resume</CardTitle>
            <CardDescription>We support PDF and TXT files. AI will analyze it against your career goal.</CardDescription>
          </CardHeader>
          <CardContent>
            <FileUploader onFileSelect={handleFileUpload} />
             {analyzing && (
                <div className="flex flex-col items-center justify-center py-8 space-y-4">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  <p className="text-sm text-muted-foreground">Analyzing your resume... This may take a moment.</p>
                </div>
             )}
          </CardContent>
        </Card>
      )}

      {analysis && (
        <div className="space-y-6">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Overall Score</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-4xl font-bold text-primary">{analysis.score}/100</div>
                <Progress value={analysis.score} className="mt-2" />
              </CardContent>
            </Card>
            <Card>
               <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">ATS Compatibility</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-4xl font-bold text-blue-600">{analysis.atsCompatibility}/100</div>
                <Progress value={analysis.atsCompatibility} className="mt-2 bg-blue-100" />
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Analysis Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-lg">{analysis.summary}</p>
            </CardContent>
          </Card>

           <div className="grid gap-4 md:grid-cols-2">
             <Card>
               <CardHeader>
                 <CardTitle className="flex items-center gap-2">
                   <AlertCircle className="h-5 w-5 text-yellow-500" /> Improvement Areas
                 </CardTitle>
               </CardHeader>
               <CardContent>
                 <ul className="list-disc pl-5 space-y-2">
                   {analysis.recruiterTips?.map((tip, i) => (
                     <li key={i}>{tip}</li>
                   ))}
                 </ul>
               </CardContent>
             </Card>

             <Card>
               <CardHeader>
                 <CardTitle className="flex items-center gap-2">
                   <AlertCircle className="h-5 w-5 text-red-500" /> Missing Skills
                 </CardTitle>
               </CardHeader>
               <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {analysis.missingSkills?.map((skill, i) => (
                      <span key={i} className="px-2 py-1 bg-red-100 text-red-700 rounded-md text-sm font-medium">
                        {skill}
                      </span>
                    ))}
                  </div>
               </CardContent>
             </Card>
           </div>
           
           <Button onClick={() => setAnalysis(null)} variant="outline" className="w-full">Analyze Another Resume</Button>
        </div>
      )}
    </div>
  )
}
