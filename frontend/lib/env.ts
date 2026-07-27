export const env = {
  appName: process.env.NEXT_PUBLIC_APP_NAME || 'aryafynd',
  groqApiKey: process.env.GROQ_API_KEY || '',
  groqModel: process.env.GROQ_MODEL || 'openai/gpt-oss-120b',
  adminAccessKey: process.env.ADMIN_ACCESS_KEY || '',
  maxReviewLength: Number(process.env.MAX_REVIEW_LENGTH || '3000')
}
