import { useState, useEffect } from 'react'
import { useUser } from '@clerk/clerk-react'
import { supabase } from '@/lib/supabase'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, X, Pin, Check, Sparkles, Loader2 } from 'lucide-react'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import BackToDashboard from '@/components/BackToDashboard'
import { AiService } from '@/lib/ai'

export default function GoalsPage() {
  const { user } = useUser()
  const [goals, setGoals] = useState([])
  const [loading, setLoading] = useState(true)
  const [missingTable, setMissingTable] = useState(false)
  const [newGoalTitle, setNewGoalTitle] = useState("")
  const [addingGoal, setAddingGoal] = useState(false)

  useEffect(() => {
    async function loadGoals() {
      if (!user) return
      const { data: userData } = await supabase.from('users').select('id').eq('clerk_id', user.id).maybeSingle()
      if (userData) {
          const { data, error } = await supabase.from('user_goals').select('*').eq('user_id', userData.id).order('created_at', { ascending: true })
          
          if (error) {
            console.error("Goals load error:", error)
            if (error.code === '42P01' || error.message?.includes('404')) {
                setMissingTable(true)
            }
          } else {
             if (data) setGoals(data)
          }
      }
      setLoading(false)
    }
    loadGoals()
  }, [user])

  const addGoal = async () => {
      if (!newGoalTitle.trim() || addingGoal) return
      
      setAddingGoal(true)
      const { data: userData } = await supabase.from('users').select('id,clerk_id').eq('clerk_id', user.id).single()
      const { data: profileData } = await supabase.from('career_profiles').select('*').eq('user_id', userData.id).limit(1).maybeSingle()
      
      // Generate AI suggestions
      let aiSuggestions = null
      try {
          const prompt = `Generate 3 specific, actionable learning resources for the goal: "${newGoalTitle}". 
Career context: ${profileData?.career_goal || 'Software Developer'}.
Return ONLY valid JSON array with this exact format:
[
  {"title": "Specific resource name or action", "description": "Brief 1-sentence explanation"},
  {"title": "Another specific resource", "description": "Brief explanation"},
  {"title": "Third specific resource", "description": "Brief explanation"}
]
Focus on concrete resources like documentation, courses, or specific practice exercises. Be specific and actionable.`
          
          const result = await AiService.model.generateContent(prompt)
          const text = result.response.text()
          const jsonMatch = text.match(/\[[\s\S]*\]/)
          if (jsonMatch) {
              aiSuggestions = JSON.parse(jsonMatch[0])
          }
      } catch (e) {
          console.error("AI suggestion error:", e)
          // Provide generic but helpful fallback
          aiSuggestions = [
              { title: "Research fundamentals", description: "Start with core concepts and documentation" },
              { title: "Practice with examples", description: "Build small projects to reinforce learning" },
              { title: "Join communities", description: "Connect with others learning the same skill" }
          ]
      }

      const newGoal = {
          user_id: userData.id,
          title: newGoalTitle,
          status: 'pending',
          ai_suggestions: aiSuggestions
      }

      const { data, error } = await supabase.from('user_goals').insert(newGoal).select().single()
      
      if (data) {
          setGoals([...goals, data])
          setNewGoalTitle("")
      }
      setAddingGoal(false)
  }

  const toggleComplete = async (goal) => {
      const newStatus = goal.status === 'completed' ? 'pending' : 'completed'
      await supabase.from('user_goals').update({ status: newStatus }).eq('id', goal.id)
      setGoals(goals.map(g => g.id === goal.id ? { ...g, status: newStatus } : g))
  }

  const deleteGoal = async (id) => {
      await supabase.from('user_goals').delete().eq('id', id)
      setGoals(goals.filter(g => g.id !== id))
  }

  return (
    <div className="min-h-screen font-sans bg-background relative flex flex-col overflow-x-hidden">
       {/* Background matching main theme */}
       <div className="absolute inset-0 bg-gradient-to-br from-background via-background to-background"></div>
       
       <div className="relative z-10 w-full max-w-7xl mx-auto p-4 md:p-6 flex flex-col flex-1">
          <BackToDashboard />
          
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-8 mt-4">
               <div>
                  <h1 className="text-4xl md:text-5xl font-light text-white mb-2 animate-pulse-blue flex items-center gap-3">
                      <Pin className="w-8 h-8 text-pink-500" />
                      Vision Board
                  </h1>
                  <p className="text-muted-foreground">Map your path. Track your progress. Achieve greatness.</p>
               </div>
          </div>

          {!loading && missingTable && (
              <div className="flex flex-col items-center justify-center flex-1 space-y-4 p-8 text-center">
                  <div className="bg-amber-500/10 p-4 rounded-full">
                      <Loader2 className="w-8 h-8 text-amber-500 animate-spin" />
                  </div>
                  <h3 className="text-xl font-medium text-white">Setup Required</h3>
                  <p className="text-muted-foreground max-w-md">The Vision Board feature requires a database update.</p>
                  <div className="bg-[#111] border border-white/10 p-4 rounded-md text-left w-full max-w-lg mt-4">
                      <p className="text-xs text-muted-foreground mb-2">Run this SQL in your Supabase Dashboard:</p>
                      <pre className="text-xs text-indigo-400 font-mono overflow-x-auto p-2 bg-black/50 rounded">
{`create table if not exists public.user_goals (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.users(id) not null,
  title text not null,
  status text default 'pending',
  ai_suggestions jsonb,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);
alter table public.user_goals enable row level security;
create policy "Enable all access for goals" on public.user_goals for all using (true) with check (true);`}
                      </pre>
                  </div>
                  <Button onClick={() => window.location.reload()} variant="outline" className="mt-4">
                    I've run the SQL, Reload
                  </Button>
              </div>
          )}

          {!loading && !missingTable && (
              <div className="flex flex-col gap-6">
                  {/* Inline Input - Always Visible */}
                  <div className="bg-[#111] border border-white/10 p-6 rounded-xl">
                      <div className="flex gap-3">
                          <Input 
                              value={newGoalTitle}
                              onChange={(e) => setNewGoalTitle(e.target.value)}
                              onKeyPress={(e) => e.key === 'Enter' && addGoal()}
                              placeholder="Enter your next goal... (e.g., Master React Hooks)"
                              className="flex-1 bg-black/50 border-white/10 text-white placeholder:text-muted-foreground"
                              disabled={addingGoal}
                          />
                          <Button 
                              onClick={addGoal} 
                              disabled={!newGoalTitle.trim() || addingGoal}
                              className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white gap-2 min-w-[120px]"
                          >
                              {addingGoal ? (
                                  <>
                                      <Loader2 className="w-4 h-4 animate-spin" />
                                      Adding...
                                  </>
                              ) : (
                                  <>
                                      <Plus className="w-4 h-4" />
                                      Add Goal
                                  </>
                              )}
                          </Button>
                      </div>
                  </div>

                  {goals.length === 0 && (
                      <div className="flex flex-col items-center justify-center flex-1 opacity-50 space-y-4 py-20">
                          <div className="w-20 h-20 border-2 border-dashed border-white/20 rounded-lg flex items-center justify-center">
                              <Pin className="w-8 h-8 text-white/50" />
                          </div>
                          <p className="text-white/50">Your vision board is empty. Add your first goal above.</p>
                      </div>
                  )}

                  {/* Goals Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      <AnimatePresence>
                          {goals.map((goal, idx) => (
                              <motion.div
                                key={goal.id}
                                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.9, y: -20 }}
                                transition={{ delay: idx * 0.1 }}
                                className="group relative"
                              >
                                 <div className={`h-full border rounded-xl p-6 transition-all duration-300 ${
                                     goal.status === 'completed' 
                                         ? 'bg-emerald-950/20 border-emerald-500/30' 
                                         : 'bg-[#111] border-white/10 hover:border-indigo-500/50'
                                 }`}>
                                     {/* Pin Icon */}
                                     <div className="absolute -top-3 left-6 w-8 h-8 rounded-full bg-zinc-800 border border-white/10 flex items-center justify-center shadow-lg">
                                         <Pin className="w-3 h-3 text-white rotate-45" />
                                     </div>

                                     <div className="flex flex-col h-full">
                                         {/* Goal Title */}
                                         <h3 className={`text-lg font-medium leading-tight mb-4 mt-2 ${
                                             goal.status === 'completed' ? 'text-emerald-400 line-through' : 'text-white'
                                         }`}>
                                             {goal.title}
                                         </h3>

                                         {/* AI Suggestions */}
                                         {goal.ai_suggestions && Array.isArray(goal.ai_suggestions) && goal.ai_suggestions.length > 0 && (
                                             <div className="mb-4 space-y-2 flex-1">
                                                 <div className="flex items-center gap-2 text-xs text-indigo-400 mb-3">
                                                     <Sparkles className="w-3 h-3" />
                                                     <span className="font-medium">AI Recommendations</span>
                                                 </div>
                                                 {goal.ai_suggestions.slice(0, 3).map((suggestion, i) => (
                                                     <div
                                                         key={i}
                                                         className="flex flex-col gap-1 p-3 rounded-lg bg-white/[0.02] border border-white/5 hover:border-white/10 transition-colors"
                                                     >
                                                         <span className="text-sm text-white font-medium">
                                                             {suggestion.title}
                                                         </span>
                                                         {suggestion.description && (
                                                             <span className="text-xs text-muted-foreground">
                                                                 {suggestion.description}
                                                             </span>
                                                         )}
                                                     </div>
                                                 ))}
                                             </div>
                                         )}

                                         {/* Actions */}
                                         <div className="flex justify-between items-center pt-4 border-t border-white/5 mt-auto">
                                             <Button
                                                 variant="ghost"
                                                 size="sm"
                                                 onClick={() => toggleComplete(goal)}
                                                 className={`gap-2 ${
                                                     goal.status === 'completed' 
                                                         ? 'text-emerald-400 hover:text-emerald-300' 
                                                         : 'text-muted-foreground hover:text-white'
                                                 }`}
                                             >
                                                 <Check className="w-4 h-4" />
                                                 {goal.status === 'completed' ? 'Completed' : 'Mark Complete'}
                                             </Button>
                                             <Button 
                                                 variant="ghost" 
                                                 size="icon" 
                                                 className="h-8 w-8 text-muted-foreground hover:text-red-400" 
                                                 onClick={() => deleteGoal(goal.id)}
                                             >
                                                 <X className="w-4 h-4" />
                                             </Button>
                                         </div>
                                     </div>
                                 </div>
                              </motion.div>
                          ))}
                       </AnimatePresence>
                  </div>
              </div>
          )}
       </div>
    </div>
  )
}
