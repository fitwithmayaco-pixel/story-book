import { useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import { Mail, HelpCircle, ShieldCheck, BookOpen } from 'lucide-react';
import { useSEO } from '../lib/seo';
import { supabase } from '../lib/supabase';

export function AboutPage() {
  useSEO({
    title: 'About Us',
    description: 'Learn about StoryNest Books — original digital storybooks for children, teenagers and adults.',
  });

  return (
    <div className="bg-white">
      <div className="bg-navy text-cream py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center space-y-4">
          <BookOpen className="w-10 h-10 text-gold mx-auto" />
          <h1 className="font-serif text-4xl sm:text-5xl font-bold text-white">
            About StoryNest Books
          </h1>
          <p className="text-base sm:text-lg text-cream/85">
            Every Age. Every Imagination. Every Story.
          </p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-14 space-y-8 text-navy/85 leading-relaxed">
        <p className="text-lg">
          StoryNest Books is an independent digital publishing house creating original, heartwarming and unforgettable storybooks for readers of all ages — from three-year-old bedtime listeners to grown-up fiction lovers.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { title: 'Original Storytelling', desc: 'Every title is crafted in-house with care for age-appropriate language, vivid imagery and memorable characters.' },
            { title: 'Universal Formats', desc: 'All books include both beautifully formatted PDFs and reflowable EPUB files for Kindle, Kobo, Apple Books, tablets and phones.' },
            { title: 'Instant Global Delivery', desc: 'Powered by Gumroad so readers anywhere in the world can purchase securely and start reading within seconds.' },
          ].map((c) => (
            <div key={c.title} className="rounded-2xl bg-cream-light p-6 border border-navy/10">
              <h2 className="font-serif text-xl font-bold text-navy mb-2">{c.title}</h2>
              <p className="text-sm text-navy/75">{c.desc}</p>
            </div>
          ))}
        </div>
        <div className="pt-4">
          <Link
            to="/books"
            className="inline-block rounded-xl bg-navy text-cream font-semibold px-6 py-3 text-sm hover:bg-navy-dark transition"
          >
            Explore Our Library →
          </Link>
        </div>
      </div>
    </div>
  );
}

export function ContactPage() {
  useSEO({ title: 'Contact Us', description: 'Get in touch with the StoryNest Books team.' });
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [state, setState] = useState<'idle' | 'sending' | 'ok' | 'err'>('idle');
  const [feedback, setFeedback] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setState('sending');
    if (!supabase) {
      setState('ok');
      setFeedback('Message received! (Demo mode)');
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
      return;
    }
    const { error } = await supabase.rpc('submit_contact_message', {
      p_name: name,
      p_email: email,
      p_subject: subject,
      p_message: message,
    });
    if (error) {
      setState('err');
      setFeedback(error.message);
    } else {
      setState('ok');
      setFeedback('Thank you for reaching out! We will reply within 1–2 business days.');
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
    }
  };

  return (
    <div className="bg-cream-light/50 py-14">
      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-10">
          <Mail className="w-10 h-10 text-lavender-dark mx-auto mb-3" />
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-navy">
            Contact Us
          </h1>
          <p className="text-sm text-navy/70 mt-2">
            Questions about an order, format compatibility or collaborations? Send us a note.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white rounded-3xl p-6 sm:p-8 border border-navy/10 shadow-sm space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-navy/75 mb-1.5">Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-navy/15 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy/75 mb-1.5">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-navy/15 px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-navy/75 mb-1.5">Subject</label>
            <input
              type="text"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full rounded-xl border border-navy/15 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-navy/75 mb-1.5">Message</label>
            <textarea
              rows={5}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full rounded-xl border border-navy/15 px-3.5 py-2.5 text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={state === 'sending'}
            className="w-full rounded-xl bg-navy hover:bg-navy-dark text-cream font-semibold py-3 text-sm transition cursor-pointer"
          >
            {state === 'sending' ? 'Sending...' : 'Send Message'}
          </button>
          {feedback && (
            <p className={`text-sm ${state === 'err' ? 'text-rose-600' : 'text-emerald-700'}`}>
              {feedback}
            </p>
          )}
        </form>
      </div>
    </div>
  );
}

