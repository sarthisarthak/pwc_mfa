import { authenticator } from 'otplib'
import QRCode from 'qrcode'
import crypto from 'crypto'

export class MFAUtils {
  static generateSecret(): string {
    return authenticator.generateSecret()
  }

  static generateQRCode(email: string, secret: string): Promise<string> {
    const service = 'MERN Auth App'
    const otpauth = authenticator.keyuri(email, service, secret)
    return QRCode.toDataURL(otpauth)
  }

  static verifyToken(token: string, secret: string): boolean {
    try {
      return authenticator.verify({ token, secret })
    } catch (error) {
      return false
    }
  }

  static generateBackupCodes(): string[] {
    const codes: string[] = []
    for (let i = 0; i < 10; i++) {
      codes.push(crypto.randomBytes(4).toString('hex').toUpperCase())
    }
    return codes
  }

  static generateMFASessionToken(): string {
    return crypto.randomBytes(32).toString('hex')
  }
}
