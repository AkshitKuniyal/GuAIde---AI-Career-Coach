import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { Button } from "@/components/ui/button"

export default function BackToDashboard() {
  return (
    <div className="border-b border-border/50 bg-background/80 backdrop-blur-md sticky top-0 z-50">
        <div className="container mx-auto px-6 h-16 flex items-center">
            <Link to="/dashboard">
                <Button variant="ghost" className="gap-2 text-muted-foreground hover:text-white pl-0">
                    <ArrowLeft className="w-4 h-4" /> Back to Dashboard
                </Button>
            </Link>
        </div>
    </div>
  )
}
