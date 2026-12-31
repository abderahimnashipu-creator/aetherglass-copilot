'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  Activity,
  ArrowUpRight,
  Camera,
  CheckCircle2,
  Code2,
  Cpu,
  CreditCard,
  Globe,
  Layers,
  MessageSquare,
  Mic,
  MicOff,
  PhoneOff,
  Play,
  Send,
  ShieldCheck,
  Sparkles,
  Video,
  VideoOff,
  Volume2,
  VolumeX,
} from 'lucide-react';

type Lang = 'en' | 'ar';
type SceneKey = 'studio' | 'obsidian' | 'riyadh' | 'arctic';
type GlassStyle = 'crystal' | 'frosted';
type ActiveView = 'chat' | 'webrtc';

interface ChatMessage {
  id: string;
  sender: 'ai' | 'user';
  text: string;
  timestamp: string;
  actionCard?: {
    title: string;
    subtitle: string;
    amount: string;
    gateway: string;
    paid: boolean;
  };
  videoInvite?: {
    roomCode: string;
    timeSlot: string;
  };
}

interface TourStep {
  targetId: string;
  title: Record<Lang, string>;
  script: Record<Lang, string>;
}

const SCENES: Record<
  SceneKey,
  {
    labelEn: string;
    labelAr: string;
    bgStyle: string;
    orbA: string;
    orbB: string;
  }
> = {
  studio: {
    labelEn: 'Studio Desk',
    labelAr: 'استوديو',
    bgStyle: 'radial-gradient(circle at 25% 20%, #5c3d24 0%, #241a14 52%, #0d0a09 100%)',
    orbA: 'bg-amber-400/45',
    orbB: 'bg-orange-500/35',
  },
  obsidian: {
    labelEn: 'Prism',
    labelAr: 'منشور',
    bgStyle: 'radial-gradient(circle at 75% 15%, #1d4ed8 0%, #0f172a 55%, #050811 100%)',
    orbA: 'bg-cyan-400/45',
    orbB: 'bg-indigo-500/40',
  },
  riyadh: {
    labelEn: 'Riyadh Dusk',
    labelAr: 'الرياض',
    bgStyle: 'radial-gradient(circle at 30% 80%, #701a75 0%, #231136 50%, #0a0612 100%)',
    orbA: 'bg-fuchsia-400/40',
    orbB: 'bg-amber-400/35',
  },
  arctic: {
    labelEn: 'Arctic',
    labelAr: 'قطبي',
    bgStyle: 'radial-gradient(circle at 60% 25%, #0f766e 0%, #0d2b30 55%, #061013 100%)',
    orbA: 'bg-teal-300/40',
    orbB: 'bg-sky-400/35',
  },
};

const TOUR_STEPS: TourStep[] = [
  {
    targetId: 'ag-optics',
    title: {
      en: 'Spatial Clear & Frosted Glass Optics',
      ar: 'الزجاج الشفاف والضبابي',
    },
    script: {
      en: 'Welcome to AetherGlass Copilot by Salam Digital Studio. Use the top bar to switch between Clear transparent glass and Frosted mode.',
      ar: 'مرحباً بكم في أثير جلاس من تطوير سلام ديجيتال ستوديو. استخدم الأزرار بالأعلى للتبديل بين الزجاج الشفاف والضبابي.',
    },
  },
  {
    targetId: 'ag-header',
    title: {
      en: 'Instant Bilingual RTL & Audio Controls',
      ar: 'التبديل الفوري بين العربية والإنجليزية',
    },
    script: {
      en: 'Tap Arabic at the top right to flip the entire workspace right-to-left, or toggle voice narration anytime.',
      ar: 'اضغط على زر اللغة في الأعلى للتبديل الفوري بين العربية والإنجليزية مع دعم كامل للاتجاه من اليمين إلى اليسار.',
    },
  },
  {
    targetId: 'ag-webrtc',
    title: {
      en: 'Encrypted Live WebRTC Video Room',
      ar: 'غرفة الفيديو المباشرة WebRTC',
    },
    script: {
      en: 'Switch to Live WebRTC Room to test real-time encrypted video consultations directly inside the workspace.',
      ar: 'انتقل إلى غرفة الفيديو المباشرة لبدء مكالمات استشارية مشفرة بالكامل داخل المتصفح.',
    },
  },
  {
    targetId: 'ag-checkout',
    title: {
      en: 'AI Concierge & Live Webhook Settlement',
      ar: 'المساعد الذكي وتسوية المدفوعات',
    },
    script: {
      en: 'Generate instant Stripe or PayTabs payment cards and inspect live webhook payloads in the right-hand telemetry panel.',
      ar: 'أنشئ بطاقات دفع فورية عبر سترايب أو بيتابس وراقب سجلات التسوية الحية في لوحة النظام.',
    },
  },
];

const INITIAL_MESSAGES: Record<Lang, ChatMessage[]> = {
  en: [
    {
      id: 'm1',
      sender: 'ai',
      text: 'AetherGlass Copilot ready. Tap "Guided Voice Tour" below for a walkthrough, or test instant checkout and live WebRTC video.',
      timestamp: 'Just now',
    },
  ],
  ar: [
    {
      id: 'm1',
      sender: 'ai',
      text: 'مساعد أثير جلاس الذكي جاهز. اضغط على "جولة صوتية تفاعلية" بالأسفل لسماع الشرح، أو جرّب الدفع الفوري وغرفة الفيديو.',
      timestamp: 'الآن',
    },
  ],
};

