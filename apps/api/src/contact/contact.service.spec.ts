import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { MessageStatus } from '@prisma/client';
import { AuditService } from '../audit/audit.service';
import { PrismaService } from '../prisma/prisma.service';
import { ContactEmailService } from './contact-email.service';
import { ContactService } from './contact.service';

describe('ContactService', () => {
  let service: ContactService;
  let prisma: {
    contactMessage: {
      create: jest.Mock;
      count: jest.Mock;
      findMany: jest.Mock;
      findUnique: jest.Mock;
      update: jest.Mock;
      delete: jest.Mock;
    };
  };
  let emailService: { sendOwnerNotification: jest.Mock };
  let audit: { log: jest.Mock };

  beforeEach(async () => {
    prisma = {
      contactMessage: {
        create: jest.fn(),
        count: jest.fn(),
        findMany: jest.fn(),
        findUnique: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
      },
    };
    emailService = {
      sendOwnerNotification: jest.fn().mockResolvedValue(true),
    };
    audit = {
      log: jest.fn().mockResolvedValue(undefined),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ContactService,
        { provide: PrismaService, useValue: prisma },
        { provide: AuditService, useValue: audit },
        { provide: ContactEmailService, useValue: emailService },
      ],
    }).compile();

    service = module.get<ContactService>(ContactService);
  });

  it('saves valid contact message and sends owner notification', async () => {
    prisma.contactMessage.create.mockResolvedValue({
      id: 'msg-1',
      senderName: 'Jane Recruiter',
      senderEmail: 'jane@company.com',
      company: 'Acme Corp',
      subject: 'Senior Engineer Role',
      message: 'We would love to chat about an opening.',
    });

    const result = await service.submitPublicMessage(
      {
        senderName: 'Jane Recruiter',
        senderEmail: 'JANE@company.com',
        company: 'Acme Corp',
        subject: 'Senior Engineer Role',
        message: 'We would love to chat about an opening.',
      },
      { ipAddress: '127.0.0.1' },
    );

    expect(result.submitted).toBe(true);
    expect(prisma.contactMessage.create).toHaveBeenCalledTimes(1);
    expect(emailService.sendOwnerNotification).toHaveBeenCalledWith(
      expect.objectContaining({ messageId: 'msg-1' }),
    );
  });

  it('ignores honeypot spam submissions without saving or emailing', async () => {
    const result = await service.submitPublicMessage(
      {
        senderName: 'Bot',
        senderEmail: 'bot@spam.example',
        subject: 'Spam',
        message: 'Buy cheap links now please click here.',
        website: 'http://spam.example',
      },
      { ipAddress: '127.0.0.1' },
    );

    expect(result.submitted).toBe(true);
    expect(prisma.contactMessage.create).not.toHaveBeenCalled();
    expect(emailService.sendOwnerNotification).not.toHaveBeenCalled();
  });

  it('updates message status and throws NotFoundException if missing', async () => {
    prisma.contactMessage.findUnique.mockResolvedValueOnce(null);
    await expect(
      service.updateMessageStatus('admin-1', 'missing', MessageStatus.READ),
    ).rejects.toThrow(NotFoundException);

    prisma.contactMessage.findUnique.mockResolvedValueOnce({
      id: 'msg-1',
      status: MessageStatus.UNREAD,
      readAt: null,
    });
    prisma.contactMessage.update.mockResolvedValueOnce({
      id: 'msg-1',
      status: MessageStatus.READ,
    });

    const updated = await service.updateMessageStatus('admin-1', 'msg-1', MessageStatus.READ);
    expect(updated.status).toBe(MessageStatus.READ);
    expect(audit.log).toHaveBeenCalledWith(
      expect.objectContaining({ action: 'ADMIN_MESSAGE_STATUS_READ', entityId: 'msg-1' }),
    );
  });
});
