import type { Metadata } from 'next';
import { ContactForm } from '@/components/portfolio/contact-form';

export const metadata: Metadata = {
  title: 'Contact',
  description: 'Get in touch with Joshua Omotosho regarding software engineering opportunities.',
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-8 px-4 py-12 sm:px-6 lg:px-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Contact</h1>
        <p className="mt-3 text-base text-muted">
          Have a software engineering role, collaboration, or technical inquiry in mind? Send a
          direct message below.
        </p>
      </div>

      <ContactForm />
    </div>
  );
}
