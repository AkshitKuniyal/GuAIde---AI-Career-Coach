import { useState, useEffect } from 'react'
import { useUser } from '@clerk/clerk-react'
import { supabase } from '@/lib/supabase'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Sparkles, TrendingUp, FileText, Mic, Map, ArrowUpRight, Zap, Target, Pin, Clock, ArrowRight } from "lucide-react"
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import DashboardHeader from './DashboardHeader'
import { AiService } from '@/lib/ai'

export default function Dashboard() {
  const { user } = useUser()
  const [profile, setProfile] = useState(null)
  const [stats, setStats] = useState({
    resumeCount: 0,
    avgResumeScore: 0,
    mockCount: 0,
    avgMockScore: 0
  })
  const [chartData, setChartData] = useState([])
  const [aiInsight, setAiInsight] = useState("Analyzing your recent activity patterns...")
  const [quote, setQuote] = useState(null)
  const [userLevel, setUserLevel] = useState({ label: 'Novice', color: 'bg-zinc-500' })

  useEffect(() => {
    async function loadStats() {
      if (!user) return
      const { data: userData } = await supabase.from('users').select('id').eq('clerk_id', user.id).maybeSingle()
      
      if (userData) {
        // ... (existing profile load)
        const { data: profileData } = await supabase.from('career_profiles').select('*').eq('user_id', userData.id).limit(1).maybeSingle()
        setProfile(profileData)
        
        // Fetch Stats
        const { count: resumeCount, data: resumes } = await supabase.from('resume_analyses').select('resume_score, created_at', { count: 'exact' }).eq('user_id', userData.id).order('created_at', { ascending: true })
        const { count: mockCount, data: mocks } = await supabase.from('mock_attempts').select('overall_score, created_at', { count: 'exact' }).eq('user_id', userData.id).order('created_at', { ascending: true })

        // Calculate Averages
        const avgResumeScore = resumes?.length ? Math.round(resumes.reduce((acc, curr) => acc + curr.resume_score, 0) / resumes.length) : 0
        const avgMockScore = mocks?.length ? Math.round(mocks.reduce((acc, curr) => acc + curr.overall_score, 0) / mocks.length) : 0

        setStats({ resumeCount, avgResumeScore, mockCount, avgMockScore })

        // Determine Level / Badge
        const totalActivity = (resumeCount || 0) + (mockCount || 0)
        let level = { label: 'Aspirant', color: 'bg-zinc-500' }
        if (totalActivity > 2) level = { label: 'Apprentice', color: 'bg-indigo-500' }
        if (totalActivity > 10) level = { label: 'Practitioner', color: 'bg-purple-500' }
        if (totalActivity > 20) level = { label: 'Master', color: 'bg-amber-500' }
        setUserLevel(level)

        // Generate Chart Data (Proper handling for dual series)
        const allEvents = [
            ...(resumes?.map(r => ({ date: new Date(r.created_at), type: 'resume', score: r.resume_score })) || []),
            ...(mocks?.map(m => ({ date: new Date(m.created_at), type: 'mock', score: m.overall_score })) || [])
        ].sort((a, b) => a.date - b.date)

        if (allEvents.length > 0) {
            // Track last known value for each series to avoid null gaps
            let lastResumeScore = null
            let lastMockScore = null
            
            const chartPoints = allEvents.slice(-20).map(e => {
                if (e.type === 'resume') {
                    lastResumeScore = e.score
                } else {
                    lastMockScore = e.score
                }
                
                return {
                    name: e.date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
                    resume: lastResumeScore,
                    mock: lastMockScore
                }
            })
            
            setChartData(chartPoints)
        } else {
            setChartData([
                { name: 'Start', resume: 0, mock: 0 },
                { name: 'Today', resume: 0, mock: 0 }
            ])
        }

        // Generate dynamic AI briefing based on user data
        if (profileData) {
            try {
                const briefingPrompt = `You are a career coach. Generate ONE concise, actionable daily goal for a user with this profile:
- Career Goal: ${profileData.career_goal}
- Experience Level: ${profileData.experience_level}
- Resume Score: ${avgResumeScore}/100
- Mock Interview Score: ${avgMockScore}/100
- Total Activities: ${resumeCount} resumes, ${mockCount} mock interviews

Based on their current performance, suggest ONE specific action they should take TODAY to improve. Be direct and motivating. Return ONLY the suggestion text (1 sentence, max 150 chars).`

                const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${import.meta.env.VITE_GEMINI_API_KEY}`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        contents: [{ parts: [{ text: briefingPrompt }] }]
                    })
                })
                const data = await response.json()
                const aiText = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim().replace(/^["']|["']$/g, '') || 'Keep pushing forward and stay consistent!'
                setAiInsight(aiText)
            } catch (e) {
                console.error("AI briefing error:", e)
                // Fallback to smart static insight
                if (avgResumeScore < 60 && resumeCount > 0) {
                    setAiInsight("Focus on improving your resume keywords and formatting to boost your ATS score above 70%.")
                } else if (mockCount === 0) {
                    setAiInsight("Start with a mock interview today to identify your strengths and areas for improvement.")
                } else if (avgMockScore < 70 && mockCount > 0) {
                    setAiInsight("Practice behavioral questions using the STAR method to improve your interview performance.")
                } else {
                    setAiInsight(`Great progress! Consider tackling a ${profileData.career_goal} project to apply your skills practically.`)
                }
            }
        }
        
        // Generate Quote
        if (profileData) {
            try {
                const quoteData = await AiService.generateDailyQuote(profileData)
                setQuote(quoteData)
            } catch (e) {
                console.error("Failed to load quote")
            }
        }
      }
    }
    loadStats()
  }, [user])

  return (
    <div className="min-h-screen bg-background font-sans w-full">
        <DashboardHeader />
        <main className="p-4 md:p-6 space-y-8 max-w-8xl mx-auto w-full">
            <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="flex flex-col md:flex-row items-start md:items-end justify-between gap-6"
            >
                <div className="flex flex-col items-start gap-2">
                    <div className="flex items-center gap-3">
                        <span className="text-xs font-mono text-muted-foreground uppercase tracking-widest">Workspace</span>
                        <div className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider text-white ${userLevel.color}`}>
                            {userLevel.label}
                        </div>
                    </div>
                    <h1 className="text-4xl md:text-5xl font-medium tracking-tight text-white animate-pulse-blue">
                        Hello, {user?.firstName}.
                    </h1>
                    <p className="text-muted-foreground max-w-2xl font-light">
                        {profile ? (
                            <>Optimizing for <span className="text-white font-normal border-b border-white/20 pb-0.5">{profile.career_goal}</span>.</>
                        ) : (
                            "Start your journey."
                        )}
                    </p>
                </div>

                {/* Quote of the Day */}
                {quote && (
                    <motion.div 
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        delay={0.5}
                        className="max-w-md text-right hidden md:block"
                    >
                         <p className="text-lg font-serif italic text-white/80 leading-relaxed">"{quote.quote}"</p>
                         <p className="text-xs text-muted-foreground mt-2">— {quote.author}</p>
                    </motion.div>
                )}
            </motion.div>

            {/* AI Insight Banner */}
            <div className="bg-gradient-to-r from-indigo-900/20 to-purple-900/10 border border-indigo-500/20 p-6 rounded-sm flex items-start gap-4">
                <div className="p-2 bg-indigo-500/10 rounded-full text-indigo-400 mt-1">
                    <Zap className="w-4 h-4" />
                </div>
                <div>
                    <h3 className="text-sm font-medium text-white mb-1">AI Daily Briefing</h3>
                    <p className="text-indigo-200/80 text-sm leading-relaxed">{aiInsight}</p>
                </div>
            </div>

            {/* Stats Grid - Minimal Cards */}
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                {[
                    { title: 'Resumes Analyzed', value: stats.resumeCount, meta: "Total", icon: FileText },
                    { title: 'Resume Score', value: `${stats.avgResumeScore}%`, meta: "Running Avg", icon: Target },
                    { title: 'Mock Sessions', value: stats.mockCount, meta: "Completed", icon: Mic },
                    { title: 'Interview Score', value: `${stats.avgMockScore}%`, meta: "Running Avg", icon: TrendingUp },
                ].map((item, idx) => (
                    <div key={idx} className="p-6 border border-border bg-card/20 rounded-sm hover:border-border/80 transition-colors group">
                        <div className="flex justify-between items-start mb-4">
                            <span className="text-xs text-muted-foreground font-mono">{item.title}</span>
                            <item.icon className="w-4 h-4 text-muted-foreground group-hover:text-white transition-colors" />
                        </div>
                        <div className="flex items-end justify-between">
                            <span className="text-3xl font-light text-white">{item.value}</span>
                            <span className="text-xs text-muted-foreground mb-1">{item.meta}</span>
                        </div>
                    </div>
                ))}
            </div>

            <div className="grid gap-8 grid-cols-1 lg:grid-cols-3">
                {/* Main Action Grid (New Unique Nav) */}
                <div className="lg:col-span-1 space-y-4">
                     <h3 className="text-sm font-medium text-white mb-4">Command Center</h3>
                     <div className="grid grid-cols-2 gap-4 h-full"> 
                        {/* Resume Card (Tall) */}
                        <Link to="/resume" className="col-span-2 row-span-1 group relative overflow-hidden rounded-xl border border-white/10 bg-[#111] p-6 hover:border-indigo-500/50 transition-all duration-300">
                             <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                             <div className="relative z-10">
                                 <div className="w-10 h-10 rounded-full bg-indigo-500/20 flex items-center justify-center mb-4 text-indigo-400 group-hover:bg-indigo-500 group-hover:text-white transition-colors">
                                     <FileText className="w-5 h-5" />
                                 </div>
                                 <h3 className="text-lg font-medium text-white mb-1">Resume Analysis</h3>
                                 <p className="text-xs text-muted-foreground">Upload v2.0</p>
                             </div>
                             <ArrowRight className="absolute bottom-6 right-6 w-5 h-5 text-white/20 group-hover:text-white transition-colors -rotate-45 group-hover:rotate-0" />
                        </Link>

                        {/* Mock Interview (Small) */}
                        <Link to="/mock-interview" className="group relative overflow-hidden rounded-xl border border-white/10 bg-[#111] p-6 hover:border-emerald-500/50 transition-all duration-300">
                             <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                             <div className="relative z-10">
                                 <Mic className="w-6 h-6 text-emerald-400 mb-3" />
                                 <h3 className="text-sm font-medium text-white">Mock Interview</h3>
                             </div>
                        </Link>

                        {/* Career Guidance */}
                        <Link to="/guidance" className="group relative overflow-hidden rounded-xl border border-white/10 bg-[#111] p-6 hover:border-blue-500/50 transition-all duration-300">
                             <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                             <div className="relative z-10">
                                 <Map className="w-6 h-6 text-blue-400 mb-3" />
                                 <h3 className="text-sm font-medium text-white">Career Guide</h3>
                             </div>
                        </Link>

                        {/* Goals (Small) */}
                        <Link to="/goals" className="group relative overflow-hidden rounded-xl border border-white/10 bg-[#111] p-6 hover:border-pink-500/50 transition-all duration-300">
                             <div className="absolute inset-0 bg-gradient-to-br from-pink-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                             <div className="relative z-10">
                                 <Pin className="w-6 h-6 text-pink-400 mb-3" />
                                 <h3 className="text-sm font-medium text-white">Vision Board</h3>
                             </div>
                        </Link>
                        
                        {/* History / History */}
                         <Link to="/history" className=" group relative overflow-hidden rounded-xl border border-white/10 bg-[#111] p-4 flex items-center justify-between hover:border-amber-500/50 transition-all duration-300">
                             <div className="">
                                 <Clock className="w-5 h-5 text-amber-400 mb-2" />
                                 <span className="text-sm font-medium text-white ">View History </span>
                             </div>
                             <ArrowRight className="w-4 h-4 text-white/50 group-hover:translate-x-1 transition-transform" />
                        </Link>
                     </div>
                </div>

                {/* Chart - Performance Velocity (Larger) */}
                <div className="lg:col-span-2 border border-border bg-card/20 p-6 rounded-sm h-full min-h-[400px]">
                    <div className="flex items-center justify-between mb-8">
                        <div>
                            <h3 className="text-sm font-medium text-white">Performance Velocity</h3>
                            <p className="text-xs text-muted-foreground mt-1">Resume & Interview score progression.</p>
                        </div>
                        <div className="flex gap-4 text-xs">
                             <div className="flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full bg-indigo-500"></span> Resume
                             </div>
                             <div className="flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full bg-emerald-500"></span> Interview
                             </div>
                        </div>
                    </div>
                    <div className="h-[300px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={chartData}>
                                <defs>
                                    <linearGradient id="colorResume" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.2}/>
                                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                                    </linearGradient>
                                    <linearGradient id="colorMock" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                                        <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                                <XAxis dataKey="name" stroke="#52525b" tickLine={false} axisLine={false} fontSize={12} />
                                <YAxis stroke="#52525b" tickLine={false} axisLine={false} fontSize={12} />
                                <Tooltip 
                                    contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a', color: '#fff', fontSize: '12px' }}
                                    itemStyle={{ color: '#fff' }}
                                    cursor={{stroke: 'rgba(255,255,255,0.1)'}}
                                />
                                <Area type="monotone" connectNulls dataKey="resume" stroke="#6366f1" strokeWidth={2} fillOpacity={1} fill="url(#colorResume)" />
                                <Area type="monotone" connectNulls dataKey="mock" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorMock)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
        </main>
    </div>
  )
}
