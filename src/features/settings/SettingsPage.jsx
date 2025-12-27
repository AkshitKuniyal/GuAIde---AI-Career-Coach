import { useState, useEffect } from 'react'
import { useUser } from '@clerk/clerk-react'
import { supabase } from '@/lib/supabase'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { CheckCircle2, Loader2, ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function SettingsPage() {
  const { user } = useUser()
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    careerGoal: '',
    experienceLevel: '',
    country: ''
  })

  useEffect(() => {
    if (user) {
        setFormData(prev => ({ 
            ...prev, 
            firstName: user.firstName || '',
            lastName: user.lastName || '' 
        }))
        loadProfile()
    }
  }, [user])

  async function loadProfile() {
    const { data: userData } = await supabase.from('users').select('id').eq('clerk_id', user.id).maybeSingle()
    if (userData) {
        const { data: profile } = await supabase.from('career_profiles').select('*').eq('user_id', userData.id).limit(1).maybeSingle()
        if (profile) {
            setFormData(prev => ({
                ...prev,
                careerGoal: profile.career_goal || '',
                experienceLevel: profile.experience_level || '',
                country: profile.country || ''
            }))
        }
    }
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    setSuccess(false)

    try {
        // 1. Update Clerk User
        await user.update({
            firstName: formData.firstName,
            lastName: formData.lastName
        })

        // 2. Update Supabase Profile
        const { data: userData } = await supabase.from('users').select('id').eq('clerk_id', user.id).maybeSingle()
        if (userData) {
            await supabase.from('career_profiles').update({
                career_goal: formData.careerGoal,
                experience_level: formData.experienceLevel,
                country: formData.country
            }).eq('user_id', userData.id)
        }

        setSuccess(true)
        setTimeout(() => setSuccess(false), 3000)
    } catch (err) {
        console.error("Failed to update settings:", err)
    } finally {
        setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-background text-foreground p-8 flex justify-center font-sans">
      <div className="max-w-2xl w-full space-y-8">
        <Link to="/dashboard" className="flex items-center text-muted-foreground hover:text-white transition-colors">
            <ArrowLeft className="w-4 h-4 mr-2" /> Back to Dashboard
        </Link>

        <div>
            <h1 className="text-3xl font-medium tracking-tight text-white mb-2">Settings</h1>
            <p className="text-muted-foreground">Manage your profile and career preferences.</p>
        </div>

        <Card className="bg-card/20 border-border">
            <CardHeader>
                <CardTitle>Profile Information</CardTitle>
                <CardDescription>Update your personal details and career targets.</CardDescription>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="firstName">First Name</Label>
                            <Input 
                                id="firstName" 
                                value={formData.firstName} 
                                onChange={e => setFormData({...formData, firstName: e.target.value})}
                                className="bg-background/50 border-border focus:border-white/50"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="lastName">Last Name</Label>
                            <Input 
                                id="lastName" 
                                value={formData.lastName}
                                onChange={e => setFormData({...formData, lastName: e.target.value})}
                                 className="bg-background/50 border-border focus:border-white/50"
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="careerGoal">Target Role</Label>
                        <Input 
                            id="careerGoal" 
                            value={formData.careerGoal}
                            onChange={e => setFormData({...formData, careerGoal: e.target.value})}
                             className="bg-background/50 border-border focus:border-white/50"
                        />
                    </div>

                    <div className="space-y-2">
                         <Label htmlFor="experienceLevel">Experience Level</Label>
                        <select 
                            id="experienceLevel"
                            className="flex h-10 w-full rounded-md border border-border bg-background/50 px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                            value={formData.experienceLevel}
                            onChange={e => setFormData({...formData, experienceLevel: e.target.value})}
                        >
                            <option value="Entry Level">Entry Level (0-2 years)</option>
                            <option value="Mid Level">Mid Level (2-5 years)</option>
                            <option value="Senior Level">Senior Level (5+ years)</option>
                            <option value="Executive">Executive</option>
                        </select>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="country">Country</Label>
                        <select 
                            id="country"
                            className="flex h-10 w-full rounded-md border border-border bg-background/50 px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                            value={formData.country}
                            onChange={e => setFormData({...formData, country: e.target.value})}
                        >
                            <option value="" disabled>Select Country</option>
                            <option value="Global">Global / Remote</option>
                            <option value="United States">United States</option>
                            <option value="United Kingdom">United Kingdom</option>
                            <option value="Canada">Canada</option>
                            <option value="India">India</option>
                            <option value="Germany">Germany</option>
                            <option value="Australia">Australia</option>
                            <option value="Singapore">Singapore</option>
                        </select>
                    </div>

                    <div className="pt-4 flex items-center gap-4">
                        <Button type="submit" disabled={loading} className="bg-white text-black hover:bg-gray-200 min-w-[120px]">
                            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Save Changes"}
                        </Button>
                        {success && (
                            <div className="flex items-center text-green-400 text-sm animate-fade-in">
                                <CheckCircle2 className="w-4 h-4 mr-2" /> Saved successfully
                            </div>
                        )}
                    </div>
                </form>
            </CardContent>
        </Card>
      </div>
    </div>
  )
}
