import { GoogleGenerativeAI } from "@google/generative-ai"
import { ANALYSIS_PROMPT, MOCK_INTERVIEW_PROMPT, CAREER_ROADMAP_PROMPT, INTERVIEW_EVAL_PROMPT } from "./prompts"

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY

if (!API_KEY) {
  console.error("Missing Gemini API Key")
}

const genAI = new GoogleGenerativeAI(API_KEY)

// Use gemini-2.0-flash-exp as it is available for this key
const model = genAI.getGenerativeModel({ 
  model: "gemini-2.0-flash-exp"
})

// Helper to replace template vars
function fillTemplate(template, data) {
  let result = template
  for (const key in data) {
    result = result.replace(new RegExp(`{{${key}}}`, 'g'), data[key] || "")
  }
  return result
}

// Helper to clean JSON string from markdown
function cleanJson(text) {
    return text.replace(/```json/g, '').replace(/```/g, '').trim()
}

export const AiService = {
  async analyzeResume(resumeText, careerProfile) {
    if (!API_KEY) throw new Error("Missing Gemini API Key")
    
    const prompt = fillTemplate(ANALYSIS_PROMPT, {
      goal: careerProfile.career_goal,
      level: careerProfile.experience_level,
      resumeText: resumeText
    })

    const result = await model.generateContent(prompt)
    const response = await result.response
    return JSON.parse(cleanJson(response.text()))
  },

  async generateMockQuestions(careerProfile, difficulty = "Mid Level", topic = "General") {
    if (!API_KEY) throw new Error("Missing Gemini API Key")

    const prompt = fillTemplate(MOCK_INTERVIEW_PROMPT, {
      goal: careerProfile.career_goal,
      level: difficulty || careerProfile.experience_level,
      topic: topic
    })

    const result = await model.generateContent(prompt)
    const response = await result.response
    return JSON.parse(cleanJson(response.text()))
  },
  
  async getCareerGuidance(careerProfile) {
    if (!API_KEY) throw new Error("Missing Gemini API Key")

    const prompt = fillTemplate(CAREER_ROADMAP_PROMPT, {
        goal: careerProfile.career_goal,
        level: careerProfile.experience_level,
        availability: careerProfile.availability,
        country: careerProfile.country || "Global"
      })
  
      const result = await model.generateContent(prompt)
      const response = await result.response
      return JSON.parse(cleanJson(response.text()))
    },

  async evaluateInterview(questions, answers, careerProfile) {
    if (!API_KEY) throw new Error("Missing Gemini API Key")

    // Format Q&A for the prompt
    const interviewData = questions.map((q, idx) => `Q${idx+1}: ${q.question}\nA: ${answers[idx] || "No answer provided"}`).join("\n\n")

    const prompt = fillTemplate(INTERVIEW_EVAL_PROMPT, {
      goal: careerProfile.career_goal,
      interviewData: interviewData
    })

    const result = await model.generateContent(prompt)
    const response = await result.response
    return JSON.parse(cleanJson(response.text()))
  },

  async generateDailyQuote(careerProfile) {
    if (!API_KEY) throw new Error("Missing Gemini API Key")
    
    // Quick prompt for a quote
    const prompt = `Generate a single, short, powerful, and unique 1-sentence motivating quote for someone aspiring to be a ${careerProfile.career_goal}. Return strictly JSON: { "quote": "The quote text", "author": "Author or Anonymous" }`
    
    const result = await model.generateContent(prompt)
    const response = await result.response
    return JSON.parse(cleanJson(response.text()))
  }
}
