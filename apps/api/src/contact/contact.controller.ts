import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { Throttle, ThrottlerGuard } from '@nestjs/throttler';
import { MessageStatus } from '@prisma/client';
import type { Request } from 'express';
import type { AuthenticatedAdmin } from '../auth/auth.types';
import { CurrentAdmin } from '../auth/decorators/current-admin.decorator';
import { AdminAuthGuard } from '../auth/guards/admin-auth.guard';
import { ContactService } from './contact.service';
import { AdminListMessagesQueryDto, CreateContactMessageDto } from './dto/contact.dto';

@Controller()
export class ContactController {
  constructor(private readonly contactService: ContactService) {}

  @Post('public/contact')
  @HttpCode(HttpStatus.CREATED)
  @UseGuards(ThrottlerGuard)
  @Throttle({ default: { limit: 3, ttl: 60000 } })
  submitMessage(@Body() dto: CreateContactMessageDto, @Req() req: Request) {
    return this.contactService.submitPublicMessage(dto, {
      ipAddress: req.ip ?? null,
      userAgent: req.headers['user-agent'] ?? null,
    });
  }

  @Get('admin/messages')
  @UseGuards(AdminAuthGuard)
  listMessages(@Query() query: AdminListMessagesQueryDto) {
    return this.contactService.listMessages(query);
  }

  @Get('admin/messages/:id')
  @UseGuards(AdminAuthGuard)
  getMessage(@Param('id') id: string) {
    return this.contactService.getMessageById(id);
  }

  @Post('admin/messages/:id/read')
  @UseGuards(AdminAuthGuard)
  markAsRead(@CurrentAdmin() admin: AuthenticatedAdmin, @Param('id') id: string) {
    return this.contactService.updateMessageStatus(admin.id, id, MessageStatus.READ);
  }

  @Post('admin/messages/:id/unread')
  @UseGuards(AdminAuthGuard)
  markAsUnread(@CurrentAdmin() admin: AuthenticatedAdmin, @Param('id') id: string) {
    return this.contactService.updateMessageStatus(admin.id, id, MessageStatus.UNREAD);
  }

  @Post('admin/messages/:id/archive')
  @UseGuards(AdminAuthGuard)
  archiveMessage(@CurrentAdmin() admin: AuthenticatedAdmin, @Param('id') id: string) {
    return this.contactService.updateMessageStatus(admin.id, id, MessageStatus.ARCHIVED);
  }

  @Delete('admin/messages/:id')
  @UseGuards(AdminAuthGuard)
  deleteMessage(@CurrentAdmin() admin: AuthenticatedAdmin, @Param('id') id: string) {
    return this.contactService.deleteMessage(admin.id, id);
  }
}
