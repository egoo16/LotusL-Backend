import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class AppConfigService {
  constructor(private configService: ConfigService) {}

  get isProduction(): boolean {
    return this.configService.get('NODE_ENV') === 'production';
  }

  get frontendUrl(): string {
    return this.configService.get('FRONTEND_URL') || 'http://localhost:3000';
  }

  get port(): number {
    return parseInt(this.configService.get('PORT') || '3001', 10);
  }
}
