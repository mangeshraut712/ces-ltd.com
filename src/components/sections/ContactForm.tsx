'use client';

import { useState, type ChangeEvent, type FormEvent, type SyntheticEvent } from 'react';

import { useAppTranslation } from '@/hooks/useAppTranslation';
import { companyInfo, globalOffices } from '@/lib/cesData';
import type { IconType } from 'react-icons';
import {
  FaEnvelope,
  FaFacebook,
  FaInstagram,
  FaLink,
  FaLinkedin,
  FaXTwitter,
  FaYoutube,
} from 'react-icons/fa6';

interface ContactFormState {
  name: string;
  email: string;
  company: string;
  region: string;
  message: string;
}

interface ContactFormProps {
  contactForm: ContactFormState;
  setContactForm: React.Dispatch<React.SetStateAction<ContactFormState>>;
  contactStatus: 'idle' | 'submitting' | 'success' | 'edited' | 'error';
  contactError: string | null;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}

type SocialIconConfig = {
  icon: IconType;
  className: string;
};

const socialIconMap: Record<string, SocialIconConfig> = {
  mail: { icon: FaEnvelope, className: 'text-blue-600' },
  email: { icon: FaEnvelope, className: 'text-blue-600' },
  twitter: { icon: FaXTwitter, className: 'text-black' },
  x: { icon: FaXTwitter, className: 'text-black' },
  facebook: { icon: FaFacebook, className: 'text-[#1877F2]' },
  linkedin: { icon: FaLinkedin, className: 'text-[#0A66C2]' },
  instagram: { icon: FaInstagram, className: 'text-[#E1306C]' },
  youtube: { icon: FaYoutube, className: 'text-[#FF0000]' },
};

