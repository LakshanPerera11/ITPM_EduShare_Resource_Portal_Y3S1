import { useState } from 'react';

export default function InquiryForm() {
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="text-xl font-semibold text-slate-900">Ask a question</h2>
      <textarea
        value={message}
        onChange={(event) => {
          setMessage(event.target.value);
          setSent(false);
        }}
        placeholder="Write your inquiry..."
        className="mt-4 min-h-28 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-teal-500"
      />
      {sent && <p className="mt-2 text-sm text-emerald-700">Inquiry saved locally for this demo.</p>}
      <button type="button" onClick={() => setSent(Boolean(message.trim()))} className="mt-3 rounded-xl bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800">
        Send inquiry
      </button>
    </section>
  );
}
