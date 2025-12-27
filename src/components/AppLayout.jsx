import { Link, useLocation } from 'react-router-dom'
import { SignOutButton } from '@clerk/clerk-react'
import { Button } from "@/components/ui/button"
import { LayoutDashboard, FileText, Mic, Map, LogOut, Settings, Sparkles } from "lucide-react"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { Menu } from "lucide-react"
import { cn } from "@/lib/utils"

const SidebarItem = ({ to, icon: Icon, label, isActive }) => (
    <Link to={to} className="w-full">
      <Button 
          variant="ghost" 
          className={cn(
              "w-full justify-start text-muted-foreground hover:text-foreground hover:bg-white/[0.04] transition-all font-medium h-10 px-4",
              isActive && "bg-white/[0.08] text-foreground border-l-2 border-white rounded-none"
          )}
      >
          <Icon className={cn("mr-3 h-4 w-4 opacity-70", isActive && "opacity-100")} /> 
          {label}
      </Button>
    </Link>
)

export default function AppLayout({ children }) {
  const location = useLocation()

  return (
    <div className="flex min-h-screen bg-background font-sans">
      {/* Sidebar - Desktop */}
      <aside className="hidden w-64 border-r border-border bg-card/50 md:flex flex-col z-10 fixed h-full">
        <div className="flex h-16 items-center px-6 border-b border-border/50">
            <div className="w-6 h-6 bg-white text-black flex items-center justify-center rounded-sm mr-2">
                <Sparkles className="w-3 h-3" />
            </div>
            <span className="text-lg font-semibold tracking-tight text-white">GuAIde</span>
        </div>
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          <SidebarItem to="/dashboard" icon={LayoutDashboard} label="Overview" isActive={location.pathname === '/dashboard'} />
          <SidebarItem to="/resume" icon={FileText} label="Resume" isActive={location.pathname === '/resume'} />
          <SidebarItem to="/mock-interview" icon={Mic} label="Interview" isActive={location.pathname === '/mock-interview'} />
          <SidebarItem to="/guidance" icon={Map} label="Roadmap" isActive={location.pathname === '/guidance'} />
        </nav>
        <div className="p-4 border-t border-border/50 space-y-1">
          <SidebarItem to="/settings" icon={Settings} label="Settings" isActive={location.pathname === '/settings'} />
          <SignOutButton>
             <Button variant="ghost" className="w-full text-muted-foreground hover:text-white hover:bg-white/[0.04] justify-start"><LogOut className="mr-3 h-4 w-4" /> Sign Out</Button>
          </SignOutButton>
        </div>
      </aside>

      {/* Mobile Nav */}
      <div className="md:hidden fixed top-4 left-4 z-50">
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="outline" size="icon" className="bg-background/50 border-white/20 backdrop-blur-md">
              <Menu className="h-4 w-4 text-white" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-64 p-0 bg-background border-r border-border text-white">
             <div className="flex h-full flex-col">
              <div className="flex h-16 items-center px-6 border-b border-border/50">
                 <span className="text-xl font-bold tracking-tight">GuAIde</span>
              </div>
              <nav className="flex-1 p-4 space-y-1">
                 <SidebarItem to="/dashboard" icon={LayoutDashboard} label="Overview" isActive={location.pathname === '/dashboard'} />
                 <SidebarItem to="/resume" icon={FileText} label="Resume" isActive={location.pathname === '/resume'} />
                 <SidebarItem to="/mock-interview" icon={Mic} label="Interview" isActive={location.pathname === '/mock-interview'} />
                 <SidebarItem to="/guidance" icon={Map} label="Roadmap" isActive={location.pathname === '/guidance'} />
              </nav>
              <div className="p-4 border-t border-border/50 space-y-1">
                <SidebarItem to="/settings" icon={Settings} label="Settings" isActive={location.pathname === '/settings'} />
                <SignOutButton>
                   <Button variant="ghost" className="w-full justify-start text-muted-foreground"><LogOut className="mr-3 h-4 w-4" /> Sign Out</Button>
                </SignOutButton>
              </div>
            </div>
          </SheetContent>
        </Sheet>
      </div>

      {/* Main Content Area */}
      <main className="flex-1 md:pl-64 transition-all duration-300">
         {children}
      </main>
    </div>
  )
}
