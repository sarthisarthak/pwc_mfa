import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase'
import { MFAUtils } from '@/lib/mfa-utils'

export async function POST(request: NextRequest) {
  try {
    const { sessionToken, token } = await request.json()
    
    if (!sessionToken || !token) {
      return NextResponse.json(
        { error: 'Session token and MFA token are required' },
        { status: 400 }
      )
    }

    const supabase = createServerClient()

    // Get MFA session
    const { data: mfaSession } = await supabase
      .from('mfa_sessions')
      .select('*, users(mfa_secret, backup_codes)')
      .eq('session_token', sessionToken)
      .eq('verified', false)
      .gt('expires_at', new Date().toISOString())
      .single()

    if (!mfaSession) {
      return NextResponse.json(
        { error: 'Invalid or expired MFA session' },
        { status: 400 }
      )
    }

    const user = mfaSession.users as any
    let isValid = false

    // Verify TOTP token
    if (user.mfa_secret) {
      isValid = MFAUtils.verifyToken(token, user.mfa_secret)
    }

    // Check backup codes if TOTP fails
    if (!isValid && user.backup_codes) {
      const codeIndex = user.backup_codes.indexOf(token.toUpperCase())
      if (codeIndex !== -1) {
        isValid = true
        // Remove used backup code
        const updatedCodes = [...user.backup_codes]
        updatedCodes.splice(codeIndex, 1)
        await supabase
          .from('users')
          .update({ backup_codes: updatedCodes })
          .eq('id', mfaSession.user_id)
      }
    }

    if (!isValid) {
      return NextResponse.json(
        { error: 'Invalid MFA token' },
        { status: 400 }
      )
    }

    // Mark session as verified
    await supabase
      .from('mfa_sessions')
      .update({ verified: true })
      .eq('id', mfaSession.id)

    return NextResponse.json({
      message: 'MFA verification successful',
      verified: true
    })

  } catch (error) {
    console.error('MFA verify error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
