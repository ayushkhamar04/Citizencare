import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { dashboardService } from '../services/miscServices';
import { BLOG_POSTS } from '../data/blogPosts';
import { CATEGORIES } from '../utils/constants';
import {
  PotholeRepairIllustration,
  TrafficSignalIllustration,
  StreetlightIllustration,
  CleanupIllustration,
} from '../components/WorkIllustrations';
import {
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  FilePlus2,
  Search,
  UserCheck,
  CheckCircle2,
  Clock,
  Wrench,
  FileText,
  Cpu,
  MapPin,
  ShieldCheck,
  Camera,
  Car,
  Trash2,
  Droplets,
  Zap,
  Waves,
  Building,
  Trees,
  PawPrint,
  Siren,
  FileSpreadsheet,
  ArrowRight,
  Headphones,
} from 'lucide-react';

const RECENT_WORK = [
  {
    title: 'Pothole repaired on MG Road Sector 4',
    department: 'Road & Infrastructure Dept',
    sla: '2 days',
    Illustration: PotholeRepairIllustration,
  },
  {
    title: 'Traffic signal restored at City Circle',
    department: 'Traffic Command Dept',
    sla: '1 day',
    Illustration: TrafficSignalIllustration,
  },
  {
    title: 'Streetlight replaced near Central Park',
    department: 'Electrical Services Dept',
    sla: '3 days',
    Illustration: StreetlightIllustration,
  },
  {
    title: 'Garbage cleared from Lake Road corner',
    department: 'Sanitation & Waste Dept',
    sla: 'Same day',
    Illustration: CleanupIllustration,
  },
];

const STEPS = [
  {
    num: '01',
    icon: Camera,
    title: 'Lodge Grievance',
    desc: 'Upload photo evidence and pin the exact street location on the light map.',
  },
  {
    num: '02',
    icon: Cpu,
    title: 'Automated Routing',
    desc: 'CivicFix classifies the issue and directs it to the responsible municipal department.',
  },
  {
    num: '03',
    icon: Clock,
    title: 'Department Action',
    desc: 'Officers accept the ticket, dispatch crews, and post timestamped status notes.',
  },
  {
    num: '04',
    icon: CheckCircle2,
    title: 'Proof & Closure',
    desc: 'Review up to 2 repair proof photos, confirm the fix, and rate service quality.',
  },
];

const CATEGORY_LUCIDE_ICONS = {
  Pothole: Car,
  Garbage: Trash2,
  'Water Leakage': Droplets,
  'Broken Streetlight': Zap,
  Drainage: Waves,
  'Illegal Construction': Building,
  'Fallen Tree': Trees,
  'Stray Animal': PawPrint,
  'Traffic Signal': Siren,
  Other: FileSpreadsheet,
};

const FAQS = [
  {
    q: 'Do I need an account to check complaint status on the Public Board?',
    a: 'No. The Public Dashboard is open 24×7 without login. You only need to sign in to lodge a new grievance, support an issue, or track your personal submissions.',
  },
  {
    q: 'How does automated department routing work?',
    a: 'When you upload a photo without picking a category manually, CivicFix analyzes the photo and routes it to the matching department automatically. If confidence is low, manual selection is always available.',
  },
  {
    q: 'What if the same civic issue is already reported nearby?',
    a: 'CivicFix checks open complaints in the same category within roughly 50 meters and flags possible duplicates so residents can upvote the existing report instead of splitting attention.',
  },
  {
    q: 'How do citizens verify that a repair was actually completed?',
    a: 'Officers can attach up to 2 repair proof photos when resolving a complaint. The reporting citizen reviews the proof photos and confirms completion before submitting a rating.',
  },
];

