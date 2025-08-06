import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-config'
import { createServerClient } from '@/lib/supabase'
import { MFAUtils } from '@/lib/mfa-utils'

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    const { token, password } = await request.json()
    
    if (!session?.user?.email) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    if (!token && !password) {
      return NextResponse.json(
        { error: 'MFA token or password is required' },
        { status: 400 }
      )
    }

    const supabase = createServerClient()

    // Get user data
    const { data: user } = await supabase
      .from('users')
      .select('mfa_secret, mfa_enabled, password, backup_codes')
      .eq('email', session.user.email)
      .single()

    if (!user?.mfa_enabled) {
      return NextResponse.json(
        { error: 'MFA is not enabled' },
        { status: 400 }
      )
    }

    let isValid = false

    // Verify with MFA token
    if (token && user.mfa_secret) {
      isValid = MFAUtils.verifyToken(token, user.mfa_secret)
      
      // Check backup codes if token fails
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
            .eq('email', session.user.email)
        }
      }
    }

    // Verify with password (for users who lost their device)
    if (!isValid && password && user.password) {
      const bcrypt = require('bcryptjs')
      isValid = await bcrypt.compare(password, user.password)
    }

    if (!isValid) {
      return NextResponse.json(
        { error: 'Invalid credentials' },
        { status: 400 }
      )
    }

    // Disable MFA
    await supabase
      .from('users')
      .update({ 
        mfa_enabled: false,
        mfa_secret: null,
        backup_codes: null
      })
      .eq('email', session.user.email)

    return NextResponse.json({
      message: 'MFA disabled successfully'
    })

  } catch (error) {
    console.error('MFA disable error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
