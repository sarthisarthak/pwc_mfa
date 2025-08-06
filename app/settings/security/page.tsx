'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { useToast } from '@/hooks/use-toast'
import { Shield, Smartphone, Key, AlertTriangle, Copy, Check } from 'lucide-react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import Image from 'next/image'

export default function SecuritySettingsPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const { toast } = useToast()
  
  const [mfaEnabled, setMfaEnabled] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [setupData, setSetupData] = useState<{
    secret: string
    qrCode: string
  } | null>(null)
  const [verificationToken, setVerificationToken] = useState('')
  const [backupCodes, setBackupCodes] = useState<string[]>([])
  const [showBackupCodes, setShowBackupCodes] = useState(false)
  const [disableToken, setDisableToken] = useState('')
  const [copiedCodes, setCopiedCodes] = useState<number[]>([])

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/signin')
    }
  }, [status, router])

  useEffect(() => {
    fetchMFAStatus()
  }, [])

  const fetchMFAStatus = async () => {
    try {
      const response = await fetch('/api/user/mfa-status')
      if (response.ok) {
        const data = await response.json()
        setMfaEnabled(data.mfaEnabled)
      }
    } catch (error) {
      console.error('Error fetching MFA status:', error)
    }
  }

  const handleSetupMFA = async () => {
    setIsLoading(true)
    try {
      const response = await fetch('/api/auth/mfa/setup', {
        method: 'POST',
      })

      const data = await response.json()

      if (response.ok) {
        setSetupData({
          secret: data.secret,
          qrCode: data.qrCode
        })
        toast({
          title: 'Success',
          description: 'MFA setup initiated. Scan the QR code with your authenticator app.',
        })
      } else {
        toast({
          title: 'Error',
          description: data.error || 'Failed to setup MFA',
          variant: 'destructive'
        })
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Network error. Please try again.',
        variant: 'destructive'
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleEnableMFA = async () => {
    if (!verificationToken.trim()) {
      toast({
        title: 'Error',
        description: 'Please enter the verification code',
        variant: 'destructive'
      })
      return
    }

    setIsLoading(true)
    try {
      const response = await fetch('/api/auth/mfa/enable', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          token: verificationToken.trim(),
        }),
      })

      const data = await response.json()

      if (response.ok) {
        setMfaEnabled(true)
        setBackupCodes(data.backupCodes)
        setShowBackupCodes(true)
        setSetupData(null)
        setVerificationToken('')
        toast({
          title: 'Success',
          description: 'MFA enabled successfully! Save your backup codes.',
        })
      } else {
        toast({
          title: 'Error',
          description: data.error || 'Failed to enable MFA',
          variant: 'destructive'
        })
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Network error. Please try again.',
        variant: 'destructive'
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleDisableMFA = async () => {
    if (!disableToken.trim()) {
      toast({
        title: 'Error',
        description: 'Please enter your MFA token or password',
        variant: 'destructive'
      })
      return
    }

    setIsLoading(true)
    try {
      const response = await fetch('/api/auth/mfa/disable', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          token: disableToken.trim(),
        }),
      })

      const data = await response.json()

      if (response.ok) {
        setMfaEnabled(false)
        setDisableToken('')
        toast({
          title: 'Success',
          description: 'MFA disabled successfully.',
        })
      } else {
        toast({
          title: 'Error',
          description: data.error || 'Failed to disable MFA',
          variant: 'destructive'
        })
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Network error. Please try again.',
        variant: 'destructive'
      })
    } finally {
      setIsLoading(false)
    }
  }

  const copyBackupCode = (code: string, index: number) => {
    navigator.clipboard.writeText(code)
    setCopiedCodes([...copiedCodes, index])
    setTimeout(() => {
      setCopiedCodes(copiedCodes.filter(i => i !== index))
    }, 2000)
    toast({
      title: 'Copied',
      description: 'Backup code copied to clipboard',
    })
  }

  const copyAllBackupCodes = () => {
    const allCodes = backupCodes.join('\n')
    navigator.clipboard.writeText(allCodes)
    toast({
      title: 'Copied',
      description: 'All backup codes copied to clipboard',
    })
  }

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-gray-900"></div>
      </div>
    )
  }

  if (!session) {
    return null
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Security Settings</h1>
            <p className="text-muted-foreground">Manage your account security and two-factor authentication</p>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="w-5 h-5" />
                Two-Factor Authentication
              </CardTitle>
              <CardDescription>
                Add an extra layer of security to your account with 2FA
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium">MFA Status</h3>
                  <p className="text-sm text-muted-foreground">
                    {mfaEnabled ? 'Two-factor authentication is enabled' : 'Two-factor authentication is disabled'}
                  </p>
                </div>
                <Badge variant={mfaEnabled ? 'default' : 'secondary'}>
                  {mfaEnabled ? 'Enabled' : 'Disabled'}
                </Badge>
              </div>

              {!mfaEnabled && !setupData && (
                <div className="space-y-4">
                  <div className="p-4 bg-blue-50 rounded-lg">
                    <div className="flex items-start gap-3">
                      <Smartphone className="w-5 h-5 text-blue-600 mt-0.5" />
                      <div>
                        <h4 className="font-medium text-blue-900">Secure Your Account</h4>
                        <p className="text-sm text-blue-700 mt-1">
                          Enable two-factor authentication to protect your account from unauthorized access.
                        </p>
                      </div>
                    </div>
                  </div>
                  <Button onClick={handleSetupMFA} disabled={isLoading}>
                    {isLoading ? 'Setting up...' : 'Enable Two-Factor Authentication'}
                  </Button>
                </div>
              )}

              {setupData && (
                <div className="space-y-4">
                  <div className="text-center">
                    <h4 className="font-medium mb-2">Scan QR Code</h4>
                    <p className="text-sm text-muted-foreground mb-4">
                      Scan this QR code with your authenticator app (Google Authenticator, Authy, etc.)
                    </p>
                    <div className="inline-block p-4 bg-white rounded-lg border">
                      <Image
                        src={setupData.qrCode || "/placeholder.svg"}
                        alt="MFA QR Code"
                        width={200}
                        height={200}
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="secret">Manual Entry Key (if needed)</Label>
                    <div className="flex gap-2">
                      <Input
                        id="secret"
                        value={setupData.secret}
                        readOnly
                        className="font-mono text-sm"
                      />
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          navigator.clipboard.writeText(setupData.secret)
                          toast({ title: 'Copied', description: 'Secret key copied to clipboard' })
                        }}
                      >
                        <Copy className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="verification">Verification Code</Label>
                    <Input
                      id="verification"
                      type="text"
                      placeholder="Enter 6-digit code"
                      value={verificationToken}
                      onChange={(e) => setVerificationToken(e.target.value)}
                      maxLength={6}
                      className="text-center text-lg tracking-widest"
                    />
                  </div>

                  <div className="flex gap-2">
                    <Button onClick={handleEnableMFA} disabled={isLoading}>
                      {isLoading ? 'Verifying...' : 'Verify & Enable'}
                    </Button>
                    <Button variant="outline" onClick={() => setSetupData(null)}>
                      Cancel
                    </Button>
                  </div>
                </div>
              )}

              {mfaEnabled && (
                <div className="space-y-4">
                  <div className="p-4 bg-green-50 rounded-lg">
                    <div className="flex items-start gap-3">
                      <Shield className="w-5 h-5 text-green-600 mt-0.5" />
                      <div>
                        <h4 className="font-medium text-green-900">Account Protected</h4>
                        <p className="text-sm text-green-700 mt-1">
                          Your account is protected with two-factor authentication.
                        </p>
                      </div>
                    </div>
                  </div>

                  <Dialog>
                    <DialogTrigger asChild>
                      <Button variant="destructive">
                        Disable Two-Factor Authentication
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                          <AlertTriangle className="w-5 h-5 text-red-500" />
                          Disable Two-Factor Authentication
                        </DialogTitle>
                        <DialogDescription>
                          This will make your account less secure. Enter your MFA token or backup code to confirm.
                        </DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <Label htmlFor="disableToken">MFA Token or Backup Code</Label>
                          <Input
                            id="disableToken"
                            type="text"
                            placeholder="Enter token or backup code"
                            value={disableToken}
                            onChange={(e) => setDisableToken(e.target.value)}
                          />
                        </div>
                        <div className="flex gap-2">
                          <Button
                            variant="destructive"
                            onClick={handleDisableMFA}
                            disabled={isLoading}
                          >
                            {isLoading ? 'Disabling...' : 'Disable MFA'}
                          </Button>
                        </div>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Backup Codes Dialog */}
          <Dialog open={showBackupCodes} onOpenChange={setShowBackupCodes}>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <Key className="w-5 h-5" />
                  Backup Codes
                </DialogTitle>
                <DialogDescription>
                  Save these backup codes in a safe place. You can use them to access your account if you lose your device.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div className="p-4 bg-yellow-50 rounded-lg">
                  <div className="flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 text-yellow-600 mt-0.5" />
                    <p className="text-sm text-yellow-800">
                      Each backup code can only be used once. Store them securely!
                    </p>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-2">
                  {backupCodes.map((code, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-2 bg-gray-50 rounded border font-mono text-sm"
                    >
                      <span>{code}</span>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => copyBackupCode(code, index)}
                        className="h-6 w-6 p-0"
                      >
                        {copiedCodes.includes(index) ? (
                          <Check className="w-3 h-3 text-green-600" />
                        ) : (
                          <Copy className="w-3 h-3" />
                        )}
                      </Button>
                    </div>
                  ))}
                </div>

                <div className="flex gap-2">
                  <Button onClick={copyAllBackupCodes} variant="outline" className="flex-1">
                    <Copy className="w-4 h-4 mr-2" />
                    Copy All
                  </Button>
                  <Button onClick={() => setShowBackupCodes(false)} className="flex-1">
                    I've Saved Them
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>
    </div>
  )
}
