import type { Metadata } from 'next';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { FormField, Input, Textarea } from '@/components/ui/form-field';

export const metadata: Metadata = {
  title: 'Contact',
  description: 'Get in touch with Joshua Omotosho regarding software engineering opportunities.',
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Contact</h1>
      <p className="mt-3 text-base text-muted">
        Have a role, project, or question in mind? Send a message below. (Form submission and email
        notifications will be wired in Iteration 10.)
      </p>

      <Card className="mt-8">
        <CardHeader>
          <CardTitle>Send a Message</CardTitle>
          <CardDescription>All fields marked with * are required.</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label="Name" htmlFor="contact-name" required>
                <Input id="contact-name" name="name" placeholder="Jane Doe" disabled />
              </FormField>
              <FormField label="Email" htmlFor="contact-email" required>
                <Input
                  id="contact-email"
                  name="email"
                  type="email"
                  placeholder="jane@company.com"
                  disabled
                />
              </FormField>
            </div>
            <FormField label="Subject" htmlFor="contact-subject" required>
              <Input
                id="contact-subject"
                name="subject"
                placeholder="Software Engineering Opportunity"
                disabled
              />
            </FormField>
            <FormField label="Message" htmlFor="contact-message" required>
              <Textarea
                id="contact-message"
                name="message"
                placeholder="Share details about the role or project..."
                disabled
              />
            </FormField>
            <Button type="button" disabled>
              Sending enabled in Iteration 10
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
