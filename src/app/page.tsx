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
  MessageSquare,
  Mic,
  MicOff,
  PhoneOff,
  Play,
  Send,
  ShieldCheck,
  Sparkles,
  Square,
  Video,
  VideoOff,
  Volume2,
  VolumeX,
} from 'lucide-react';

type Lang = 'en' | 'ar';
type SceneKey = 'studio' | 'obsidian' | 'riyadh' | 'arctic';
type GlassStyle = 'crystal' | 'frosted';
type ActiveView = 'chat' | 'webrtc';
type TourZone = 'none' | 'optics' | 'webrtc' | 'checkout' | 'bilingual';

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

const VOICE_TOUR_STEPS: Record<
  Lang,
  { zone: TourZone; label: string; script: string; audioPath: string }[]
> = {
  en: [
    {
      zone: 'optics',
      label: '1/4 • Spatial Clear & Frosted Glass Optics',
      script:
        'Welcome to AetherGlass Copilot by Salam Digital Studio. Look at the highlighted controls at the top. Switch instantly between Crystal Clear transparent glass and Frosted spatial mode over four ambient environments.',
      audioPath: '/audio/tour-en-1.mp3',
    },
    {
      zone: 'webrtc',
      label: '2/4 • Encrypted Live WebRTC Video Room',
      script:
        'Next, look at the highlighted Live WebRTC Room tab. Clients and specialists can launch real-time encrypted video consultations right inside your web app without third-party plugins.',
      audioPath: '/audio/tour-en-2.mp3',
    },
    {
      zone: 'checkout',
      label: '3/4 • AI Concierge & 1-Tap Stripe / PayTabs Checkout',
      script:
        'Now look at the highlighted AI and Checkout stream. Your customers can ask questions, generate an instant payment card, and settle invoices via idempotent Stripe or PayTabs webhooks.',
      audioPath: '/audio/tour-en-3.mp3',
    },
    {
      zone: 'bilingual',
      label: '4/4 • Instant English / Arabic RTL & Engineer X-Ray',
      script:
        'Finally, tap the highlighted Arabic toggle to flip the entire layout right-to-left. Or open X-Ray to inspect live FPS and signed webhook payloads. Ready to build your product next!',
      audioPath: '/audio/tour-en-4.mp3',
    },
  ],
  ar: [
    {
      zone: 'optics',
      label: '١/٤ • الزجاج الشفاف والضبابي',
      script:
        'مرحباً بكم في أثير جلاس من تطوير سلام ديجيتال ستوديو. لاحظ شريط التحكم المضيء بالأعلى للتبديل الفوري بين الزجاج الشفاف والضبابي.',
      audioPath: '/audio/tour-ar-1.mp3',
    },
    {
      zone: 'webrtc',
      label: '٢/٤ • غرفة الفيديو المباشرة WebRTC',
      script:
        'ثانياً، لاحظ تبويب غرفة الفيديو المباشرة المضيء لإجراء مكالمات استشارية مشفرة بالكامل داخل المتصفح.',
      audioPath: '/audio/tour-ar-2.mp3',
    },
    {
      zone: 'checkout',
      label: '٣/٤ • المساعد الذكي والدفع الفوري',
      script:
        'ثالثاً، داخل المحادثة المضيئة يمكن للعملاء إنشاء بطاقة دفع فورية متوافقة مع سترايب وبيتابس وإتمام التسوية بنقرة واحدة.',
      audioPath: '/audio/tour-ar-3.mp3',
    },
    {
      zone: 'bilingual',
      label: '٤/٤ • التبديل ثنائي اللغة وفحص المهندسين',
      script:
        'أخيراً، اضغط على زر اللغة المضيء للتبديل الفوري بين العربية والإنجليزية، أو افتح وضع X-Ray لمعاينة سجلات النظام.',
      audioPath: '/audio/tour-ar-4.mp3',
    },
  ],
};

const INITIAL_MESSAGES: Record<Lang, ChatMessage[]> = {
  en: [
    {
      id: 'm1',
      sender: 'ai',
      text: 'AetherGlass Copilot ready. Tap "Voice Tour" above for a highlighted walkthrough, or test instant checkout and live WebRTC video below.',
      timestamp: 'Just now',
    },
  ],
  ar: [
    {
      id: 'm1',
      sender: 'ai',
      text: 'مساعد أثير جلاس الذكي جاهز. اضغط على "جولة صوتية" بالأعلى لجولة مرئية وصوتية، أو جرّب الدفع الفوري وغرفة الفيديو.',
      timestamp: 'الآن',
    },
  ],
};

