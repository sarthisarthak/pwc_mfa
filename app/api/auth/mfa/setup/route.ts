import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-config'
import { createServerClient } from '@/lib/supabase'
import { MFAUtils } from '@/lib/mfa-utils'

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.email) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const supabase = createServerClient()

    // Check if user already has MFA enabled
    const { data: user } = await supabase
      .from('users')
      .select('mfa_enabled, mfa_secret')
      .eq('email', session.user.email)
      .single()

    if (user?.mfa_enabled) {
      return NextResponse.json(
        { error: 'MFA is already enabled' },
        { status: 400 }
      )
    }

    // Generate new secret
    const secret = MFAUtils.generateSecret()
    const qrCode = await MFAUtils.generateQRCode(session.user.email, secret)

    // Store secret temporarily (not enabled yet)
    await supabase
      .from('users')
      .update({ mfa_secret: secret })
      .eq('email', session.user.email)

    return NextResponse.json({
      secret,
      qrCode,
      message: 'MFA setup initiated. Please verify with your authenticator app.'
    })

  } catch (error) {
    console.error('MFA setup error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