export function FaqPage() {
  useSEO({ title: 'Frequently Asked Questions', description: 'Answers about StoryNest PDF & EPUB downloads and Gumroad checkout.' });

  const faqs = [
    {
      q: 'What file formats do I receive?',
      a: 'Every StoryNest book includes both a high-resolution PDF (ideal for tablets, laptops and printing) and a reflowable EPUB (ideal for Kindle, Kobo, Apple Books and mobile e-reader apps).',
    },
    {
      q: 'How does checkout and delivery work?',
      a: 'Clicking "Buy Now" redirects you to our official Gumroad product page. Once your payment is confirmed, Gumroad immediately delivers your download links by email and on-screen.',
    },
    {
      q: 'Can I preview a book before buying?',
      a: 'Yes! Click the eye icon on any book card or "Preview Sample Pages" on the book page to read sample pages before purchasing.',
    },
    {
      q: 'Do you offer free books?',
      a: 'Yes! Visit our Free Books collection to download sample full-length stories at $0.',
    },
    {
      q: 'Can I read on Kindle?',
      a: 'Yes — simply send the included EPUB file to your Kindle email address or use Amazon’s Send to Kindle tool.',
    },
  ];

  return (
    <div className="bg-cream-light/50 py-14">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 space-y-6">
        <div className="text-center mb-8">
          <HelpCircle className="w-10 h-10 text-lavender-dark mx-auto mb-3" />
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-navy">
            Frequently Asked Questions
          </h1>
        </div>
        {faqs.map((item) => (
          <div key={item.q} className="bg-white rounded-2xl p-6 border border-navy/10">
            <h2 className="font-serif text-lg font-bold text-navy">{item.q}</h2>
            <p className="text-sm text-navy/75 mt-2 leading-relaxed">{item.a}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function LegalPage({ kind }: { kind: 'privacy' | 'terms' | 'refund' }) {
  const map = {
    privacy: {
      title: 'Privacy Policy',
      updated: 'December 2026',
      sections: [
        ['Information We Collect', 'When you create an account, subscribe to our newsletter or send a contact message, we store your name, email address and reading preferences securely in our database.'],
        ['Payment Processing', 'All purchases are processed by Gumroad. StoryNest Books does not store your credit card or banking details.'],
        ['Your Rights', 'You may update your account details, unsubscribe from emails or request deletion of your personal data at any time via hello@storynestbooks.com.'],
      ],
    },
    terms: {
      title: 'Terms & Conditions',
      updated: 'December 2026',
      sections: [
        ['Digital Licence', 'All ebooks purchased or downloaded from StoryNest Books are licensed for personal, non-commercial reading by you and your household.'],
        ['Copyright', 'All stories, illustrations, covers and text are copyright StoryNest Books. Redistribution, resale or public uploading of full files is prohibited.'],
        ['Pricing & Promotions', 'Prices and Gumroad promo codes may change at any time without prior notice.'],
      ],
    },
    refund: {
      title: 'Digital Product Refund Policy',
      updated: 'December 2026',
      sections: [
        ['Digital Goods', 'Because our products are instant digital downloads (PDF & EPUB), all sales are generally final once files have been accessed.'],
        ['Exceptions', 'If you experience a corrupted file, accidental duplicate purchase or technical issue, contact us within 14 days with your Gumroad receipt and we will make it right.'],
      ],
    },
  }[kind];

  useSEO({ title: map.title });

  return (
    <div className="bg-white py-14">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 space-y-6">
        <div className="border-b border-navy/10 pb-6">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-lavender-dark uppercase tracking-wider mb-2">
            <ShieldCheck className="w-4 h-4" /> Legal
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-navy">
            {map.title}
          </h1>
          <p className="text-xs text-navy/55 mt-1">Last updated: {map.updated}</p>
        </div>

        {map.sections.map(([heading, body]) => (
          <section key={heading} className="space-y-2">
            <h2 className="font-serif text-xl font-bold text-navy">{heading}</h2>
            <p className="text-sm sm:text-base text-navy/80 leading-relaxed">{body}</p>
          </section>
        ))}
      </div>
    </div>
  );
}
