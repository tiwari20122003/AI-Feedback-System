import { env } from '@/lib/env'
import { llmOutputSchema } from '@/lib/schema'

const endpoint = 'https://api.groq.com/openai/v1/chat/completions'

export async function generateAiFields(rating: number, review: string) {
  if (!env.groqApiKey) throw new Error('Missing GROQ_API_KEY')
  const system = `
You are an AI customer feedback assistant.

Your job is to analyze customer feedback.

Important:
- The customer rating is provided by the user.
- Never modify or predict the rating.
- If the written review conflicts with the star rating, mention the mismatch professionally.
- Generate:
  1. A short empathetic response for the customer.
  2. A factual summary for administrators.
  3. A practical recommended action.

Return ONLY JSON:

{
"user_response": "",
"admin_summary": "",
"recommended_action": ""
}
`
  const user = `Customer rating: ${rating}
Customer review: ${review}
Return JSON only.`
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${env.groqApiKey}`
    },
    body: JSON.stringify({
      model: env.groqModel,
      temperature: 0.2,
      max_tokens: 300,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: user }
      ]
    }),
    cache: 'no-store'
  })
  if (!response.ok) throw new Error(`Groq request failed with status ${response.status}`)
  const data = await response.json()
  const raw = data?.choices?.[0]?.message?.content || '{}'
  const parsed = JSON.parse(raw)
  return llmOutputSchema.parse(parsed)
}

export function fallbackAiFields(rating: number, review: string) {
  const shortReview = review.slice(0, 180)
  const tone = rating >= 4 ? 'positive' : rating === 3 ? 'mixed' : 'negative'
  return {
    user_response: rating >= 4 ? 'Thank you for the positive feedback. We appreciate your time and support.' : rating === 3 ? 'Thank you for sharing your balanced feedback. We will use it to improve the experience.' : 'Thank you for sharing your feedback. We are sorry the experience did not meet expectations.',
    admin_summary: `Customer left a ${tone} review with rating ${rating}/5. Review excerpt: ${shortReview}`,
    recommended_action: rating >= 4 ? 'Acknowledge appreciation and monitor recurring praise.' : rating === 3 ? 'Review mixed points and identify service improvement opportunities.' : 'Prioritize recovery follow-up and investigate the reported issue.'
  }
}
