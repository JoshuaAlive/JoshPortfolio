'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { FormField, Input, Textarea } from '@/components/ui/form-field';
import { getClientApiBaseUrl } from '@/lib/admin-api';

export function ContactForm() {
  const [senderName, setSenderName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [company, setCompany] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null,
  );

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSubmitting(true);
    setFeedback(null);

    try {
      const response = await fetch(`${getClientApiBaseUrl()}/public/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          senderName,
          senderEmail,
          ...(company.trim() ? { company: company.trim() } : {}),
          subject,
          message,
          ...(website ? { website } : {}),
        }),
      });

      const payload = (await response.json()) as { message?: string | string[] };
      if (!response.ok) {
        const errText = Array.isArray(payload.message)
          ? payload.message.join(', ')
          : payload.message ?? 'Unable to send message. Please try again.';
        setFeedback({ type: 'error', text: errText });
        return;
      }

      setSenderName('');
      setSenderEmail('');
      setCompany('');
      setSubject('');
      setMessage('');
      setFeedback({
        type: 'success',
        text:
          typeof payload.message === 'string'
            ? payload.message
            : 'Thank you for reaching out. Your message has been received.',
      });
    } catch {
      setFeedback({
        type: 'error',
        text: 'Network error while sending your message. Please try again shortly.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Send a Message</CardTitle>
        <CardDescription>All fields marked with * are required.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {feedback ? (
            <div
              role="status"
              className={`rounded-xl border px-4 py-3 text-sm ${
                feedback.type === 'success'
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300'
                  : 'border-red-300 bg-red-50 text-red-700 dark:border-red-900 dark:bg-red-950/60 dark:text-red-300'
              }`}
            >
              {feedback.text}
            </div>
          ) : null}

          {/* Honeypot anti-spam field */}
          <div className="sr-only" aria-hidden="true">
            <label htmlFor="contact-website">Website</label>
            <input
              id="contact-website"
              name="website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Your Name" htmlFor="contact-name" required>
              <Input
                id="contact-name"
                name="senderName"
                required
                value={senderName}
                onChange={(e) => setSenderName(e.target.value)}
                placeholder="Jane Doe"
              />
            </FormField>
            <FormField label="Email Address" htmlFor="contact-email" required>
              <Input
                id="contact-email"
                name="senderEmail"
                type="email"
                required
                value={senderEmail}
                onChange={(e) => setSenderEmail(e.target.value)}
                placeholder="jane@company.com"
              />
            </FormField>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Company / Organization" htmlFor="contact-company">
              <Input
                id="contact-company"
                name="company"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="Acme Corp (optional)"
              />
            </FormField>
            <FormField label="Subject" htmlFor="contact-subject" required>
              <Input
                id="contact-subject"
                name="subject"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Software Engineering Opportunity"
              />
            </FormField>
          </div>

          <FormField
            label="Message"
            htmlFor="contact-message"
            required
            hint="Minimum 10 characters."
          >
            <Textarea
              id="contact-message"
              name="message"
              required
              minLength={10}
              rows={5}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Share details about the role, team, or project..."
            />
          </FormField>

          <Button type="submit" variant="primary" size="md" disabled={submitting}>
            {submitting ? 'Sending...' : 'Send Message'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