const SLIDES = [
  {
    id: 'ai-reporting',
    eyebrow: 'REPORT INFRASTRUCTURE ISSUES IN UNDER 60 SECONDS',
    headline: 'LODGE GRIEVANCES WITH PHOTO & GPS LOCATION',
    subtitle: 'Automated image classification routes every ticket straight to the responsible municipal department.',
    badgeMain: 'CIVICFIX',
    badgeTag: 'AI SMART ROUTING',
    ctaLabel: 'Lodge a Grievance',
    ctaTo: 'REPORT',
    secondaryLabel: 'View Public Status',
    secondaryTo: '/dashboard',
    icon: Cpu,
    sideTitle: 'Automated Triage',
    sideItems: ['Photo #1 Classification', 'Exact GPS Coordinates', 'Instant Department Dispatch'],
  },
  {
    id: 'public-sla',
    eyebrow: '24×7 PUBLIC ACCOUNTABILITY & TRANSPARENCY',
    headline: 'TRACK EVERY COMPLAINT FROM FILING TO REPAIR',
    subtitle: 'No login required to inspect department resolution rates, live incident maps, and monthly trend charts.',
    badgeMain: 'OPEN SLA',
    badgeTag: 'PUBLIC TRANSPARENCY BOARD',
    ctaLabel: 'Open Public Board',
    ctaTo: '/dashboard',
    secondaryLabel: 'About Departments',
    secondaryTo: '/about',
    icon: ShieldCheck,
    sideTitle: 'Live Oversight',
    sideItems: ['Interactive Street Map', '6-Month Resolution Trends', 'Department Performance Metrics'],
  },
  {
    id: 'proof-closure',
    eyebrow: 'COMMUNITY-VERIFIED MUNICIPAL REPAIRS',
    headline: 'UPVOTE URGENT HAZARDS & VERIFY COMPLETED WORK',
    subtitle: 'Duplicate-aware detection keeps department queues focused while repair proof photos verify every closure.',
    badgeMain: 'VERIFIED',
    badgeTag: 'PHOTO PROOF REDRESSAL',
    ctaLabel: 'Create Citizen Account',
    ctaTo: '/register',
    secondaryLabel: 'Read Latest Updates',
    secondaryTo: '/blog',
    icon: Headphones,
    sideTitle: 'Citizen-First Loop',
    sideItems: ['Max 2 Proof Photos per Repair', 'Citizen Confirmation Step', 'Department Quality Ratings'],
  },
];

