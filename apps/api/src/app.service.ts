import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getApiInfo(): { name: string; status: string } {
    return {
      name: 'Joshua Developer Portfolio API',
      status: 'running',
    };
  }
}
