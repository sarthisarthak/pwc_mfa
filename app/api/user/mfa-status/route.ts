import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-config'
import { createServerClient } from '@/lib/supabase'

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.email) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const supabase = createServerClient()

    const { data: user } = await supabase
      .from('users')
      .select('mfa_enabled')
      .eq('email', session.user.email)
      .single()

    return NextResponse.json({
      mfaEnabled: user?.mfa_enabled || false
    })

  } catch (error) {
    console.error('MFA status error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
