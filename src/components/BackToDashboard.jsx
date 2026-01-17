
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { Button } from "@/components/ui/button"

export default function BackToDashboard() {
  const navigate = useNavigate()
  
  return (
    <Button
      variant="outline"
      onClick={() => navigate('/dashboard')}
      className="flex items-center gap-2 bg-white/10 border-white/20 hover:bg-white/20 hover:border-white/30 text-white font-medium"
    >
      <ArrowLeft className="w-4 h-4" />
      Back to Dashboard
    </Button>
  )
}
