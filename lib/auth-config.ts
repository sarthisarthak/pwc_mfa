import { NextAuthOptions } from 'next-auth'
import GoogleProvider from 'next-auth/providers/google'
import GitHubProvider from 'next-auth/providers/github'
import CredentialsProvider from 'next-auth/providers/credentials'
import { createServerClient } from './supabase'
import { MFAUtils } from './mfa-utils'
import bcrypt from 'bcryptjs'

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
    GitHubProvider({
      clientId: process.env.GITHUB_ID!,
      clientSecret: process.env.GITHUB_SECRET!,
    }),
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
        mfaToken: { label: 'MFA Token', type: 'text' },
        sessionToken: { label: 'Session Token', type: 'text' }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null
        }

        const supabase = createServerClient()
        
        const { data: user } = await supabase
          .from('users')
          .select('*')
          .eq('email', credentials.email)
          .eq('provider', 'email')
          .single()

        if (!user || !user.password) {
          return null
        }

        const isPasswordValid = await bcrypt.compare(credentials.password, user.password)
        
        if (!isPasswordValid) {
          return null
        }

        if (!user.email_verified) {
          throw new Error('Please verify your email before signing in')
        }

        // Check if MFA is enabled
        if (user.mfa_enabled) {
          // If MFA token is provided, verify it
          if (credentials.mfaToken) {
            let isValidMFA = false
            
            // Verify TOTP token
            if (user.mfa_secret) {
              isValidMFA = MFAUtils.verifyToken(credentials.mfaToken, user.mfa_secret)
            }
            
            // Check backup codes if TOTP fails
            if (!isValidMFA && user.backup_codes) {
              const codeIndex = user.backup_codes.indexOf(credentials.mfaToken.toUpperCase())
              if (codeIndex !== -1) {
                isValidMFA = true
                // Remove used backup code
                const updatedCodes = [...user.backup_codes]
                updatedCodes.splice(codeIndex, 1)
                await supabase
                  .from('users')
                  .update({ backup_codes: updatedCodes })
                  .eq('id', user.id)
              }
            }

            if (!isValidMFA) {
              throw new Error('Invalid MFA token')
            }
          } else {
            // Create MFA session for two-step verification
            const sessionToken = MFAUtils.generateMFASessionToken()
            const expiresAt = new Date(Date.now() + 10 * 60 * 1000) // 10 minutes

            await supabase
              .from('mfa_sessions')
              .insert({
                user_id: user.id,
                session_token: sessionToken,
                expires_at: expiresAt.toISOString()
              })

            throw new Error(`MFA_REQUIRED:${sessionToken}`)
          }
        }

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          image: user.avatar_url,
        }
      }
    })
  ],
  callbacks: {
    async signIn({ user, account, profile }) {
      if (account?.provider === 'google' || account?.provider === 'github') {
        const supabase = createServerClient()
        
        // Check if user exists
        const { data: existingUser } = await supabase
          .from('users')
          .select('*')
          .eq('email', user.email!)
          .single()

        if (!existingUser) {
          // Create new user
          await supabase
            .from('users')
            .insert({
              email: user.email!,
              name: user.name!,
              provider: account.provider,
              provider_id: account.providerAccountId,
              avatar_url: user.image,
              email_verified: true
            })
        }
      }
      return true
    },
    async session({ session, token }) {
      return session
    },
    async redirect({ url, baseUrl }) {
      // Allows relative callback URLs
      if (url.startsWith("/")) return `${baseUrl}${url}`
      // Allows callback URLs on the same origin
      else if (new URL(url).origin === baseUrl) return url
      return `${baseUrl}/dashboard`
    }
  },
  pages: {
    signIn: '/auth/signin',
    signUp: '/auth/signup',
  },
  session: {
    strategy: 'jwt'
  }
}
