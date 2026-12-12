import React, { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Loader2,
  MapPin,
  MessageCircle,
  Phone,
  Send,
} from 'lucide-react';
import { SCHOOL_INFO } from '../data/schoolContent';
import { submitContactMessage, validateContactInput } from '../lib/firebase';
import { SchoolLocationMap } from './SchoolLocationMap';

export function ContactSection() {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const validationError = validateContactInput({ name, phone, message });
    if (validationError) {
      setErrorMsg(validationError);
      return;
    }

    setSubmitting(true);
    try {
      await submitContactMessage({ name, phone, message });
      setSent(true);
      setName('');
      setPhone('');
      setMessage('');
    } catch {
      setErrorMsg(
        'Unable to send your message right now. Please call 6757577456 or reach us on WhatsApp.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="contact" className="py-16 sm:py-24 bg-sky-50/70 border-t border-sky-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-12">
          <p className="text-sm font-semibold text-sky-700 mb-2">
            Visit & Connect
          </p>
          <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight text-balance">
            Contact Study Point in Mahipalpur
          </h2>
          <p className="text-slate-600 mt-3 text-base">
            Have questions about fees, timings, or campus safety? Send us a
            quick note, chat on WhatsApp, or visit us directly.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Contact Details + Contact Form */}
          <div className="lg:col-span-6 space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-white border border-sky-200 rounded-2xl p-5">
                <div className="w-10 h-10 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center mb-3">
                  <Phone className="w-5 h-5" />
                </div>
                <p className="text-xs font-medium text-slate-500">Phone Number</p>
                <a
                  href={`tel:${SCHOOL_INFO.phone}`}
                  className="text-lg font-bold text-slate-900 hover:text-sky-700 transition-colors tabular-nums block mt-0.5"
                >
                  {SCHOOL_INFO.phone}
                </a>
                <p className="text-xs text-slate-500 mt-1 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-amber-500" />
                  <span>{SCHOOL_INFO.timings}</span>
                </p>
              </div>

              <div className="bg-white border border-sky-200 rounded-2xl p-5">
                <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center mb-3">
                  <MapPin className="w-5 h-5" />
                </div>
                <p className="text-xs font-medium text-slate-500">Campus Address</p>
                <p className="text-sm font-semibold text-slate-900 mt-0.5 leading-snug">
                  {SCHOOL_INFO.address}
                </p>
              </div>
            </div>

            <a
              href={SCHOOL_INFO.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition-colors shadow-sm"
            >
              <MessageCircle className="w-5 h-5" />
              <span>WhatsApp Enquiry ({SCHOOL_INFO.phone})</span>
            </a>

            <div className="bg-white border border-sky-200 rounded-2xl p-6 shadow-sm">
              {sent ? (
                <div className="py-6 text-center space-y-3">
                  <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
                  <h3 className="text-lg font-bold text-slate-900">
                    Message Sent Successfully
                  </h3>
                  <p className="text-sm text-slate-600">
                    Thank you for reaching out. Our school office will respond
                    shortly.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSent(false)}
                    className="px-4 py-2 rounded-xl bg-sky-600 text-white text-sm font-semibold hover:bg-sky-700 transition-colors"
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                  <h3 className="text-lg font-bold text-slate-900">
                    Contact Enquiry Form
                  </h3>
                  {errorMsg && (
                    <div
                      role="alert"
                      className="p-3 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700"
                    >
                      {errorMsg}
                    </div>
                  )}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="contact-name"
                        className="block text-sm font-medium text-slate-700 mb-1.5"
                      >
                        Your Name <span className="text-orange-600">*</span>
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        required
                        maxLength={100}
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Parent or guardian name"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-sky-50/30 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="contact-phone"
                        className="block text-sm font-medium text-slate-700 mb-1.5"
                      >
                        Phone Number <span className="text-orange-600">*</span>
                      </label>
                      <input
                        id="contact-phone"
                        type="tel"
                        required
                        maxLength={20}
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="e.g. 9876543210"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-sky-50/30 text-sm text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-sky-500"
                      />
                    </div>
                  </div>
                  <div>
                    <label
                      htmlFor="contact-message"
                      className="block text-sm font-medium text-slate-700 mb-1.5"
                    >
                      Message <span className="text-orange-600">*</span>
                    </label>
                    <textarea
                      id="contact-message"
                      rows={3}
                      required
                      maxLength={1000}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="How can we help your family?"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-sky-50/30 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 disabled:opacity-60 text-white text-sm font-semibold transition-colors"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Sending...</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        <span>Send Message</span>
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>

          {/* Right Column: Google Map */}
          <div className="lg:col-span-6">
            <div className="bg-white border border-sky-200 rounded-2xl p-4 sm:p-5 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-base font-bold text-slate-900">
                  Find Us on Google Maps
                </h3>
                <span className="text-xs font-medium text-sky-700">
                  Mahipalpur, New Delhi
                </span>
              </div>
              <SchoolLocationMap />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
