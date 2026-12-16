import React, { useEffect, useRef, useState } from 'react';
import { Zap, Quote } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const GSI_SRC = 'https://accounts.google.com/gsi/client';

const STEPS = [
  { n: '01', title: 'Gmail', text: 'One address. No password to remember.' },
  { n: '02', title: 'Library', text: 'Your files stay in one quiet place.' },
  { n: '03', title: 'Answer', text: 'Every reply points back to the page.' },
];

function ReadingPreview() {
  return (
    <div className="relative mt-10 h-[280px] max-w-lg" aria-hidden="true">
      <div className="paper-b absolute left-8 top-8 w-[78%] rounded-2xl border border-line bg-white/70 p-5 shadow-sm">
        <p className="text-[11px] uppercase tracking-[0.16em] text-ink3">Comparison</p>
        <p className="mt-2 font-display text-[20px] leading-tight text-ink/80">Two proposals. One difference that matters.</p>
      </div>
      <div className="paper-a absolute right-0 top-0 w-[86%] rounded-[24px] border border-white bg-white p-5 shadow-[0_24px_60px_rgba(26,24,37,0.12)]">
        <div className="flex items-center justify-between gap-3">
          <p className="text-[11px] uppercase tracking-[0.16em] text-accent">Cited answer</p>
          <span className="rounded-full bg-accent/10 px-2 py-0.5 text-[10px] font-medium text-accent">Preview</span>
        </div>
        <p className="mt-3 font-display text-[26px] leading-[1.05] tracking-tight">
          Kinetic energy is the energy a body has because it is moving.
        </p>
        <div className="mt-4 flex items-start gap-2 rounded-xl bg-[#f7f3ea] px-3 py-2.5">
          <Quote size={14} className="mt-0.5 shrink-0 text-accent" />
          <p className="text-[12px] leading-relaxed text-ink2">
            Energy and Power Basics · page 4
            <span className="mt-0.5 block text-ink">“Possessed by a body due to its motion.”</span>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function SignIn() {
  const { clientId, signInWithGoogle } = useAuth();
  const signupRef = useRef(null);
  const signinRef = useRef(null);
  const modeRef = useRef('signin');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!clientId) return undefined;
    let cancelled = false;

    const render = () => {
      if (cancelled || !window.google?.accounts?.id || !signupRef.current || !signinRef.current) return;
      window.google.accounts.id.initialize({
        client_id: clientId,
        auto_select: false,
        cancel_on_tap_outside: true,
        callback: (response) => {
          const result = signInWithGoogle(response?.credential, modeRef.current);
          setError(result.ok ? '' : result.error);
        },
      });
      const width = Math.max(240, Math.min(360, signupRef.current.clientWidth || 300));
      const button = {
        type: 'standard',
        theme: 'outline',
        size: 'large',
        shape: 'pill',
        width,
        logo_alignment: 'left',
      };
      signupRef.current.innerHTML = '';
      signinRef.current.innerHTML = '';
      window.google.accounts.id.renderButton(signupRef.current, {
        ...button,
        text: 'signup_with',
        click_listener: () => { modeRef.current = 'signup'; },
      });
      window.google.accounts.id.renderButton(signinRef.current, {
        ...button,
        text: 'signin_with',
        click_listener: () => { modeRef.current = 'signin'; },
      });
    };

    const existing = document.querySelector(`script[src="${GSI_SRC}"]`);
    if (window.google?.accounts?.id) requestAnimationFrame(render);
    else if (existing) existing.addEventListener('load', render);
    else {
      const script = document.createElement('script');
      script.src = GSI_SRC;
      script.async = true;
      script.onload = render;
      script.onerror = () => {
        if (!cancelled) setError('Could not load Google sign-in. Check your connection and try again.');
      };
      document.head.appendChild(script);
    }

    return () => {
      cancelled = true;
      existing?.removeEventListener('load', render);
    };
  }, [clientId, signInWithGoogle]);

  return (
    <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-6xl flex-col px-5 py-6 md:px-8 md:py-8">
      <header className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-2xl bg-accent flex items-center justify-center shadow-[0_8px_20px_rgba(108,92,231,0.35)]">
            <Zap size={16} className="text-white" fill="white" />
          </div>
          <div>
            <p className="font-display text-[18px] leading-none">DocPilot</p>
            <p className="mt-1 text-[11px] uppercase tracking-[0.16em] text-ink3">Document intelligence</p>
          </div>
        </div>
        <p className="hidden sm:block rounded-full border border-line bg-white/70 px-3 py-1 text-[12px] text-ink2">
          Gmail accounts only
        </p>
      </header>

      <div className="grid flex-1 items-center gap-10 py-8 lg:grid-cols-[1.15fr_0.85fr] lg:gap-14">
        <div className="min-w-0">
          <p className="text-[11px] uppercase tracking-[0.2em] text-accent">A reading room for your files</p>
          <h1 className="mt-4 max-w-xl font-display text-[46px] leading-[0.95] tracking-tight md:text-[64px]">
            Ask the page.
            <span className="block italic text-ink/80">Keep the citation.</span>
          </h1>
          <p className="mt-5 max-w-md text-[15px] leading-relaxed text-ink2">
            Upload a report, a policy, or a proposal. DocPilot answers from the text and shows the line it used.
          </p>
          <ReadingPreview />
        </div>

        <div className="min-w-0 lg:justify-self-end lg:w-full lg:max-w-[400px]">
          <div className="rounded-[28px] border border-white/80 bg-white/85 p-6 shadow-[0_30px_80px_rgba(26,24,37,0.1)] backdrop-blur-md md:p-7">
            <p className="text-[11px] uppercase tracking-[0.18em] text-ink3">Your account</p>
            <h2 className="mt-2 font-display text-[32px] leading-none tracking-tight">Enter with Gmail</h2>
            <p className="mt-3 text-[13px] leading-relaxed text-ink2">
              New here? Sign up opens your library. Been here? Sign in returns you to the same one.
            </p>

            {clientId ? (
              <div className="mt-6 space-y-5">
                <div>
                  <p className="mb-2 text-[12px] font-medium">Create an account</p>
                  <div ref={signupRef} className="min-h-[44px] w-full overflow-hidden rounded-full" />
                </div>
                <div className="flex items-center gap-3 text-[11px] uppercase tracking-[0.16em] text-ink3">
                  <span className="h-px flex-1 bg-line" />
                  or return
                  <span className="h-px flex-1 bg-line" />
                </div>
                <div>
                  <p className="mb-2 text-[12px] font-medium">Welcome back</p>
                  <div ref={signinRef} className="min-h-[44px] w-full overflow-hidden rounded-full" />
                </div>
              </div>
            ) : (
              <p className="mt-6 text-[13px] text-ink2">Add a Google client id before Gmail sign-up and sign-in can open.</p>
            )}

            {error && (
              <p className="mt-4 rounded-xl border border-danger/30 bg-danger/5 px-3 py-2 text-[12px] text-danger">{error}</p>
            )}
          </div>

          <ol className="mt-4 grid grid-cols-3 gap-2">
            {STEPS.map((step) => (
              <li key={step.n} className="rounded-2xl border border-line/80 bg-white/50 px-3 py-3">
                <p className="font-display text-[18px] text-accent">{step.n}</p>
                <p className="mt-1 text-[12px] font-semibold">{step.title}</p>
                <p className="mt-0.5 text-[11px] leading-snug text-ink2">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
