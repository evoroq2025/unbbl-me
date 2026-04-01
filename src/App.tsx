import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Check,
  ChevronRight,
  Brain,
  Sparkles,
  Heart,
  Shield,
  Users,
  TrendingDown,
  Zap,
  ArrowRight,
  Menu,
  X,
  ChevronDown,
  Star,
  Clock,
  Globe,
  DollarSign,
  AlertTriangle,
  Twitter,
  Instagram,
  Linkedin,
  Youtube,
  Facebook,
  ExternalLink,
  HeartHandshake,
  Unlink,
} from "lucide-react";
import BubbleGame from "./BubbleGame";

/* ─── PayU Configuration ─── */

const PAYU_CONFIG = {
  key: import.meta.env.VITE_PAYU_MERCHANT_KEY || "YOUR_PAYU_MERCHANT_KEY",
  salt: import.meta.env.VITE_PAYU_SALT || "",
  isTest: import.meta.env.VITE_PAYU_TEST_MODE !== "false",
  amount: "99",
  productInfo: "unbbl.me Founding Member - 3 Months",
  successUrl: import.meta.env.VITE_PAYU_SUCCESS_URL || window.location.origin + "/payment-success",
  failureUrl: import.meta.env.VITE_PAYU_FAILURE_URL || window.location.origin + "/payment-failure",
};

declare global {
  interface Window {
    bolt?: {
      launch: (data: Record<string, string>, handlers: { responseHandler: (response: any) => void; catchException: (response: any) => void }) => void;
    };
  }
}

function generateTxnId(): string {
  return "UNBBL_" + Date.now() + "_" + Math.random().toString(36).substring(2, 9);
}

