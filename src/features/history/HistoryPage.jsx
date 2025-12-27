import { useState, useEffect } from 'react'
import { useUser } from '@clerk/clerk-react'
import { supabase } from '@/lib/supabase'
import { Link } from 'react-router-dom'
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { FileText, Mic, Calendar, ArrowRight, Loader2 } from "lucide-react"
import BackToDashboard from '@/components/BackToDashboard'

export default function HistoryPage() {
  const { user } = useUser()
  const [activities, setActivities] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadHistory() {
      if (!user) return
      
      const { data: userData } = await supabase.from('users').select('id').eq('clerk_id', user.id).maybeSingle()
      if (userData) {
          // Fetch Resumes
          const { data: resumes } = await supabase
            .from('resume_analyses')
            .select('id, created_at, resume_score, ats_compatibility_score')
            .eq('user_id', userData.id)
            .order('created_at', { ascending: false })
            .limit(20)

          // Fetch Mocks
          const { data: mocks } = await supabase
            .from('mock_attempts')
            .select('id, created_at, overall_score, career_track')
            .eq('user_id', userData.id)
            .order('created_at', { ascending: false })
            .limit(20)

          // Merge and Sort
          const merged = [
              ...(resumes?.map(r => ({ ...r, type: 'resume' })) || []),
              ...(mocks?.map(m => ({ ...m, type: 'mock' })) || [])
          ].sort((a, b) => new Date(b.created_at) - new Date(a.created_at))

          setActivities(merged)
      }
      setLoading(false)
    }
    loadHistory()
  }, [user])

  if (loading) {
      return (
          <div className="flex justify-center items-center min-h-screen">
              <Loader2 className="w-8 h-8 animate-spin text-white" />
          </div>
      )
  }

  return (
    <div className="container mx-auto p-6 max-w-4xl min-h-screen font-sans">
      <BackToDashboard />
      <div className="mb-8">
        <h1 className="text-3xl font-medium text-white mb-2">Activity History</h1>
        <p className="text-muted-foreground">Your recent assessments and sessions.</p>
      </div>

      <div className="space-y-4">
          {activities.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">No activity recorded yet.</div>
          ) : (
              activities.map((item) => (
                  <Card key={item.id + item.type} className="bg-card/20 border-border hover:bg-card/30 transition-colors">
                      <CardContent className="flex items-center justify-between p-6">
                          <div className="flex items-center gap-4">
                              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${item.type === 'resume' ? 'bg-indigo-500/10 text-indigo-400' : 'bg-emerald-500/10 text-emerald-400'}`}>
                                  {item.type === 'resume' ? <FileText className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                              </div>
                              <div>
                                  <h3 className="text-white font-medium">
                                      {item.type === 'resume' ? 'Resume Analysis' : 'Mock Interview'}
                                  </h3>
                                  <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
                                      <Calendar className="w-3 h-3" />
                                      {new Date(item.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                                      <span className="w-1 h-1 rounded-full bg-white/20" />
                                      {item.type === 'mock' ? item.career_track : 'Standard Review'}
                                  </div>
                              </div>
                          </div>
                          
                          <div className="flex items-center gap-6">
                              <div className="text-right">
                                  <div className="text-2xl font-light text-white">
                                      {item.type === 'resume' ? item.resume_score : item.overall_score}
                                  </div>
                                  <div className="text-xs text-muted-foreground">Score</div>
                              </div>
                              {item.type === 'resume' && (
                                  <div className="text-right hidden sm:block">
                                      <div className="text-xl font-light text-blue-400">
                                          {item.ats_compatibility_score}%
                                      </div>
                                      <div className="text-xs text-muted-foreground">ATS Match</div>
                                  </div>
                              )}
                          </div>
                      </CardContent>
                  </Card>
              ))
          )}
      </div>
    </div>
  )
}
