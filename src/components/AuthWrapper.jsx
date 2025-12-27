import { useEffect, useState } from 'react'
import { useUser } from '@clerk/clerk-react'
import { Navigate, useLocation } from 'react-router-dom'
import { supabase } from '@/lib/supabase'
import { Skeleton } from '@/components/ui/skeleton'

export function AuthWrapper({ children }) {
  const { user, isLoaded } = useUser()
  const [hasProfile, setHasProfile] = useState(null)
  const location = useLocation()

  useEffect(() => {
    async function checkProfile() {
      if (!user) return
      
      try {
        console.log("AuthWrapper: Checking profile for clerk_id", user.id)
        const { data: userData, error: userError } = await supabase.from('users').select('id').eq('clerk_id', user.id).maybeSingle()
        
        if (userError) {
            console.error("AuthWrapper: User fetch error", userError)
        }

        if (userData) {
          console.log("AuthWrapper: User found", userData)
          // Use select with limit(1) instead of single() to handle potential duplicates gracefully
          const { data: profiles, error: profileError } = await supabase
            .from('career_profiles')
            .select('id')
            .eq('user_id', userData.id)
            .limit(1)
          
          if (profileError) {
             console.error("AuthWrapper: Profile fetch error", profileError)
             setHasProfile(false)
          } else {
             const exists = profiles && profiles.length > 0
             console.log("AuthWrapper: Profile found?", exists)
             setHasProfile(exists)
          }
        } else {
          console.log("AuthWrapper: No user found in DB")
          setHasProfile(false) 
        }
      } catch (e) {
        console.error("Profile check error:", e)
        setHasProfile(false)
      }
    }

    if (isLoaded && user) {
      checkProfile()
    }
  }, [user, isLoaded])

  if (!isLoaded || (user && hasProfile === null)) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Skeleton className="h-12 w-12 rounded-full" />
      </div>
    )
  }

  // If user is logged in but has no profile, and isn't on onboarding page, redirect to onboarding
  if (user && hasProfile === false && location.pathname !== '/onboarding') {
    return <Navigate to="/onboarding" replace />
  }

  // If user has profile and tries to go to onboarding, redirect to dashboard? 
  // Maybe optional, but good for UX.
  if (user && hasProfile === true && location.pathname === '/onboarding') {
    return <Navigate to="/dashboard" replace />
  }

  return children
}
