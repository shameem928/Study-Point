import React, { useEffect, useState } from 'react';
import { CheckCircle2, Loader2, Send } from 'lucide-react';
import { submitAdmissionEnquiry, validateEnquiryInput } from '../lib/firebase';
import { SCHOOL_CLASSES, type SchoolClassName } from '../types/school';

export function AdmissionForm({
  preselectedClass,
}: {
  preselectedClass?: SchoolClassName;
}) {
  const [parentName, setParentName] = useState('');
  const [childName, setChildName] = useState('');
  const [childAge, setChildAge] = useState('3');
  const [phone, setPhone] = useState('');
  const [classInterested, setClassInterested] = useState<SchoolClassName>(
    preselectedClass ?? 'Nursery'
  );
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  useEffect(() => {
    if (preselectedClass) {
      setClassInterested(preselectedClass);
    }
  }, [preselectedClass]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const parsedAge = Number(childAge);
    const validationError = validateEnquiryInput({
      parentName,
      childName,
      childAge: parsedAge,
      phone,
      classInterested,
      message,
    });
    if (validationError) {
      setErrorMsg(validationError);
      return;
    }

    setSubmitting(true);
    try {
      const id = await submitAdmissionEnquiry({
        parentName,
        childName,
        childAge: parsedAge,
        phone,
        classInterested,
        message,
      });
      setSubmittedId(id);
      setParentName('');
      setChildName('');
      setChildAge('3');
      setPhone('');
      setMessage('');
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? 'Could not submit your enquiry right now. Please try again or call 6757577456.'
          : 'Submission failed.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedId) {
    return (
      <div className="bg-white border border-sky-200 rounded-2xl p-8 text-center shadow-sm">
        <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-4">
          <CheckCircle2 className="w-8 h-8" />
        </div>
        <h3 className="text-xl font-bold text-slate-900 mb-2">
          Admission Enquiry Received
        </h3>
        <p className="text-sm text-slate-600 max-w-md mx-auto mb-6">
          Thank you for choosing Study Point. Our admissions coordinator will call
          you shortly to schedule a campus visit in Mahipalpur.
        </p>
        <button
          type="button"
          onClick={() => setSubmittedId(null)}
          className="px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold transition-colors"
        >
          Submit Another Enquiry
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white border border-sky-200 rounded-2xl p-6 sm:p-8 shadow-sm space-y-5"
      noValidate
    >
      <div>
        <h3 className="text-xl font-bold text-slate-900">
          Admission Enquiry Form
        </h3>
        <p className="text-sm text-slate-600 mt-1">
          Share your child’s details and preferred class. Admissions are open for
          the upcoming session.
        </p>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700"
        >
          {errorMsg}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="adm-parent-name"
            className="block text-sm font-medium text-slate-700 mb-1.5"
          >
            Parent Name <span className="text-orange-600">*</span>
          </label>
          <input
            id="adm-parent-name"
            type="text"
            required
            maxLength={100}
            value={parentName}
            onChange={(e) => setParentName(e.target.value)}
            placeholder="e.g. Rajesh Kumar"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-sky-50/30 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500"
          />
        </div>

        <div>
          <label
            htmlFor="adm-child-name"
            className="block text-sm font-medium text-slate-700 mb-1.5"
          >
            Child Name <span className="text-orange-600">*</span>
          </label>
          <input
            id="adm-child-name"
            type="text"
            required
            maxLength={100}
            value={childName}
            onChange={(e) => setChildName(e.target.value)}
            placeholder="e.g. Aarav"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-sky-50/30 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label
            htmlFor="adm-child-age"
            className="block text-sm font-medium text-slate-700 mb-1.5"
          >
            Child Age (Years) <span className="text-orange-600">*</span>
          </label>
          <input
            id="adm-child-age"
            type="number"
            required
            min={1}
            max={8}
            step={0.5}
            value={childAge}
            onChange={(e) => setChildAge(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-sky-50/30 text-slate-900 text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500"
          />
        </div>

        <div>
          <label
            htmlFor="adm-phone"
            className="block text-sm font-medium text-slate-700 mb-1.5"
          >
            Phone Number <span className="text-orange-600">*</span>
          </label>
          <input
            id="adm-phone"
            type="tel"
            required
            maxLength={20}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="e.g. 9876543210"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-sky-50/30 text-slate-900 text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500"
          />
        </div>

        <div>
          <label
            htmlFor="adm-class"
            className="block text-sm font-medium text-slate-700 mb-1.5"
          >
            Class Interested In <span className="text-orange-600">*</span>
          </label>
          <select
            id="adm-class"
            value={classInterested}
            onChange={(e) => setClassInterested(e.target.value as SchoolClassName)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-sky-50/30 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500"
          >
            {SCHOOL_CLASSES.map((cls) => (
              <option key={cls} value={cls}>
                {cls}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label
          htmlFor="adm-message"
          className="block text-sm font-medium text-slate-700 mb-1.5"
        >
          Message
        </label>
        <textarea
          id="adm-message"
          rows={3}
          maxLength={1000}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Preferred visit time, transport needs, or any questions for our teachers..."
          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-sky-50/30 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white text-sm font-semibold transition-colors shadow-sm"
      >
        {submitting ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Submitting Enquiry...</span>
          </>
        ) : (
          <>
            <Send className="w-4 h-4" />
            <span>Submit Admission Enquiry</span>
          </>
        )}
      </button>
    </form>
  );
}
