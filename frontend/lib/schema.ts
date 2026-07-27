import { z } from 'zod'
import { env } from '@/lib/env'

export const submissionInputSchema = z.object({
  rating: z.number().int().min(1).max(5),
  review: z.string().trim().min(1, 'Review cannot be empty').max(env.maxReviewLength, `Review cannot exceed ${env.maxReviewLength} characters`)
})

export const llmOutputSchema = z.object({
  user_response: z.string().min(1),
  admin_summary: z.string().min(1),
  recommended_action: z.string().min(1)
})