export default function LandingPage() {
  const { user } = useAuth();
  const [counters, setCounters] = useState(null);
  const [recentlyResolved, setRecentlyResolved] = useState([]);
  const [slideIndex, setSlideIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    dashboardService
      .getPublic()
      .then((res) => {
        setCounters(res.data?.counters || null);
        setRecentlyResolved(res.data?.recentlyResolved || []);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (paused) return undefined;
    const timer = setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % SLIDES.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [paused]);

  const reportPath = user?.role === 'citizen' ? '/citizen/new' : user ? `/${user.role}` : '/register';
  const current = SLIDES[slideIndex];
  const SlideIcon = current.icon;

  const newsItems = [
    ...BLOG_POSTS.slice(0, 3).map((post) => {
      const d = new Date(post.date);
      return {
        key: post.slug,
        day: String(d.getDate()).padStart(2, '0'),
        monthYear: d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }).toUpperCase(),
        title: post.title,
        tag: post.category,
        to: `/blog/${post.slug}`,
      };
    }),
    ...recentlyResolved.slice(0, 2).map((item) => {
      const d = item.resolvedAt ? new Date(item.resolvedAt) : new Date();
      return {
        key: item._id,
        day: String(d.getDate()).padStart(2, '0'),
        monthYear: d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }).toUpperCase(),
        title: `Resolved: ${item.title} (${item.trackingId})`,
        tag: 'Resolved',
        to: `/dashboard`,
      };
    }),
  ];

  const prevSlide = () => setSlideIndex((prev) => (prev - 1 + SLIDES.length) % SLIDES.length);
  const nextSlide = () => setSlideIndex((prev) => (prev + 1) % SLIDES.length);

  return (
    <div className="bg-slate-50 text-slate-900">
      <section
        className="relative overflow-hidden border-b border-slate-200 hero-grid-pattern"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        <button
          type="button"
          onClick={prevSlide}
          aria-label="Previous slide"
          className="absolute left-0 top-1/2 z-10 -translate-y-1/2 rounded-r-md bg-navy-900 px-2 py-4 text-white hover:bg-teal-600 transition-colors"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>

        <button
          type="button"
          onClick={nextSlide}
          aria-label="Next slide"
          className="absolute right-0 top-1/2 z-10 -translate-y-1/2 rounded-l-md bg-navy-900 px-2 py-4 text-white hover:bg-teal-600 transition-colors"
        >
          <ChevronRight className="h-5 w-5" />
        </button>

        <div className="mx-auto grid max-w-6xl gap-8 px-12 py-14 sm:px-16 lg:grid-cols-12 lg:items-center lg:py-16 min-h-[340px]">
          <div className="lg:col-span-7 space-y-5">
            <p className="font-display text-xs font-bold uppercase tracking-[0.14em] text-teal-700">
              {current.eyebrow}
            </p>

            <h1 className="font-display text-2xl font-extrabold uppercase leading-tight tracking-tight text-navy-900 sm:text-4xl">
              {current.headline}
            </h1>

            <p className="max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base">
              {current.subtitle}
            </p>

            <div className="pt-1 space-y-2">
              <div className="flex flex-wrap items-center gap-3">
                <span className="font-display text-3xl font-extrabold tracking-widest text-navy-900 sm:text-4xl">
                  {current.badgeMain}
                </span>
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-teal-600 text-white shadow-sm">
                  <SlideIcon className="h-4 w-4" />
                </span>
              </div>
              <div className="inline-block rounded-full border border-navy-200 bg-navy-50 px-5 py-1 text-xs font-bold uppercase tracking-[0.14em] text-navy-800">
                {current.badgeTag}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                to={current.ctaTo === 'REPORT' ? reportPath : current.ctaTo}
                className="btn-primary text-xs uppercase tracking-wide"
              >
                <span>{current.ctaLabel}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to={current.secondaryTo}
                className="btn-secondary text-xs uppercase tracking-wide"
              >
                <span>{current.secondaryLabel}</span>
              </Link>
            </div>
          </div>

          <div className="hidden lg:col-span-5 lg:flex lg:justify-end">
            <div className="w-full max-w-sm rounded-xl border border-slate-200 bg-white p-6 shadow-gov-card space-y-4">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-navy-900 text-white">
                  <SlideIcon className="h-5 w-5 text-teal-300" />
                </div>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Portal Feature</p>
                  <p className="font-display text-lg font-extrabold text-navy-900">{current.sideTitle}</p>
                </div>
              </div>

              <ul className="space-y-2 text-sm">
                {current.sideItems.map((item) => (
                  <li
                    key={item}
                    className="flex items-center gap-2.5 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-800"
                  >
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-center gap-2 pb-4">
          {SLIDES.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setSlideIndex(idx)}
              aria-label={`Go to slide ${idx + 1}`}
              className={`h-1.5 rounded-full transition-all ${
                idx === slideIndex ? 'w-8 bg-teal-600' : 'w-4 bg-navy-200 hover:bg-navy-400'
              }`}
            />
          ))}
        </div>
      </section>

      <div className="bg-navy-900 px-4 py-2.5 text-center text-xs font-medium text-slate-100">
        <div className="mx-auto max-w-7xl">
          Citizens can lodge civic complaints 24&times;7 directly on this portal with photo evidence &amp; GPS location. Track progress openly on the{' '}
          <Link to="/dashboard" className="font-bold text-teal-300 underline hover:text-teal-200">
            Public Transparency Board
          </Link>
          .
        </div>
      </div>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7 panel-card p-6 space-y-5">
            <div>
              <h2 className="section-heading">About CivicFix</h2>
            </div>

            <p className="text-sm leading-relaxed text-slate-700">
              <strong className="text-navy-900">CivicFix</strong> is an online municipal grievance redress and monitoring platform available 24&times;7 to citizens for reporting infrastructure issues such as potholes, garbage accumulation, water leakage, broken streetlights, drainage blocks, and faulty traffic signals. It connects residents directly with responsible departments using role-based access for citizens, officers, and administrators.
            </p>

            <p className="text-sm leading-relaxed text-slate-700">
              Every lodged grievance receives a unique tracking ID, automated or manual department routing, timestamped progress updates, and proof-of-repair photos before verified closure.
            </p>

            <div className="grid gap-3 pt-2 sm:grid-cols-3">
              <Link
                to={reportPath}
                className="flex flex-col gap-2 rounded-lg border border-teal-200 bg-teal-50/60 p-4 transition-all hover:border-teal-500 hover:bg-white hover:shadow-gov-card"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-600 text-white">
                  <FilePlus2 className="h-4 w-4" />
                </span>
                <span className="font-display text-sm font-bold text-navy-900">Lodge Grievance</span>
                <span className="text-xs text-slate-600">Report with photo &amp; GPS pin</span>
              </Link>

              <Link
                to="/dashboard"
                className="flex flex-col gap-2 rounded-lg border border-slate-200 bg-slate-50 p-4 transition-all hover:border-navy-400 hover:bg-white hover:shadow-gov-card"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-navy-900 text-white">
                  <Search className="h-4 w-4" />
                </span>
                <span className="font-display text-sm font-bold text-navy-900">View Status</span>
                <span className="text-xs text-slate-600">Open map &amp; SLA dashboard</span>
              </Link>

              <Link
                to={user ? `/${user.role}` : '/login'}
                className="flex flex-col gap-2 rounded-lg border border-slate-200 bg-slate-50 p-4 transition-all hover:border-navy-400 hover:bg-white hover:shadow-gov-card"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-navy-200 bg-white text-navy-800">
                  <UserCheck className="h-4 w-4" />
                </span>
                <span className="font-display text-sm font-bold text-navy-900">
                  {user ? 'My Workspace' : 'Sign In'}
                </span>
                <span className="text-xs text-slate-600">Track or manage assigned tickets</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 panel-card flex flex-col p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="section-heading">What&apos;s New</h2>
              <Link to="/blog" className="text-xs font-bold text-teal-700 hover:text-teal-800 hover:underline">
                View All &rarr;
              </Link>
            </div>

            <div className="divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white overflow-hidden">
              {newsItems.map((item) => {
                const isResolved = item.tag === 'Resolved';
                return (
                  <Link
                    key={item.key}
                    to={item.to}
                    className="flex items-center gap-3.5 p-3.5 hover:bg-slate-50 transition-colors"
                  >
                    <div className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-md border border-navy-200 bg-navy-50 text-center leading-tight">
                      <span className="font-display text-lg font-extrabold text-navy-900">{item.day}</span>
                      <span className="text-[9px] font-bold text-navy-600">{item.monthYear}</span>
                    </div>
                    <div className="min-w-0 flex-1 space-y-1">
                      <p className="line-clamp-2 text-xs font-semibold leading-snug text-slate-900">
                        {item.title}
                      </p>
                      <span
                        className={`inline-block rounded border px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                          isResolved
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                            : 'border-navy-200 bg-navy-50 text-navy-700'
                        }`}
                      >
                        {item.tag}
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-12 sm:px-6">
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {[
            { label: 'Total Grievances', value: counters?.total, icon: FileText, bar: 'bg-navy-800', iconCls: 'border-navy-100 bg-navy-50 text-navy-800', valCls: 'text-navy-900' },
            { label: 'Pending Review', value: counters?.pending, icon: Clock, bar: 'bg-amber-500', iconCls: 'border-amber-200 bg-amber-50 text-amber-700', valCls: 'text-navy-900' },
            { label: 'Work In Progress', value: counters?.inProgress, icon: Wrench, bar: 'bg-teal-600', iconCls: 'border-teal-200 bg-teal-50 text-teal-700', valCls: 'text-navy-900' },
            { label: 'Resolved Reports', value: counters?.resolved, icon: CheckCircle2, bar: 'bg-emerald-600', iconCls: 'border-emerald-200 bg-emerald-50 text-emerald-700', valCls: 'text-emerald-700' },
          ].map((s) => (
            <div
              key={s.label}
              className="relative overflow-hidden rounded-xl border border-slate-200 bg-white p-5 shadow-gov-card"
            >
              <div className={`absolute left-0 right-0 top-0 h-1 ${s.bar}`} />
              <div className="flex items-center justify-between gap-2">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-600">{s.label}</p>
                <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${s.iconCls}`}>
                  <s.icon className="h-4 w-4" />
                </span>
              </div>
              <p className={`mt-2 font-display text-3xl font-extrabold ${s.valCls}`}>
                {s.value ?? '—'}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="border-y border-slate-200 bg-white py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 space-y-8">
          <div className="text-center space-y-2">
            <h2 className="section-heading">Grievance Redressal Process</h2>
            <p className="text-sm text-slate-600">
              Four transparent steps from citizen complaint to verified repair.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((step, idx) => (
              <div
                key={step.num}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-5 shadow-gov-card space-y-3 hover:border-teal-300 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`flex h-10 w-10 items-center justify-center rounded-lg text-white ${
                      idx === STEPS.length - 1 ? 'bg-emerald-600' : idx === 0 ? 'bg-teal-600' : 'bg-navy-900'
                    }`}
                  >
                    <step.icon className="h-5 w-5" />
                  </span>
                  <span className="font-mono text-2xl font-extrabold text-navy-200">{step.num}</span>
                </div>
                <h3 className="font-display text-base font-bold text-navy-900">{step.title}</h3>
                <p className="text-xs leading-relaxed text-slate-600">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 space-y-8">
        <div className="text-center space-y-2">
          <h2 className="section-heading">Covered Civic Categories</h2>
          <p className="text-sm text-slate-600">
            Each category routes automatically to the designated municipal department.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 md:grid-cols-5">
          {CATEGORIES.map((cat) => {
            const Icon = CATEGORY_LUCIDE_ICONS[cat] || FileSpreadsheet;
            return (
              <div
                key={cat}
                className="flex flex-col items-center gap-2 rounded-xl border border-slate-200 bg-white p-4 text-center shadow-gov-card hover:border-teal-400 transition-colors"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-navy-100 bg-navy-50 text-navy-800">
                  <Icon className="h-5 w-5" />
                </div>
                <span className="text-xs font-bold text-navy-900">{cat}</span>
              </div>
            );
          })}
        </div>
      </section>

      <section className="border-t border-slate-200 bg-white py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 space-y-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="section-heading">Recently Resolved Examples</h2>
            <Link to="/dashboard" className="text-xs font-bold uppercase tracking-wide text-teal-700 hover:text-teal-800 hover:underline">
              Open Full Public Board &rarr;
            </Link>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {RECENT_WORK.map(({ title, department, sla, Illustration }) => (
              <div key={title} className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-gov-card hover:shadow-gov-hover transition-shadow">
                <div className="aspect-[4/3] bg-navy-50">
                  <Illustration />
                </div>
                <div className="p-4 space-y-1.5">
                  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold uppercase text-emerald-700">
                    <CheckCircle2 className="h-3 w-3" /> Resolved &middot; {sla}
                  </span>
                  <h3 className="font-display text-sm font-bold text-navy-900 line-clamp-1">{title}</h3>
                  <p className="text-xs text-slate-600">{department}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="faqs" className="mx-auto max-w-4xl px-4 py-12 sm:px-6 space-y-6">
        <div className="text-center space-y-2">
          <h2 className="section-heading">Frequently Asked Questions</h2>
        </div>

        <div className="space-y-2.5">
          {FAQS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={item.q} className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-gov-card">
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-3.5 text-left text-sm font-bold text-navy-900 hover:bg-slate-50"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-teal-600 transition-transform ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="border-t border-slate-200 bg-slate-50 px-5 py-3.5 text-sm leading-relaxed text-slate-700">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <section className="border-t border-navy-800 bg-navy-900 px-4 py-12 text-center text-white">
        <div className="mx-auto max-w-3xl space-y-3">
          <h2 className="font-display text-2xl font-extrabold uppercase tracking-wide text-white">
            Have a Civic Issue to Report?
          </h2>
          <p className="text-sm text-slate-300">
            Lodge your complaint online in less than 60 seconds and follow every update transparently.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              to={reportPath}
              className="btn-primary"
            >
              <FilePlus2 className="h-4 w-4" />
              <span>Lodge a Grievance</span>
            </Link>
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-2 rounded-lg border border-white/30 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/10 transition-colors"
            >
              <MapPin className="h-4 w-4" />
              <span>Explore Public Map</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
