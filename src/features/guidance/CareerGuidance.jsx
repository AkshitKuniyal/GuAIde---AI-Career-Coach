import { useState, useEffect } from 'react'
import { useUser } from '@clerk/clerk-react'
import { supabase } from '@/lib/supabase'
import { AiService } from '@/lib/ai'
import BackToDashboard from '@/components/BackToDashboard'
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ExternalLink, BookOpen, Map, Target, Youtube, FileText, MonitorPlay, Loader2, CheckCircle2, Circle, ArrowRight, PlayCircle, GraduationCap } from "lucide-react"
import { motion } from 'framer-motion'

export default function CareerGuidance() {
  const { user } = useUser()
  const [profile, setProfile] = useState(null)
  const [roadmap, setRoadmap] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    async function loadData() {
      if (!user) return
      
      try {
        const { data: userData } = await supabase.from('users').select('id').eq('clerk_id', user.id).maybeSingle()
        if (userData) {
          const { data: profileData } = await supabase.from('career_profiles').select('*').eq('user_id', userData.id).limit(1).maybeSingle()
          setProfile(profileData)
          
          if (profileData) {
            const data = await AiService.getCareerGuidance(profileData)
            setRoadmap(data)
          } else {
             setLoading(false)
          }
        }
      } catch (e) {
        console.error("Error loading guidance", e)
        setError(e.message || "Failed to load guidance")
      } finally {
        setLoading(false)
      }
    }
    loadData()
  }, [user])

  const getResourceIcon = (type) => {
      const t = type?.toLowerCase() || ''
      if (t.includes('video') || t.includes('youtube')) return <Youtube className="w-4 h-4 text-red-500" />
      if (t.includes('course')) return <MonitorPlay className="w-4 h-4 text-blue-500" />
      return <FileText className="w-4 h-4 text-gray-400" />
  }

  if (loading) {
    return (
      <div className="container mx-auto p-6 space-y-4 max-w-5xl">
        <Skeleton className="h-12 w-[300px]" />
        <div className="grid md:grid-cols-2 gap-4">
            <Skeleton className="h-[150px] w-full" />
            <Skeleton className="h-[150px] w-full" />
        </div>
        <Skeleton className="h-[400px] w-full" />
      </div>
    )
  }

  if (!profile) {
      return (
          <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-4">
              <h2 className="text-xl font-medium text-white">Profile Not Found</h2>
              <p className="text-muted-foreground">Please complete your career profile to get personalized guidance.</p>
              <Button asChild className="bg-white text-black hover:bg-gray-200">
                  <a href="/onboarding">Go to Onboarding</a>
              </Button>
          </div>
      )
  }

  if (error) {
      return (
          <div className="container mx-auto p-6 max-w-5xl">
              <Card className="border-red-900/50 bg-red-900/10">
                  <CardHeader>
                      <CardTitle className="text-red-400">Error Loading Guidance</CardTitle>
                      <CardDescription className="text-red-200/70">We encountered an issue generating your roadmap.</CardDescription>
                  </CardHeader>
                  <CardContent>
                      <p className="text-red-200">{error}</p>
                      <Button onClick={() => window.location.reload()} variant="outline" className="mt-4 border-red-900/50 text-red-400 hover:bg-red-900/20">Retry</Button>
                  </CardContent>
              </Card>
          </div>
      )
  }

  return (
    <div className="container mx-auto p-6 max-w-8xl space-y-12 font-sans">
    <BackToDashboard />
       <div>
        <span className="text-xs font-mono text-muted-foreground uppercase tracking-widest">Strategic Plan</span>
        <h1 className="text-4xl font-medium tracking-tight text-white mb-2">Career Roadmap</h1>
        <p className="text-lg text-muted-foreground font-light">
          Your personalized trajectory to becoming a <span className="text-white font-normal border-b border-white/20">{profile.career_goal}</span>.
        </p>
      </div>

      {roadmap && (
        <div className="space-y-12">
            <div className="grid gap-6 md:grid-cols-2">
                <div className="p-6 border border-border bg-card/20 rounded-sm">
                    <h3 className="text-sm font-medium text-muted-foreground mb-4">Market Outlook</h3>
                    <p className="text-white text-lg font-light leading-relaxed">{roadmap.marketOutlook}</p>
                </div>
                 <div className="p-6 border border-border bg-card/20 rounded-sm flex flex-col justify-between">
                    <h3 className="text-sm font-medium text-muted-foreground">Compensation Range</h3>
                    <p className="text-4xl font-light text-white mt-2">{roadmap.salaryRange}</p>
                </div>
            </div>

            <div>
                <h2 className="text-2xl font-medium text-white mb-8 flex items-center gap-3">
                    <Map className="w-5 h-5 text-muted-foreground" /> 
                    Execution Timeline
                </h2>
                
                <div className="space-y-8 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-white/10 before:to-transparent">
                    {roadmap.roadmap?.map((phase, i) => (
                        <div key={i} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                            
                            {/* Timeline Dot */}
                            <div className="flex items-center justify-center w-10 h-10 rounded-full border border-white/10 bg-[#09090b] shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10">
                                <span className="text-xs font-mono text-muted-foreground">{i+1}</span>
                            </div>
                            
                            {/* Content Card */}
                            <Card className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] border-border bg-card/10 hover:bg-card/20 transition-colors">
                                <CardHeader>
                                    <div className="flex justify-between items-start mb-2">
                                        <Badge variant="outline" className="font-mono text-xs border-white/10 text-muted-foreground">{phase.phase}</Badge>
                                        <Badge className="bg-white/10 text-white hover:bg-white/20 border-0">{phase.focus}</Badge>
                                    </div>
                                    <CardTitle className="text-white text-lg">Key Objectives</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-6">
                                    <div className="flex flex-wrap gap-2">
                                        {phase.topics?.map((topic, j) => (
                                            <span key={j} className="px-2 py-1 rounded-sm bg-white/5 border border-white/5 text-xs text-muted-foreground">
                                                {topic}
                                            </span>
                                        ))}
                                    </div>

                                     {phase.resources && phase.resources.length > 0 && (
                                         <div className="space-y-3 pt-4 border-t border-white/5">
                                            <h4 className="text-xs font-medium text-muted-foreground uppercase tracking-widest flex items-center gap-2">
                                                <BookOpen className="w-3 h-3" /> Recommended Resources
                                            </h4>
                                            <div className="grid gap-3">
                                                {phase.resources.map((res, k) => (
                                                    <a 
                                                        key={k} 
                                                        href={res.url || "#"} 
                                                        target="_blank" 
                                                        rel="noreferrer"
                                                        className="flex items-center p-3 rounded-sm bg-black/40 border border-white/5 hover:border-white/20 hover:bg-white/5 transition-all group/link"
                                                    >
                                                        <div className="mr-3 p-2 rounded-full bg-white/5 text-white group-hover/link:bg-white group-hover/link:text-black transition-colors">
                                                            {getResourceIcon(res.type)}
                                                        </div>
                                                        <div className="bg-transparent">
                                                            <div className="text-sm font-medium text-gray-200 group-hover/link:text-white transition-colors">{res.title}</div>
                                                            <div className="text-xs text-muted-foreground">{res.type}</div>
                                                        </div>
                                                        <ExternalLink className="ml-auto w-3 h-3 text-muted-foreground opacity-0 group-hover/link:opacity-100 transition-opacity" />
                                                    </a>
                                                ))}
                                            </div>
                                         </div>
                                     )}
                                </CardContent>
                            </Card>
                        </div>
                    ))}
                </div>
            </div>
        </div>
      )}
      
      {/* Bottom Navigation */}
      <div className="mt-16 pt-8 border-t border-white/10 flex justify-center">
        <BackToDashboard />
      </div>
    </div>
  )
}
