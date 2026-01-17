import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, useScroll, useTransform } from 'framer-motion'
import { 
  ArrowRight, Sparkles, Target, Zap, LayoutDashboard, 
  CheckCircle2, TrendingUp, Users, Award, FileText, 
  Mic, Map, Pin, Clock, ChevronRight, Star
} from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function LandingPage() {
  const { scrollY } = useScroll()
  const opacity = useTransform(scrollY, [0, 300], [1, 0])
  const scale = useTransform(scrollY, [0, 300], [1, 0.95])
  
  const cursorBlobRef = React.useRef(null)
  
  useEffect(() => {
    let currentX = window.innerWidth / 2
    let currentY = window.innerHeight / 2
    let targetX = currentX
    let targetY = currentY
    
    const handleMouseMove = (e) => {
      targetX = e.clientX
      targetY = e.clientY
    }
    
    const animate = () => {
      // Reduced lerp factor (0.08) for more pronounced trailing delay
      currentX += (targetX - currentX) * 0.03
      currentY += (targetY - currentY) * 0.03
      
      if (cursorBlobRef.current) {
        cursorBlobRef.current.style.transform = `translate(${currentX - 300}px, ${currentY - 300}px)`
      }
      
      requestAnimationFrame(animate)
    }
    
    window.addEventListener('mousemove', handleMouseMove, { passive: true })
    const rafId = requestAnimationFrame(animate)
    
    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
      cancelAnimationFrame(rafId)
    }
  }, [])

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6, ease: "easeOut" }
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground font-sans selection:bg-indigo-500/30 selection:text-white overflow-x-hidden relative">
      
      {/* Animated Background Gradient - Ultra Smooth with Direct DOM */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div 
          ref={cursorBlobRef}
          className="absolute w-[600px] h-[600px] rounded-full bg-gradient-to-r from-indigo-500/10 via-purple-500/10 to-pink-500/10 blur-3xl will-change-transform"
        />
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-purple-500/5 rounded-full blur-3xl animate-pulse" style={{ animationDuration: '4s' }} />
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-pink-500/5 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s', animationDuration: '4s' }} />
      </div>

      {/* Navbar with Backdrop Blur */}
      <motion.nav 
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        className="fixed top-0 w-full z-50 bg-background/60 backdrop-blur-xl border-b border-white/5"
      >
        <div className="container mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 group">
            <div className="w-8 h-8 bg-white text-black flex items-center justify-center rounded-sm group-hover:scale-110 transition-transform">
              <Sparkles className="w-4 h-4" />
            </div>
            <span className="text-xl font-semibold tracking-tight">GuAIde</span>
          </div>
          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-muted-foreground">
            <a href="#features" className="hover:text-foreground transition-colors relative group">
              Features
              <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-indigo-500 group-hover:w-full transition-all duration-300" />
            </a>
            <a href="#stats" className="hover:text-foreground transition-colors relative group">
              Impact
              <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-indigo-500 group-hover:w-full transition-all duration-300" />
            </a>
            <Link to="/sign-in">
              <Button variant="ghost" className="hover:bg-white/5">Sign In</Button>
            </Link>
            <Link to="/sign-up">
              <Button className="bg-gradient-to-r from-indigo-600 to-indigo-800 hover:from-indigo-700 hover:to-purple-700 text-white">
                Start Free <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
            </Link>
          </div>
        </div>
      </motion.nav>

      {/* Hero Section with Parallax */}
      <section className="relative pt-32 pb-20 px-6 md:pt-48 md:pb-32 min-h-screen flex items-center">
        <div className="container mx-auto max-w-7xl relative z-10">
          <motion.div 
            style={{ opacity, scale }}
            className="flex flex-col items-center text-center gap-8"
          >
            <motion.span 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-full text-sm text-muted-foreground backdrop-blur-sm"
            >
              <Sparkles className="w-4 h-4 text-indigo-400" />
              AI-Powered Career Intelligence
            </motion.span>
            
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-6xl md:text-7xl lg:text-9xl font-bold tracking-tight leading-tight w-50vw"
            >
             GU
              <span className="bg-gradient-to-r from-indigo-400 via-purple-700 to-purple-800 bg-clip-text text-transparent">
                AI
              </span>
              DE
            </motion.h1>
            
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-xl md:text-2xl text-muted-foreground max-w-3xl leading-relaxed"
            >
              Analyze resumes with AI precision. Simulate interviews with GPT-4. Build your career roadmap. 
              <span className="text-white font-medium"> All in one intelligent platform.</span>
            </motion.p>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="flex flex-col sm:flex-row items-center gap-4 mt-6"
            >
              <Link to="/sign-up">
                <Button size="lg" className="h-14 px-8 text-lg bg-gradient-to-r from-indigo-800 to-indigo-600 hover:from-indigo-700 hover:to-purple-700 text-white shadow-lg shadow-indigo-500/20 hover:shadow-indigo-500/40 transition-all">
                  Start Your Journey <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
              </Link>
              <a href="#features">
                <Button size="lg" variant="outline" className="h-14 px-8 text-lg border-white/10 hover:bg-white/5">
                  Explore Features
                </Button>
              </a>
            </motion.div>

            {/* Floating Stats Pills */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="flex flex-wrap justify-center gap-6 mt-12"
            >
              {[
                { icon: Users, label: "Active Users", value: "10K+" },
                { icon: TrendingUp, label: "Success Rate", value: "94%" },
                { icon: Award, label: "Job Offers", value: "5K+" }
              ].map((stat, idx) => (
                <div key={idx} className="flex items-center gap-3 px-6 py-3 bg-white/5 border border-white/10 rounded-full backdrop-blur-sm">
                  <stat.icon className="w-5 h-5 text-indigo-400" />
                  <div className="flex flex-col items-start">
                    <span className="text-xs text-muted-foreground">{stat.label}</span>
                    <span className="text-lg font-bold text-white">{stat.value}</span>
                  </div>
                </div>
              ))}
            </motion.div>
          </motion.div>
        </div>

        {/* Scroll Indicator - Smooth */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="absolute bottom-10 left-1/2 -translate-x-1/2"
        >
          <div className="w-6 h-10 border-2 border-white/20 rounded-full flex justify-center p-2">
            <motion.div 
              animate={{ y: [0, 16, 0] }}
              transition={{ 
                repeat: Infinity, 
                duration: 2,
                ease: "easeInOut"
              }}
              className="w-1.5 h-3 bg-gradient-to-b from-white/60 to-white/20 rounded-full"
            />
          </div>
        </motion.div>
      </section>

      {/* Features Grid with Animations */}
      <section id="features" className="py-24 px-6 border-t border-white/5 relative">
        <div className="container mx-auto max-w-7xl">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={containerVariants}
            className="text-center mb-16"
          >
            <motion.h2 variants={itemVariants} className="text-4xl md:text-5xl font-bold mb-4">
              Everything You Need to <span className="text-indigo-400">Succeed</span>
            </motion.h2>
            <motion.p variants={itemVariants} className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Comprehensive tools powered by AI to transform your job search experience
            </motion.p>
          </motion.div>

          <motion.div 
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={containerVariants}
            className="grid md:grid-cols-2 lg:grid-cols-4 gap-6"
          >
            {[
              { 
                icon: FileText, 
                title: "Resume Analysis", 
                desc: "ATS-optimized feedback with actionable suggestions",
                color: "indigo"
              },
              { 
                icon: Mic, 
                title: "Mock Interviews", 
                desc: "AI-powered practice sessions with real-time evaluation",
                color: "emerald"
              },
              { 
                icon: Map, 
                title: "Career Roadmap", 
                desc: "Personalized week-by-week execution plan",
                color: "blue"
              },
              { 
                icon: Pin, 
                title: "Goals Board", 
                desc: "Track milestones with AI-recommended resources",
                color: "pink"
              }
            ].map((feature, idx) => (
              <motion.div
                key={idx}
                variants={itemVariants}
                whileHover={{ y: -8, scale: 1.02 }}
                className="group relative p-8 bg-white/[0.02] border border-white/10 rounded-xl hover:border-${feature.color}-500/50 transition-all duration-300"
              >
                <div className={`w-12 h-12 rounded-lg bg-${feature.color}-500/10 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>
                  <feature.icon className={`w-6 h-6 text-${feature.color}-400`} />
                </div>
                <h3 className="text-xl font-semibold mb-3 text-white">{feature.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{feature.desc}</p>
                
                {/* Hover Gradient */}
                <div className={`absolute inset-0 bg-gradient-to-br from-${feature.color}-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity rounded-xl pointer-events-none`} />
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Stats Section with Dashboard Preview */}
      <section id="stats" className="py-24 px-6 bg-white/[0.02] border-y border-white/5">
        <div className="container mx-auto max-w-7xl">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <span className="text-sm text-indigo-400 font-mono uppercase tracking-wider">Performance Tracking</span>
              <h2 className="text-4xl md:text-5xl font-bold mt-4 mb-6">
                Your Progress, <br />
                <span className="text-indigo-400">Visualized</span>
              </h2>
              <p className="text-xl text-muted-foreground mb-8 leading-relaxed">
                Track resume scores, interview performance, and skill development in real-time with our intelligent dashboard.
              </p>
              
              <div className="grid grid-cols-2 gap-6">
                {[
                  { label: "Resume Score", value: "87%", icon: FileText },
                  { label: "Mock Sessions", value: "24", icon: Mic },
                  { label: "Goals Completed", value: "12/15", icon: CheckCircle2 },
                  { label: "Skill Progress", value: "+35%", icon: TrendingUp }
                ].map((stat, idx) => (
                  <div key={idx} className="p-4 bg-white/[0.02] border border-white/10 rounded-lg">
                    <stat.icon className="w-5 h-5 text-indigo-400 mb-2" />
                    <div className="text-2xl font-bold text-white">{stat.value}</div>
                    <div className="text-sm text-muted-foreground">{stat.label}</div>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Dashboard Preview Mockup */}
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="relative"
            >
              <div className="relative p-8 bg-gradient-to-br from-indigo-950/20 to-purple-950/20 border border-white/10 rounded-2xl backdrop-blur-sm">
                <div className="flex items-center gap-2 mb-6">
                  <div className="w-3 h-3 rounded-full bg-red-500" />
                  <div className="w-3 h-3 rounded-full bg-yellow-500" />
                  <div className="w-3 h-3 rounded-full bg-green-500" />
                </div>
                <div className="space-y-4">
                  <div className="h-8 bg-white/5 rounded w-3/4 animate-pulse" />
                  <div className="h-32 bg-gradient-to-r from-indigo-500/20 to-purple-500/20 rounded-lg flex items-end p-4 gap-2">
                    {[40, 60, 80, 70, 90].map((height, i) => (
                      <div key={i} className="flex-1 bg-indigo-500/50 rounded-t" style={{ height: `${height}%` }} />
                    ))}
                  </div>
                  <div className="grid grid-cols-3 gap-4">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="h-20 bg-white/5 rounded-lg animate-pulse" style={{ animationDelay: `${i * 0.2}s` }} />
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-32 px-6 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-indigo-600/10 via-purple-600/10 to-pink-600/10" />
        <div className="container mx-auto max-w-4xl relative z-10 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-4xl md:text-6xl font-bold mb-6">
              Ready to Transform Your Career?
            </h2>
            <p className="text-xl text-muted-foreground mb-10 max-w-2xl mx-auto">
              Join thousands of professionals using AI to land their dream jobs
            </p>
            <Link to="/sign-up">
              <Button size="lg" className="h-16 px-10 text-lg bg-white text-black hover:bg-gray-100">
                Get Started Free
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-12 px-6">
        <div className="container mx-auto max-w-7xl">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 bg-white text-black flex items-center justify-center rounded-sm">
                <Sparkles className="w-3 h-3" />
              </div>
              <span className="font-semibold">GuAIde</span>
            </div>
            <div className="flex gap-8 text-sm text-muted-foreground">
              <a href="#" className="hover:text-white transition-colors">Privacy</a>
              <a href="#" className="hover:text-white transition-colors">Terms</a>
              <a href="#" className="hover:text-white transition-colors">Contact</a>
            </div>
            <div className="text-sm text-muted-foreground">
              © 2024 GuAIde. All rights reserved.
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
