import React from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, Brain, Target, Zap, LayoutDashboard, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground font-sans selection:bg-white/20 selection:text-white">
      
      {/* Minimal Navbar */}
      <nav className="fixed top-0 w-full z-50 bg-background/80 backdrop-blur-md border-b border-border transition-all duration-300">
        <div className="container mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 group">
            <div className="w-8 h-8 bg-foreground text-background flex items-center justify-center rounded-sm">
                <Brain className="w-5 h-5" />
            </div>
            <span className="text-xl font-semibold tracking-tight">GuAIde</span>
          </div>
          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-muted-foreground">
            <a href="#features" className="hover:text-foreground transition-colors">Philosophy</a>
            <Link to="/sign-in">
              <Button variant="ghost" className="hover:bg-accent hover:text-foreground">Sign In</Button>
            </Link>
            <Link to="/sign-up">
              <Button className="bg-foreground text-background hover:bg-white/90 transition-all font-medium px-6">
                Start Career
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Editorial Hero Section */}
      <section className="relative pt-40 pb-24 px-6 md:pt-52 md:pb-32">
        <div className="container mx-auto max-w-4xl">
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="flex flex-col items-start gap-8"
          >
            <span className="text-sm font-mono text-muted-foreground tracking-widest uppercase">
              The Application Intelligence
            </span>
            <h1 className="text-5xl md:text-7xl lg:text-8xl font-medium tracking-tighter leading-[0.95] text-white">
              Craft your <br />
              professional narrative.
            </h1>
            <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl leading-relaxed font-light">
              GuAIde is the quiet intelligence behind your job search. We analyze, simulate, and guide—so you can focus on the interview.
            </p>

            <div className="flex flex-col sm:flex-row items-center gap-6 mt-4">
               <Link to="/sign-up">
                <Button size="lg" className="h-14 px-8 text-lg bg-white text-black hover:bg-gray-200 transition-colors rounded-sm">
                  Begin Assessment <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
              </Link>
              <Link to="/about">
                <span className="text-muted-foreground hover:text-white transition-colors cursor-pointer border-b border-transparent hover:border-white pb-0.5">
                  Read the manifesto
                </span>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Minimal Features Grid */}
      <section id="features" className="py-24 px-6 border-t border-border">
        <div className="container mx-auto max-w-6xl">
           <div className="grid md:grid-cols-3 gap-px bg-border/20"> 
               {/* 
                  Using gap-px with a background color creates visible "grid lines" 
                  while keeping the cards transparent or solid color. 
                  Here we used gap-12 for spacing instead for the clean look.
               */}
              {[
                { 
                  title: "Resume Intelligence", 
                  desc: "Depth analysis of your CV against ATS algorithms. We fix the technicalities so your skills shine.",
                  meta: "01"
                },
                { 
                  title: "Interview Simulation", 
                  desc: "A rigorous AI interlocutor. Practice in a safe, private environment before the real conversation.",
                   meta: "02"
                },
                { 
                  title: "Strategic Roadmap", 
                  desc: "A week-by-week execution plan. No fluff, just the steps needed to bridge your skill gap.",
                   meta: "03"
                }
              ].map((feature, idx) => (
                <div key={idx} className="p-8 md:p-12 border border-border/40 hover:bg-white/[0.02] transition-colors duration-500 group">
                  <span className="font-mono text-xs text-muted-foreground mb-6 block">{feature.meta}</span>
                  <h3 className="text-2xl font-medium text-white mb-4 group-hover:translate-x-1 transition-transform duration-500">{feature.title}</h3>
                  <p className="text-muted-foreground leading-relaxed font-light border-l border-border pl-4 group-hover:border-white/20 transition-colors">
                    {feature.desc}
                  </p>
                </div>
              ))}
           </div>
        </div>
      </section>
    </div>
  )
}