export default function ContactForm({ contactForm, setContactForm, contactStatus, contactError, onSubmit }: ContactFormProps) {
  const { t } = useAppTranslation();

  // The static export has no contact API. Prepare a draft for the visitor to review.
  const staticSite = process.env.NEXT_PUBLIC_BASE_PATH === '/ces-ltd.com';
  const destinationFor = (region: string) => globalOffices.find(office => office.country === region && office.email)?.email ?? globalOffices[0]?.email ?? "info@ces-ltd.com";
  const [stale, setStale] = useState(false);
  const [draft, setDraft] = useState<{ text: string; href: string; destination: string; manualBody?: string } | null>(null);

  function readInquiry(form: HTMLFormElement) {
    const fields = new FormData(form);
    const region = String(fields.get('region') ?? '');
    const text = [
      fields.get('message'), '', fields.get('name'), fields.get('company'), fields.get('email'), region,
    ].join('\n');
    return { text, destination: destinationFor(region) };
  }

  function checkDraft(event: SyntheticEvent<HTMLElement>) {
    const form = event.currentTarget.closest('form');
    const current = form && readInquiry(form);
    if (current && draft && current.text === draft.text && current.destination === draft.destination && form.checkValidity()) return true;
    event.preventDefault();
    setDraft(null);
    setStale(true);
    return false;
  }

  function prepareDraft(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!event.currentTarget.reportValidity()) return;
    setStale(false);
    const { text, destination } = readInquiry(event.currentTarget);
    const recipient = `mailto:${destination}?subject=CES%20project%20inquiry`;
    // Bound the encoded URL, including multibyte characters. Preserve long drafts for manual copying.
    const limit = 1800;
    if (text.length <= limit) {
      const params = new URLSearchParams({ body: text }).toString().replaceAll('+', '%20');
      const href = `${recipient}&${params}`;
      if (href.length <= limit) {
        setDraft({ text, destination, href });
        return;
      }
    }
    setDraft({ text, destination, href: recipient, manualBody: text });
  }

  // On Pages the browser owns the fields, including silent autofill. Server forms
  // remain controlled so the existing submit handler can clear them on success.
  const fieldValue = (value: string) => staticSite ? { defaultValue: value } : { value };

  const handleContactChange = (field: keyof ContactFormState) => (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setDraft(null);
    setStale(false);
    setContactForm(prev => ({
      ...prev,
      [field]: event.target.value,
    }));
  };

  return (
    <div className="space-y-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-lg">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">
          {t('contact.title', 'Contact Us')}
        </h2>
        <p className="mt-1 text-xs uppercase tracking-[0.3em] text-blue-500">
          {t('contact.subtitle', 'Global Market Operations · 24/7')}
        </p>
        <p className="mt-2 text-sm text-slate-600">
          {t(
            'contact.description',
            'Share your initiative and our regional strategists will architect an engagement plan that blends AI, IoT, Web3, and VR capabilities tailored to your market.',
          )}
        </p>
      </div>

      <form onSubmit={staticSite ? prepareDraft : onSubmit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="contact-name" className="block text-sm font-medium text-slate-700">
              {t('contact.form.nameLabel', 'Full name')}
            </label>
            <input
              id="contact-name"
              required
              name="name" {...fieldValue(contactForm.name)}
              onChange={handleContactChange('name')}
              placeholder={t('contact.form.namePlaceholder', 'Jordan Lee')}
              className="mt-2 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label htmlFor="contact-email" className="block text-sm font-medium text-slate-700">
              {t('contact.form.emailLabel', 'Work email')}
            </label>
            <input
              id="contact-email"
              type="email"
              required
              name="email" {...fieldValue(contactForm.email)}
              onChange={handleContactChange('email')}
              placeholder={t('contact.form.emailPlaceholder', 'you@company.com')}
              className="mt-2 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="contact-company" className="block text-sm font-medium text-slate-700">
              {t('contact.form.companyLabel', 'Company or organization')}
            </label>
            <input
              id="contact-company"
              name="company" {...fieldValue(contactForm.company)}
              onChange={handleContactChange('company')}
              placeholder={t('contact.form.companyPlaceholder', 'CES Partner')}
              className="mt-2 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label htmlFor="contact-region" className="block text-sm font-medium text-slate-700">
              {t('contact.form.regionLabel', 'Region of operation')}
            </label>
            <select
              id="contact-region"
              name="region" {...fieldValue(contactForm.region)}
              onChange={handleContactChange('region')}
              className="mt-2 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {globalOffices.map((office, index) => (
                <option key={`${office.country}-${index}`} value={office.country} className="text-slate-900">
                  {t(`contact.form.regions.${office.country}`, office.country)}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="contact-message" className="block text-sm font-medium text-slate-700">
            {t('contact.form.messageLabel', 'Project goals')}
          </label>
          <textarea
            id="contact-message"
            required
            rows={4}
            name="message" {...fieldValue(contactForm.message)}
            onChange={handleContactChange('message')}
            placeholder={t('contact.form.messagePlaceholder', 'Describe your initiative, timelines, and what success looks like.')}
            className="mt-2 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>


        {staticSite ? (
          <div className="space-y-3">
            <p className="text-sm text-slate-600">
              {t('contact.form.staticNote', 'Review your draft in your email app before sending it to')} {draft?.destination ?? destinationFor(contactForm.region)}.
            </p>
            {stale && <p role="alert">{t('contact.form.stale', 'Your details changed. Review the fields and prepare a new draft.')}</p>}
            {draft ? (
              <div className="space-y-3" aria-live="polite">
                {draft.manualBody && (
                  <label className="block text-sm font-medium text-slate-700">
                    {t('contact.form.longDraft', 'This draft is too long for an email link. Copy the full text below and paste it into your email app.')}
                    <textarea
                      readOnly
                      rows={6}
                      className="mt-2 w-full rounded-md border border-slate-300 p-3"
                      onFocus={event => {
                        if (checkDraft(event)) event.currentTarget.select();
                      }}
                      onCopy={checkDraft}
                      onCut={checkDraft}
                      onContextMenu={checkDraft}
                      onDragStart={checkDraft}
                      value={draft.manualBody}
                    />
                  </label>
                )}
                <a className="inline-flex rounded-md bg-blue-950 px-5 py-3 text-sm font-semibold text-white hover:bg-sky-900"
                  href={draft.href} onClick={checkDraft} onAuxClick={checkDraft} onContextMenu={checkDraft}>
                  {draft.manualBody
                    ? t('contact.form.openApp', 'Open email app')
                    : t('contact.form.staticDraft', 'Open email draft')}
                </a>
              </div>
            ) : (
              <button type="submit" className="rounded-md bg-blue-950 px-5 py-3 text-sm font-semibold text-white hover:bg-sky-900">
                {t('contact.form.prepare', 'Prepare email draft')}
              </button>
            )}
          </div>
        ) : (
          <button
            type="submit"
            disabled={contactStatus === 'submitting'}
            className="inline-flex items-center justify-center rounded-full bg-blue-600 px-6 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 disabled:opacity-70"
          >
            {contactStatus === 'submitting'
              ? t('contact.form.status.sending', 'Sending...')
              : contactStatus === 'success'
                ? t('contact.form.status.success', 'Submitted')
                : t('contact.form.submit', 'Send message')}
          </button>
        )}
        {contactStatus === 'error' && contactError ? (
          <p role="alert" className="text-sm text-red-600">
            {contactError}
          </p>
        ) : null}
        <p className="text-xs text-slate-500">
          {t('contact.form.responseSla', 'Global market strategists typically respond within one business day.')}
        </p>

        {contactStatus === 'edited' && (
          <p role="status" className="text-sm text-slate-700">
            {t('contact.form.previousSuccess', 'Your earlier message was submitted. Your edits have not been sent.')}
          </p>
        )}
        {contactStatus === 'success' && (
          <p className="text-sm text-green-600">
            {t(
              'contact.form.successMessage',
              'Thanks! A regional strategist will reach out within one business day.',
            )}
          </p>
        )}
      </form>

      {companyInfo.socialLinks && (
        <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-700">
          <h3 className="text-sm font-semibold text-slate-900">
            {t('contact.social.title', 'Connect With CES')}
          </h3>
          <ul className="mt-2 space-y-1">
            {companyInfo.socialLinks.map(link => (
              <li key={link.label}>
                <a
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 rounded-md border border-slate-200 px-2 py-1 text-xs transition-colors hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
                >
                  {(() => {
                    const iconKey = link.icon?.toLowerCase() ?? link.label?.toLowerCase();
                    const config = iconKey ? socialIconMap[iconKey] ?? undefined : undefined;
                    const IconComponent = config?.icon ?? FaLink;
                    const iconColorClass = config?.className ?? 'text-blue-500';
                    return <IconComponent className={`h-4 w-4 ${iconColorClass}`} aria-hidden />;
                  })()}
                  <span className="font-medium">
                    {t(
                      `contact.social.links.${link.label}`,
                      link.label === 'Twitter' ? 'X (Twitter)' : link.label,
                    )}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
