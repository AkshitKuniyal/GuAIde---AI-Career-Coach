import { useState } from 'react'
import { useUser } from '@clerk/clerk-react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { useNavigate } from 'react-router-dom'
import { supabase } from '@/lib/supabase'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card"
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select"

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
  
  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm({
    resolver: zodResolver(onboardingSchema),
    defaultValues: {
      careerGoal: '',
      experienceLevel: '',
      availability: '',
      country: ''
    }
  })

  const onSubmit = async (data) => {
    setLoading(true)
    try {
      if (!user) return

      // Upsert user to ensure they exist in our DB
      const { error: userError } = await supabase.from('users').upsert({
        clerk_id: user.id,
        email: user.primaryEmailAddress.emailAddress,
        full_name: user.fullName
      }, { onConflict: 'clerk_id' })
      
      if (userError) {
          console.error("User Sync Error:", userError)
          throw userError
      }

      // Get internal ID
      const { data: userData, error: fetchError } = await supabase.from('users').select('id').eq('clerk_id', user.id).single()
      
      if (fetchError) {
          console.error("Onboarding: Fetch user error", fetchError)
          throw fetchError
      }

      console.log("Onboarding: User DB ID", userData.id)

      if (userData) {
         // Check for existing profile to avoid duplicates
         const { data: existingProfile } = await supabase
            .from('career_profiles')
            .select('id')
            .eq('user_id', userData.id)
            .limit(1)

         if (existingProfile && existingProfile.length > 0) {
             console.log("Onboarding: Profile already exists, updating...")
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
             
             if (updateError) throw updateError
         } else {
             console.log("Onboarding: Creating new profile...")
             const { error: profileError } = await supabase.from('career_profiles').insert({
                user_id: userData.id,
                career_goal: data.careerGoal,
                experience_level: data.experienceLevel,
                availability: data.availability,
                country: data.country
             })
             if (profileError) {
                 console.error("Onboarding: Profile insert error", profileError)
                 throw profileError
             }
         }
         console.log("Onboarding: Profile saved/updated successfully")
      }

      // Redirect to Guidance for the "Detailed AI Review"
      navigate('/guidance')
    } catch (error) {
      console.error("Onboarding error:", error)
      alert("Failed to save profile. See console.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/20 p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Welcome to GuAIde!</CardTitle>
          <CardDescription>Let's personalize your career plan based on your region.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="careerGoal">Career Goal</Label>
              <Input 
                id="careerGoal" 
                placeholder="e.g. Senior Frontend Engineer" 
                {...register('careerGoal')} 
              />
              {errors.careerGoal && <p className="text-sm text-destructive">{errors.careerGoal.message}</p>}
            </div>

            <div className="space-y-2">
              <Label>Experience Level</Label>
              <Select onValueChange={(val) => setValue('experienceLevel', val)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select level" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Entry">Entry Level (0-2 years)</SelectItem>
                  <SelectItem value="Mid">Mid Level (3-5 years)</SelectItem>
                  <SelectItem value="Senior">Senior Level (5+ years)</SelectItem>
                  <SelectItem value="Lead">Lead / Manager</SelectItem>
                </SelectContent>
              </Select>
               {errors.experienceLevel && <p className="text-sm text-destructive">{errors.experienceLevel.message}</p>}
            </div>

            <div className="space-y-2">
              <Label>Country (for Salary/Market Data)</Label>
               <Select onValueChange={(val) => setValue('country', val)}>
                <SelectTrigger>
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
              {errors.country && <p className="text-sm text-destructive">{errors.country.message}</p>}
            </div>

            <div className="space-y-2">
              <Label>Weekly Availability</Label>
              <Select onValueChange={(val) => setValue('availability', val)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select availability" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Low">2-5 hours / week</SelectItem>
                  <SelectItem value="Medium">5-10 hours / week</SelectItem>
                  <SelectItem value="High">10+ hours / week</SelectItem>
                </SelectContent>
              </Select>
              {errors.availability && <p className="text-sm text-destructive">{errors.availability.message}</p>}
            </div>

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Saving..." : "Start My Journey"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
