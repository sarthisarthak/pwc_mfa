import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-config'
import { createServerClient } from '@/lib/supabase'
import { MFAUtils } from '@/lib/mfa-utils'

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    const { token } = await request.json()
    
    if (!session?.user?.email) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    if (!token) {
      return NextResponse.json(
        { error: 'MFA token is required' },
        { status: 400 }
      )
    }

    const supabase = createServerClient()

    // Get user's secret
    const { data: user } = await supabase
      .from('users')
      .select('mfa_secret, mfa_enabled')
      .eq('email', session.user.email)
      .single()

    if (!user?.mfa_secret) {
      return NextResponse.json(
        { error: 'MFA setup not initiated' },
        { status: 400 }
      )
    }

    if (user.mfa_enabled) {
      return NextResponse.json(
        { error: 'MFA is already enabled' },
        { status: 400 }
      )
    }

    // Verify the token
    const isValid = MFAUtils.verifyToken(token, user.mfa_secret)
    
    if (!isValid) {
      return NextResponse.json(
        { error: 'Invalid MFA token' },
        { status: 400 }
      )
    }

    // Generate backup codes
    const backupCodes = MFAUtils.generateBackupCodes()

    // Enable MFA
    await supabase
      .from('users')
      .update({ 
        mfa_enabled: true,
        backup_codes: backupCodes
      })
      .eq('email', session.user.email)

    return NextResponse.json({
      message: 'MFA enabled successfully',
      backupCodes
    })

  } catch (error) {
    console.error('MFA enable error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