async function generateHash(params: Record<string, string>): Promise<string> {
  const hashString = `${params.key}|${params.txnid}|${params.amount}|${params.productinfo}|${params.firstname}|${params.email}|||||||||||${PAYU_CONFIG.salt}`;
  const encoder = new TextEncoder();
  const data = encoder.encode(hashString);
  const hashBuffer = await crypto.subtle.digest("SHA-512", data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
}

/* ─── Payment Modal ─── */

function PaymentModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [form, setForm] = useState({ firstName: "", lastName: "", email: "", phone: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError("");
  };

  const initiatePayment = useCallback(async () => {
    if (!form.firstName || !form.email || !form.phone) {
      setError("Please fill in all required fields.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      setError("Please enter a valid email address.");
      return;
    }
    if (form.phone.length < 10) {
      setError("Please enter a valid phone number.");
      return;
    }

    setLoading(true);

    const txnid = generateTxnId();
    const params: Record<string, string> = {
      key: PAYU_CONFIG.key,
      txnid,
      amount: PAYU_CONFIG.amount,
      productinfo: PAYU_CONFIG.productInfo,
      firstname: form.firstName,
      lastname: form.lastName,
      email: form.email,
      phone: form.phone,
      surl: PAYU_CONFIG.successUrl,
      furl: PAYU_CONFIG.failureUrl,
    };

    try {
      const hash = await generateHash(params);
      params.hash = hash;

      if (window.bolt) {
        window.bolt.launch(params, {
          responseHandler: (response: any) => {
            setLoading(false);
            if (response.response.txnStatus === "SUCCESS") {
              alert("Payment successful! Welcome to unbbl.me founding members.");
              onClose();
            } else {
              setError("Payment was not completed. Please try again.");
            }
          },
          catchException: (response: any) => {
            setLoading(false);
            setError(response.message || "Payment failed. Please try again.");
          },
        });
      } else {
        setError("Payment gateway is loading. Please try again in a moment.");
        setLoading(false);
      }
    } catch {
      setError("Something went wrong. Please try again.");
      setLoading(false);
    }
  }, [form, onClose]);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[100] flex items-center justify-center p-4"
        onClick={onClose}
      >
        <div className="absolute inset-0 bg-navy/60 backdrop-blur-sm" />
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          className="relative bg-white rounded-3xl shadow-2xl max-w-md w-full p-8 md:p-10 overflow-y-auto max-h-[90vh]"
          onClick={(e) => e.stopPropagation()}
        >
          <button onClick={onClose} className="absolute top-4 right-4 text-text-muted hover:text-navy transition-colors">
            <X className="w-5 h-5" />
          </button>

          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-teal-pastel mb-4">
              <Sparkles className="w-8 h-8 text-teal" />
            </div>
            <h3 className="font-serif text-2xl text-navy mb-2">Become a Founding Member</h3>
            <p className="text-text-muted text-sm">Complete your details to pre-order for <strong className="text-teal">$99/3 months</strong></p>
          </div>

          {error && (
            <div className="mb-6 p-3 bg-terracotta-pastel/50 border border-terracotta-light rounded-xl text-terracotta text-sm text-center">
              {error}
            </div>
          )}

          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-navy mb-1.5">First Name *</label>
                <input
                  name="firstName"
                  value={form.firstName}
                  onChange={handleChange}
                  className="w-full px-4 py-3 rounded-xl border border-teal-light/40 bg-cream/50 text-text text-sm outline-none focus:border-teal focus:ring-1 focus:ring-teal/20 transition-all"
                  placeholder="John"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-navy mb-1.5">Last Name</label>
                <input
                  name="lastName"
                  value={form.lastName}
                  onChange={handleChange}
                  className="w-full px-4 py-3 rounded-xl border border-teal-light/40 bg-cream/50 text-text text-sm outline-none focus:border-teal focus:ring-1 focus:ring-teal/20 transition-all"
                  placeholder="Doe"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy mb-1.5">Email Address *</label>
              <input
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                className="w-full px-4 py-3 rounded-xl border border-teal-light/40 bg-cream/50 text-text text-sm outline-none focus:border-teal focus:ring-1 focus:ring-teal/20 transition-all"
                placeholder="john@example.com"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy mb-1.5">Phone Number *</label>
              <input
                name="phone"
                type="tel"
                value={form.phone}
                onChange={handleChange}
                className="w-full px-4 py-3 rounded-xl border border-teal-light/40 bg-cream/50 text-text text-sm outline-none focus:border-teal focus:ring-1 focus:ring-teal/20 transition-all"
                placeholder="+91 98765 43210"
              />
            </div>
          </div>

          <button
            onClick={initiatePayment}
            disabled={loading}
            className="w-full mt-8 bg-teal text-white py-4 rounded-full font-bold text-lg shadow-xl shadow-teal/25 hover:bg-teal-dark active:scale-[0.98] transition-all duration-300 flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <svg className="animate-spin w-5 h-5" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Processing...
              </span>
            ) : (
              <>Pay $99 — Secure Your Spot <ArrowRight className="w-5 h-5" /></>
            )}
          </button>

          <div className="mt-4 flex items-center justify-center gap-4 text-xs text-text-muted">
            <span className="flex items-center gap-1"><Shield className="w-3 h-3" /> Secured by PayU</span>
            <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> 30-day money-back</span>
          </div>

          <div className="mt-6 pt-4 border-t border-teal-light/20 text-center">
            <p className="text-[10px] text-text-muted">
              Payments processed securely by PayU. By proceeding, you agree to our Terms of Service.
            </p>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

/* ─── Navbar ─── */

function Navbar({ onOpenPayment }: { onOpenPayment: () => void }) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled
          ? "bg-cream/80 glass shadow-lg shadow-teal/5 py-3"
          : "bg-transparent py-5"
      }`}
    >
      <div className="max-w-6xl mx-auto px-6 flex items-center justify-between">
        <a href="#" className="flex items-center gap-3">
          <img src="/logo-mandala.png" alt="unbbl.me" className="w-9 h-9 rounded-full" />
          <span className="text-xl font-bold tracking-tight text-navy">
            unbbl<span className="text-teal">.me</span>
          </span>
        </a>

        <div className="hidden md:flex items-center gap-8">
          <a href="#crisis" className="text-sm font-medium text-text-secondary hover:text-teal transition-colors">
            The Crisis
          </a>
          <a href="#relational" className="text-sm font-medium text-text-secondary hover:text-teal transition-colors">
            Relationships
          </a>
          <a href="#how" className="text-sm font-medium text-text-secondary hover:text-teal transition-colors">
            How It Works
          </a>
          <a href="#pricing" className="text-sm font-medium text-text-secondary hover:text-teal transition-colors">
            Pricing
          </a>
          <button
            onClick={onOpenPayment}
            className="bg-teal text-white px-6 py-2.5 rounded-full text-sm font-bold hover:bg-teal-dark transition-all active:scale-95 shadow-md shadow-teal/20"
          >
            Pre-order — $99
          </button>
        </div>

        <button onClick={() => setMobileOpen(!mobileOpen)} className="md:hidden text-navy">
          {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-cream/95 glass border-t border-teal-pastel"
          >
            <div className="px-6 py-6 flex flex-col gap-4">
              <a href="#crisis" onClick={() => setMobileOpen(false)} className="text-sm font-medium text-text-secondary">The Crisis</a>
              <a href="#relational" onClick={() => setMobileOpen(false)} className="text-sm font-medium text-text-secondary">Relationships</a>
              <a href="#how" onClick={() => setMobileOpen(false)} className="text-sm font-medium text-text-secondary">How It Works</a>
              <a href="#pricing" onClick={() => setMobileOpen(false)} className="text-sm font-medium text-text-secondary">Pricing</a>
              <button
                onClick={() => { setMobileOpen(false); onOpenPayment(); }}
                className="bg-teal text-white px-6 py-3 rounded-full text-sm font-bold text-center shadow-md"
              >
                Pre-order — $99
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}

/* ─── Hero ─── */

function Hero({ onOpenPayment }: { onOpenPayment: () => void }) {
  const [email, setEmail] = useState("");

  return (
    <section className="relative min-h-screen flex flex-col items-center justify-center text-center px-6 pt-24 pb-16 overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-10">
        <div className="absolute top-[-15%] right-[-15%] w-[600px] h-[600px] bg-teal-pastel/60 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] bg-rose-pastel/40 rounded-full blur-[100px]" />
        <div className="absolute top-[30%] left-[20%] w-[300px] h-[300px] bg-gold-pastel/40 rounded-full blur-[80px]" />
      </div>

      <div className="absolute inset-0 flex items-center justify-center -z-10 opacity-[0.04] pointer-events-none">
        <img src="/logo-mandala.png" alt="" className="w-[800px] h-[800px] object-contain animate-spin-slow" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, ease: "easeOut" }}
        className="max-w-4xl mx-auto relative z-10"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2, duration: 0.6 }}
          className="inline-flex items-center gap-2 px-5 py-2 mb-8 rounded-full bg-teal-pastel/60 border border-teal-light/50"
        >
          <Sparkles className="w-4 h-4 text-teal" />
          <span className="text-teal-dark text-sm font-semibold tracking-wide">
            Early Access — Only 500 Founding Memberships Available
          </span>
        </motion.div>

        <h1 className="font-serif text-5xl md:text-7xl lg:text-8xl text-navy leading-[1.05] mb-8">
          Pop the bubble of{" "}
          <span className="relative inline-block">
            <span className="gradient-text">conventional thinking</span>
            <svg className="absolute -bottom-2 left-0 w-full" viewBox="0 0 300 12" fill="none">
              <path d="M2 8C50 2 120 2 150 6C180 10 250 10 298 4" stroke="#2A9D8F" strokeWidth="3" strokeLinecap="round" opacity="0.4" />
            </svg>
          </span>
          <br />
          and step into the{" "}
          <span className="text-terracotta italic">extraordinary</span>.
        </h1>

        <p className="font-serif text-xl md:text-2xl text-teal italic mb-6 tracking-wide">
          Happily ever after.
        </p>

        <p className="text-lg md:text-xl text-text-secondary max-w-2xl mx-auto mb-12 leading-relaxed font-light">
          Self-doubt, resentment, status anxiety — invisible thought bubbles that don't 
          just trap <em>you</em>, they separate you from the people who matter most. 
          unbbl.me maps these mental barriers and helps you pop them — so you heal 
          yourself <strong>and</strong> your relationships.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 justify-center items-center max-w-lg mx-auto">
          <div className="flex items-center gap-2 px-5 py-3 bg-white rounded-full shadow-lg shadow-teal/5 border border-teal-light/30 w-full group focus-within:border-teal/40 focus-within:shadow-teal/10 transition-all">
            <input
              className="bg-transparent w-full text-text placeholder:text-text-muted outline-none text-sm"
              placeholder="Enter your email..."
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <button
            onClick={onOpenPayment}
            className="bg-teal text-white px-8 py-3.5 rounded-full font-bold text-sm whitespace-nowrap transition-all active:scale-95 hover:bg-teal-dark shadow-lg shadow-teal/25 flex items-center gap-2"
          >
            Pre-order $99 <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-6 flex items-center justify-center gap-6 text-sm text-text-muted">
          <span className="flex items-center gap-1.5">
            <Shield className="w-3.5 h-3.5" /> 30-day money-back guarantee
          </span>
          <span className="flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5" /> Beta access Q2 2026
          </span>
          <span className="flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5" /> 2,400+ already joined
          </span>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2, duration: 1 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2"
      >
        <ChevronDown className="w-6 h-6 text-teal animate-bounce" />
      </motion.div>
    </section>
  );
}

/* ─── Stats / Crisis Section ─── */

const stats = [
  {
    number: "1 Billion+",
    label: "people worldwide live with a mental health condition",
    source: "WHO, 2025",
    icon: <Globe className="w-6 h-6" />,
  },
  {
    number: "1 in 8",
    label: "people globally affected by mental disorders",
    source: "WHO, 2025",
    icon: <Users className="w-6 h-6" />,
  },
  {
    number: "$1 Trillion",
    label: "annual cost from depression & anxiety alone",
    source: "WHO, 2025",
    icon: <DollarSign className="w-6 h-6" />,
  },
  {
    number: "727,000",
    label: "lives lost to suicide every year",
    source: "WHO, 2021",
    icon: <AlertTriangle className="w-6 h-6" />,
  },
];

function CrisisSection() {
  return (
    <section id="crisis" className="relative py-24 md:py-32 overflow-hidden" style={{ backgroundColor: "#264653" }}>
      <div className="absolute inset-0 opacity-5 pointer-events-none">
        <img src="/logo-mandala.png" alt="" className="w-full h-full object-cover" />
      </div>

      <div className="max-w-6xl mx-auto px-6 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <span className="inline-flex items-center gap-2 px-5 py-2 mb-6 rounded-full text-xs font-bold tracking-widest uppercase" style={{ backgroundColor: "rgba(196, 90, 60, 0.25)", color: "#F0C4B8" }}>
            <AlertTriangle className="w-3.5 h-3.5" /> The Global Crisis
          </span>
          <h2 className="font-serif text-4xl md:text-5xl lg:text-6xl mb-6 leading-tight" style={{ color: "#FFFFFF" }}>
            This isn't a niche problem.<br />
            <span style={{ color: "#B8E8E0" }}>It's a global emergency.</span>
          </h2>
          <p className="text-lg max-w-2xl mx-auto leading-relaxed" style={{ color: "#A8C5D0" }}>
            Right now, more than a billion people are fighting invisible battles inside 
            their own minds. Mental health disorders are the second leading cause of 
            disability on Earth — yet less than 2% of health budgets address them. 
            The system is broken. We're building the fix.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1, duration: 0.6 }}
              className="rounded-2xl p-8 text-center transition-all group"
              style={{ backgroundColor: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.12)" }}
            >
              <div className="inline-flex items-center justify-center w-14 h-14 rounded-full mb-5 group-hover:scale-110 transition-transform" style={{ backgroundColor: "rgba(42, 157, 143, 0.25)", color: "#B8E8E0" }}>
                {stat.icon}
              </div>
              <div className="text-3xl md:text-4xl font-bold mb-3 tracking-tight" style={{ color: "#FFFFFF" }}>
                {stat.number}
              </div>
              <p className="text-sm leading-relaxed mb-3" style={{ color: "#A8C5D0" }}>
                {stat.label}
              </p>
              <span className="text-xs font-medium" style={{ color: "rgba(255,255,255,0.35)" }}>{stat.source}</span>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.5 }}
          className="mt-16 grid md:grid-cols-3 gap-6"
        >
          <div className="rounded-2xl p-6" style={{ backgroundColor: "rgba(196, 90, 60, 0.18)", border: "1px solid rgba(196, 90, 60, 0.25)" }}>
            <p className="text-sm font-semibold mb-2" style={{ color: "#F0C4B8" }}>Anxiety Disorders</p>
            <p className="text-3xl font-bold" style={{ color: "#FFFFFF" }}>359M</p>
            <p className="text-xs mt-1" style={{ color: "#A8C5D0" }}>people affected globally, including 72M children</p>
          </div>
          <div className="rounded-2xl p-6" style={{ backgroundColor: "rgba(199, 107, 138, 0.18)", border: "1px solid rgba(199, 107, 138, 0.25)" }}>
            <p className="text-sm font-semibold mb-2" style={{ color: "#F0C4D4" }}>Depression</p>
            <p className="text-3xl font-bold" style={{ color: "#FFFFFF" }}>280M</p>
            <p className="text-xs mt-1" style={{ color: "#A8C5D0" }}>people affected globally, including 23M children</p>
          </div>
          <div className="rounded-2xl p-6" style={{ backgroundColor: "rgba(42, 157, 143, 0.18)", border: "1px solid rgba(42, 157, 143, 0.25)" }}>
            <p className="text-sm font-semibold mb-2" style={{ color: "#B8E8E0" }}>Treatment Budget</p>
            <p className="text-3xl font-bold" style={{ color: "#FFFFFF" }}>Only 2%</p>
            <p className="text-xs mt-1" style={{ color: "#A8C5D0" }}>of global health budgets go to mental health</p>
          </div>
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.6 }}
          className="text-center mt-12 text-lg font-semibold"
          style={{ color: "#B8E8E0" }}
        >
          These aren't just numbers — they're your partner, your siblings, your closest friends. Every one of them is trapped in bubbles that separate them from the people they love.
        </motion.p>
      </div>
    </section>
  );
}

/* ─── Relational Health ─── */

const relationalBarriers = [
  {
    title: "Financial Differences",
    description: "Money becomes a wall — not because of the amount, but because of the unspoken judgments wrapped around it.",
    icon: <DollarSign className="w-6 h-6" />,
    color: "teal",
  },
  {
    title: "Hard Feelings",
    description: "Unresolved emotions from past encounters silently poison present interactions and future possibilities.",
    icon: <Heart className="w-6 h-6" />,
    color: "terracotta",
  },
  {
    title: "Status Anxiety",
    description: "The compulsive comparison game — am I enough? — that makes authentic connection feel impossible.",
    icon: <TrendingDown className="w-6 h-6" />,
    color: "rose",
  },
  {
    title: "Past Conflicts",
    description: "Old wounds that never healed, replaying in every new relationship until consciously broken.",
    icon: <Unlink className="w-6 h-6" />,
    color: "gold",
  },
  {
    title: "Misunderstandings",
    description: "Stories we tell ourselves about what others think — usually wrong, always damaging.",
    icon: <Brain className="w-6 h-6" />,
    color: "navy",
  },
  {
    title: "Mental Barriers",
    description: "The invisible prisons of ego, insecurity, and distrust that keep us fundamentally apart.",
    icon: <Shield className="w-6 h-6" />,
    color: "green",
  },
];

function RelationalHealth() {
  const colorMap: Record<string, { bg: string; icon: string; text: string; border: string }> = {
    teal: { bg: "bg-teal-pastel/40", icon: "bg-teal/10 text-teal", text: "text-teal-dark", border: "border-teal-light/50" },
    terracotta: { bg: "bg-terracotta-pastel/40", icon: "bg-terracotta/10 text-terracotta", text: "text-terracotta", border: "border-terracotta-light/50" },
    rose: { bg: "bg-rose-pastel/40", icon: "bg-rose/10 text-rose", text: "text-rose", border: "border-rose-light/50" },
    gold: { bg: "bg-gold-pastel/40", icon: "bg-gold/10 text-gold", text: "text-gold-dark", border: "border-gold-light/50" },
    navy: { bg: "bg-cream-dark", icon: "bg-navy/10 text-navy", text: "text-navy", border: "border-navy/20" },
    green: { bg: "bg-green-pastel/40", icon: "bg-green/10 text-green", text: "text-green", border: "border-green-light/50" },
  };

  return (
    <section id="relational" className="py-24 md:py-32 px-6 bg-cream overflow-hidden">
      <div className="max-w-6xl mx-auto">
        <div className="grid lg:grid-cols-2 gap-16 items-center mb-20">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
          >
            <span className="inline-flex items-center gap-2 px-4 py-1.5 mb-6 rounded-full bg-rose-pastel/60 text-rose text-xs font-bold tracking-widest uppercase">
              <HeartHandshake className="w-3.5 h-3.5" /> Beyond Personal Healing
            </span>
            <h2 className="font-serif text-4xl md:text-5xl lg:text-6xl text-navy mb-6 leading-tight">
              Your bubbles don't just trap{" "}
              <span className="text-teal italic">you</span> — they{" "}
              <span className="text-terracotta italic">separate</span> you
            </h2>
            <p className="text-text-secondary text-lg leading-relaxed mb-6">
              Every psychological bubble — self-doubt, resentment, jealousy, ego — isn't 
              just a personal prison. It's a wall between you and the people you love. These 
              invisible barriers prevent genuine interaction, fuel misunderstandings, and keep 
              humanity fundamentally disconnected.
            </p>
            <p className="text-text-secondary text-lg leading-relaxed">
              <strong className="text-navy">unbbl.me doesn't just heal you — it heals your relationships.</strong>{" "}
              When you pop a bubble of resentment, you don't just feel lighter. You make space 
              for forgiveness. When you burst the bubble of status anxiety, you stop competing 
              and start connecting.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="relative"
          >
            <div className="rounded-3xl overflow-hidden shadow-2xl shadow-teal/10 border border-teal-light/30">
              <img
                src="/infographic-relational.png"
                alt="Psychological bubbles — financial differences, hard feelings, status, misunderstandings, past conflicts — separating people and preventing interaction"
                className="w-full h-auto"
              />
            </div>
            <div className="absolute -bottom-4 -right-4 w-32 h-32 bg-teal-pastel/40 rounded-full blur-[60px] -z-10" />
            <div className="absolute -top-4 -left-4 w-24 h-24 bg-rose-pastel/40 rounded-full blur-[40px] -z-10" />
          </motion.div>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {relationalBarriers.map((barrier, i) => {
            const c = colorMap[barrier.color];
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08, duration: 0.5 }}
                className={`${c.bg} border ${c.border} rounded-2xl p-6 hover:shadow-lg transition-all duration-400 group`}
              >
                <div className={`${c.icon} w-12 h-12 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                  {barrier.icon}
                </div>
                <h3 className={`font-serif text-lg ${c.text} mb-2`}>{barrier.title}</h3>
                <p className="text-text-secondary text-sm leading-relaxed">{barrier.description}</p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ─── How It Works ─── */