const SPEECH_LOCALE: Record<Lang, string> = {
  en: 'en-US',
  ar: 'ar-SA',
};

function pickNaturalVoice(voices: SpeechSynthesisVoice[], lang: Lang): SpeechSynthesisVoice | null {
  const prefix = lang.toLowerCase();
  const matching = voices.filter((v) => v.lang.toLowerCase().startsWith(prefix));
  if (matching.length === 0) return null;

  const preferredKeywords = ['natural', 'online', 'neural', 'google', 'premium', 'enhanced', 'siri'];
  for (const kw of preferredKeywords) {
    const found = matching.find((v) => v.name.toLowerCase().includes(kw));
    if (found) return found;
  }
  return matching[0];
}

function FireworksCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    interface Particle {
      x: number;
      y: number;
      vx: number;
      vy: number;
      alpha: number;
      color: string;
      size: number;
    }

    const particles: Particle[] = [];
    const colors = ['#38bdf8', '#fbbf24', '#34d399', '#f472b6', '#a78bfa', '#ffffff'];

    const spawnBurst = (cx: number, cy: number) => {
      const color = colors[Math.floor(Math.random() * colors.length)];
      const count = 34;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.2;
        const speed = 1.6 + Math.random() * 3.2;
        particles.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          color,
          size: 1.8 + Math.random() * 1.6,
        });
      }
    };

    spawnBurst(width * 0.22, height * 0.25);
    spawnBurst(width * 0.78, height * 0.22);

    const burstTimer = setInterval(() => {
      const rx = width * (0.15 + Math.random() * 0.7);
      const ry = height * (0.14 + Math.random() * 0.45);
      spawnBurst(rx, ry);
    }, 1600);

    let rafId: number;
    const render = () => {
      ctx.clearRect(0, 0, width, height);

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.035;
        p.vx *= 0.985;
        p.vy *= 0.985;
        p.alpha -= 0.014;

        if (p.alpha <= 0) {
          particles.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.shadowBlur = 10;
        ctx.shadowColor = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      clearInterval(burstTimer);
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return <canvas ref={canvasRef} className="pointer-events-none fixed inset-0 z-[1]" />;
}

export default function AetherGlassCopilotPage() {
  const [lang, setLang] = useState<Lang>('en');
  const [scene, setScene] = useState<SceneKey>('studio');
  const [glassStyle, setGlassStyle] = useState<GlassStyle>('crystal');
  const [activeView, setActiveView] = useState<ActiveView>('chat');
  const [xrayMode, setXrayMode] = useState<boolean>(false);

  // Tour state & refs
  const [tourActive, setTourActive] = useState<boolean>(false);
  const [tourIndex, setTourIndex] = useState<number>(0);
  const [muted, setMuted] = useState<boolean>(false);
  const tourRunningRef = useRef<boolean>(false);
  const mutedRef = useRef<boolean>(false);

  const [listening, setListening] = useState<boolean>(false);
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_MESSAGES.en);
  const [input, setInput] = useState<string>('');
  const [isTyping, setIsTyping] = useState<boolean>(false);
  const [settledCount, setSettledCount] = useState<number>(1);

  const [lastEventJson, setLastEventJson] = useState<string>(
    '{"event":"system.ready","rls":"enforced","edge_ms":18}'
  );

  // WebRTC Room state
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [camActive, setCamActive] = useState<boolean>(false);
  const [camError, setCamError] = useState<string | null>(null);
  const [micMuted, setMicMuted] = useState<boolean>(false);
  const [camOff, setCamOff] = useState<boolean>(false);
  const [callSeconds, setCallSeconds] = useState<number>(0);

  // Smooth specular glint coordinates
  const chassisRef = useRef<HTMLDivElement | null>(null);
  const [glint, setGlint] = useState({ gx: 35, gy: 20 });

  // Live FPS telemetry
  const [fps, setFps] = useState<number>(60);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  const isAr = lang === 'ar';
  const activeStep = tourActive ? TOUR_STEPS[tourIndex] : null;

  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.getVoices();
    }
    return () => {
      stopTour();
      stopCamera();
    };
  }, []);

  function stopTour() {
    tourRunningRef.current = false;
    setTourActive(false);
    setTourIndex(0);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }

  function toggleMute() {
    const nextMuted = !muted;
    setMuted(nextMuted);
    mutedRef.current = nextMuted;
    if (nextMuted && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    } else if (!nextMuted && tourActive) {
      playTourStep(tourIndex, lang);
    }
  }

  function speakOnce(text: string, currentLang: Lang) {
    if (mutedRef.current || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = SPEECH_LOCALE[currentLang];
    utterance.rate = 0.96;
    utterance.pitch = 1.02;
    const voice = pickNaturalVoice(window.speechSynthesis.getVoices(), currentLang);
    if (voice) utterance.voice = voice;
    window.speechSynthesis.speak(utterance);
  }

  function playTourStep(index: number, currentLang: Lang) {
    if (index < 0) index = 0;
    if (index >= TOUR_STEPS.length) {
      stopTour();
      return;
    }

    tourRunningRef.current = true;
    setTourActive(true);
    setTourIndex(index);

    const step = TOUR_STEPS[index];
    if (step.targetId === 'ag-optics') setGlassStyle('crystal');
    if (step.targetId === 'ag-checkout') setActiveView('chat');

    const el = document.getElementById(step.targetId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      if (mutedRef.current) return;

      const utterance = new SpeechSynthesisUtterance(step.script[currentLang]);
      utterance.lang = SPEECH_LOCALE[currentLang];
      utterance.rate = 0.96;
      utterance.pitch = 1.02;

      const voice = pickNaturalVoice(window.speechSynthesis.getVoices(), currentLang);
      if (voice) utterance.voice = voice;

      utterance.onend = () => {
        if (tourRunningRef.current && !mutedRef.current) {
          setTimeout(() => {
            if (tourRunningRef.current) playTourStep(index + 1, currentLang);
          }, 650);
        }
      };

      utterance.onerror = () => {};
      window.speechSynthesis.speak(utterance);
    }
  }

  useEffect(() => {
    if (!xrayMode) return;
    let frameCount = 0;
    let lastTime = performance.now();
    let rafId: number;
    const loop = (now: number) => {
      frameCount++;
      if (now - lastTime >= 1000) {
        setFps(Math.min(120, Math.round((frameCount * 1000) / (now - lastTime))));
        frameCount = 0;
        lastTime = now;
      }
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [xrayMode]);

  useEffect(() => {
    if (camActive && !camOff && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
      videoRef.current.play().catch(() => {});
    }
  }, [camActive, camOff, activeView]);

  useEffect(() => {
    if (activeView !== 'webrtc') {
      stopCamera();
      setCallSeconds(0);
      setCamError(null);
      return;
    }

    startCamera();
    const timer = setInterval(() => setCallSeconds((s) => s + 1), 1000);
    return () => {
      clearInterval(timer);
      stopCamera();
    };
  }, [activeView]);

  async function startCamera() {
    setCamError(null);
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        setCamError(isAr ? 'الكاميرا غير مدعومة في هذا المتصفح' : 'Camera API unavailable in this browser');
        return;
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user' },
        audio: false,
      });
      streamRef.current = stream;
      setCamOff(false);
      setCamActive(true);
      setLastEventJson('{"event":"webrtc.track.started","codec":"VP9","rtt_ms":18}');
    } catch {
      setCamActive(false);
      setCamError(
        isAr
          ? 'تم حظر إذن الكاميرا — اضغط "تشغيل الكاميرا الأمامية" للسماح'
          : 'Camera blocked — tap "Enable Front Camera" below to allow access'
      );
    }
  }

  function stopCamera() {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCamActive(false);
  }

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  function updateGlintFromCoords(clientX: number, clientY: number) {
    if (!chassisRef.current) return;
    const rect = chassisRef.current.getBoundingClientRect();
    const px = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const py = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));
    setGlint({
      gx: Math.round(px * 100),
      gy: Math.round(py * 100),
    });
  }

  function handleLanguageChange(nextLang: Lang) {
    setLang(nextLang);
    setMessages(INITIAL_MESSAGES[nextLang]);
    setLastEventJson(
      `{"event":"i18n.switch","locale":"${nextLang}","dir":"${nextLang === 'ar' ? 'rtl' : 'ltr'}"}`
    );
    if (tourActive) {
      playTourStep(tourIndex, nextLang);
    }
  }

  function triggerPrompt(promptText: string, mode: 'pay' | 'book' | 'audit' | 'custom') {
    stopTour();
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: promptText,
      timestamp: isAr ? 'الآن' : 'Now',
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    setTimeout(() => {
      let aiMsg: ChatMessage;

      if (mode === 'pay') {
        const replyText = isAr
          ? 'تم إنشاء بطاقة دفع فوري متوافقة مع سترايب و بيتابس. اضغط لإتمام التسوية.'
          : 'Generated an instant checkout card wired for Stripe and PayTabs. Tap the card to test payment.';
        aiMsg = {
          id: `a-${Date.now()}`,
          sender: 'ai',
          text: replyText,
          timestamp: isAr ? 'الآن' : 'Now',
          actionCard: {
            title: isAr ? 'المرحلة الأولى — تطوير MVP' : 'Sprint Milestone #1 — MVP Build',
            subtitle: isAr ? 'تشفير TLS 1.3 • تسوية فورية' : 'Idempotent Webhook • TLS 1.3',
            amount: '$450.00',
            gateway: 'Stripe / PayTabs',
            paid: false,
          },
        };
        setLastEventJson('{"event":"checkout.session.created","amount":45000,"currency":"USD","status":"pending"}');
        speakOnce(replyText, lang);
      } else if (mode === 'book') {
        const replyText = isAr
          ? 'تم تجهيز غرفة فيديو WebRTC مشفرة. اضغط للانضمام واختبار الكاميرا.'
          : 'Provisioned an encrypted WebRTC video room. Tap Join Live Room below to test your camera.';
        aiMsg = {
          id: `a-${Date.now()}`,
          sender: 'ai',
          text: replyText,
          timestamp: isAr ? 'الآن' : 'Now',
          videoInvite: {
            roomCode: 'SALAM-RTC-804',
            timeSlot: isAr ? 'مباشر الآن • تشفير طرف إلى طرف' : 'Live Now • End-to-End Encrypted',
          },
        };
        setLastEventJson('{"event":"webrtc.room.provisioned","room":"SALAM-RTC-804","ice":"STUN/TURN"}');
        speakOnce(replyText, lang);
      } else if (mode === 'audit') {
        const replyText = isAr
          ? 'تم التحقق من الأمان: حماية قاعدة البيانات مفعلة وسجل التدقيق جاهز للتصدير.'
          : 'Security audit verified: Row-Level Security enforced and immutable audit trail sealed.';
        aiMsg = {
          id: `a-${Date.now()}`,
          sender: 'ai',
          text: replyText,
          timestamp: isAr ? 'الآن' : 'Now',
        };
        setLastEventJson('{"event":"audit.verified","id":"AUDIT-904X","rls_policies":"active"}');
        speakOnce(replyText, lang);
      } else {
        const replyText = isAr
          ? 'تمت معالجة طلبك بنجاح عبر المساعد الذكي الجاهز للربط مع مشروعك.'
          : `Processed "${promptText}". In production, this connects directly to your Supabase database and webhooks.`;
        aiMsg = {
          id: `a-${Date.now()}`,
          sender: 'ai',
          text: replyText,
          timestamp: isAr ? 'الآن' : 'Now',
        };
        setLastEventJson('{"event":"ai.intent.routed","latency_ms":19,"status":200}');
        speakOnce(replyText, lang);
      }

      setIsTyping(false);
      setMessages((prev) => [...prev, aiMsg]);
    }, 380);
  }

  function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!input.trim()) return;
    const q = input.trim();
    const lower = q.toLowerCase();
    const mode =
      lower.includes('pay') || lower.includes('invoice') || lower.includes('دفع')
        ? 'pay'
        : lower.includes('book') || lower.includes('video') || lower.includes('call') || lower.includes('فيديو')
          ? 'book'
          : 'custom';
    triggerPrompt(q, mode);
  }

  function handlePayCard(id: string) {
    setMessages((prev) =>
      prev.map((m) =>
        m.id === id && m.actionCard ? { ...m, actionCard: { ...m.actionCard, paid: true } } : m
      )
    );
    setSettledCount((c) => c + 1);
    setLastEventJson(
      '{"event":"payment_intent.succeeded","idempotency_key":"evt_99482a","http_status":200}'
    );
    speakOnce(
      isAr ? 'تمت تسوية الدفعة بنجاح.' : 'Payment settled and verified via webhook.',
      lang
    );
  }

  function handleVoicePulse() {
    stopTour();
    setListening(true);
    setTimeout(() => {
      setListening(false);
      triggerPrompt(
        isAr ? 'افتح غرفة فيديو مباشرة للمقابلة' : 'Start a live WebRTC video consultation room',
        'book'
      );
    }, 800);
  }

  const spotlightClass = (id: string) =>
    activeStep?.targetId === id
      ? 'ring-2 ring-inset ring-amber-400 shadow-xl shadow-amber-500/20 rounded-2xl transition-all duration-300'
      : 'transition-all duration-300';

  const activeScene = SCENES[scene];
  const formatTimer = (sec: number) =>
    `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;

  return (
    <main
      dir={isAr ? 'rtl' : 'ltr'}
      style={{ background: activeScene.bgStyle }}
      className="relative min-h-screen w-full px-4 pt-5 pb-48 md:px-8 md:pt-8 transition-colors duration-700 overflow-x-hidden"
    >
      {/* Celebratory Fireworks Shining Through the Transparent Glass */}
      <FireworksCanvas />

      {/* Ambient Background Depth Orbs & Architectural Grid */}
      <div
        className={`pointer-events-none absolute -top-16 -left-12 h-80 w-80 md:h-[28rem] md:w-[28rem] rounded-full blur-2xl ${activeScene.orbA}`}
      />
      <div
        className={`pointer-events-none absolute bottom-8 -right-12 h-96 w-96 md:h-[30rem] md:w-[30rem] rounded-full blur-2xl ${activeScene.orbB}`}
      />
      <div
        className="pointer-events-none absolute inset-0 opacity-35"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(255,255,255,0.14) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.14) 1px, transparent 1px)',
          backgroundSize: '40px 40px',
        }}
      />

      {/* Unified SaaS Container (Matches upwork-demo-engine max-w-6xl proportions) */}
      <div className="relative z-10 max-w-md md:max-w-6xl mx-auto space-y-4">
        {/* Top Controls Bar (Same horizontal SaaS toolbar structure as upwork-demo-engine) */}
        <div
          id="ag-optics"
          className={`flex flex-wrap items-center justify-between gap-2 p-2 rounded-2xl spatial-glass-pill border border-white/20 ${spotlightClass(
            'ag-optics'
          )}`}
        >
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setGlassStyle('crystal')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                glassStyle === 'crystal' ? 'bg-white text-slate-950 shadow-sm' : 'text-white/80 hover:text-white'
              }`}
            >
              {isAr ? 'زجاج شفاف' : 'Clear Glass'}
            </button>
            <button
              type="button"
              onClick={() => setGlassStyle('frosted')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                glassStyle === 'frosted' ? 'bg-white text-slate-950 shadow-sm' : 'text-white/80 hover:text-white'
              }`}
            >
              {isAr ? 'ضبابي' : 'Frosted'}
            </button>
          </div>

          <div className="flex items-center gap-1">
            {(Object.keys(SCENES) as SceneKey[]).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setScene(key)}
                className={`px-2.5 py-1.5 rounded-xl text-xs font-medium transition ${
                  scene === key ? 'bg-white/25 text-white font-semibold' : 'text-white/70 hover:text-white'
                }`}
              >
                {isAr ? SCENES[key].labelAr : SCENES[key].labelEn}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setXrayMode((v) => !v)}
            className={`px-3 py-1.5 rounded-xl text-xs font-mono font-semibold border transition flex items-center gap-1.5 ${
              xrayMode
                ? 'bg-cyan-400/30 border-cyan-300 text-cyan-100'
                : 'bg-white/10 border-white/20 text-white/85 hover:border-white/40'
            }`}
          >
            <Cpu className="w-3.5 h-3.5" />
            DEV X-RAY
          </button>
        </div>

        {/* Main Spatial Glass Workspace Frame */}
        <div
          ref={chassisRef}
          onMouseMove={(e) => updateGlintFromCoords(e.clientX, e.clientY)}
          onMouseLeave={() => setGlint({ gx: 35, gy: 20 })}
          className={`relative rounded-3xl border p-4 sm:p-6 transition-colors duration-300 ${
            glassStyle === 'crystal' ? 'crystal-glass-chassis' : 'spatial-glass-chassis'
          } ${xrayMode ? 'border-cyan-300 ring-2 ring-cyan-400/40' : 'border-white/30'}`}
        >
          {/* Specular Glint */}
          <div
            className="pointer-events-none absolute inset-0 rounded-3xl opacity-50"
            style={{
              background: `radial-gradient(circle at ${glint.gx}% ${glint.gy}%, rgba(255,255,255,0.28), transparent 55%)`,
            }}
          />

          {/* Workspace Header Bar (Matches upwork-demo-engine header layout) */}
          <header
            id="ag-header"
            className={`relative z-10 flex flex-wrap items-center justify-between gap-3 p-2 pb-4 border-b border-white/20 ${spotlightClass(
              'ag-header'
            )}`}
          >
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-2xl spatial-glass-pill border border-white/35 flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-cyan-300" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-base md:text-lg font-bold tracking-tight">
                    {isAr ? 'أثير جلاس AI' : 'AetherGlass Copilot'}
                  </h1>
                  <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="hidden sm:inline-block text-[11px] font-mono px-2 py-0.5 rounded bg-white/10 text-cyan-200 border border-white/15">
                    Spatial Voice AI + WebRTC + Fintech
                  </span>
                </div>
                <p className="text-xs text-white/75">
                  {isAr
                    ? 'واجهة زجاجية شفافة للمساعد الذكي والمكالمات المباشرة والدفع الفوري'
                    : 'Transparent Spatial Glass Workspace for AI Concierge, WebRTC & Instant Settlements'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={toggleMute}
                aria-label="Toggle Voice Audio"
                className="p-2 rounded-xl spatial-glass-pill border border-white/25 text-white hover:border-cyan-300"
              >
                {!muted ? (
                  <Volume2 className="w-4 h-4 text-emerald-300" />
                ) : (
                  <VolumeX className="w-4 h-4 text-rose-300" />
                )}
              </button>

              <button
                type="button"
                onClick={() => handleLanguageChange(isAr ? 'en' : 'ar')}
                className="px-3 py-1.5 rounded-xl spatial-glass-pill border border-white/30 text-xs font-semibold flex items-center gap-1.5 hover:border-cyan-300"
              >
                <Globe className="w-3.5 h-3.5 text-cyan-300" />
                {isAr ? 'EN' : 'عربي'}
              </button>
            </div>
          </header>

          {/* Two-Column SaaS Grid on Desktop (`md:grid-cols-12`) | Stacked on Mobile */}
          <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 gap-5 mt-4">
            {/* LEFT COLUMN (7 cols on Desktop): AI Copilot Chat & Live WebRTC Video Room */}
            <div className="md:col-span-7 flex flex-col justify-between space-y-3">
              {/* View Switcher Tabs */}
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setActiveView('chat')}
                  className={`py-2 px-3 rounded-xl text-xs font-bold border flex items-center justify-center gap-2 transition ${
                    activeView === 'chat'
                      ? 'bg-white text-slate-950 border-white shadow-sm'
                      : 'spatial-glass-pane border-white/25 text-white/85 hover:border-white/40'
                  }`}
                >
                  <MessageSquare className="w-4 h-4" />
                  {isAr ? 'المساعد الذكي والدفع' : 'AI Concierge & Checkout'}
                </button>

                <button
                  id="ag-webrtc"
                  type="button"
                  onClick={() => {
                    setActiveView('webrtc');
                    speakOnce(
                      isAr ? 'تم فتح غرفة الفيديو المباشرة' : 'Live WebRTC consultation room active.',
                      lang
                    );
                  }}
                  className={`py-2 px-3 rounded-xl text-xs font-bold border flex items-center justify-center gap-2 ${
                    activeView === 'webrtc'
                      ? 'bg-cyan-400 text-slate-950 border-cyan-200 shadow-sm'
                      : 'spatial-glass-pane border-white/25 text-white/85 hover:border-white/40'
                  } ${spotlightClass('ag-webrtc')}`}
                >
                  <Video className="w-4 h-4" />
                  {isAr ? 'غرفة فيديو WebRTC' : 'Live WebRTC Room'}
                </button>
              </div>

              {activeView === 'webrtc' ? (
                <div className="space-y-3">
                  <div className="relative h-64 md:h-80 w-full rounded-2xl overflow-hidden border border-white/30 bg-slate-950/75 flex items-center justify-center">
                    {camActive && !camOff ? (
                      <video
                        ref={videoRef}
                        autoPlay
                        playsInline
                        muted
                        className="h-full w-full object-cover scale-x-[-1]"
                      />
                    ) : (
                      <div className="relative h-full w-full flex flex-col items-center justify-center bg-gradient-to-br from-slate-900/95 via-cyan-950/60 to-slate-950/95 px-4 text-center">
                        <div className="relative mb-2.5">
                          <div className="h-14 w-14 rounded-full bg-gradient-to-tr from-cyan-400 to-emerald-400 p-0.5 shadow-lg">
                            <div className="h-full w-full rounded-full bg-slate-950 flex items-center justify-center text-sm font-extrabold text-cyan-200">
                              AR
                            </div>
                          </div>
                          <span className="absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full bg-emerald-400 border-2 border-slate-950" />
                        </div>

                        <div className="text-xs font-bold text-white">
                          {isAr ? 'جلسة استشارة مباشرة • صوت HD' : 'Live Specialist Stream • HD Audio'}
                        </div>

                        <div className="flex items-end justify-center gap-1 h-4 my-2">
                          <span className="w-1 bg-cyan-300 rounded-full animate-pulse h-2" />
                          <span className="w-1 bg-emerald-300 rounded-full animate-bounce h-4" />
                          <span className="w-1 bg-cyan-300 rounded-full animate-pulse h-3" />
                          <span className="w-1 bg-emerald-300 rounded-full animate-bounce h-4 [animation-delay:150ms]" />
                          <span className="w-1 bg-cyan-300 rounded-full animate-pulse h-2" />
                        </div>

                        {camError && <p className="text-[11px] text-amber-200/90 max-w-xs mb-2">{camError}</p>}

                        {!camOff && (
                          <button
                            type="button"
                            onClick={startCamera}
                            className="px-3.5 py-1.5 rounded-full bg-white/15 hover:bg-white/25 border border-white/30 text-xs font-semibold text-cyan-100 flex items-center gap-1.5 transition"
                          >
                            <Camera className="w-3.5 h-3.5" />
                            {isAr ? 'تشغيل الكاميرا الأمامية' : 'Enable Front Camera'}
                          </button>
                        )}
                      </div>
                    )}

                    <div className="absolute top-2.5 inset-x-2.5 flex items-center justify-between text-[11px]">
                      <span className="px-2.5 py-0.5 rounded-full bg-black/65 border border-white/20 font-mono text-emerald-300 flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-full bg-emerald-400 animate-ping" />
                        LIVE • {formatTimer(callSeconds)}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-black/65 border border-white/20 font-mono text-white/85">
                        ROOM: SALAM-804
                      </span>
                    </div>

                    <div className="absolute bottom-2.5 right-2.5 px-2.5 py-1 rounded-xl bg-black/70 border border-white/25 text-[11px]">
                      <div className="font-bold text-cyan-200">
                        {isAr ? 'المهندس: عبد الرحيم' : 'Lead Eng: Abdel Rahim'}
                      </div>
                      <div className="text-emerald-300">WebRTC • 18ms RTT</div>
                    </div>
                  </div>

                  <div className="flex items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => setMicMuted((m) => !m)}
                      aria-label="Toggle Microphone"
                      className={`p-2.5 rounded-xl border transition ${
                        micMuted ? 'bg-rose-500/40 border-rose-300 text-white' : 'spatial-glass-pill border-white/30 text-white'
                      }`}
                    >
                      {micMuted ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        if (!camActive && camOff) {
                          setCamOff(false);
                          startCamera();
                        } else {
                          setCamOff((c) => !c);
                        }
                      }}
                      aria-label="Toggle Camera"
                      className={`p-2.5 rounded-xl border transition ${
                        camOff ? 'bg-rose-500/40 border-rose-300 text-white' : 'spatial-glass-pill border-white/30 text-white'
                      }`}
                    >
                      {camOff ? <VideoOff className="w-4 h-4" /> : <Video className="w-4 h-4" />}
                    </button>

                    <button
                      type="button"
                      onClick={() => setActiveView('chat')}
                      className="px-4 py-2.5 rounded-xl bg-rose-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-md"
                    >
                      <PhoneOff className="w-4 h-4" />
                      {isAr ? 'إنهاء المكالمة' : 'End Call'}
                    </button>
                  </div>
                </div>
              ) : (
                <div id="ag-checkout" className={`p-1.5 ${spotlightClass('ag-checkout')}`}>
                  <div className="h-60 md:h-72 overflow-y-auto glass-scroll space-y-2.5 pr-1">
                    {messages.map((msg) => (
                      <div
                        key={msg.id}
                        className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
                      >
                        <div
                          className={`max-w-[86%] rounded-2xl px-3.5 py-2.5 text-xs md:text-sm leading-relaxed border ${
                            msg.sender === 'user'
                              ? 'bg-cyan-400/30 border-cyan-200/50 text-white'
                              : 'spatial-glass-pane border-white/25 text-white'
                          }`}
                        >
                          <p>{msg.text}</p>

                          {msg.actionCard && (
                            <div className="mt-2.5 rounded-xl bg-black/45 border border-white/25 p-3 space-y-2">
                              <div className="flex items-start justify-between gap-2">
                                <div>
                                  <div className="font-bold text-white text-xs">{msg.actionCard.title}</div>
                                  <div className="text-[11px] text-white/75">{msg.actionCard.subtitle}</div>
                                </div>
                                <span className="text-sm font-extrabold text-emerald-300">
                                  {msg.actionCard.amount}
                                </span>
                              </div>

                              <button
                                type="button"
                                disabled={msg.actionCard.paid}
                                onClick={() => handlePayCard(msg.id)}
                                className={`w-full py-2 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition ${
                                  msg.actionCard.paid
                                    ? 'bg-emerald-500/35 border border-emerald-300 text-emerald-100'
                                    : 'bg-white text-slate-950 hover:bg-cyan-100'
                                }`}
                              >
                                {msg.actionCard.paid ? (
                                  <>
                                    <CheckCircle2 className="w-3.5 h-3.5" />
                                    {isAr ? 'تمت التسوية بنجاح' : 'Settled via Webhook ✓'}
                                  </>
                                ) : (
                                  <>
                                    <CreditCard className="w-3.5 h-3.5" />
                                    {isAr
                                      ? `ادفع الآن (${msg.actionCard.gateway})`
                                      : `1-Tap Pay (${msg.actionCard.gateway})`}
                                    <ArrowUpRight className="w-3.5 h-3.5" />
                                  </>
                                )}
                              </button>
                            </div>
                          )}

                          {msg.videoInvite && (
                            <button
                              type="button"
                              onClick={() => setActiveView('webrtc')}
                              className="mt-2.5 w-full py-2 px-3 rounded-xl bg-cyan-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 hover:bg-cyan-300"
                            >
                              <Video className="w-3.5 h-3.5" />
                              {isAr ? 'انضم لغرفة الفيديو الآن' : `Join Live Room (${msg.videoInvite.roomCode})`}
                            </button>
                          )}
                        </div>
                        <span className="text-[10px] text-white/55 mt-1 px-1">{msg.timestamp}</span>
                      </div>
                    ))}

                    {isTyping && (
                      <div className="inline-flex items-center gap-1.5 px-3 py-2 rounded-2xl spatial-glass-pane border border-white/20 text-xs text-cyan-200">
                        <span className="h-1.5 w-1.5 rounded-full bg-cyan-300 animate-bounce" />
                        <span className="h-1.5 w-1.5 rounded-full bg-cyan-300 animate-bounce [animation-delay:120ms]" />
                        <span className="h-1.5 w-1.5 rounded-full bg-cyan-300 animate-bounce [animation-delay:240ms]" />
                      </div>
                    )}
                    <div ref={chatEndRef} />
                  </div>

                  {/* Quick Intent Chips */}
                  <div className="flex items-center gap-1.5 overflow-x-auto py-2.5">
                    <button
                      type="button"
                      onClick={() =>
                        triggerPrompt(
                          isAr ? 'إنشاء رابط دفع فوري 450$' : 'Create $450 instant checkout',
                          'pay'
                        )
                      }
                      className="shrink-0 px-3 py-1 rounded-full text-xs spatial-glass-pill border border-white/25 hover:border-cyan-300"
                    >
                      {isAr ? '💳 دفع فوري' : '💳 Instant Checkout'}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        triggerPrompt(
                          isAr ? 'حجز جلسة فيديو WebRTC' : 'Book WebRTC video consultation',
                          'book'
                        )
                      }
                      className="shrink-0 px-3 py-1 rounded-full text-xs spatial-glass-pill border border-white/25 hover:border-cyan-300"
                    >
                      {isAr ? '📹 حجز WebRTC' : '📹 WebRTC Video'}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        triggerPrompt(
                          isAr ? 'فحص سجل التدقيق والأمان' : 'Run RLS & audit trail check',
                          'audit'
                        )
                      }
                      className="shrink-0 px-3 py-1 rounded-full text-xs spatial-glass-pill border border-white/25 hover:border-cyan-300"
                    >
                      {isAr ? '🛡️ سجل التدقيق' : '🛡️ RLS Audit'}
                    </button>
                  </div>

                  {/* Input Bar */}
                  <form onSubmit={handleSend} className="mt-1 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleVoicePulse}
                      aria-label="Voice Command"
                      className={`p-2.5 rounded-xl border transition shrink-0 ${
                        listening
                          ? 'bg-rose-500/50 border-rose-300 text-white animate-pulse'
                          : 'spatial-glass-pill border-white/30 text-cyan-200 hover:border-cyan-300'
                      }`}
                    >
                      <Mic className="w-4 h-4" />
                    </button>

                    <input
                      type="text"
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      placeholder={
                        isAr ? 'اكتب أمراً للمساعد الذكي...' : 'Ask AI concierge or trigger payment...'
                      }
                      className="flex-1 rounded-xl bg-black/25 border border-white/25 px-3.5 py-2 text-xs md:text-sm text-white placeholder:text-white/60 focus:outline-none focus:border-cyan-300 backdrop-blur-sm"
                    />

                    <button
                      type="submit"
                      aria-label="Send"
                      className="p-2.5 rounded-xl bg-white text-slate-950 hover:bg-cyan-100 transition shrink-0 font-semibold"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </form>
                </div>
              )}
            </div>

            {/* RIGHT COLUMN (5 cols on Desktop): Live System Telemetry, Webhooks & Quick Settlement Panel */}
            <aside className="md:col-span-5 flex flex-col justify-between space-y-3">
              {/* System Status Cards */}
              <div className="grid grid-cols-2 gap-2.5">
                <div className="rounded-2xl spatial-glass-pane border border-white/20 p-3">
                  <div className="text-[11px] text-white/65 flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
                    {isAr ? 'عزل البيانات' : 'Tenant Security'}
                  </div>
                  <div className="text-sm font-bold text-emerald-300 mt-1">
                    {isAr ? 'RLS مُفعّل' : 'RLS Enforced'}
                  </div>
                </div>

                <div className="rounded-2xl spatial-glass-pane border border-white/20 p-3">
                  <div className="text-[11px] text-white/65 flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5 text-cyan-300" />
                    {isAr ? 'زمن الاستجابة' : 'Edge Latency'}
                  </div>
                  <div className="text-sm font-bold text-cyan-200 mt-1">18 ms • {xrayMode ? `${fps} FPS` : '60 FPS'}</div>
                </div>
              </div>

              {/* Live Webhook & Event Payload Stream */}
              <div className="rounded-2xl bg-slate-950/65 border border-white/20 p-3.5 space-y-2">
                <div className="flex items-center justify-between text-[11px] font-mono text-cyan-300 font-bold">
                  <span className="flex items-center gap-1.5">
                    <Activity className="w-3.5 h-3.5" />
                    {isAr ? 'سجل الأحداث المباشر' : 'LIVE WEBHOOK & EDGE STREAM'}
                  </span>
                  <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300">200 OK</span>
                </div>
                <div className="font-mono text-[11px] text-emerald-300 break-all bg-black/40 rounded-xl p-2.5 border border-white/10">
                  {lastEventJson}
                </div>
                <div className="flex items-center justify-between text-[11px] text-white/65 pt-0.5">
                  <span>{isAr ? 'التسويات المؤكدة:' : 'Verified Webhooks:'}</span>
                  <span className="font-mono font-bold text-white">{settledCount}</span>
                </div>
              </div>

              {/* Supported Integrations Card */}
              <div className="rounded-2xl spatial-glass-pane border border-white/20 p-3.5 space-y-2">
                <div className="text-xs font-bold text-white flex items-center justify-between">
                  <span>{isAr ? 'جاهز للربط الفوري' : 'Production Stack Modules'}</span>
                  <Code2 className="w-4 h-4 text-cyan-300" />
                </div>
                <div className="flex flex-wrap gap-1.5 text-[11px]">
                  <span className="px-2 py-0.5 rounded-md bg-white/10 border border-white/15">Next.js 15</span>
                  <span className="px-2 py-0.5 rounded-md bg-white/10 border border-white/15">TypeScript</span>
                  <span className="px-2 py-0.5 rounded-md bg-white/10 border border-white/15">Supabase RLS</span>
                  <span className="px-2 py-0.5 rounded-md bg-white/10 border border-white/15">Stripe / PayTabs</span>
                  <span className="px-2 py-0.5 rounded-md bg-white/10 border border-white/15">WebRTC</span>
                  <span className="px-2 py-0.5 rounded-md bg-white/10 border border-white/15">EN / عربي RTL</span>
                </div>
              </div>
            </aside>
          </div>

          {/* Studio Attribution Footer */}
          <footer className="relative z-10 mt-5 pt-3 border-t border-white/15 flex items-center justify-between text-[11px] text-white/70">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
              Salam Digital Studio • Spatial AI & Fintech Architecture
            </span>
            <span className="font-mono text-cyan-200">
              {glassStyle === 'crystal' ? 'CLEAR OPTICS' : 'FROSTED'} • 60FPS
            </span>
          </footer>
        </div>
      </div>

      {/* Bottom Guided Tour Dock */}
      <div className="fixed bottom-4 inset-x-4 z-50 max-w-lg mx-auto">
        {tourActive && activeStep ? (
          <div className="bg-slate-900/95 backdrop-blur-md border-2 border-amber-400 rounded-2xl p-4 shadow-2xl">
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-amber-400 animate-ping" />
                <span className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                  {isAr ? 'جولة المنصة' : 'PLATFORM TOUR'} • {tourIndex + 1}{' '}
                  {isAr ? 'من' : 'OF'} {TOUR_STEPS.length}
                </span>
              </div>
              <button
                type="button"
                onClick={toggleMute}
                className="text-xs px-2.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-200 hover:border-amber-400"
              >
                {muted ? (isAr ? 'تشغيل الصوت' : 'Unmute') : isAr ? 'كتم الصوت' : 'Mute'}
              </button>
            </div>
            <div className="text-sm font-bold text-white mb-1">{activeStep.title[lang]}</div>
            <p className="text-xs text-slate-300 leading-relaxed mb-3">{activeStep.script[lang]}</p>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={tourIndex === 0}
                  onClick={() => playTourStep(tourIndex - 1, lang)}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 text-xs font-semibold text-slate-200 disabled:opacity-40"
                >
                  {isAr ? 'السابق →' : '← Back'}
                </button>
                <button
                  type="button"
                  onClick={() => playTourStep(tourIndex + 1, lang)}
                  className="px-3.5 py-1.5 rounded-lg bg-amber-400 text-slate-950 text-xs font-bold hover:bg-amber-300"
                >
                  {tourIndex === TOUR_STEPS.length - 1
                    ? isAr
                      ? 'إنهاء ✓'
                      : 'Finish ✓'
                    : isAr
                      ? '← التالي'
                      : 'Next →'}
                </button>
              </div>
              <button
                type="button"
                onClick={stopTour}
                className="text-xs text-slate-400 hover:text-white underline"
              >
                {isAr ? 'إغلاق الجولة' : 'End Tour'}
              </button>
            </div>
          </div>
        ) : (
          <div className="flex justify-center">
            <button
              type="button"
              onClick={() => playTourStep(0, lang)}
              className="px-6 py-3 rounded-full bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-sm shadow-xl shadow-amber-500/25 transition flex items-center gap-2"
            >
              <Play className="w-4 h-4 fill-current" />
              {isAr ? 'جولة صوتية تفاعلية' : 'Guided Voice Tour'}
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