function pickVoice(voices: SpeechSynthesisVoice[], lang: Lang): SpeechSynthesisVoice | null {
  const prefix = lang === 'ar' ? 'ar' : 'en';
  const matches = voices.filter((v) => v.lang.toLowerCase().startsWith(prefix));
  if (!matches.length) return null;

  // Prefer fast offline local device voices so mobile data never causes audio stutter
  const localVoice = matches.find((v) => v.localService);
  if (localVoice) return localVoice;

  return matches[0];
}

function splitIntoChunks(text: string): string[] {
  return text
    .split(/(?<=[.!?؟،—])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

export default function AetherGlassCopilotPage() {
  const [lang, setLang] = useState<Lang>('en');
  const [scene, setScene] = useState<SceneKey>('studio');
  const [glassStyle, setGlassStyle] = useState<GlassStyle>('crystal');
  const [activeView, setActiveView] = useState<ActiveView>('chat');
  const [soundOn, setSoundOn] = useState<boolean>(true);
  const [xrayMode, setXrayMode] = useState<boolean>(false);

  // Guided Tour & Highlight Zone state
  const [tourPlaying, setTourPlaying] = useState<boolean>(false);
  const [tourZone, setTourZone] = useState<TourZone>('none');
  const [tourBanner, setTourBanner] = useState<string | null>(null);
  const [listening, setListening] = useState<boolean>(false);

  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_MESSAGES.en);
  const [input, setInput] = useState<string>('');
  const [isTyping, setIsTyping] = useState<boolean>(false);

  // Live Webhook Event Log for Engineer X-RAY Inspector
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

  // Live FPS telemetry (runs only when X-RAY is open to save CPU for smooth voice)
  const [fps, setFps] = useState<number>(60);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const voiceAudioRef = useRef<HTMLAudioElement | null>(null);
  const tourCancelRef = useRef<boolean>(false);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  const isAr = lang === 'ar';

  function stopAllAudio() {
    if (voiceAudioRef.current) {
      voiceAudioRef.current.pause();
      voiceAudioRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }

  // Plays recorded human MP3/M4A if uploaded in /public/audio/, else uses chunked offline-first Web Speech TTS
  function speakWithOptionalClip(
    text: string,
    targetLang: Lang,
    clipPath?: string,
    onEnd?: () => void
  ) {
    if (!soundOn) {
      onEnd?.();
      return;
    }
    stopAllAudio();

    const runTtsFallback = () => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        onEnd?.();
        return;
      }
      const chunks = splitIntoChunks(text);
      const voice = pickVoice(window.speechSynthesis.getVoices(), targetLang);

      const speakChunk = (i: number) => {
        if (i >= chunks.length) {
          onEnd?.();
          return;
        }
        const utter = new SpeechSynthesisUtterance(chunks[i]);
        utter.lang = targetLang === 'ar' ? 'ar-SA' : 'en-US';
        utter.rate = 1.0;
        utter.pitch = 1.0;
        if (voice) utter.voice = voice;
        utter.onend = () => speakChunk(i + 1);
        utter.onerror = () => onEnd?.();
        window.speechSynthesis.speak(utter);
      };

      speakChunk(0);
    };

    if (clipPath && typeof window !== 'undefined') {
      const audio = new Audio(clipPath);
      voiceAudioRef.current = audio;
      audio.onended = () => onEnd?.();
      audio.onerror = () => runTtsFallback();
      audio.play().catch(() => runTtsFallback());
    } else {
      runTtsFallback();
    }
  }

  function stopVoiceTour() {
    tourCancelRef.current = true;
    setTourPlaying(false);
    setTourZone('none');
    setTourBanner(null);
    stopAllAudio();
  }

  function startVoiceTour() {
    if (tourPlaying) {
      stopVoiceTour();
      return;
    }
    setSoundOn(true);
    tourCancelRef.current = false;
    setTourPlaying(true);

    const steps = VOICE_TOUR_STEPS[lang];
    const playIndex = (idx: number) => {
      if (tourCancelRef.current || idx >= steps.length) {
        setTourPlaying(false);
        setTourZone('none');
        setTourBanner(null);
        return;
      }

      const step = steps[idx];
      setTourZone(step.zone);
      setTourBanner(step.label);

      if (step.zone === 'optics') setGlassStyle('crystal');
      if (step.zone === 'checkout') setActiveView('chat');

      speakWithOptionalClip(step.script, lang, step.audioPath, () => {
        if (!tourCancelRef.current) {
          setTimeout(() => playIndex(idx + 1), 400);
        }
      });
    };
    playIndex(0);
  }

  function playGlassChime(freq = 660, duration = 0.06) {
    if (!soundOn || typeof window === 'undefined') return;
    try {
      const AudioContextClass =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!audioCtxRef.current) audioCtxRef.current = new AudioContextClass();
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') ctx.resume();

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.3, ctx.currentTime + duration);

      gain.gain.setValueAtTime(0.035, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch {
      // Ignore before gesture
    }
  }

  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.getVoices();
    }
    return () => {
      stopVoiceTour();
      stopCamera();
    };
  }, []);

  // FPS monitor (active only when X-RAY mode is open so CPU stays free for audio)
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

  // Bind MediaStream reliably after <video> mounts
  useEffect(() => {
    if (camActive && !camOff && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
      videoRef.current.play().catch(() => {});
    }
  }, [camActive, camOff, activeView]);

  // WebRTC call timer & camera lifecycle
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

  function switchLanguage(next: Lang) {
    stopVoiceTour();
    playGlassChime(780);
    setLang(next);
    setMessages(INITIAL_MESSAGES[next]);
    setLastEventJson(`{"event":"i18n.switch","locale":"${next}","dir":"${next === 'ar' ? 'rtl' : 'ltr'}"}`);
    speakWithOptionalClip(INITIAL_MESSAGES[next][0].text, next);
  }

  function triggerPrompt(promptText: string, mode: 'pay' | 'book' | 'audit' | 'custom') {
    stopVoiceTour();
    playGlassChime(680);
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
          : 'Generated an instant checkout card wired for Stripe and PayTabs. Tap the card to test one-tap payment.';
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
        speakWithOptionalClip(replyText, lang);
      } else if (mode === 'book') {
        const replyText = isAr
          ? 'تم تجهيز غرفة فيديو WebRTC مشفرة. اضغط على زر الانضمام لفتح الكاميرا المباشرة.'
          : 'Provisioned an encrypted WebRTC video room. Tap Join Live Room below to test your camera and call controls.';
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
        speakWithOptionalClip(replyText, lang);
      } else if (mode === 'audit') {
        const replyText = isAr
          ? 'تم التحقق من الأمان: حماية صفوف قاعدة البيانات مفعلة، وسجل التدقيق جاهز للتصدير.'
          : 'Security audit verified: Row-Level Security enforced, 18 millisecond latency, and audit log sealed.';
        aiMsg = {
          id: `a-${Date.now()}`,
          sender: 'ai',
          text: replyText,
          timestamp: isAr ? 'الآن' : 'Now',
        };
        setLastEventJson('{"event":"audit.verified","id":"AUDIT-904X","rls_policies":"active"}');
        speakWithOptionalClip(replyText, lang);
      } else {
        const replyText = isAr
          ? 'تمت معالجة طلبك بنجاح عبر المساعد الصوتي ثنائي اللغة الجاهز للربط مع مشروعك.'
          : `Processed "${promptText}". In production, this connects directly to your Supabase database, AI knowledge base, and payment webhooks.`;
        aiMsg = {
          id: `a-${Date.now()}`,
          sender: 'ai',
          text: replyText,
          timestamp: isAr ? 'الآن' : 'Now',
        };
        setLastEventJson('{"event":"ai.intent.routed","latency_ms":19,"status":200}');
        speakWithOptionalClip(replyText, lang);
      }

      setIsTyping(false);
      setMessages((prev) => [...prev, aiMsg]);
    }, 420);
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
    playGlassChime(1040, 0.12);
    setMessages((prev) =>
      prev.map((m) =>
        m.id === id && m.actionCard ? { ...m, actionCard: { ...m.actionCard, paid: true } } : m
      )
    );
    setLastEventJson(
      '{"event":"payment_intent.succeeded","idempotency_key":"evt_99482a","http_status":200}'
    );
    speakWithOptionalClip(
      isAr ? 'تمت تسوية الدفعة بنجاح وتسجيلها في النظام.' : 'Payment settled and verified via webhook.',
      lang
    );
  }

  function handleVoicePulse() {
    stopVoiceTour();
    playGlassChime(580, 0.1);
    setListening(true);
    setTimeout(() => {
      setListening(false);
      triggerPrompt(
        isAr ? 'افتح غرفة فيديو مباشرة للمقابلة' : 'Start a live WebRTC video consultation room',
        'book'
      );
    }, 850);
  }

  // Highlight ring helper for active Voice Tour section
  const highlightZoneClass = (zone: TourZone) =>
    tourZone === zone
      ? 'ring-2 ring-amber-400 shadow-[0_0_25px_rgba(251,191,36,0.45)] transition-all duration-300'
      : 'transition-all duration-300';

  const activeScene = SCENES[scene];
  const formatTimer = (sec: number) =>
    `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;

  return (
    <main
      dir={isAr ? 'rtl' : 'ltr'}
      style={{ background: activeScene.bgStyle }}
      className="relative min-h-screen w-full flex flex-col items-center justify-center px-3 py-5 sm:p-8 transition-all duration-700 overflow-hidden"
    >
      {/* Rich High-Contrast Shapes Behind Glass */}
      <div
        className={`pointer-events-none absolute -top-16 -left-12 h-80 w-80 rounded-full blur-2xl animate-ambient-orb ${activeScene.orbA}`}
      />
      <div
        className={`pointer-events-none absolute bottom-8 -right-12 h-96 w-96 rounded-full blur-2xl animate-ambient-orb ${activeScene.orbB}`}
      />
      <div
        className="pointer-events-none absolute inset-0 opacity-35"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(255,255,255,0.14) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.14) 1px, transparent 1px)',
          backgroundSize: '36px 36px',
        }}
      />
      <div className="pointer-events-none absolute inset-x-6 top-1/3 h-32 -rotate-12 rounded-full bg-gradient-to-r from-cyan-400/20 via-white/25 to-amber-300/20 blur-xl" />

      {/* Active Tour Step Indicator Pill */}
      {tourBanner && (
        <div className="relative z-30 w-full max-w-md mb-2 px-3.5 py-1.5 rounded-full bg-amber-400/20 border border-amber-300/70 text-amber-200 text-[11px] font-bold flex items-center justify-between">
          <span>{tourBanner}</span>
          <span className="h-2 w-2 rounded-full bg-amber-300 animate-ping" />
        </div>
      )}

      {/* Top Controls Bar: Voice Tour + Crystal/Frosted + X-RAY */}
      <div
        className={`relative z-20 w-full max-w-md mb-2 p-1 rounded-full flex flex-wrap items-center justify-between gap-1.5 ${highlightZoneClass(
          'optics'
        )}`}
      >
        <button
          type="button"
          onClick={startVoiceTour}
          className={`px-3 py-1.5 rounded-full text-xs font-bold border transition flex items-center gap-1.5 ${
            tourPlaying
              ? 'bg-amber-400 text-slate-950 border-amber-300 shadow-lg shadow-amber-500/30'
              : 'bg-emerald-500 text-slate-950 border-emerald-300 hover:bg-emerald-400 shadow-lg shadow-emerald-500/20'
          }`}
        >
          {tourPlaying ? <Square className="w-3 h-3 fill-current" /> : <Play className="w-3 h-3 fill-current" />}
          {tourPlaying
            ? isAr
              ? 'إيقاف الجولة'
              : 'Stop Tour'
            : isAr
              ? '▶ جولة صوتية'
              : 'Voice Tour'}
        </button>

        <div className="flex items-center gap-1 p-0.5 rounded-full spatial-glass-pill border border-white/25">
          <button
            type="button"
            onClick={() => {
              playGlassChime(720);
              setGlassStyle('crystal');
            }}
            className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition ${
              glassStyle === 'crystal' ? 'bg-white text-slate-950' : 'text-white/80'
            }`}
          >
            {isAr ? 'شفاف' : 'Clear'}
          </button>
          <button
            type="button"
            onClick={() => {
              playGlassChime(620);
              setGlassStyle('frosted');
            }}
            className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition ${
              glassStyle === 'frosted' ? 'bg-white text-slate-950' : 'text-white/80'
            }`}
          >
            {isAr ? 'ضبابي' : 'Frosted'}
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            playGlassChime(860);
            setXrayMode((v) => !v);
          }}
          className={`px-2.5 py-1.5 rounded-full text-[11px] font-mono font-semibold border transition flex items-center gap-1 ${
            xrayMode
              ? 'bg-cyan-400/30 border-cyan-300 text-cyan-100'
              : 'spatial-glass-pill border-white/25 text-white/85'
          }`}
        >
          <Cpu className="w-3.5 h-3.5" />
          X-RAY
        </button>
      </div>

      {/* 4 Ambient Backdrop Pills (Studio Desk | Prism | Riyadh Dusk | Arctic) */}
      <div
        className={`relative z-20 w-full max-w-md mb-2.5 flex items-center justify-between gap-1 p-1 rounded-full spatial-glass-pill border border-white/20 ${highlightZoneClass(
          'optics'
        )}`}
      >
        {(Object.keys(SCENES) as SceneKey[]).map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => {
              playGlassChime(600);
              setScene(key);
            }}
            className={`flex-1 py-1 rounded-full text-[11px] font-medium transition ${
              scene === key ? 'bg-white/25 text-white font-semibold' : 'text-white/70 hover:text-white'
            }`}
          >
            {isAr ? SCENES[key].labelAr : SCENES[key].labelEn}
          </button>
        ))}
      </div>

      {/* Steady Spatial Glass Device Chassis */}
      <div
        ref={chassisRef}
        onMouseMove={(e) => updateGlintFromCoords(e.clientX, e.clientY)}
        onMouseLeave={() => setGlint({ gx: 35, gy: 20 })}
        className={`relative z-10 w-full max-w-md rounded-[2.2rem] border p-4 sm:p-5 flex flex-col justify-between transition-colors duration-300 ${
          glassStyle === 'crystal' ? 'crystal-glass-chassis' : 'spatial-glass-chassis'
        } ${xrayMode ? 'border-cyan-300 ring-2 ring-cyan-400/40' : 'border-white/35'}`}
      >
        {/* Dynamic Specular Glass Glint */}
        <div
          className="pointer-events-none absolute inset-0 rounded-[2.2rem] opacity-55"
          style={{
            background: `radial-gradient(circle at ${glint.gx}% ${glint.gy}%, rgba(255,255,255,0.32), transparent 55%)`,
          }}
        />

        {/* Engineer DEV X-RAY Live Telemetry + Signed Webhook Payload Stream */}
        {xrayMode && (
          <div className="relative z-20 mb-3 rounded-2xl bg-slate-950/90 border border-cyan-400/60 p-3 font-mono text-[11px] text-cyan-200 space-y-1.5">
            <div className="flex items-center justify-between text-cyan-300 font-bold">
              <span className="flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5" /> ENGINEER X-RAY TELEMETRY
              </span>
              <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300">{fps} FPS</span>
            </div>
            <div className="grid grid-cols-2 gap-1 text-[10px] text-white/85">
              <div>Glass: {glassStyle === 'crystal' ? 'blur(3px) Clear' : 'blur(22px) Frosted'}</div>
              <div>Dir: {isAr ? 'RTL (ar-SA)' : 'LTR (en-US)'}</div>
              <div>Audio: Offline-First TTS</div>
              <div>RTC: MediaDevices API</div>
            </div>
            <div className="pt-1 border-t border-cyan-500/30 text-[10px] text-emerald-300 flex items-start gap-1.5 break-all">
              <Code2 className="w-3.5 h-3.5 shrink-0 mt-0.5 text-cyan-300" />
              <span>{lastEventJson}</span>
            </div>
          </div>
        )}

        {/* HUD Top Header */}
        <header className="relative z-10 flex items-center justify-between gap-2 pb-3 border-b border-white/20">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-2xl spatial-glass-pill border border-white/35 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-cyan-300" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h1 className="text-sm font-bold tracking-tight">
                  {isAr ? 'أثير جلاس AI' : 'AetherGlass Copilot'}
                </h1>
                <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              </div>
              <p className="text-[11px] text-white/75">
                {isAr ? 'مساعد صوتي وفيديو ومدفوعات' : 'Voice AI, WebRTC & Fintech HUD'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                if (soundOn) {
                  stopVoiceTour();
                  setSoundOn(false);
                } else {
                  setSoundOn(true);
                  speakWithOptionalClip(isAr ? 'تم تفعيل الصوت' : 'Voice audio enabled', lang);
                }
              }}
              aria-label="Toggle Voice Audio"
              className="p-2 rounded-xl spatial-glass-pill border border-white/25 text-white hover:border-cyan-300"
            >
              {soundOn ? (
                <Volume2 className="w-3.5 h-3.5 text-emerald-300" />
              ) : (
                <VolumeX className="w-3.5 h-3.5 text-rose-300" />
              )}
            </button>

            <button
              type="button"
              onClick={() => switchLanguage(isAr ? 'en' : 'ar')}
              className={`px-2.5 py-1.5 rounded-xl spatial-glass-pill border border-white/30 text-xs font-semibold flex items-center gap-1 hover:border-cyan-300 ${highlightZoneClass(
                'bilingual'
              )}`}
            >
              <Globe className="w-3.5 h-3.5 text-cyan-300" />
              {isAr ? 'EN' : 'عربي'}
            </button>
          </div>
        </header>

        {/* Mode Switcher: AI Concierge vs. Live WebRTC Video Room */}
        <div className="relative z-10 grid grid-cols-2 gap-2 my-3">
          <button
            type="button"
            onClick={() => {
              playGlassChime(650);
              setActiveView('chat');
            }}
            className={`py-2 px-3 rounded-xl text-xs font-bold border flex items-center justify-center gap-1.5 ${
              activeView === 'chat'
                ? 'bg-white text-slate-950 border-white shadow-md'
                : 'spatial-glass-pane border-white/25 text-white/85'
            } ${highlightZoneClass('checkout')}`}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            {isAr ? 'المساعد الذكي والدفع' : 'AI & Checkout'}
          </button>

          <button
            type="button"
            onClick={() => {
              playGlassChime(760);
              setActiveView('webrtc');
              speakWithOptionalClip(
                isAr ? 'تم فتح غرفة الفيديو المباشرة' : 'Live WebRTC consultation room active.',
                lang
              );
            }}
            className={`py-2 px-3 rounded-xl text-xs font-bold border flex items-center justify-center gap-1.5 ${
              activeView === 'webrtc'
                ? 'bg-cyan-400 text-slate-950 border-cyan-200 shadow-md'
                : 'spatial-glass-pane border-white/25 text-white/85'
            } ${highlightZoneClass('webrtc')}`}
          >
            <Video className="w-3.5 h-3.5" />
            {isAr ? 'غرفة فيديو WebRTC' : 'Live WebRTC Room'}
          </button>
        </div>

        {/* VIEW 1: LIVE WEBRTC VIDEO CONSULTATION ROOM */}
        {activeView === 'webrtc' ? (
          <div className="relative z-10 space-y-3 my-1">
            <div className="relative h-64 w-full rounded-2xl overflow-hidden border border-white/30 bg-slate-950/75 flex items-center justify-center">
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
                    <div className="h-16 w-16 rounded-full bg-gradient-to-tr from-cyan-400 to-emerald-400 p-0.5 shadow-lg shadow-cyan-500/30">
                      <div className="h-full w-full rounded-full bg-slate-950 flex items-center justify-center text-sm font-extrabold text-cyan-200">
                        AR
                      </div>
                    </div>
                    <span className="absolute -bottom-0.5 -right-0.5 h-4 w-4 rounded-full bg-emerald-400 border-2 border-slate-950" />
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

                  {camError && <p className="text-[10px] text-amber-200/90 max-w-xs mb-1.5">{camError}</p>}

                  {!camOff && (
                    <button
                      type="button"
                      onClick={startCamera}
                      className="px-3 py-1.5 rounded-full bg-white/15 hover:bg-white/25 border border-white/30 text-[11px] font-semibold text-cyan-100 flex items-center gap-1.5 transition"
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
                <span className="px-2 py-0.5 rounded-full bg-black/65 border border-white/20 font-mono text-white/85">
                  ROOM: SALAM-804
                </span>
              </div>

              <div className="absolute bottom-2.5 right-2.5 px-2.5 py-1.5 rounded-xl bg-black/70 border border-white/25 text-[10px]">
                <div className="font-bold text-cyan-200">
                  {isAr ? 'المهندس: عبد الرحيم' : 'Lead Eng: Abdel Rahim'}
                </div>
                <div className="text-emerald-300">WebRTC • 18ms RTT</div>
              </div>
            </div>

            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  playGlassChime(600);
                  setMicMuted((m) => !m);
                }}
                aria-label="Toggle Microphone"
                className={`p-3 rounded-2xl border transition ${
                  micMuted ? 'bg-rose-500/40 border-rose-300 text-white' : 'spatial-glass-pill border-white/30 text-white'
                }`}
              >
                {micMuted ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </button>

              <button
                type="button"
                onClick={() => {
                  playGlassChime(600);
                  if (!camActive && camOff) {
                    setCamOff(false);
                    startCamera();
                  } else {
                    setCamOff((c) => !c);
                  }
                }}
                aria-label="Toggle Camera"
                className={`p-3 rounded-2xl border transition ${
                  camOff ? 'bg-rose-500/40 border-rose-300 text-white' : 'spatial-glass-pill border-white/30 text-white'
                }`}
              >
                {camOff ? <VideoOff className="w-4 h-4" /> : <Video className="w-4 h-4" />}
              </button>

              <button
                type="button"
                onClick={() => {
                  playGlassChime(440);
                  setActiveView('chat');
                }}
                className="px-4 py-3 rounded-2xl bg-rose-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-lg"
              >
                <PhoneOff className="w-4 h-4" />
                {isAr ? 'إنهاء المكالمة' : 'End Call'}
              </button>
            </div>
          </div>
        ) : (
          /* VIEW 2: AI CONCIERGE & INSTANT CHECKOUT */
          <div className={`relative z-10 rounded-2xl p-1 ${highlightZoneClass('checkout')}`}>
            <div className="h-60 overflow-y-auto glass-scroll space-y-2.5 pr-1 my-1">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed border ${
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
                            <div className="text-[10px] text-white/75">{msg.actionCard.subtitle}</div>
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
                <div className="inline-flex items-center gap-1.5 px-3 py-2 rounded-2xl spatial-glass-pane border border-white/20 text-[11px] text-cyan-200">
                  <span className="h-1.5 w-1.5 rounded-full bg-cyan-300 animate-bounce" />
                  <span className="h-1.5 w-1.5 rounded-full bg-cyan-300 animate-bounce [animation-delay:120ms]" />
                  <span className="h-1.5 w-1.5 rounded-full bg-cyan-300 animate-bounce [animation-delay:240ms]" />
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Quick Intent Chips */}
            <div className="flex items-center gap-1.5 overflow-x-auto py-2">
              <button
                type="button"
                onClick={() =>
                  triggerPrompt(
                    isAr ? 'إنشاء رابط دفع فوري 450$' : 'Create $450 instant checkout',
                    'pay'
                  )
                }
                className="shrink-0 px-2.5 py-1 rounded-full text-[11px] spatial-glass-pill border border-white/25 hover:border-cyan-300"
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
                className="shrink-0 px-2.5 py-1 rounded-full text-[11px] spatial-glass-pill border border-white/25 hover:border-cyan-300"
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
                className="shrink-0 px-2.5 py-1 rounded-full text-[11px] spatial-glass-pill border border-white/25 hover:border-cyan-300"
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
                className={`p-2.5 rounded-2xl border transition shrink-0 ${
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
                className="flex-1 rounded-2xl bg-black/25 border border-white/25 px-3.5 py-2.5 text-xs text-white placeholder:text-white/60 focus:outline-none focus:border-cyan-300 backdrop-blur-sm"
              />

              <button
                type="submit"
                aria-label="Send"
                className="p-2.5 rounded-2xl bg-white text-slate-950 hover:bg-cyan-100 transition shrink-0 font-semibold"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        )}

        {/* Studio Attribution Footer */}
        <footer className="relative z-10 mt-3 pt-2.5 border-t border-white/15 flex items-center justify-between text-[10px] text-white/70">
          <span className="flex items-center gap-1">
            <ShieldCheck className="w-3 h-3 text-emerald-300" />
            Salam Digital Studio • Next.js 15
          </span>
          <span className="font-mono text-cyan-200">{xrayMode ? `${fps} FPS` : '60FPS'} • HUD</span>
        </footer>
      </div>
    </main>
  );
}