const steps = [
  {
    step: "01",
    title: "Map Your Mental Barriers",
    description:
      "Our AI scans your journal entries, mood patterns, and behavioral signals to surface the exact thought bubbles keeping you stuck — and the ones damaging your relationships without you knowing.",
    icon: <Brain className="w-7 h-7" />,
    color: "teal",
  },
  {
    step: "02",
    title: "Weaken the Shackles",
    description:
      "Clinically-informed micro-exercises, breathwork protocols, and cognitive reframing techniques chip away at each bubble — healing not just your inner world, but how you show up for others.",
    icon: <TrendingDown className="w-7 h-7" />,
    color: "terracotta",
  },
  {
    step: "03",
    title: "Pop & Reconnect",
    description:
      "When a thought pattern no longer controls you, you feel it — clearer thinking, deeper empathy, genuine connection. Liberation for you, healing for every relationship you touch.",
    icon: <Sparkles className="w-7 h-7" />,
    color: "green",
  },
];

function HowItWorks() {
  return (
    <section id="how" className="py-24 md:py-32 px-6 overflow-hidden">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-20"
        >
          <span className="inline-block px-4 py-1.5 mb-6 rounded-full bg-teal-pastel/60 text-teal-dark text-xs font-bold tracking-widest uppercase">
            The Process
          </span>
          <h2 className="font-serif text-4xl md:text-5xl lg:text-6xl text-navy mb-6">
            From isolated to{" "}
            <span className="text-teal italic">liberated & connected</span>
          </h2>
          <p className="text-text-secondary text-lg max-w-xl mx-auto">
            No vague affirmations. No generic advice. A structured, AI-guided system 
            that frees you from mental shackles — and rebuilds the bridges between you 
            and the people who matter.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-8 md:gap-12">
          {steps.map((s, i) => {
            const colors: Record<string, { bg: string; icon: string; text: string; border: string }> = {
              teal: { bg: "bg-teal-pastel/50", icon: "bg-teal/10 text-teal", text: "text-teal-dark", border: "border-teal-light" },
              terracotta: { bg: "bg-terracotta-pastel/50", icon: "bg-terracotta/10 text-terracotta", text: "text-terracotta", border: "border-terracotta-light" },
              green: { bg: "bg-green-pastel/50", icon: "bg-green/10 text-green", text: "text-green", border: "border-green-light" },
            };
            const c = colors[s.color];
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15, duration: 0.6 }}
                className={`relative ${c.bg} border ${c.border} rounded-3xl p-10 hover:shadow-xl transition-all duration-500 group`}
              >
                <div className="flex items-center gap-4 mb-6">
                  <div className={`${c.icon} w-14 h-14 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform`}>
                    {s.icon}
                  </div>
                  <span className={`text-5xl font-bold ${c.text} opacity-20`}>{s.step}</span>
                </div>
                <h3 className={`font-serif text-2xl ${c.text} mb-4`}>{s.title}</h3>
                <p className="text-text-secondary leading-relaxed">{s.description}</p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ─── Social Proof / Testimonial ─── */

function SocialProof() {
  return (
    <section className="py-20 px-6 bg-cream-dark">
      <div className="max-w-4xl mx-auto text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
        >
          <div className="flex justify-center gap-1 mb-8">
            {[...Array(5)].map((_, i) => (
              <Star key={i} className="w-5 h-5 fill-gold text-gold" />
            ))}
          </div>
          <blockquote className="font-serif text-2xl md:text-3xl text-navy leading-relaxed mb-8 italic">
            "I thought my marriage was the problem. Turns out, the real problem was a 
            resentment bubble I'd been carrying for 12 years. Three weeks in, I popped it — 
            and for the first time, I could actually hear what my partner was saying. 
            This doesn't just change you. It changes everyone around you."
          </blockquote>
          <div className="flex items-center justify-center gap-4">
            <div className="w-12 h-12 rounded-full bg-teal-pastel flex items-center justify-center text-teal font-bold">
              S
            </div>
            <div className="text-left">
              <p className="font-semibold text-navy">Sarah M.</p>
              <p className="text-sm text-text-muted">Founding Beta Member, Product Designer</p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

/* ─── Features Grid ─── */

const features = [
  {
    icon: <Brain className="w-6 h-6" />,
    title: "Intelligent Bubble Mapping",
    description: "Our AI detects the hidden thought loops driving anxiety, self-sabotage, and relational friction — the ones you can't see on your own.",
    color: "teal",
  },
  {
    icon: <HeartHandshake className="w-6 h-6" />,
    title: "Relationship Repair Mode",
    description: "See exactly which of your thought bubbles are creating distance with specific people — partner, parent, friend — and get targeted exercises to dissolve the wall.",
    color: "rose",
  },
  {
    icon: <Users className="w-6 h-6" />,
    title: "Accountability Circles",
    description: "Small, curated groups of 8 people on similar journeys. Moderated by trained facilitators. Real connection, zero judgment — proof that popping bubbles brings people together.",
    color: "terracotta",
  },
  {
    icon: <Zap className="w-6 h-6" />,
    title: "Dual Progress Tracking",
    description: "Visual analytics for both personal liberation and relational health. Watch your bubbles shrink — and your connection quality rise.",
    color: "green",
  },
  {
    icon: <Shield className="w-6 h-6" />,
    title: "Clinical-Grade Privacy",
    description: "HIPAA-aligned, end-to-end encrypted. Your innermost thoughts never leave your control. We can't read them — and we never will.",
    color: "navy",
  },
  {
    icon: <Sparkles className="w-6 h-6" />,
    title: "2-Minute Daily Pops",
    description: "Micro-exercises delivered every morning targeting both personal patterns and relational triggers. Small daily effort, compounding transformation.",
    color: "gold",
  },
];

function FeaturesGrid() {
  const colorMap: Record<string, { bg: string; icon: string; title: string }> = {
    teal: { bg: "bg-teal-pastel/40", icon: "text-teal", title: "text-teal-dark" },
    rose: { bg: "bg-rose-pastel/40", icon: "text-rose", title: "text-rose" },
    terracotta: { bg: "bg-terracotta-pastel/40", icon: "text-terracotta", title: "text-terracotta" },
    green: { bg: "bg-green-pastel/40", icon: "text-green", title: "text-green" },
    navy: { bg: "bg-navy-pastel/40", icon: "text-navy", title: "text-navy" },
    gold: { bg: "bg-gold-pastel/40", icon: "text-gold", title: "text-gold" },
  };

  return (
    <section className="py-24 md:py-32 px-6">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <span className="inline-block px-4 py-1.5 mb-6 rounded-full bg-rose-pastel/60 text-rose text-xs font-bold tracking-widest uppercase">
            Features
          </span>
          <h2 className="font-serif text-4xl md:text-5xl text-navy mb-4">
            Everything you need to <span className="text-teal italic">unbubble</span>
          </h2>
          <p className="text-text-secondary max-w-xl mx-auto">
            Not another meditation app. A complete mental operating system designed to find, fight, and finish the thought patterns that control your life.
          </p>
        </motion.div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((f, i) => {
            const c = colorMap[f.color];
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className={`${c.bg} rounded-2xl p-8 border border-white/50 hover:shadow-lg transition-all duration-300 group`}
              >
                <div className={`${c.icon} mb-4 group-hover:scale-110 transition-transform`}>
                  {f.icon}
                </div>
                <h3 className={`font-semibold text-lg ${c.title} mb-2`}>{f.title}</h3>
                <p className="text-text-secondary text-sm leading-relaxed">{f.description}</p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ─── Pricing ─── */

const pricingFeatures = [
  "Full, unlimited access to the unbbl.me platform",
  "AI bubble mapping — personal & relational patterns",
  "Relationship Repair Mode — heal connections that matter",
  "Private accountability circle (8-person group)",
  "Daily 2-minute micro-pop exercises",
  "Dual progress tracking — personal & relational health",
  "Direct Slack access to the founding team",
  "Permanent Founding Member status & pricing",
];

function Pricing({ onOpenPayment }: { onOpenPayment: () => void }) {
  return (
    <section id="pricing" className="py-24 md:py-32 px-6 relative overflow-hidden">
      <div className="absolute inset-0 bg-cream-dark -z-10" />
      <div className="absolute top-[-20%] right-[-10%] w-[500px] h-[500px] bg-teal-pastel/30 rounded-full blur-[120px] -z-10" />
      <div className="absolute bottom-[-20%] left-[-10%] w-[400px] h-[400px] bg-terracotta-pastel/20 rounded-full blur-[100px] -z-10" />

      <div className="max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-14"
        >
          <span className="inline-block px-4 py-1.5 mb-6 rounded-full bg-terracotta-pastel/60 text-terracotta text-xs font-bold tracking-widest uppercase">
            Founding Member Pricing
          </span>
          <h2 className="font-serif text-4xl md:text-5xl lg:text-6xl text-navy mb-4">
            The cost of staying stuck is<br /><span className="text-teal italic">far higher than $99</span>
          </h2>
          <p className="text-text-secondary text-lg max-w-xl mx-auto">
            Lost opportunities. Strained relationships. Years spent on autopilot. 
            Lock in the founding rate today — only 500 spots at this price, then it's gone.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="relative"
        >
          <div className="absolute -top-5 left-1/2 -translate-x-1/2 z-20">
            <div className="bg-terracotta text-white px-8 py-2 rounded-full text-sm font-bold tracking-wide shadow-lg shadow-terracotta/20 flex items-center gap-2">
              <Zap className="w-4 h-4" /> Save $40 — Pre-Launch Only
            </div>
          </div>

          <div className="bg-white rounded-[2rem] shadow-2xl shadow-teal/8 border border-teal-light/30 overflow-hidden">
            <div className="grid md:grid-cols-2">
              <div className="p-10 md:p-14 flex flex-col justify-center">
                <p className="text-sm font-bold text-teal uppercase tracking-widest mb-6">
                  Founding Member — 3 Months
                </p>
                <div className="flex items-baseline gap-3 mb-2">
                  <span className="text-6xl md:text-7xl font-bold text-navy tracking-tight">$99</span>
                  <span className="text-text-muted text-lg">/3 months</span>
                </div>
                <div className="flex items-center gap-3 mb-8">
                  <span className="text-text-muted line-through text-lg">$139/3 months</span>
                  <span className="bg-green-pastel text-green text-xs font-bold px-3 py-1 rounded-full">
                    SAVE 29%
                  </span>
                </div>

                <p className="text-text-secondary text-sm mb-8 leading-relaxed">
                  That's <strong className="text-navy">$1.10/day</strong> — less than your morning coffee — to shatter the 
                  thought bubbles controlling your life and separating you from the people you love. 
                  After launch, the price rises to <strong className="text-navy">$139/quarter</strong>. Your founding rate stays locked forever.
                </p>

                <button
                  onClick={onOpenPayment}
                  className="w-full bg-teal text-white py-4 rounded-full font-bold text-lg shadow-xl shadow-teal/25 hover:bg-teal-dark active:scale-[0.98] transition-all duration-300 flex items-center justify-center gap-2"
                >
                  Claim Your Founding Spot <ArrowRight className="w-5 h-5" />
                </button>

                <div className="flex items-center justify-center gap-4 mt-4 text-xs text-text-muted">
                  <span className="flex items-center gap-1">
                    <Shield className="w-3 h-3" /> Money-back guarantee
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" /> Cancel anytime
                  </span>
                </div>
              </div>

              <div className="bg-teal-pastel/20 p-10 md:p-14 border-t md:border-t-0 md:border-l border-teal-light/30">
                <p className="font-semibold text-navy mb-6 text-lg">Everything included:</p>
                <ul className="space-y-4">
                  {pricingFeatures.map((feat, i) => (
                    <motion.li
                      key={i}
                      initial={{ opacity: 0, x: 10 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: i * 0.05 }}
                      className="flex items-start gap-3"
                    >
                      <div className="mt-0.5 bg-teal/10 p-1 rounded-full shrink-0">
                        <Check className="w-3.5 h-3.5 text-teal" />
                      </div>
                      <span className="text-sm text-text-secondary">{feat}</span>
                    </motion.li>
                  ))}
                </ul>

                <div className="mt-8 p-4 bg-white/60 rounded-xl border border-teal-light/20">
                  <p className="text-xs text-text-muted leading-relaxed">
                    <strong className="text-navy">Founding Member Perk:</strong> Pre-order now and
                    your $99/3mo rate is locked in forever. After launch, new members pay $139/3mo.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.3 }}
          className="mt-10 flex flex-wrap justify-center gap-8 text-sm text-text-muted"
        >
          <span className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-teal" /> 256-bit SSL Encrypted
          </span>
          <span className="flex items-center gap-2">
            <Check className="w-4 h-4 text-green" /> 30-Day Money Back
          </span>
          <span className="flex items-center gap-2">
            <Users className="w-4 h-4 text-terracotta" /> 2,400+ Pre-orders
          </span>
        </motion.div>
      </div>
    </section>
  );
}

/* ─── FAQ ─── */

const faqs = [
  {
    q: "How is this different from therapy or meditation apps?",
    a: "Therapy is invaluable but happens once a week. Meditation apps teach general calm but don't target your specific patterns. unbbl.me bridges the gap: it uses AI to find the exact thought loops holding you back, then gives you clinician-designed tools to break them — daily, on your schedule, measurably. Think of it as a personal pattern-breaking operating system that works alongside anything else you're doing.",
  },
  {
    q: "I'm skeptical. Does this actually work?",
    a: "Fair question. unbbl.me is built on established cognitive-behavioral science — the same frameworks behind the most effective therapeutic interventions in the world. The difference is delivery: we've made these techniques accessible through AI and micro-exercises so you don't need a therapist's office to use them. Our beta testers report noticeable shifts within the first 2-3 weeks. And with our 30-day money-back guarantee, there's zero financial risk to finding out for yourself.",
  },
  {
    q: "When do I get access? Is the product ready?",
    a: "Founding members get early beta access in Q2 2026, several weeks before our public launch in Q3 2026. You'll help shape the product with direct feedback access to our team. Your pre-order secures your spot and locks in the $99/quarter rate permanently.",
  },
  {
    q: "What if it doesn't work for me?",
    a: "We offer a full 30-day money-back guarantee after launch — no hoops, no forms, no questions asked. If unbbl.me doesn't create a meaningful shift in how you think and feel within the first month, we'll refund every cent. We're that confident.",
  },
  {
    q: "Is my personal data safe? This feels very private.",
    a: "It is private — and we treat it that way. All data is end-to-end encrypted using clinical-grade protocols. We can't read your entries, we never sell data, and we never will. You can export or delete everything at any time. Your mind is sovereign territory.",
  },
  {
    q: "Why $99 now instead of waiting for launch?",
    a: "Three reasons: First, you lock in the founding rate forever — after launch it's $139/quarter. Second, you get weeks of early beta access before anyone else. Third, founding members get permanent status including direct team access, priority features, and a voice in shaping the product. Once 500 founding spots are filled, this offer disappears.",
  },
];

function FAQ() {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <section className="py-24 md:py-32 px-6">
      <div className="max-w-3xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-14"
        >
          <h2 className="font-serif text-4xl md:text-5xl text-navy mb-4">
            Still on the fence? <span className="text-teal italic">Let's fix that.</span>
          </h2>
        </motion.div>

        <div className="space-y-3">
          {faqs.map((faq, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
              className="bg-white rounded-2xl border border-teal-light/20 overflow-hidden shadow-sm"
            >
              <button
                onClick={() => setOpen(open === i ? null : i)}
                className="w-full flex items-center justify-between p-6 text-left hover:bg-teal-pastel/10 transition-colors"
              >
                <span className="font-semibold text-navy pr-4">{faq.q}</span>
                <ChevronDown
                  className={`w-5 h-5 text-teal shrink-0 transition-transform ${
                    open === i ? "rotate-180" : ""
                  }`}
                />
              </button>
              <AnimatePresence>
                {open === i && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="overflow-hidden"
                  >
                    <p className="px-6 pb-6 text-text-secondary leading-relaxed">
                      {faq.a}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── Final CTA ─── */

function FinalCTA({ onOpenPayment }: { onOpenPayment: () => void }) {
  return (
    <section className="py-24 md:py-32 px-6 relative overflow-hidden">
      <div className="absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-gradient-to-br from-teal-pastel/40 via-cream to-rose-pastel/30" />
        <div className="absolute inset-0 flex items-center justify-center opacity-[0.03]">
          <img src="/logo-mandala.png" alt="" className="w-[700px] h-[700px] animate-spin-slow" />
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="max-w-3xl mx-auto text-center"
      >
        <h2 className="font-serif text-4xl md:text-5xl lg:text-6xl text-navy mb-6 leading-tight">
          Free yourself.<br />
          <span className="text-teal italic">Reconnect</span> with everyone.
        </h2>
        <p className="text-text-secondary text-lg mb-10 max-w-xl mx-auto leading-relaxed">
          That feeling right now? It's the first bubble becoming visible. Don't let it 
          re-form. Join 2,400+ people who've decided their thought bubbles won't 
          dictate their lives — or their relationships — any longer.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button
            onClick={onOpenPayment}
            className="bg-teal text-white px-10 py-4 rounded-full font-bold text-lg shadow-xl shadow-teal/25 hover:bg-teal-dark active:scale-95 transition-all flex items-center justify-center gap-2"
          >
            Become a Founding Member — $99 <ArrowRight className="w-5 h-5" />
          </button>
        </div>
        <p className="mt-6 text-sm text-text-muted">
          Only 500 founding spots. $99/quarter locked forever. 30-day money-back guarantee.
        </p>
      </motion.div>
    </section>
  );
}

/* ─── Social Links Placeholder ─── */

const socialLinks = [
  { icon: <Twitter className="w-5 h-5" />, label: "Twitter / X", href: "#" },
  { icon: <Instagram className="w-5 h-5" />, label: "Instagram", href: "#" },
  { icon: <Linkedin className="w-5 h-5" />, label: "LinkedIn", href: "#" },
  { icon: <Youtube className="w-5 h-5" />, label: "YouTube", href: "#" },
  { icon: <Facebook className="w-5 h-5" />, label: "Facebook", href: "#" },
];

/* ─── Footer ─── */

function Footer() {
  return (
    <footer style={{ backgroundColor: "#264653" }} className="py-16 px-6">
      <div className="max-w-6xl mx-auto">
        {/* Top row: Logo + Nav + Socials */}
        <div className="grid md:grid-cols-3 gap-10 mb-12 pb-12" style={{ borderBottom: "1px solid rgba(255,255,255,0.1)" }}>
          {/* Brand */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <img src="/logo-mandala.png" alt="unbbl.me" className="w-10 h-10 rounded-full" />
              <span className="text-xl font-bold" style={{ color: "#FFFFFF" }}>
                unbbl<span style={{ color: "#B8E8E0" }}>.me</span>
              </span>
            </div>
            <p className="text-sm leading-relaxed mb-6" style={{ color: "#A8C5D0" }}>
              Break free from limiting thought patterns. Pop the bubbles of your mind and unlock your highest living conditions.
            </p>
            {/* Social icons */}
            <div className="flex gap-3">
              {socialLinks.map((social, i) => (
                <a
                  key={i}
                  href={social.href}
                  aria-label={social.label}
                  title={social.label}
                  className="w-10 h-10 rounded-full flex items-center justify-center transition-all hover:scale-110"
                  style={{ backgroundColor: "rgba(255,255,255,0.08)", color: "#A8C5D0" }}
                  onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = "rgba(42, 157, 143, 0.3)"; e.currentTarget.style.color = "#B8E8E0"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.08)"; e.currentTarget.style.color = "#A8C5D0"; }}
                >
                  {social.icon}
                </a>
              ))}
            </div>
          </div>

          {/* Links */}
          <div className="flex flex-col gap-3">
            <p className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: "#B8E8E0" }}>Quick Links</p>
            <a href="#crisis" className="text-sm transition-colors" style={{ color: "#A8C5D0" }}>The Crisis</a>
            <a href="#how" className="text-sm transition-colors" style={{ color: "#A8C5D0" }}>How It Works</a>
            <a href="#pricing" className="text-sm transition-colors" style={{ color: "#A8C5D0" }}>Pricing</a>
            <a href="#" className="text-sm transition-colors" style={{ color: "#A8C5D0" }}>Privacy Policy</a>
            <a href="#" className="text-sm transition-colors" style={{ color: "#A8C5D0" }}>Terms of Service</a>
          </div>

          {/* Contact / Evoroq */}
          <div className="flex flex-col gap-3">
            <p className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: "#B8E8E0" }}>Contact</p>
            <a href="mailto:hello@unbbl.me" className="text-sm transition-colors" style={{ color: "#A8C5D0" }}>hello@unbbl.me</a>
            <p className="text-sm" style={{ color: "#A8C5D0" }}>Launching Q3 2026</p>

            <div className="mt-6 pt-4" style={{ borderTop: "1px solid rgba(255,255,255,0.08)" }}>
              <p className="text-xs uppercase tracking-widest mb-3" style={{ color: "rgba(255,255,255,0.3)" }}>A Product of</p>
              <a
                href="https://evoroq.com"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold transition-all hover:scale-105"
                style={{ backgroundColor: "rgba(42, 157, 143, 0.15)", color: "#B8E8E0", border: "1px solid rgba(42, 157, 143, 0.25)" }}
              >
                Evoroq <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <p className="text-xs mt-2" style={{ color: "rgba(255,255,255,0.25)" }}>Software Development Firm</p>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-sm" style={{ color: "rgba(255,255,255,0.3)" }}>
          <p>&copy; 2026 unbbl.me. All rights liberated.</p>
          <p className="flex items-center gap-1.5">
            Built with <Heart className="w-3 h-3" style={{ color: "rgba(199, 107, 138, 0.5)" }} /> by{" "}
            <a href="https://evoroq.com" target="_blank" rel="noopener noreferrer" className="underline" style={{ color: "#B8E8E0" }}>
              Evoroq
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}

/* ─── App ─── */

export default function App() {
  const [paymentOpen, setPaymentOpen] = useState(false);

  return (
    <div className="min-h-screen bg-cream relative">
      {/* Bubble game canvas — full page background, scrolls with content */}
      <BubbleGame />

      {/* All content sits above the canvas */}
      <div className="relative z-10">
        <Navbar onOpenPayment={() => setPaymentOpen(true)} />
        <main>
          <Hero onOpenPayment={() => setPaymentOpen(true)} />
          <CrisisSection />
          <RelationalHealth />
          <HowItWorks />
          <SocialProof />
          <FeaturesGrid />
          <Pricing onOpenPayment={() => setPaymentOpen(true)} />
          <FAQ />
          <FinalCTA onOpenPayment={() => setPaymentOpen(true)} />
        </main>
        <Footer />
      </div>
      <PaymentModal isOpen={paymentOpen} onClose={() => setPaymentOpen(false)} />
    </div>
  );
}
