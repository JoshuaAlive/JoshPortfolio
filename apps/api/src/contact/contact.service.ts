import { Injectable, NotFoundException } from '@nestjs/common';
import { MessageStatus, Prisma } from '@prisma/client';
import { AuditService } from '../audit/audit.service';
import { hashToken } from '../common/crypto.util';
import { PrismaService } from '../prisma/prisma.service';
import { ContactEmailService } from './contact-email.service';
import { AdminListMessagesQueryDto, CreateContactMessageDto } from './dto/contact.dto';

@Injectable()
export class ContactService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
    private readonly emailService: ContactEmailService,
  ) {}

  async submitPublicMessage(
    dto: CreateContactMessageDto,
    context: { ipAddress?: string | null; userAgent?: string | null },
  ): Promise<{ submitted: true; message: string }> {
    // Honeypot check: silently accept bots without persisting or emailing
    if (dto.website && dto.website.trim().length > 0) {
      return {
        submitted: true,
        message: 'Thank you for reaching out. Your message has been received.',
      };
    }

    const saved = await this.prisma.contactMessage.create({
      data: {
        senderName: dto.senderName.trim(),
        senderEmail: dto.senderEmail.trim().toLowerCase(),
        company: dto.company?.trim() || null,
        subject: dto.subject.trim(),
        message: dto.message.trim(),
        status: MessageStatus.UNREAD,
        ipHash: context.ipAddress ? hashToken(context.ipAddress) : null,
        userAgent: context.userAgent?.slice(0, 240) ?? null,
      },
    });

    await this.emailService.sendOwnerNotification({
      messageId: saved.id,
      senderName: saved.senderName,
      senderEmail: saved.senderEmail,
      company: saved.company,
      subject: saved.subject,
      message: saved.message,
    });

    return {
      submitted: true,
      message: 'Thank you for reaching out. Your message has been received.',
    };
  }

  async listMessages(query: AdminListMessagesQueryDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 15;
    const skip = (page - 1) * limit;
    const search = query.search?.trim();

    const where: Prisma.ContactMessageWhereInput = {
      ...(query.status ? { status: query.status } : {}),
      ...(search
        ? {
            OR: [
              { senderName: { contains: search, mode: 'insensitive' } },
              { senderEmail: { contains: search, mode: 'insensitive' } },
              { subject: { contains: search, mode: 'insensitive' } },
              { company: { contains: search, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    const [total, unreadCount, items] = await Promise.all([
      this.prisma.contactMessage.count({ where }),
      this.prisma.contactMessage.count({ where: { status: MessageStatus.UNREAD } }),
      this.prisma.contactMessage.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
    ]);

    return {
      items,
      unreadCount,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    };
  }

  async getMessageById(id: string) {
    const message = await this.prisma.contactMessage.findUnique({ where: { id } });
    if (!message) {
      throw new NotFoundException('Contact message not found');
    }
    return message;
  }

  async updateMessageStatus(adminId: string, id: string, status: MessageStatus) {
    const existing = await this.prisma.contactMessage.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Contact message not found');
    }

    const now = new Date();
    const updated = await this.prisma.contactMessage.update({
      where: { id },
      data: {
        status,
        readAt: status === MessageStatus.READ ? (existing.readAt ?? now) : status === MessageStatus.UNREAD ? null : existing.readAt,
        archivedAt: status === MessageStatus.ARCHIVED ? now : null,
      },
    });

    await this.audit.log({
      adminId,
      action: `ADMIN_MESSAGE_STATUS_${status}`,
      entityType: 'ContactMessage',
      entityId: id,
    });

    return updated;
  }

  async deleteMessage(adminId: string, id: string): Promise<{ deleted: true }> {
    const existing = await this.prisma.contactMessage.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Contact message not found');
    }

    await this.prisma.contactMessage.delete({ where: { id } });
    await this.audit.log({
      adminId,
      action: 'ADMIN_MESSAGE_DELETED',
      entityType: 'ContactMessage',
      entityId: id,
    });

    return { deleted: true };
  }
}
