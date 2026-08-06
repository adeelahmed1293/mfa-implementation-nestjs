import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';

export class HashUtil {
  static async hashPassword(plain: string): Promise<string> {
    return bcrypt.hash(plain, 12);
  }

  static async comparePassword(plain: string, hashed: string): Promise<boolean> {
    return bcrypt.compare(plain, hashed);
  }

  static async hashOtp(code: string): Promise<string> {
    return bcrypt.hash(code, 10);
  }

  static async compareOtp(plain: string, hashed: string): Promise<boolean> {
    return bcrypt.compare(plain, hashed);
  }

  static generateRandomCode(length: number = 6): string {
    return crypto.randomInt(0, Math.pow(10, length)).toString().padStart(length, '0');
  }

  static generateBackupCode(): string {
    const part1 = crypto.randomBytes(2).toString('hex').toUpperCase();
    const part2 = crypto.randomBytes(2).toString('hex').toUpperCase();
    return `${part1}-${part2}`;
  }
}