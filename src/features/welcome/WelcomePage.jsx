import React, { useState, useEffect } from 'react'
import { useUser } from '@clerk/clerk-react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { supabase } from '@/lib/supabase'
import { AiService } from '@/lib/ai'
import { Button } from "@/components/ui/button"
import { 
  Sparkles, ArrowRight, X, FileText, Mic, Map, 
  Pin, LayoutDashboard, ChevronRight, Loader2,
  CheckCircle2, Calendar, Target
} from 'lucide-react'

export default function WelcomePage() {
  const { user } = useUser()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [roadmap, setRoadmap] = useState(null)
  const [showTour, setShowTour] = useState(false)
  const [tourStep, setTourStep] = useState(0)
  const [profile, setProfile] = useState(null)

  useEffect(() => {
    async function loadWelcomeData() {
      if (!user) return
      
      try {
        const { data: userData } = await supabase.from('users').select('id').eq('clerk_id', user.id).single()
        if (!userData) return

        const { data: profileData } = await supabase
          .from('career_profiles')
          .select('*')
          .eq('user_id', userData.id)
          .limit(1)
          .maybeSingle()

        if (profileData) {
          setProfile(profileData)
          // Generate AI roadmap
          const roadmapData = await AiService.getCareerGuidance(profileData)
          setRoadmap(roadmapData)
        }
      } catch (error) {
        console.error("Welcome page error:", error)
      } finally {
        setLoading(false)
      }
    }

    loadWelcomeData()
  }, [user])

  const tourSteps = [
    {
      icon: FileText,
      title: "Resume Analyzer",
      description: "Upload your resume and get ATS-optimized feedback with actionable suggestions to improve your score.",
      color: "indigo"
    },
    {
      icon: Mic,
      title: "Mock Interview",
      description: "Practice interviews with AI. Answer questions and receive detailed performance analysis.",
      color: "emerald"
    },
    {
      icon: Pin,
      title: "Vision Board",
      description: "Set career goals and track them with AI-recommended resources for each milestone.",
      color: "pink"
    },
    {
      icon: Map,
      title: "Career Guidance",
      description: "Get your personalized roadmap with week-by-week action plans to reach your goals.",
      color: "blue"
    },
    {
      icon: LayoutDashboard,
      title: "Dashboard",
      description: "Monitor your progress with real-time analytics, performance graphs, and AI insights.",
      color: "purple"
    }
  ]

  const startTour = () => {
    setShowTour(true)
    setTourStep(0)
  }

  const nextStep = () => {
    if (tourStep < tourSteps.length - 1) {
      setTourStep(tourStep + 1)
    } else {
      navigate('/dashboard')
    }
  }

  const skipTour = () => {
    navigate('/dashboard')
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-indigo-500 mx-auto mb-4" />
          <p className="text-muted-foreground">Generating your personalized roadmap...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-indigo-950/20 via-purple-950/10 to-background" />
      
      <div className="relative z-10 container mx-auto px-6 py-12 max-w-6xl">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-500/10 border border-indigo-500/20 rounded-full mb-6">
            <Sparkles className="w-4 h-4 text-indigo-400" />
            <span className="text-sm text-indigo-300">Welcome to GuAIde</span>
          </div>
          
          <h1 className="text-5xl md:text-6xl font-bold mb-4">
            Hey {user?.firstName}, <br />
            <span className="bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
              Let's Build Your Future
            </span>
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Here's your personalized career roadmap based on your profile
          </p>
        </motion.div>

        {/* Roadmap Section */}
        {roadmap && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mb-12"
          >
            <div className="bg-white/[0.02] border border-white/10 rounded-2xl p-8 backdrop-blur-sm">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-lg bg-indigo-500/10 flex items-center justify-center">
                  <Map className="w-5 h-5 text-indigo-400" />
                </div>
                <h2 className="text-2xl font-bold text-white">Your Career Roadmap</h2>
              </div>
              
              <div className="grid md:grid-cols-2 gap-6 mb-6">
                <div className="flex items-center gap-3 p-4 bg-white/5 rounded-lg border border-white/5">
                  <Target className="w-5 h-5 text-indigo-400" />
                  <div>
                    <div className="text-xs text-muted-foreground">Goal</div>
                    <div className="text-white font-medium">{profile?.career_goal}</div>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-4 bg-white/5 rounded-lg border border-white/5">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                  <div>
                    <div className="text-xs text-muted-foreground">Experience</div>
                    <div className="text-white font-medium">{profile?.experience_level} Level</div>
                  </div>
                </div>
              </div>

              <div className="prose prose-invert max-w-none">
                <div className="text-muted-foreground leading-relaxed space-y-4">
                  {typeof roadmap === 'string' ? (
                    <p className="whitespace-pre-wrap">{roadmap}</p>
                  ) : roadmap?.roadmap ? (
                    <>
                      <div className="whitespace-pre-wrap">{roadmap.roadmap}</div>
                      {roadmap.salaryRange && (
                        <div className="mt-4 p-4 bg-white/5 rounded-lg border border-white/5">
                          <div className="text-sm font-medium text-white mb-1">Salary Range ({profile?.country})</div>
                          <div className="text-muted-foreground">{roadmap.salaryRange}</div>
                        </div>
                      )}
                    </>
                  ) : (
                    <p>Generating your personalized roadmap...</p>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* CTA Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4"
        >
          <Button
            size="lg"
            onClick={startTour}
            className="h-14 px-8 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white shadow-lg"
          >
            <Sparkles className="w-5 h-5 mr-2" />
            Take a Quick Tour
          </Button>
          <Button
            size="lg"
            variant="outline"
            onClick={skipTour}
            className="h-14 px-8 border-white/10 hover:bg-white/5"
          >
            Skip to Dashboard
            <ArrowRight className="w-5 h-5 ml-2" />
          </Button>
        </motion.div>
      </div>

      {/* Interactive Tour Overlay */}
      <AnimatePresence>
        {showTour && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-6"
          >
            <motion.div
              key={tourStep}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-background border border-white/10 rounded-2xl p-8 max-w-lg w-full relative"
            >
              <Button
                variant="ghost"
                size="icon"
                onClick={skipTour}
                className="absolute top-4 right-4"
              >
                <X className="w-5 h-5" />
              </Button>

              <div className={`w-16 h-16 rounded-xl bg-${tourSteps[tourStep].color}-500/10 flex items-center justify-center mb-6`}>
                {React.createElement(tourSteps[tourStep].icon, { className: `w-8 h-8 text-${tourSteps[tourStep].color}-400` })}
              </div>

              <h3 className="text-3xl font-bold text-white mb-3">
                {tourSteps[tourStep].title}
              </h3>
              <p className="text-lg text-muted-foreground mb-8">
                {tourSteps[tourStep].description}
              </p>

              {/* Progress Dots */}
              <div className="flex items-center justify-center gap-2 mb-6">
                {tourSteps.map((_, idx) => (
                  <div
                    key={idx}
                    className={`h-2 rounded-full transition-all ${
                      idx === tourStep 
                        ? 'w-8 bg-indigo-500' 
                        : 'w-2 bg-white/20'
                    }`}
                  />
                ))}
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">
                  {tourStep + 1} of {tourSteps.length}
                </span>
                <Button
                  onClick={nextStep}
                  className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700"
                >
                  {tourStep === tourSteps.length - 1 ? 'Start Exploring' : 'Next'}
                  <ChevronRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
