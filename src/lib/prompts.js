export const ANALYSIS_PROMPT = `
You are an expert ATS (Applicant Tracking System) and Senior Tech Recruiter.
Analyze the provided resume text against the user's career goal.

Goal: {{goal}}
Experience Level: {{level}}

Resume Content:
{{resumeText}}

Output strictly in JSON format with the following structure:
{
  "score": number (0-100),
  "summary": "Brief professional summary of the resume's strength",
  "missingSkills": ["skill1", "skill2"],
  "recruiterTips": ["tip1", "tip2"],
  "formatIssues": ["issue1", "issue2"],
  "atsCompatibility": number (0-100)
}
`

export const MOCK_INTERVIEW_PROMPT = `
Generate 5 technical interview questions for a {{goal}} position at {{level}} level.
Focus on real-world scenarios and core concepts.

Output strictly in JSON format:
{
  "questions": [
    {
      "id": 1,
      "question": "Question text",
      "difficulty": "Easy/Medium/Hard",
      "topic": "Topic name"
    }
  ]
}
`

export const CAREER_ROADMAP_PROMPT = `
Create a personalized learning roadmap for a {{goal}} role.
Current Experience: {{level}}
Target Country: {{country}}
Availability: {{availability}}

Output strictly in JSON format:
{
  "roadmap": [
    {
      "phase": "Month 1-2",
      "focus": "Main focus area",
      "topics": ["topic1", "topic2"],
      "resources": [
        {
          "title": "Resource Title",
          "type": "Video/Course/Doc",
          "url": "https://www.google.com/search?q=topic+tutorial" 
        }
      ]
    }
  ],
  "salaryRange": "Estimated salary range string (in {{country}} currency)",
  "marketOutlook": "Brief demand analysis for {{country}}",
  "countryContext": {
      "capital": "Capital City",
      "currency": "Currency Code",
      "economicOutlook": "Brief note on tech market in this country"
  }
}
`

export const INTERVIEW_EVAL_PROMPT = `
You are a Senior Hiring Manager.
Evaluate the candidate's interview performance for a {{goal}} role.

Questions & Answers:
{{interviewData}}

Output strictly in JSON format:
{
  "overallScore": number (0-100),
  "summary": "Professional feedback summary",
  "strengths": ["point1", "point2"],
  "weaknesses": ["point1", "point2"],
  "questionFeedback": [
    {
      "questionId": 1,
      "feedback": "Critique of user's answer",
      "idealAnswer": "Key points that should have been covered",
      "score": number (0-10)
    }
  ]
}
`
