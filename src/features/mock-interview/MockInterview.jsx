import { useState, useEffect, useRef } from 'react'
import { useUser } from '@clerk/clerk-react'
import { supabase } from '@/lib/supabase'
import { AiService } from '@/lib/ai'
import { MOCK_INTERVIEW_PROMPT } from '@/lib/prompts'
import BackToDashboard from '@/components/BackToDashboard'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Mic, MicOff, BookOpen, AlertCircle, Loader2, ArrowRight } from 'lucide-react'
import InterviewResult from './InterviewResult'
import { motion, AnimatePresence } from 'framer-motion'

export default function MockInterview() {
  const { user } = useUser()
  const [loading, setLoading] = useState(false)
  const [questions, setQuestions] = useState([])
  const [currentQIndex, setCurrentQIndex] = useState(0)
  const [answers, setAnswers] = useState({})
  const [result, setResult] = useState(null)
  const [profile, setProfile] = useState(null)
  const [sessionConfig, setSessionConfig] = useState({
      difficulty: 'Mid Level',
      topic: 'General'
  })

  useEffect(() => {
    async function loadProfile() {
      if (!user) return
      const { data: userData } = await supabase.from('users').select('id').eq('clerk_id', user.id).maybeSingle()
      if (userData) {
        const { data: profileData } = await supabase.from('career_profiles').select('*').eq('user_id', userData.id).limit(1).maybeSingle()
        setProfile(profileData)
         if (profileData) {
            setSessionConfig(prev => ({ ...prev, difficulty: profileData.experience_level || 'Mid Level' }))
        }
      }
    }
    loadProfile()
  }, [user])

  const startInterview = async () => {
    if (!profile) return
    setLoading(true)
    try {
      const data = await AiService.generateMockQuestions(profile, sessionConfig.difficulty, sessionConfig.topic)
      setQuestions(data.questions)
      setCurrentQIndex(0)
      setAnswers({})
      setResult(null)
    } catch (e) {
      console.error("Failed to start", e)
      alert("Error starting interview")
    } finally {
      setLoading(false)
    }
  }

  const handleAnswerChange = (e) => {
    setAnswers({ ...answers, [currentQIndex]: e.target.value })
  }

  const handleNext = () => {
    if (currentQIndex < questions.length - 1) {
      setCurrentQIndex(currentQIndex + 1)
    } else {
        submitInterview()
    }
  }

  const submitInterview = async () => {
      setLoading(true)
      try {
          const evalResult = await AiService.evaluateInterview(questions, answers, profile)
          setResult(evalResult)

          const { data: userData } = await supabase.from('users').select('id').eq('clerk_id', user.id).single()
          
          await supabase.from('mock_attempts').insert({
              user_id: userData.id,
              career_track: profile.career_goal,
              user_answers: answers,
              overall_score: evalResult.overallScore,
              feedback: evalResult 
          })
          
      } catch (e) {
          console.error(e)
          alert("Error submitting interview")
      } finally {
          setLoading(false)
      }
  }

  if (!profile) {
    return (
       <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-4 p-8">
           <Loader2 className="h-8 w-8 animate-spin text-white" />
           <p>Loading Profile...</p>
           <p className="text-sm text-muted-foreground">If this takes too long, please <a href="/onboarding" className="underline">complete onboarding</a>.</p>
       </div>
    )
 }

  if (result) {
      return (
          <div className="container mx-auto p-6 max-w-4xl">
              <InterviewResult result={result} onRetry={() => { setQuestions([]); setResult(null); }} />
          </div>
      )
  }

  return (
    <div className="container mx-auto p-6 max-w-3xl">
      <BackToDashboard />
      <h1 className="text-3xl font-medium mb-6 text-white text-center">Mock Interview Simulation</h1>
      
      {!questions.length ? (
         <Card className="glass-card border-border bg-card/20 py-6">
           <CardHeader className="text-center">
             <CardTitle className="text-2xl mb-2">Configure Session</CardTitle>
             <p className="text-muted-foreground">Customize your interview parameters for <span className="text-white font-medium">{profile.career_goal}</span></p>
          </CardHeader>
          <CardContent className="space-y-6 max-w-md mx-auto">
             <div className="space-y-2">
                <Label>Difficulty Level</Label>
                <select 
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    value={sessionConfig.difficulty}
                    onChange={(e) => setSessionConfig({...sessionConfig, difficulty: e.target.value})}
                >
                    <option value="Entry Level">Entry Level</option>
                    <option value="Mid Level">Mid Level</option>
                    <option value="Senior Level">Senior Level</option>
                    <option value="Executive">Executive</option>
                </select>
             </div>
             
             <div className="space-y-2">
                <Label>Focus Topic (Optional)</Label>
                <Input 
                    placeholder="e.g. System Design, Behavioral, React Hooks" 
                    value={sessionConfig.topic}
                    onChange={(e) => setSessionConfig({...sessionConfig, topic: e.target.value})}
                    className="bg-background/50"
                />
             </div>

             <Button onClick={startInterview} disabled={loading} size="lg" className="w-full bg-white text-black hover:bg-gray-200 mt-4">
               {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
               {loading ? "Generating Module..." : "Start Interview"}
             </Button>
          </CardContent>
        </Card>
      ) : (
        <Card className="glass-card border-border bg-card/20">
          <CardHeader>
            <div className="flex justify-between items-center mb-4">
                 <span className="text-sm font-mono text-muted-foreground">QUESTION {currentQIndex + 1} / {questions.length}</span>
                 <span className="px-2 py-1 rounded bg-white/10 text-xs text-white">{questions[currentQIndex].topic || "General"}</span>
            </div>
            <p className="text-xl font-medium text-white leading-relaxed">{questions[currentQIndex].question}</p>
          </CardHeader>
          <CardContent>
            <Textarea 
                placeholder="Type your structured answer here..." 
                className="min-h-[200px] bg-black/20 border-white/10 focus:border-white/30 text-lg p-4 resize-none"
                value={answers[currentQIndex] || ''}
                onChange={handleAnswerChange}
            />
          </CardContent>
          <CardFooter className="flex justify-between border-t border-white/5 pt-6">
            <Button variant="ghost" className="hover:bg-white/5 text-muted-foreground" onClick={() => setCurrentQIndex(Math.max(0, currentQIndex - 1))} disabled={currentQIndex === 0}>Previous</Button>
            <Button onClick={handleNext} className="bg-white text-black hover:bg-gray-200 px-8">
                {currentQIndex === questions.length - 1 ? "Submit Interview" : "Next Question"}
            </Button>
          </CardFooter>
        </Card>
      )}
    </div>
  )
}
