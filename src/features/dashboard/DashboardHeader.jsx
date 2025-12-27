import { Link } from 'react-router-dom'
import { SignOutButton } from '@clerk/clerk-react'
import { Button } from "@/components/ui/button"
import { Settings, LogOut, Sparkles } from "lucide-react"

export default function DashboardHeader() {
  return (
    <div className="">
    <header className="border-b border-border/50 bg-background/80 backdrop-blur-md sticky top-0 z-50 ">
        <div className="container mx-auto px-6 h-16 flex items-center justify-between">
            <div className="flex items-center gap-2">
                 <div className="w-8 h-8 bg-white text-black flex items-center justify-center rounded-sm">
                    <Sparkles className="w-4 h-4" />
                </div>
                <span className="text-lg font-semibold tracking-tight text-white">GuAIde</span>
            </div>
            <div className="flex items-center gap-4">
                <Link to="/settings">
                    <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-white">
                        <Settings className="w-5 h-5" />
                    </Button>
                </Link>
                <SignOutButton>
                     <Button variant="outline" size="sm" className="gap-2 border-white/10 hover:bg-white/5 hover:text-white">
                        <LogOut className="w-4 h-4" /> Logout
                     </Button>
                </SignOutButton>
            </div>
        </div>
    </header>
    </div>
  )
}
