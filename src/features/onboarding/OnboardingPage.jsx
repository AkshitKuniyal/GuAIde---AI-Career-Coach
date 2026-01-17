import { useState } from 'react'
import { useUser } from '@clerk/clerk-react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { useNavigate } from 'react-router-dom'
import { supabase } from '@/lib/supabase'
import { motion } from 'framer-motion'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select"
import { Sparkles, Target, Calendar, Globe, CheckCircle2 } from 'lucide-react'

const onboardingSchema = z.object({
  careerGoal: z.string().min(2, "Career goal is required"),
  experienceLevel: z.string().min(1, "Please select an experience level"),
  availability: z.string().min(1, "Please select your availability"),
  country: z.string().min(1, "Please select your country"),
})

export default function OnboardingPage() {
  const { user } = useUser()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [currentStep, setCurrentStep] = useState(0)
  
  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm({
    resolver: zodResolver(onboardingSchema),
    defaultValues: {
      careerGoal: '',
      experienceLevel: '',
      availability: '',
      country: ''
    }
  })

  const watchedFields = watch()
  const steps = [
    { icon: Target, label: 'Career Goal', field: 'careerGoal' },
    { icon: CheckCircle2, label: 'Experience', field: 'experienceLevel' },
    { icon: Globe, label: 'Location', field: 'country' },
    { icon: Calendar, label: 'Availability', field: 'availability' }
  ]

  const completedSteps = steps.filter(step => watchedFields[step.field]).length
  const progress = (completedSteps / steps.length) * 100

  const onSubmit = async (data) => {
    console.log("Form submitted with data:", data)
    setLoading(true)
    
    try {
      if (!user) {
        alert("No user found. Please sign in again.")
        setLoading(false)
        return
      }

      console.log("Step 1: Upserting user...")
      const { error: userError } = await supabase.from('users').upsert({
        clerk_id: user.id,
        email: user.primaryEmailAddress.emailAddress,
        full_name: user.fullName
      }, { onConflict: 'clerk_id' })
      
      if (userError) {
        console.error("User upsert error:", userError)
        throw userError
      }

      console.log("Step 2: Fetching user ID...")
      const { data: userData, error: fetchError } = await supabase
        .from('users')
        .select('id')
        .eq('clerk_id', user.id)
        .single()
      
      if (fetchError || !userData) {
        console.error("User fetch error:", fetchError)
        throw fetchError || new Error("User not found")
      }

      console.log("Step 3: Checking for existing profile...", userData.id)
      const { data: existingProfiles } = await supabase
        .from('career_profiles')
        .select('id')
        .eq('user_id', userData.id)
        .limit(1)
      
      if (existingProfiles && existingProfiles.length > 0) {
        console.log("Step 4: Updating existing profile...")
        const { error: updateError } = await supabase
          .from('career_profiles')
          .update({
            career_goal: data.careerGoal,
            experience_level: data.experienceLevel,
            availability: data.availability,
            country: data.country,
            updated_at: new Date().toISOString()
          })
          .eq('user_id', userData.id)
        
        if (updateError) {
          console.error("Profile update error:", updateError)
          throw updateError
        }
      } else {
        console.log("Step 4: Creating new profile...")
        const { error: insertError } = await supabase
          .from('career_profiles')
          .insert({
            user_id: userData.id,
            career_goal: data.careerGoal,
            experience_level: data.experienceLevel,
            availability: data.availability,
            country: data.country
          })
        
        if (insertError) {
          console.error("Profile insert error:", insertError)
          throw insertError
        }
      }

      console.log("✅ Profile saved successfully!")
      console.log("🔄 Redirecting to /guidance...")
      
      setLoading(false)
      
      // Force redirect using window.location
      window.location.href = '/guidance'
      
    } catch (error) {
      console.error("❌ Onboarding error:", error)
      alert(`Error: ${error.message || 'Failed to save profile'}`)
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen bg-background overflow-hidden">
      {/* Left Side - Hero */}
      <motion.div 
        initial={{ opacity: 0, x: -50 }}
        animate={{ opacity: 1, x: 0 }}
        className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-indigo-950 via-purple-950 to-background relative p-12 flex-col justify-between"
      >
        <div>
          <div className="flex items-center gap-2 mb-8">
            <div className="w-10 h-10 bg-white text-black flex items-center justify-center rounded-sm">
              <Sparkles className="w-5 h-5" />
            </div>
            <span className="text-2xl font-bold text-white">GuAIde</span>
          </div>
          
          <h1 className="text-5xl font-bold text-white mb-6 leading-tight">
            Your Career,<br />
            <span className="bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
              AI-Powered
            </span>
          </h1>
          
          <p className="text-xl text-white/70 mb-12 max-w-md">
            Let's build your personalized roadmap to career success with AI-driven insights.
          </p>

          <div className="space-y-4">
            {[
              'AI-powered resume analysis',
              'Mock interview simulations',
              'Personalized career roadmap',
              'Track goals & milestones'
            ].map((feature, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 + idx * 0.1 }}
                className="flex items-center gap-3 text-white/80"
              >
                <CheckCircle2 className="w-5 h-5 text-indigo-400" />
                <span>{feature}</span>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Decorative gradient blob */}
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl" />
      </motion.div>

      {/* Right Side - Form */}
      <div className="flex-1 flex items-center justify-center p-6 lg:p-12">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md"
        >
          {/* Progress Bar */}
          <div className="mb-8">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-medium text-muted-foreground">Complete your profile</span>
              <span className="text-sm font-medium text-indigo-400">{completedSteps}/{steps.length}</span>
            </div>
            <div className="h-2 bg-white/5 rounded-full overflow-hidden">
              <motion.div 
                className="h-full bg-gradient-to-r from-indigo-600 to-purple-600"
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.3 }}
              />
            </div>
          </div>

          <div className="bg-white/[0.02] border border-white/10 rounded-2xl p-8 backdrop-blur-sm">
            <h2 className="text-3xl font-bold text-white mb-2">Welcome aboard!</h2>
            <p className="text-muted-foreground mb-8">Tell us about yourself to get started</p>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="careerGoal" className="flex items-center gap-2">
                  <Target className="w-4 h-4 text-indigo-400" />
                  Career Goal
                </Label>
                <Input 
                  id="careerGoal" 
                  placeholder="e.g. Senior Frontend Engineer" 
                  {...register('careerGoal')}
                  className="bg-white/5 border-white/10 focus:border-indigo-500"
                />
                {errors.careerGoal && <p className="text-sm text-red-400">{errors.careerGoal.message}</p>}
              </div>

              <div className="space-y-2">
                <Label className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-indigo-400" />
                  Experience Level
                </Label>
                <Select onValueChange={(val) => setValue('experienceLevel', val)}>
                  <SelectTrigger className="bg-white/5 border-white/10">
                    <SelectValue placeholder="Select level" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Entry">Entry Level (0-2 years)</SelectItem>
                    <SelectItem value="Mid">Mid Level (3-5 years)</SelectItem>
                    <SelectItem value="Senior">Senior Level (5+ years)</SelectItem>
                    <SelectItem value="Lead">Lead / Manager</SelectItem>
                  </SelectContent>
                </Select>
                {errors.experienceLevel && <p className="text-sm text-red-400">{errors.experienceLevel.message}</p>}
              </div>

              <div className="space-y-2">
                <Label className="flex items-center gap-2">
                  <Globe className="w-4 h-4 text-indigo-400" />
                  Country
                </Label>
                <Select onValueChange={(val) => setValue('country', val)}>
                  <SelectTrigger className="bg-white/5 border-white/10">
                    <SelectValue placeholder="Select Country" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="USA">United States</SelectItem>
                    <SelectItem value="India">India</SelectItem>
                    <SelectItem value="UK">United Kingdom</SelectItem>
                    <SelectItem value="Canada">Canada</SelectItem>
                    <SelectItem value="Germany">Germany</SelectItem>
                    <SelectItem value="Australia">Australia</SelectItem>
                  </SelectContent>
                </Select>
                {errors.country && <p className="text-sm text-red-400">{errors.country.message}</p>}
              </div>

              <div className="space-y-2">
                <Label className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-indigo-400" />
                  Weekly Availability
                </Label>
                <Select onValueChange={(val) => setValue('availability', val)}>
                  <SelectTrigger className="bg-white/5 border-white/10">
                    <SelectValue placeholder="Select availability" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Low">2-5 hours / week</SelectItem>
                    <SelectItem value="Medium">5-10 hours / week</SelectItem>
                    <SelectItem value="High">10+ hours / week</SelectItem>
                  </SelectContent>
                </Select>
                {errors.availability && <p className="text-sm text-red-400">{errors.availability.message}</p>}
              </div>

              <Button 
                type="submit" 
                className="w-full h-12 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-medium"
                disabled={loading}
              >
                {loading ? "Saving..." : "Start My Journey →"}
              </Button>
            </form>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
