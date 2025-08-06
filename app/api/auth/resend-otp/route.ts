import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase'

export async function POST(request: NextRequest) {
  try {
    const { email } = await request.json()

    if (!email) {
      return NextResponse.json(
        { error: 'Email is required' },
        { status: 400 }
      )
    }

    const supabase = createServerClient()

    // Check if user exists and is not verified
    const { data: user } = await supabase
      .from('users')
      .select('email, email_verified')
      .eq('email', email)
      .single()

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    if (user.email_verified) {
      return NextResponse.json(
        { error: 'Email already verified' },
        { status: 400 }
      )
    }

    // Generate new OTP
    const otpCode = Math.floor(100000 + Math.random() * 900000).toString()
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000) // 10 minutes

    await supabase
      .from('otp_codes')
      .insert({
        email,
        code: otpCode,
        expires_at: expiresAt.toISOString()
      })

    // In a real app, you would send the OTP via email
    console.log(`New OTP for ${email}: ${otpCode}`)

    return NextResponse.json({
      message: 'New OTP sent successfully',
      otpCode // Remove this in production
    })

  } catch (error) {
    console.error('Resend OTP error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
