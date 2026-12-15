import { Module } from '@nestjs/common';
import { ContactEmailService } from './contact-email.service';
import { ContactController } from './contact.controller';
import { ContactService } from './contact.service';

@Module({
  controllers: [ContactController],
  providers: [ContactService, ContactEmailService],
  exports: [ContactService],
})
export class ContactModule {}
