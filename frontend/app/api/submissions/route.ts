import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { env } from '@/lib/env'
import { fallbackAiFields, generateAiFields } from '@/lib/groq'
import { submissionInputSchema } from '@/lib/schema'
import { clampText } from '@/lib/utils'
const requestLog = new Map<string, number[]>()

function checkRateLimit(ip: string) {
  const now = Date.now()

  const windowMs = 60 * 1000
  const maxRequests = 5     

  const timestamps = requestLog.get(ip) || []
  const recentRequests = timestamps.filter(
    (time) => now - time < windowMs
  )

  if (recentRequests.length >= maxRequests) {
    return false
  }
  recentRequests.push(now)
  requestLog.set(ip, recentRequests)

  return true
}

export async function POST(request: NextRequest) {
  try {
    const ip =
      request.headers.get('x-forwarded-for')?.split(',')[0] ||
      request.headers.get('x-real-ip') ||
      'unknown'


    if (!checkRateLimit(ip)) {
      return NextResponse.json(
        {
          ok: false,
          error: {
            code: 'RATE_LIMITED',
            message: 'Too many submissions. Please try again later.'
          }
        },
        { status: 429 }
      )
    }

    const body = await request.json()

    const parsed = submissionInputSchema.safeParse({
      rating: body?.rating,
      review:
        typeof body?.review === 'string'
          ? clampText(body.review, env.maxReviewLength)
          : body?.review
    })


    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error: {
            code: 'VALIDATION_ERROR',
            message:
              parsed.error.issues[0]?.message ||
              'Invalid payload'
          }
        },
        { status: 400 }
      )
    }


    const { rating, review } = parsed.data
    let ai = fallbackAiFields(rating, review)
    let llmStatus = 'fallback'
    let errorMessage: string | null = null


    try {

      ai = await generateAiFields(
        rating,
        review
      )

      llmStatus = 'success'

    } catch (error) {

      llmStatus = 'fallback'

      errorMessage =
        error instanceof Error
          ? error.message
          : 'Unknown LLM error'
    }
    const created = await prisma.submission.create({
      data: {
        userRating: rating,
        userReview: review,

        aiUserResponse:
          ai.user_response,

        aiSummary:
          ai.admin_summary,

        aiRecommendedAction:
          ai.recommended_action,

        llmStatus,

        errorMessage
      }
    })


    return NextResponse.json(
      {
        ok: true,
        data: {
          id: created.id,

          user_rating:
            created.userRating,

          user_review:
            created.userReview,

          ai_user_response:
            created.aiUserResponse,

          ai_summary:
            created.aiSummary,

          ai_recommended_action:
            created.aiRecommendedAction,

          llm_status:
            created.llmStatus,

          created_at:
            created.createdAt.toISOString()
        }
      },
      { status: 201 }
    )


  } catch {

    return NextResponse.json(
      {
        ok: false,
        error: {
          code: 'SERVER_ERROR',
          message: 'Unable to process submission'
        }
      },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {

  const adminKey =
    request.nextUrl.searchParams.get('admin_key') || ''


  if (
    !env.adminAccessKey ||
    adminKey !== env.adminAccessKey
  ) {

    return NextResponse.json(
      {
        ok: false,
        error: {
          code: 'UNAUTHORIZED',
          message: 'Invalid admin access key'
        }
      },
      { status: 401 }
    )
  }


  const submissions =
    await prisma.submission.findMany({
      orderBy: {
        createdAt: 'desc'
      },
      take: 200
    })


  const total =
    submissions.length


  const average =
    total
      ? submissions.reduce(
          (acc, item) =>
            acc + item.userRating,
          0
        ) / total
      : 0


  const successCount =
    submissions.filter(
      item =>
        item.llmStatus === 'success'
    ).length


  const lowRatingCount =
    submissions.filter(
      item =>
        item.userRating <= 2
    ).length


  const breakdown = {
    '1': 0,
    '2': 0,
    '3': 0,
    '4': 0,
    '5': 0
  }


  for (const item of submissions) {
    breakdown[
      String(item.userRating) as keyof typeof breakdown
    ] += 1
  }


  return NextResponse.json({
    ok: true,
    data: {
      metrics: {
        total_submissions: total,

        average_rating:
          Number(average.toFixed(2)),

        llm_success_count:
          successCount,

        low_rating_count:
          lowRatingCount,

        rating_breakdown:
          breakdown
      },

      submissions:
        submissions.map(item => ({
          id: item.id,

          user_rating:
            item.userRating,

          user_review:
            item.userReview,

          ai_user_response:
            item.aiUserResponse,

          ai_summary:
            item.aiSummary,

          ai_recommended_action:
            item.aiRecommendedAction,

          llm_status:
            item.llmStatus,

          error_message:
            item.errorMessage,

          created_at:
            item.createdAt.toISOString()
        }))
    }
  })
}