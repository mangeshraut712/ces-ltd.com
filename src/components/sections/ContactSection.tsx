'use client';

import { useRef, useState, type FormEvent } from 'react';

import { globalOffices } from '@/lib/cesData';
import { useAppTranslation } from '@/hooks/useAppTranslation';
import { withBasePath } from '@/lib/basePath';
import ContactForm from './ContactForm';
import GlobalOffices from './GlobalOffices';

interface ContactFormState {
  name: string;
  email: string;
  company: string;
  region: string;
  message: string;
}

type ContactStatus = 'idle' | 'submitting' | 'success' | 'edited' | 'error';

export default function ContactSection() {
  const { t } = useAppTranslation();
  const [contactForm, setContactForm] = useState<ContactFormState>({
    name: '',
    email: '',
    company: '',
    region: globalOffices[0]?.country ?? 'USA',
    message: '',
  });
  const [contactStatus, setContactStatus] = useState<ContactStatus>('idle');
  const [contactError, setContactError] = useState<string | null>(null);

  const pending = useRef<{ latest: ContactFormState } | null>(null);

  const handleContactSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (pending.current) return;
    const request = { latest: contactForm };
    const hasEdits = () => (Object.keys(contactForm) as (keyof ContactFormState)[])
      .some(field => request.latest[field] !== contactForm[field]);
    pending.current = request;
    setContactStatus('submitting');
    setContactError(null);

    try {
      const response = await fetch(withBasePath('/api/contact'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(contactForm),
      });

      if (response.ok) {
        const receipt = await response.json().catch(() => null);
        if (receipt?.success !== true) {
          setContactStatus('error');
          setContactError(t(
            'contact.form.unconfirmed',
            'We could not confirm your submission. Your draft is still here.',
          ));
          return;
        }
        if (hasEdits()) {
          setContactStatus('edited');
          return;
        }
        setContactStatus('success');
        setContactForm({
          name: '',
          email: '',
          company: '',
          region: globalOffices[0]?.country ?? 'USA',
          message: '',
        });
      } else {
        reportFailure('contact.form.submitError');
      }
    } catch {
      reportFailure('contact.form.submitCatch');
    } finally {
      pending.current = null;
    }

    function reportFailure(key: string) {
      setContactStatus('error');
      setContactError(hasEdits()
        ? t('contact.form.previousError', 'The earlier message could not be sent. Your edits are still here.')
        : t(key, 'We could not send your message. Please try again later.'));
    }
  };

  return (
    <section id="contact" className="mt-24">
      <div className="grid gap-10 lg:grid-cols-2">
        <div className="space-y-6">
          <ContactForm
            contactForm={contactForm}
            setContactForm={update => {
              const request = pending.current;
              if (request) {
                request.latest = typeof update === 'function' ? update(request.latest) : update;
                setContactForm(request.latest);
                return;
              }
              setContactStatus('idle');
              setContactError(null);
              setContactForm(update);
            }}
            contactStatus={contactStatus}
            contactError={contactError}
            onSubmit={handleContactSubmit}
          />
        </div>
        <GlobalOffices />
      </div>
    </section>
  );
}
