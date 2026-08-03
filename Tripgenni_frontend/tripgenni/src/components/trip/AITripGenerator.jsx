import { useState, useRef } from 'react';
import {
  FaMagic, FaSpinner, FaTimes, FaCopy, FaCheck,
  FaDownload, FaStar, FaUtensils, FaSuitcase,
  FaMapMarkerAlt, FaCalendarAlt, FaRupeeSign,
  FaChevronDown, FaChevronUp, FaInfoCircle,
  FaSun, FaCloudSun, FaMoon, FaBed, FaWalking
} from 'react-icons/fa';
import toast from 'react-hot-toast';
import { aiService } from '../../services/ai.service';
import { authService } from '../../services/auth.service';

// ──────────────────────────────────────────
//  CONSTANTS
// ──────────────────────────────────────────
const TRAVEL_STYLES = [
  { value: 'budget',   label: '💰 Budget',   ring: 'ring-green-400',  bg: 'bg-green-50',  text: 'text-green-700',  active: 'bg-green-500' },
  { value: 'balanced', label: '⚖️ Balanced',  ring: 'ring-blue-400',   bg: 'bg-blue-50',   text: 'text-blue-700',   active: 'bg-blue-500'  },
  { value: 'luxury',   label: '✨ Luxury',    ring: 'ring-purple-400', bg: 'bg-purple-50', text: 'text-purple-700', active: 'bg-purple-500'},
];

const INTERESTS = [
  '🏛️ History', '🍜 Food', '🌳 Nature', '🎯 Adventure',
  '🛍️ Shopping', '🎨 Art', '🌙 Nightlife', '📸 Photography',
];

const fmt = (amount) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency', currency: 'INR',
    minimumFractionDigits: 0, maximumFractionDigits: 0,
  }).format(amount ?? 0);

// ──────────────────────────────────────────
//  SUB-COMPONENTS
// ──────────────────────────────────────────

/** Thin gradient header bar */
const PanelHeader = ({ onClose }) => (
  <div className="bg-gradient-to-r from-violet-600 via-purple-600 to-blue-600 px-6 py-4 flex justify-between items-center">
    <div className="flex items-center gap-3">
      <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center backdrop-blur-sm">
        <FaMagic className="text-white text-lg" />
      </div>
      <div>
        <h3 className="text-white font-bold text-lg leading-tight">AI Trip Planner</h3>
        <p className="text-white/70 text-xs">Powered by Gemini AI</p>
      </div>
    </div>
    <button
      onClick={onClose}
      className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/25 flex items-center justify-center transition text-white"
    >
      <FaTimes />
    </button>
  </div>
);

/** Trip meta chips */
const MetaStrip = ({ destination, totalDays, budget }) => (
  <div className="flex flex-wrap gap-2 mb-5">
    {[
      { icon: <FaMapMarkerAlt />, label: destination, color: 'bg-rose-50 text-rose-700 ring-rose-200' },
      { icon: <FaCalendarAlt />,  label: `${totalDays} days`,  color: 'bg-amber-50 text-amber-700 ring-amber-200' },
      { icon: <FaRupeeSign />,    label: fmt(budget),          color: 'bg-emerald-50 text-emerald-700 ring-emerald-200' },
    ].map(({ icon, label, color }) => (
      <span key={label} className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold ring-1 ${color}`}>
        {icon} {label}
      </span>
    ))}
  </div>
);

/** Travel-style selector */
const StylePicker = ({ value, onChange }) => (
  <div className="mb-5">
    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Travel Style</p>
    <div className="grid grid-cols-3 gap-2">
      {TRAVEL_STYLES.map(s => (
        <button
          key={s.value}
          onClick={() => onChange(s.value)}
          className={`py-2.5 rounded-xl text-sm font-medium border-2 transition-all ${
            value === s.value
              ? `${s.active} text-white border-transparent shadow-md scale-[1.03]`
              : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300'
          }`}
        >
          {s.label}
        </button>
      ))}
    </div>
  </div>
);

/** Interest multi-select */
const InterestPicker = ({ selected, onToggle }) => (
  <div className="mb-6">
    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Your Interests</p>
    <div className="flex flex-wrap gap-2">
      {INTERESTS.map(i => (
        <button
          key={i}
          onClick={() => onToggle(i)}
          className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
            selected.includes(i)
              ? 'bg-violet-500 text-white border-violet-500 shadow-sm'
              : 'bg-white border-gray-200 text-gray-600 hover:border-violet-300'
          }`}
        >
          {i}
        </button>
      ))}
    </div>
  </div>
);

/** Animated loading skeleton */
const LoadingSkeleton = () => (
  <div className="mt-6 space-y-4 animate-pulse">
    <div className="h-4 bg-gray-200 rounded w-3/4" />
    <div className="h-4 bg-gray-200 rounded w-full" />
    <div className="h-4 bg-gray-200 rounded w-5/6" />
    <div className="h-24 bg-gradient-to-r from-gray-200 to-gray-100 rounded-xl" />
    <div className="h-4 bg-gray-200 rounded w-2/3" />
    <div className="h-4 bg-gray-200 rounded w-4/5" />
    <p className="text-center text-sm text-violet-500 font-medium pt-2">
      ✨ Crafting your perfect trip…
    </p>
  </div>
);

/** Single day card */
const DayCard = ({ day }) => {
  const [open, setOpen] = useState(true);
  return (
    <div className="border border-gray-100 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow">
      {/* Day header */}
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between px-5 py-3.5 bg-gradient-to-r from-violet-50 to-blue-50"
      >
        <div className="flex items-center gap-3">
          <span className="w-8 h-8 rounded-full bg-violet-600 text-white text-sm font-bold flex items-center justify-center shrink-0">
            {day.day}
          </span>
          <span className="font-semibold text-gray-800 text-left">{day.title}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full">
            {fmt(day.estimatedCost)}
          </span>
          {open ? <FaChevronUp className="text-gray-400 text-xs" /> : <FaChevronDown className="text-gray-400 text-xs" />}
        </div>
      </button>

      {open && (
        <div className="px-5 py-4 space-y-3 bg-white">
          {/* Activity slots */}
          {[
            { icon: <FaSun className="text-amber-400" />,     label: 'Morning',   value: day.morning },
            { icon: <FaCloudSun className="text-orange-400" />, label: 'Afternoon', value: day.afternoon },
            { icon: <FaMoon className="text-indigo-400" />,   label: 'Evening',   value: day.evening },
          ].filter(({ value }) => value).map(({ icon, label, value }) => (
            <div key={label} className="flex gap-3">
              <div className="mt-0.5 w-5 shrink-0">{icon}</div>
              <div>
                <p className="text-xs font-semibold text-gray-500 mb-0.5">{label}</p>
                <p className="text-sm text-gray-700">{value}</p>
              </div>
            </div>
          ))}

          {(!day.morning && !day.afternoon && !day.evening && Array.isArray(day.activities)) && (
            <div className="space-y-2">
              <p className="text-xs font-semibold text-gray-500">Activities</p>
              {day.activities.map((activity, idx) => (
                <p key={idx} className="text-sm text-gray-700">
                  {typeof activity === 'string'
                    ? activity
                    : `${activity.name || 'Activity'}${activity.location ? ` · ${activity.location}` : ''}${activity.time ? ` · ${activity.time}` : ''}`}
                </p>
              ))}
            </div>
          )}

          {/* Meals */}
          {day.meals && (
            <div className="mt-3 bg-amber-50 rounded-xl p-3 border border-amber-100">
              <p className="text-xs font-semibold text-amber-700 mb-2 flex items-center gap-1">
                <FaUtensils className="text-amber-500" /> Meals
              </p>
              <div className="grid grid-cols-3 gap-2 text-xs text-gray-700">
                {['breakfast', 'lunch', 'dinner'].map(m => (
                  <div key={m} className="bg-white rounded-lg p-2 shadow-sm">
                    <p className="font-semibold capitalize text-amber-600">{m}</p>
                    <p>{day.meals[m]}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Accommodation */}
          {day.accommodation && (
            <div className="flex gap-3 bg-blue-50 rounded-xl p-3 border border-blue-100">
              <FaBed className="text-blue-400 mt-0.5 shrink-0" />
              <div>
                <p className="text-xs font-semibold text-blue-700">Stay</p>
                <p className="text-sm text-gray-700">{day.accommodation}</p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

/** Budget doughnut-style breakdown */
const BudgetCard = ({ breakdown, total }) => {
  const rows = [
    { key: 'travel',        label: '✈️ Travel',       color: 'bg-blue-500'   },
    { key: 'stay',          label: '🏨 Stay',          color: 'bg-violet-500' },
    { key: 'food',          label: '🍽️ Food',          color: 'bg-amber-500'  },
    { key: 'activities',    label: '🎯 Activities',    color: 'bg-rose-500'   },
    { key: 'miscellaneous', label: '🎒 Misc',          color: 'bg-gray-400'   },
  ].filter(r => breakdown?.[r.key]);

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      <div className="bg-gradient-to-r from-violet-600 to-blue-600 px-5 py-3">
        <h4 className="font-bold text-white text-sm">💰 Budget Breakdown</h4>
      </div>
      <div className="p-5 space-y-3">
        {rows.map(({ key, label, color }) => {
          const val = breakdown[key] ?? 0;
          const pct = total ? Math.round((val / total) * 100) : 0;
          return (
            <div key={key}>
              <div className="flex justify-between text-xs text-gray-600 mb-1">
                <span>{label}</span>
                <span className="font-semibold">{fmt(val)} <span className="text-gray-400">({pct}%)</span></span>
              </div>
              <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                <div className={`h-full ${color} rounded-full`} style={{ width: `${pct}%` }} />
              </div>
            </div>
          );
        })}
        <div className="pt-3 border-t border-dashed border-gray-200 flex justify-between font-bold text-sm">
          <span className="text-gray-700">Total</span>
          <span className="text-violet-600">{fmt(total)}</span>
        </div>
      </div>
    </div>
  );
};

/** Tips card */
const TipsCard = ({ tips }) => (
  <div className="bg-sky-50 rounded-2xl border border-sky-100 p-5">
    <h4 className="font-bold text-sky-800 text-sm mb-3 flex items-center gap-2">
      <FaStar className="text-yellow-400" /> Travel Tips
    </h4>
    <ul className="space-y-2">
      {tips.map((t, i) => (
        <li key={i} className="flex gap-2 text-sm text-sky-700">
          <span className="text-sky-400 font-bold shrink-0">✓</span> {t}
        </li>
      ))}
    </ul>
  </div>
);

/** Packing list card */
const PackingCard = ({ items }) => (
  <div className="bg-emerald-50 rounded-2xl border border-emerald-100 p-5">
    <h4 className="font-bold text-emerald-800 text-sm mb-3 flex items-center gap-2">
      <FaSuitcase className="text-emerald-500" /> Packing List
    </h4>
    <ul className="space-y-1.5">
      {items.map((item, i) => (
        <li key={i} className="flex gap-2 text-sm text-emerald-700">
          <span className="shrink-0">📦</span> {item}
        </li>
      ))}
    </ul>
  </div>
);

/** Local cuisine chips */
const CuisineCard = ({ dishes }) => (
  <div className="bg-orange-50 rounded-2xl border border-orange-100 p-5">
    <h4 className="font-bold text-orange-800 text-sm mb-3 flex items-center gap-2">
      <FaUtensils className="text-orange-500" /> Must-Try Local Cuisine
    </h4>
    <div className="flex flex-wrap gap-2">
      {dishes.map((d, i) => (
        <span key={i} className="px-3 py-1.5 bg-orange-100 text-orange-700 rounded-full text-xs font-medium">
          🍽️ {d}
        </span>
      ))}
    </div>
  </div>
);

/** Best time banner */
const BestTimeBanner = ({ text }) => (
  <div className="flex gap-3 bg-teal-50 rounded-xl border border-teal-100 p-4">
    <FaInfoCircle className="text-teal-400 mt-0.5 shrink-0" />
    <div>
      <p className="text-xs font-semibold text-teal-700 mb-0.5">Best Time to Visit</p>
      <p className="text-sm text-teal-800">{text}</p>
    </div>
  </div>
);

// ──────────────────────────────────────────
//  MAIN COMPONENT
// ──────────────────────────────────────────
const AITripGenerator = ({
  tripId, destination, startDate, endDate,
  budget, startingPoint, onGenerated
}) => {
  const [isOpen,       setIsOpen]       = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [tripPlan,     setTripPlan]     = useState(null);
  const [error,        setError]        = useState(null);
  const [travelStyle,  setTravelStyle]  = useState('balanced');
  const [interests,    setInterests]    = useState([]);
  const [copied,       setCopied]       = useState(false);

  const abortRef = useRef(null);
  const totalDays = Math.max(
    1,
    Math.ceil((new Date(endDate) - new Date(startDate)) / 86_400_000) 
  );

  const toggleInterest = (i) =>
    setInterests(prev => prev.includes(i) ? prev.filter(x => x !== i) : [...prev, i]);

  const handleGenerate = async () => {
    if (isGenerating) {
      abortRef.current?.abort();
      setIsGenerating(false);
      toast.info('Generation cancelled');
      return;
    }

    setIsGenerating(true);
    setTripPlan(null);
    setError(null);
    abortRef.current = new AbortController();
    const user = authService.getCurrentUser();

    try {
      const response = await aiService.generateItinerary({
        tripId,
        destination,
        startingPoint: startingPoint || 'your location',
        days:          totalDays,
        budget:        Number(budget) || 50000,
        travelStyle,
        interests,
        startDate,
        endDate,
        userId:        user?.userId,
        groupSize:     1,
      });

      // response from backend is already validated JSON
      const plan = typeof response === 'string' ? JSON.parse(response) : response;
      setTripPlan(plan);
      onGenerated?.(plan);
      toast.success('✨ Your trip plan is ready!');
    } catch (err) {
      console.error(err);
      setError('Could not generate trip plan. Please try again.');
      toast.error('Generation failed');
    } finally {
      setIsGenerating(false);
      abortRef.current = null;
    }
  };

  const copyPlan = () => {
    if (!tripPlan) return;
    navigator.clipboard.writeText(JSON.stringify(tripPlan, null, 2));
    setCopied(true);
    toast.success('Copied to clipboard!');
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadPlan = () => {
    if (!tripPlan) return;
    const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <title>${destination} Trip Plan</title>
  <style>
    body{font-family:system-ui,sans-serif;max-width:820px;margin:40px auto;padding:0 20px;color:#1f2937}
    h1{background:linear-gradient(135deg,#7c3aed,#2563eb);-webkit-background-clip:text;-webkit-text-fill-color:transparent;font-size:2rem}
    .summary{background:#f5f3ff;border-left:4px solid #7c3aed;padding:16px 20px;border-radius:8px;margin:20px 0}
    .day{border:1px solid #e5e7eb;border-radius:12px;margin:20px 0;overflow:hidden}
    .day-header{background:linear-gradient(to right,#f5f3ff,#eff6ff);padding:12px 20px;font-weight:700;color:#4c1d95}
    .day-body{padding:16px 20px}
    .budget{background:linear-gradient(135deg,#7c3aed,#2563eb);color:#fff;padding:20px;border-radius:12px;margin:20px 0}
    .budget table{width:100%;border-collapse:collapse}
    .budget td{padding:6px 0}
    .tip{padding:8px 0 8px 20px;border-bottom:1px solid #e5e7eb}
    ul{padding-left:20px}
    footer{text-align:center;color:#9ca3af;font-size:12px;margin-top:40px}
  </style>
</head>
<body>
  <h1>✈️ ${destination} Trip Plan</h1>
  <div class="summary"><strong>Trip Summary:</strong> ${tripPlan.tripSummary}</div>

  ${(tripPlan.dailyItinerary || []).map(d => `
  <div class="day">
    <div class="day-header">Day ${d.day}: ${d.title} — <span style="color:#059669">${fmt(d.estimatedCost)}</span></div>
    <div class="day-body">
      <p>🌅 <strong>Morning:</strong> ${d.morning}</p>
      <p>☀️ <strong>Afternoon:</strong> ${d.afternoon}</p>
      <p>🌙 <strong>Evening:</strong> ${d.evening}</p>
      <p>🏨 <strong>Stay:</strong> ${d.accommodation}</p>
    </div>
  </div>`).join('')}

  <div class="budget">
    <h3 style="margin:0 0 12px">💰 Budget Breakdown</h3>
    <table>
      ${Object.entries(tripPlan.budgetBreakdown || {}).map(([k, v]) =>
        `<tr><td style="text-transform:capitalize">${k}</td><td style="text-align:right">${fmt(v)}</td></tr>`
      ).join('')}
      <tr style="font-size:1.1rem;font-weight:700;border-top:1px solid rgba(255,255,255,.4)">
        <td>Total</td><td style="text-align:right">${fmt(tripPlan.totalBudget)}</td>
      </tr>
    </table>
  </div>

  <h3>✨ Travel Tips</h3>
  ${(tripPlan.tips || []).map(t => `<div class="tip">✓ ${t}</div>`).join('')}

  <h3>📦 Packing List</h3>
  <ul>${(tripPlan.packingList || []).map(i => `<li>${i}</li>`).join('')}</ul>

  <h3>🍽️ Must-Try Cuisine</h3>
  <ul>${(tripPlan.localCuisine || []).map(c => `<li>${c}</li>`).join('')}</ul>

  <footer>Generated by AI Trip Planner</footer>
</body></html>`;

    const blob = new Blob([html], { type: 'text/html' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href     = url;
    a.download = `${destination}_Trip_Plan.html`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Downloaded!');
  };

  if (!isOpen) return null;

  return (
    <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
      <PanelHeader onClose={() => setIsOpen(false)} />

      <div className="p-6">
        <MetaStrip destination={destination} totalDays={totalDays} budget={budget} />

        {/* Config — only show before first generation */}
        {!tripPlan && !isGenerating && (
          <>
            <StylePicker value={travelStyle} onChange={setTravelStyle} />
            <InterestPicker selected={interests} onToggle={toggleInterest} />
          </>
        )}

        {/* CTA button */}
        <button
          onClick={handleGenerate}
          className={`w-full py-3.5 rounded-xl font-bold text-sm flex items-center justify-center gap-2.5 shadow-lg transition-all ${
            isGenerating
              ? 'bg-red-500 hover:bg-red-600 text-white'
              : 'bg-gradient-to-r from-violet-600 to-blue-600 hover:from-violet-700 hover:to-blue-700 text-white hover:shadow-violet-200'
          }`}
        >
          {isGenerating
            ? <><FaSpinner className="animate-spin" /> Stop Generation</>
            : <><FaMagic /> Generate My {totalDays}-Day Plan</>}
        </button>

        {/* Error */}
        {error && (
          <div className="mt-4 flex gap-2 bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 text-sm">
            <FaTimes className="shrink-0 mt-0.5" /> {error}
          </div>
        )}

        {/* Loading */}
        {isGenerating && <LoadingSkeleton />}

        {/* ── RESULT ─────────────────────────────── */}
        {tripPlan && !isGenerating && (
          <div className="mt-6 space-y-5">

            {/* Summary */}
            <div className="bg-gradient-to-br from-violet-50 to-blue-50 rounded-2xl p-5 border border-violet-100">
              <h3 className="font-bold text-violet-800 text-sm mb-2 flex items-center gap-2">
                <FaStar className="text-yellow-400" /> Trip Summary
              </h3>
              <p className="text-gray-700 text-sm leading-relaxed">{tripPlan.tripSummary}</p>
            </div>

            {/* Best time banner */}
            {tripPlan.bestTimeToVisit && <BestTimeBanner text={tripPlan.bestTimeToVisit} />}

            {/* Daily itinerary */}
            <div>
              <h3 className="font-bold text-gray-800 text-sm mb-3 flex items-center gap-2">
                <FaWalking className="text-violet-500" /> Day-by-Day Itinerary
              </h3>
              <div className="space-y-3">
                {(tripPlan.dailyItinerary || []).map((day, idx) => (
                  <DayCard key={idx} day={day} />
                ))}
              </div>
            </div>

            {/* Budget */}
            {tripPlan.budgetBreakdown && (
              <BudgetCard breakdown={tripPlan.budgetBreakdown} total={tripPlan.totalBudget} />
            )}

            {/* Tips + Packing 2-col */}
            <div className="grid sm:grid-cols-2 gap-4">
              {tripPlan.tips?.length > 0      && <TipsCard    tips={tripPlan.tips} />}
              {tripPlan.packingList?.length > 0 && <PackingCard items={tripPlan.packingList} />}
            </div>

            {/* Cuisine */}
            {tripPlan.localCuisine?.length > 0 && (
              <CuisineCard dishes={tripPlan.localCuisine} />
            )}

            {/* Action row */}
            <div className="flex gap-3 pt-1">
              <button
                onClick={copyPlan}
                className="flex-1 py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-semibold flex items-center justify-center gap-2 transition"
              >
                {copied ? <FaCheck className="text-green-500" /> : <FaCopy />}
                {copied ? 'Copied!' : 'Copy JSON'}
              </button>
              <button
                onClick={downloadPlan}
                className="flex-1 py-2.5 rounded-xl bg-violet-100 hover:bg-violet-200 text-violet-700 text-sm font-semibold flex items-center justify-center gap-2 transition"
              >
                <FaDownload /> Download HTML
              </button>
            </div>

            {/* Regenerate */}
            <button
              onClick={() => { setTripPlan(null); setError(null); }}
              className="w-full py-2.5 rounded-xl border-2 border-dashed border-gray-200 hover:border-violet-300 text-gray-500 hover:text-violet-600 text-sm font-medium transition"
            >
              🔄 Regenerate with different preferences
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default AITripGenerator;


// import { useState, useRef, useEffect } from 'react';
// import { FaMagic, FaSpinner, FaTimes, FaCopy, FaCheck, FaDownload, FaStar, FaUtensils, FaSuitcase } from 'react-icons/fa';
// import ReactMarkdown from 'react-markdown';
// import toast from 'react-hot-toast';
// import { aiService } from '../../services/ai.service';
// import { authService } from '../../services/auth.service';

// const travelStyles = [
//   { value: "budget", label: "💰 Budget", color: "bg-green-100 text-green-800" },
//   { value: "balanced", label: "⚖️ Balanced", color: "bg-blue-100 text-blue-800" },
//   { value: "luxury", label: "✨ Luxury", color: "bg-purple-100 text-purple-800" },
// ];

// const interestOptions = [
//   "🏛️ History", "🍜 Food", "🌳 Nature", "🎯 Adventure",
//   "🛍️ Shopping", "🎨 Art", "🌙 Nightlife", "📸 Photography"
// ];

// const AITripGenerator = ({ tripId, destination, startDate, endDate, budget, startingPoint, onGenerated }) => {
//   const [isGenerating, setIsGenerating] = useState(false);
//   const [tripPlan, setTripPlan] = useState(null);
//   const [error, setError] = useState(null);
//   const [travelStyle, setTravelStyle] = useState("balanced");
//   const [interests, setInterests] = useState([]);
//   const [copied, setCopied] = useState(false);
//   const [isOpen, setIsOpen] = useState(true);
  
//   const abortControllerRef = useRef(null);
//   const totalDays = Math.max(1, Math.ceil((new Date(endDate) - new Date(startDate)) / (1000 * 60 * 60 * 24)) + 1);

//   const formatCurrency = (amount) => {
//     if (!amount && amount !== 0) return '₹0';
//     return new Intl.NumberFormat('en-IN', {
//       style: 'currency',
//       currency: 'INR',
//       minimumFractionDigits: 0,
//       maximumFractionDigits: 0
//     }).format(amount);
//   };

//   const handleGenerate = async () => {
//     if (isGenerating) {
//       if (abortControllerRef.current) {
//         abortControllerRef.current.abort();
//       }
//       setIsGenerating(false);
//       toast.info("Generation cancelled");
//       return;
//     }

//     setIsGenerating(true);
//     setTripPlan(null);
//     setError(null);

//     const abortController = new AbortController();
//     abortControllerRef.current = abortController;
//     const currentUser = authService.getCurrentUser();
    
//     const request = {
//       tripId,
//       destination,
//       startingPoint: startingPoint || "your location",
//       days: totalDays,
//       budget: Number(budget) || 50000,
//       travelStyle,
//       interests,
//       startDate,
//       endDate,
//       userId: currentUser?.userId,
//       groupSize: 1,
//     };

//     try {
//       const response = await aiService.generateItinerary(request);
//       setTripPlan(response);
//       if (onGenerated) onGenerated(response);
//       toast.success("✨ Trip plan ready!");
//     } catch (err) {
//       console.error(err);
//       setError("Failed to generate trip plan. Please try again.");
//       toast.error("Generation failed");
//     } finally {
//       setIsGenerating(false);
//       abortControllerRef.current = null;
//     }
//   };

//   const copyToClipboard = () => {
//     if (tripPlan) {
//       navigator.clipboard.writeText(JSON.stringify(tripPlan, null, 2));
//       setCopied(true);
//       toast.success("Plan copied!");
//       setTimeout(() => setCopied(false), 2000);
//     }
//   };

//   const downloadPlan = () => {
//     if (!tripPlan) return;
    
//     const content = `
//       <!DOCTYPE html>
//       <html>
//       <head>
//         <meta charset="UTF-8">
//         <title>AI Trip Plan - ${destination}</title>
//         <style>
//           body { font-family: Arial, sans-serif; max-width: 800px; margin: 0 auto; padding: 20px; }
//           h1 { color: #7c3aed; }
//           .day { background: #f3f4f6; margin: 20px 0; padding: 15px; border-radius: 10px; }
//           .budget { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 15px; border-radius: 10px; }
//         </style>
//       </head>
//       <body>
//         <h1>✈️ ${destination} Trip Plan</h1>
//         <div class="budget">
//           <h3>💰 Total Budget: ${formatCurrency(tripPlan.totalBudget)}</h3>
//           <p>Travel: ${formatCurrency(tripPlan.budgetBreakdown?.travel)} | Stay: ${formatCurrency(tripPlan.budgetBreakdown?.stay)}</p>
//         </div>
//         ${tripPlan.dailyItinerary?.map(day => `
//           <div class="day">
//             <h3>📅 Day ${day.day}: ${day.title}</h3>
//             <p><strong>Morning:</strong> ${day.morning}</p>
//             <p><strong>Afternoon:</strong> ${day.afternoon}</p>
//             <p><strong>Evening:</strong> ${day.evening}</p>
//             <p><strong>🏨 ${day.accommodation}</strong></p>
//             <p>💰 ${formatCurrency(day.estimatedCost)}</p>
//           </div>
//         `).join('')}
//         <h3>✨ Travel Tips</h3>
//         <ul>${tripPlan.tips?.map(tip => `<li>${tip}</li>`).join('')}</ul>
//       </body>
//       </html>
//     `;
    
//     const blob = new Blob([content], { type: 'text/html' });
//     const url = URL.createObjectURL(blob);
//     const a = document.createElement('a');
//     a.href = url;
//     a.download = `${destination}_Trip_Plan.html`;
//     a.click();
//     URL.revokeObjectURL(url);
//     toast.success("Downloaded!");
//   };

//   const toggleInterest = (interest) => {
//     setInterests(prev =>
//       prev.includes(interest) ? prev.filter(i => i !== interest) : [...prev, interest]
//     );
//   };

//   if (!isOpen) return null;

//   return (
//     <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
//       <div className="bg-gradient-to-r from-purple-600 to-blue-600 px-6 py-4 flex justify-between items-center">
//         <div className="flex items-center gap-2">
//           <FaMagic className="w-5 h-5 text-white" />
//           <h3 className="text-lg font-semibold text-white">AI Trip Planner</h3>
//         </div>
//         <button onClick={() => setIsOpen(false)} className="text-white hover:text-gray-200">
//           <FaTimes className="w-5 h-5" />
//         </button>
//       </div>

//       <div className="p-6">
//         {!tripPlan && !isGenerating && (
//           <>
//             <div className="mb-4">
//               <p className="text-sm font-medium text-gray-700 mb-2">🎯 Travel Style</p>
//               <div className="flex flex-wrap gap-2">
//                 {travelStyles.map(style => (
//                   <button key={style.value} onClick={() => setTravelStyle(style.value)}
//                     className={`px-4 py-2 rounded-full text-sm font-medium transition ${
//                       travelStyle === style.value ? 'bg-purple-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
//                     }`}>
//                     {style.label}
//                   </button>
//                 ))}
//               </div>
//             </div>

//             <div className="mb-6">
//               <p className="text-sm font-medium text-gray-700 mb-2">🎨 Interests</p>
//               <div className="flex flex-wrap gap-2">
//                 {interestOptions.map(interest => (
//                   <button key={interest} onClick={() => toggleInterest(interest)}
//                     className={`px-3 py-1.5 rounded-full text-sm transition ${
//                       interests.includes(interest) ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
//                     }`}>
//                     {interest}
//                   </button>
//                 ))}
//               </div>
//             </div>
//           </>
//         )}

//         <div className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-lg p-3 mb-4 text-sm">
//           <div className="flex flex-wrap justify-between gap-2">
//             <div><span className="text-gray-500">📍 Destination:</span> <span className="font-medium">{destination}</span></div>
//             <div><span className="text-gray-500">📅 Duration:</span> <span className="font-medium">{totalDays} days</span></div>
//             <div><span className="text-gray-500">💰 Budget:</span> <span className="font-medium">{formatCurrency(budget)}</span></div>
//           </div>
//         </div>

//         <button onClick={handleGenerate}
//           className={`w-full py-3 rounded-xl font-semibold flex items-center justify-center gap-2 transition ${
//             isGenerating ? 'bg-red-500' : 'bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700'
//           } text-white shadow-md`}>
//           {isGenerating ? <><FaSpinner className="animate-spin" /> Cancel</> : <><FaMagic /> Generate {totalDays}-Day Plan</>}
//         </button>

//         {error && <div className="mt-4 bg-red-50 border border-red-200 rounded-lg p-3 text-red-700 text-sm">{error}</div>}

//         {isGenerating && (
//           <div className="mt-4 text-center py-8">
//             <FaSpinner className="animate-spin w-8 h-8 text-purple-600 mx-auto mb-3" />
//             <p className="text-gray-600">AI is planning your perfect trip...</p>
//           </div>
//         )}

//         {tripPlan && !isGenerating && (
//           <div className="mt-4 space-y-6">
//             {/* Trip Summary */}
//             <div className="bg-purple-50 rounded-xl p-5 border border-purple-200">
//               <h3 className="font-bold text-purple-800 mb-2 flex items-center gap-2"><FaStar className="text-yellow-500" /> Trip Summary</h3>
//               <p className="text-gray-700">{tripPlan.tripSummary}</p>
//             </div>

//             {/* Daily Itinerary */}
//             {tripPlan.dailyItinerary?.map((day, idx) => (
//               <div key={idx} className="border-l-4 border-purple-500 pl-4 py-2 hover:bg-gray-50">
//                 <h4 className="font-bold text-gray-800">📅 Day {day.day}: {day.title}</h4>
//                 <div className="mt-2 space-y-1 text-sm">
//                   <p><span className="font-medium">🌅 Morning:</span> {day.morning}</p>
//                   <p><span className="font-medium">☀️ Afternoon:</span> {day.afternoon}</p>
//                   <p><span className="font-medium">🌙 Evening:</span> {day.evening}</p>
//                   <p><span className="font-medium">🍽️ Meals:</span> B: {day.meals?.breakfast} | L: {day.meals?.lunch} | D: {day.meals?.dinner}</p>
//                   <p><span className="font-medium">🏨 Stay:</span> {day.accommodation}</p>
//                   <p className="text-green-600 font-semibold">💰 {formatCurrency(day.estimatedCost)}</p>
//                 </div>
//               </div>
//             ))}

//             {/* Budget Breakdown */}
//             {tripPlan.budgetBreakdown && (
//               <div className="bg-gray-50 rounded-xl p-5">
//                 <h4 className="font-bold text-gray-800 mb-3">💰 Budget Breakdown</h4>
//                 <div className="space-y-2">
//                   <div className="flex justify-between"><span>Travel:</span><span className="font-semibold">{formatCurrency(tripPlan.budgetBreakdown.travel)}</span></div>
//                   <div className="flex justify-between"><span>Stay:</span><span className="font-semibold">{formatCurrency(tripPlan.budgetBreakdown.stay)}</span></div>
//                   <div className="flex justify-between"><span>Food:</span><span className="font-semibold">{formatCurrency(tripPlan.budgetBreakdown.food)}</span></div>
//                   <div className="flex justify-between"><span>Activities:</span><span className="font-semibold">{formatCurrency(tripPlan.budgetBreakdown.activities)}</span></div>
//                   <div className="border-t pt-2 flex justify-between font-bold"><span>Total:</span><span className="text-purple-600">{formatCurrency(tripPlan.totalBudget)}</span></div>
//                 </div>
//               </div>
//             )}

//             {/* Tips & Packing */}
//             <div className="grid md:grid-cols-2 gap-4">
//               {tripPlan.tips?.length > 0 && (
//                 <div className="bg-blue-50 rounded-xl p-5 border border-blue-200">
//                   <h4 className="font-bold text-blue-800 mb-3 flex items-center gap-2"><FaStar className="text-yellow-500" /> Travel Tips</h4>
//                   <ul className="space-y-1">{tripPlan.tips.map((tip, i) => <li key={i} className="text-sm text-blue-700">✓ {tip}</li>)}</ul>
//                 </div>
//               )}
//               {tripPlan.packingList?.length > 0 && (
//                 <div className="bg-green-50 rounded-xl p-5 border border-green-200">
//                   <h4 className="font-bold text-green-800 mb-3 flex items-center gap-2"><FaSuitcase /> Packing List</h4>
//                   <ul className="space-y-1">{tripPlan.packingList.map((item, i) => <li key={i} className="text-sm text-green-700">📦 {item}</li>)}</ul>
//                 </div>
//               )}
//             </div>

//             {/* Local Cuisine */}
//             {tripPlan.localCuisine?.length > 0 && (
//               <div className="bg-orange-50 rounded-xl p-5 border border-orange-200">
//                 <h4 className="font-bold text-orange-800 mb-3 flex items-center gap-2"><FaUtensils /> Must-Try Local Cuisine</h4>
//                 <div className="flex flex-wrap gap-2">{tripPlan.localCuisine.map((dish, i) => <span key={i} className="px-3 py-1 bg-orange-100 text-orange-700 rounded-full text-sm">🍽️ {dish}</span>)}</div>
//               </div>
//             )}

//             {/* Action Buttons */}
//             <div className="flex gap-3">
//               <button onClick={copyToClipboard} className="flex-1 py-2 bg-gray-100 text-gray-700 rounded-lg font-medium hover:bg-gray-200 flex items-center justify-center gap-2">
//                 {copied ? <FaCheck /> : <FaCopy />} {copied ? 'Copied!' : 'Copy Plan'}
//               </button>
//               <button onClick={downloadPlan} className="flex-1 py-2 bg-purple-100 text-purple-700 rounded-lg font-medium hover:bg-purple-200 flex items-center justify-center gap-2">
//                 <FaDownload /> Download
//               </button>
//             </div>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// };

// export default AITripGenerator;

// import { useState } from 'react';
// import {
//   FaMagic, FaCalendarAlt, FaDollarSign, FaSpinner,
//   FaHotel, FaUtensils, FaRunning, FaPlane, FaTimes,
//   FaCopy, FaCheck
// } from 'react-icons/fa';
// import toast from 'react-hot-toast';
// import { aiService } from '../../services/ai.service';
// import { authService } from '../../services/auth.service';

// const travelStyles = [
//   { value: 'budget',   label: '💰 Budget' },
//   { value: 'balanced', label: '⚖️ Balanced' },
//   { value: 'luxury',   label: '✨ Luxury' },
// ];

// const interestOptions = [
//   '🏛️ History', '🍜 Food', '🌳 Nature', '🎯 Adventure',
//   '🛍️ Shopping', '🎨 Art', '🌙 Nightlife', '📸 Photography',
//   '🏔️ Mountains', '🏖️ Beaches', '🕌 Culture', '🚗 Road Trip',
// ];

// const AITripGenerator = ({
//   tripId, destination, startDate, endDate, budget, startingPoint, onGenerated
// }) => {
//   const [isGenerating, setIsGenerating] = useState(false);
//   const [aiResponse, setAiResponse]     = useState(null);
//   const [error, setError]               = useState(null);
//   const [travelStyle, setTravelStyle]   = useState('balanced');
//   const [interests, setInterests]       = useState([]);
//   const [copied, setCopied]             = useState(false);
//   const [isOpen, setIsOpen]             = useState(true);

//   // Calculate trip duration correctly
//   const calculateDays = () => {
//     if (!startDate || !endDate) return 7;
//     const diff = new Date(endDate) - new Date(startDate);
//     return Math.max(1, Math.ceil(diff / (1000 * 60 * 60 * 24)));
//   };
//   const totalDays = calculateDays();

//   const formatCurrency = (amount) => {
//     if (!amount && amount !== 0) return '₹0';
//     return new Intl.NumberFormat('en-IN', {
//       style: 'currency', currency: 'INR',
//       minimumFractionDigits: 0, maximumFractionDigits: 0,
//     }).format(amount);
//   };

//   const toggleInterest = (interest) => {
//     setInterests(prev =>
//       prev.includes(interest) ? prev.filter(i => i !== interest) : [...prev, interest]
//     );
//   };

//   const handleGenerate = async () => {
//     setIsGenerating(true);
//     setAiResponse(null);
//     setError(null);

//     const currentUser = authService.getCurrentUser();
//     const request = {
//       tripId,
//       destination,
//       startingPoint: startingPoint || 'your location',
//       days: totalDays,
//       budget: budget || 50000,
//       travelStyle,
//       interests,
//       startDate,
//       endDate,
//       userId: currentUser?.userId,
//       groupSize: 1,
//     };

//     try {
//       const result = await aiService.generateItinerary(request);
//       setAiResponse(result);
//       if (onGenerated) onGenerated(result);
//       toast.success(`✨ ${totalDays}-day trip plan ready!`);
//     } catch (err) {
//       console.error(err);
//       setError('Failed to generate trip plan. Please try again.');
//       toast.error('Generation failed');
//     } finally {
//       setIsGenerating(false);
//     }
//   };

//   const copyPlan = () => {
//     if (!aiResponse) return;
//     const text = aiResponse.itinerary
//       .map(d => `${d.title}\n${d.activities.join('\n')}`)
//       .join('\n\n');
//     navigator.clipboard.writeText(text);
//     setCopied(true);
//     toast.success('Plan copied!');
//     setTimeout(() => setCopied(false), 2000);
//   };

//   if (!isOpen) return null;

//   return (
//     <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">

//       {/* Header */}
//       <div className="bg-gradient-to-r from-purple-600 to-blue-600 px-6 py-4 flex justify-between items-center">
//         <div className="flex items-center gap-2">
//           <FaMagic className="w-5 h-5 text-white" />
//           <h3 className="text-lg font-semibold text-white">AI Trip Planner</h3>
//         </div>
//         <button onClick={() => setIsOpen(false)} className="text-white hover:text-gray-200">
//           <FaTimes className="w-5 h-5" />
//         </button>
//       </div>

//       <div className="p-6">

//         {/* Travel Style + Interests — hide after generation */}
//         {!aiResponse && !isGenerating && (
//           <>
//             <div className="mb-4">
//               <p className="text-sm font-medium text-gray-700 mb-2">🎯 Travel Style</p>
//               <div className="flex flex-wrap gap-2">
//                 {travelStyles.map(style => (
//                   <button key={style.value} onClick={() => setTravelStyle(style.value)}
//                     className={`px-4 py-2 rounded-full text-sm font-medium transition ${
//                       travelStyle === style.value
//                         ? 'bg-purple-600 text-white shadow-md'
//                         : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
//                     }`}>
//                     {style.label}
//                   </button>
//                 ))}
//               </div>
//             </div>

//             <div className="mb-6">
//               <p className="text-sm font-medium text-gray-700 mb-2">🎨 Interests</p>
//               <div className="flex flex-wrap gap-2">
//                 {interestOptions.map(interest => (
//                   <button key={interest} onClick={() => toggleInterest(interest)}
//                     className={`px-3 py-1.5 rounded-full text-sm transition ${
//                       interests.includes(interest)
//                         ? 'bg-blue-500 text-white'
//                         : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
//                     }`}>
//                     {interest}
//                   </button>
//                 ))}
//               </div>
//             </div>
//           </>
//         )}

//         {/* Trip Summary */}
//         <div className="bg-gray-50 rounded-lg p-3 mb-4 text-sm flex flex-wrap justify-between gap-2">
//           <div><span className="text-gray-500">📍</span> <span className="font-medium">{destination}</span></div>
//           <div><span className="text-gray-500">📅</span> <span className="font-medium">{totalDays} days</span></div>
//           <div><span className="text-gray-500">💰</span> <span className="font-medium">{formatCurrency(budget)}</span></div>
//         </div>

//         {/* Generate Button */}
//         <button onClick={handleGenerate} disabled={isGenerating}
//           className={`w-full py-3 rounded-xl font-semibold flex items-center justify-center gap-2 text-white shadow-md transition
//             ${isGenerating
//               ? 'bg-gray-400 cursor-not-allowed'
//               : 'bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700'
//             }`}>
//           {isGenerating ? (
//             <><FaSpinner className="animate-spin" /> Generating... please wait</>
//           ) : aiResponse ? (
//             <><FaMagic /> Regenerate Plan</>
//           ) : (
//             <><FaMagic /> Generate {totalDays}-Day Plan</>
//           )}
//         </button>

//         {/* Loading hint */}
//         {isGenerating && (
//           <p className="text-center text-sm text-gray-500 mt-2">
//             ⏳ AI is planning your trip... this takes 10–30 seconds
//           </p>
//         )}

//         {/* Error */}
//         {error && (
//           <div className="mt-4 bg-red-50 border border-red-200 rounded-lg p-3 text-red-700 text-sm">
//             {error}
//           </div>
//         )}

//         {/* Result */}
//         {aiResponse && !isGenerating && (
//           <div className="mt-6 space-y-6">

//             {/* Budget Breakdown */}
//             {aiResponse.budgetBreakdown && (
//               <div className="bg-gray-50 rounded-xl p-5">
//                 <h4 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
//                   <FaDollarSign className="w-5 h-5 text-green-600" /> Budget Breakdown
//                 </h4>
//                 <div className="space-y-3">
//                   {[
//                     { icon: <FaPlane />,    label: 'Travel',       key: 'travel' },
//                     { icon: <FaHotel />,    label: 'Stay',         key: 'stay' },
//                     { icon: <FaUtensils />, label: 'Food',         key: 'food' },
//                     { icon: <FaRunning />,  label: 'Activities',   key: 'activities' },
//                   ].map(({ icon, label, key }) => (
//                     <div key={key} className="flex justify-between items-center">
//                       <span className="flex items-center gap-2 text-gray-600">{icon} {label}</span>
//                       <span className="font-semibold">{formatCurrency(aiResponse.budgetBreakdown[key])}</span>
//                     </div>
//                   ))}
//                   <div className="border-t pt-3 flex justify-between font-bold">
//                     <span>Total</span>
//                     <span className="text-blue-600">{formatCurrency(aiResponse.totalBudget)}</span>
//                   </div>
//                 </div>
//               </div>
//             )}

//             {/* Day-by-Day */}
//             {aiResponse.itinerary?.length > 0 && (
//               <div>
//                 <div className="flex justify-between items-center mb-4">
//                   <h4 className="font-semibold text-gray-800 flex items-center gap-2">
//                     <FaCalendarAlt className="w-5 h-5 text-blue-600" />
//                     Itinerary ({aiResponse.itinerary.length} days)
//                   </h4>
//                   <button onClick={copyPlan}
//                     className="text-sm text-gray-500 hover:text-gray-700 flex items-center gap-1">
//                     {copied ? <FaCheck className="text-green-500" /> : <FaCopy />}
//                     {copied ? 'Copied!' : 'Copy'}
//                   </button>
//                 </div>
//                 <div className="space-y-4">
//                   {aiResponse.itinerary.map((day, idx) => (
//                     <div key={idx} className="border-l-4 border-blue-500 pl-4 py-2 hover:bg-gray-50 rounded transition">
//                       <h5 className="font-semibold text-gray-800">{day.title}</h5>
//                       {day.activities.length > 0 && (
//                         <ul className="mt-2 space-y-1">
//                           {day.activities.map((act, i) => (
//                             <li key={i} className="text-sm text-gray-600 flex items-start gap-2">
//                               <span className="w-1.5 h-1.5 bg-blue-400 rounded-full mt-1.5 flex-shrink-0" />
//                               {act}
//                             </li>
//                           ))}
//                         </ul>
//                       )}
//                       <p className="text-sm text-gray-400 mt-2">
//                         💰 Est. {formatCurrency(day.estimatedCost)}
//                       </p>
//                     </div>
//                   ))}
//                 </div>
//               </div>
//             )}

//             {/* Tips */}
//             {aiResponse.tips?.length > 0 && (
//               <div className="bg-blue-50 rounded-xl border border-blue-200 p-5">
//                 <h4 className="font-semibold text-blue-800 mb-3">✨ Travel Tips</h4>
//                 <ul className="space-y-2">
//                   {aiResponse.tips.map((tip, idx) => (
//                     <li key={idx} className="text-sm text-blue-700 flex items-start gap-2">
//                       <span className="text-blue-500">✓</span> {tip}
//                     </li>
//                   ))}
//                 </ul>
//               </div>
//             )}

//           </div>
//         )}
//       </div>
//     </div>
//   );
// };

// export default AITripGenerator;


// import { useState, useRef, useEffect } from 'react';
// import { 
//     FaMagic, 
//     FaMap, 
//     FaCalendarAlt, 
//     FaDollarSign, 
//     FaSpinner, 
//     FaHotel, 
//     FaUtensils, 
//     FaRunning, 
//     FaPlane, 
//     FaTimes,
//     FaCopy,
//     FaCheck
// } from 'react-icons/fa';
// import ReactMarkdown from 'react-markdown';
// import toast from 'react-hot-toast';
// import { aiService } from '../../services/ai.service';
// import { authService } from '../../services/auth.service';
// import MapView from './MapView';

// // Travel style options
// const travelStyles = [
//     { value: "budget", label: "💰 Budget", color: "bg-green-100 text-green-800" },
//     { value: "balanced", label: "⚖️ Balanced", color: "bg-blue-100 text-blue-800" },
//     { value: "luxury", label: "✨ Luxury", color: "bg-purple-100 text-purple-800" },
// ];

// // Interest options
// const interestOptions = [
//     "🏛️ History", "🍜 Food", "🌳 Nature", "🎯 Adventure",
//     "🛍️ Shopping", "🎨 Art", "🌙 Nightlife", "📸 Photography",
//     "🏔️ Mountains", "🏖️ Beaches", "🕌 Culture", "🚗 Road Trip"
// ];

// const AITripGenerator = ({ tripId, destination, startDate, endDate, budget, startingPoint, onGenerated }) => {
//     const [isGenerating, setIsGenerating] = useState(false);
//     const [streamingText, setStreamingText] = useState("");
//     const [finalPlan, setFinalPlan] = useState(null);
//     const [aiResponse, setAiResponse] = useState(null);
//     const [showMap, setShowMap] = useState(false);
//     const [error, setError] = useState(null);
//     const [travelStyle, setTravelStyle] = useState("balanced");
//     const [interests, setInterests] = useState([]);
//     const [copied, setCopied] = useState(false);
//     const [isOpen, setIsOpen] = useState(true);
    
//     const streamRef = useRef(null);
//     const abortControllerRef = useRef(null);

//     // FIXED: Calculate correct duration without adding extra day
//     const calculateDuration = () => {
//         if (!startDate || !endDate) return 7; // default fallback
//         const start = new Date(startDate);
//         const end = new Date(endDate);
//         const diffTime = Math.abs(end - start);
//         const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
//         // If start and end are same day, duration is 1 day
//         return Math.max(1, diffDays);
//     };
//     // Converts streamed markdown text into structured itinerary array
// const parseItineraryFromText = (text, days) => {
//     const result = [];
//     const dayBlocks = text.split(/##\s*Day\s*\d+/gi).filter(Boolean);
    
//     for (let i = 0; i < Math.min(dayBlocks.length, days); i++) {
//         const block = dayBlocks[i];
//         const lines = block.split('\n').filter(l => l.trim());
//         const activities = lines
//             .filter(l => l.includes('Morning:') || l.includes('Afternoon:') || l.includes('Evening:'))
//             .map(l => l.replace(/[-*🌅☀️🌙**]/g, '').trim());
        
//         result.push({
//             dayNumber: i + 1,
//             title: lines[0]?.trim() || `Day ${i + 1}`,
//             description: lines[1]?.trim() || '',
//             activities,
//             accommodation: lines.find(l => l.includes('Accommodation'))?.replace(/[🏨**]/g, '').replace('Accommodation:', '').trim() || '',
//         });
//     }
//     return result;
// };
    
//     const totalDays = calculateDuration();

//     useEffect(() => {
//         if (streamRef.current) {
//             streamRef.current.scrollTop = streamRef.current.scrollHeight;
//         }
//     }, [streamingText]);

//     const formatCurrency = (amount) => {
//         if (!amount && amount !== 0) return '₹0';
//         return new Intl.NumberFormat('en-IN', {
//             style: 'currency',
//             currency: 'INR',
//             minimumFractionDigits: 0,
//             maximumFractionDigits: 0
//         }).format(amount);
//     };

//     // Format AI output into clean Markdown
//     const formatMarkdown = (raw) => {
//         if (!raw) return "";
//         let text = raw;

//         // Remove extra "data:" tokens if present
//         text = text.replace(/data:/g, '').trim();

//         // Format days as bold headers with emoji
//         text = text.replace(/Day\s*(\d+):?/gi, '## Day $1');

//         // Format Morning/Afternoon/Evening sections
//         text = text.replace(/-?\s*Morning:/gi, '- 🌅 **Morning:**');
//         text = text.replace(/-?\s*Afternoon:/gi, '- ☀️ **Afternoon:**');
//         text = text.replace(/-?\s*Evening:/gi, '- 🌙 **Evening:**');

//         // Format Accommodation
//         text = text.replace(/Accommodation:/gi, '🏨 **Accommodation:**');
        
//         // Format Budget sections
//         text = text.replace(/Budget:/gi, '💰 **Budget:**');

//         // Ensure bullets are consistent
//         text = text.replace(/^\s*-\s*/gm, '- ');

//         // Remove extra blank lines
//         text = text.replace(/\n{3,}/g, '\n\n');

//         return text.trim();
//     };

//     const handleGenerate = async () => {
//         if (isGenerating) {
//             // Cancel generation
//             if (abortControllerRef.current) {
//                 abortControllerRef.current.abort();
//                 abortControllerRef.current = null;
//             }
//             setIsGenerating(false);
//             toast.info("Generation cancelled");
//             return;
//         }

//         setIsGenerating(true);
//         setStreamingText("");
//         setFinalPlan(null);
//         setAiResponse(null);
//         setError(null);

//         const abortController = new AbortController();
//         abortControllerRef.current = abortController;

//         const currentUser = authService.getCurrentUser();
        
//         const request = {
//             tripId,
//             destination,
//             startingPoint: startingPoint || "your location",
//             days: totalDays, // Now using correct duration
//             budget: budget || 50000,
//             travelStyle,
//             interests,
//             startDate,
//             endDate,
//             userId: currentUser?.userId,
//             groupSize: 1,
//         };

//         try {
//             await aiService.streamItinerary(
//                 request,
//                 (chunk, fullResponse) => {
//                     const formattedChunk = formatMarkdown(fullResponse);
//                     setStreamingText(formattedChunk);
//                 },
//                 // (fullResponse) => {
//                 //     const formatted = formatMarkdown(fullResponse);
//                 //     setFinalPlan(formatted);
//                 //     setIsGenerating(false);
//                 //     abortControllerRef.current = null;
//                 //     if (onGenerated) onGenerated({ plan: formatted });
//                 //     toast.success(`✨ ${totalDays}-day trip plan ready!`);
//                 // },
//                 // In handleGenerate → onComplete callback
// (fullResponse) => {
//     const formatted = formatMarkdown(fullResponse);
//     setFinalPlan(formatted);
//     setIsGenerating(false);
//     abortControllerRef.current = null;
    
//     // ✅ Pass structured data the parent can actually use
//     if (onGenerated) onGenerated({ 
//         plan: formatted,
//         itinerary: parseItineraryFromText(formatted, totalDays)
//     });
    
//     toast.success(`✨ ${totalDays}-day trip plan ready!`);
// },
//                 (error) => {
//                     console.error(error);
//                     setError("Failed to generate trip plan. Please try again.");
//                     setIsGenerating(false);
//                     abortControllerRef.current = null;
//                 },
//                 abortController.signal
//             );
//         } catch (err) {
//             if (err.name !== 'AbortError') {
//                 console.error(err);
//                 setError("Failed to generate trip plan. Please try again.");
//                 toast.error("Generation failed");
//             }
//             setIsGenerating(false);
//         }
//     };

//     const copyToClipboard = () => {
//         if (finalPlan) {
//             navigator.clipboard.writeText(finalPlan);
//             setCopied(true);
//             toast.success("Plan copied to clipboard!");
//             setTimeout(() => setCopied(false), 2000);
//         }
//     };

//     const toggleInterest = (interest) => {
//         setInterests(prev =>
//             prev.includes(interest) ? prev.filter(i => i !== interest) : [...prev, interest]
//         );
//     };

//     if (!isOpen) return null;

//     return (
//         <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
//             {/* Header */}
//             <div className="bg-gradient-to-r from-purple-600 to-blue-600 px-6 py-4 flex justify-between items-center">
//                 <div className="flex items-center gap-2">
//                     <FaMagic className="w-5 h-5 text-white" />
//                     <h3 className="text-lg font-semibold text-white">AI Trip Planner</h3>
//                 </div>
//                 <button
//                     onClick={() => setIsOpen(false)}
//                     className="text-white hover:text-gray-200 transition"
//                 >
//                     <FaTimes className="w-5 h-5" />
//                 </button>
//             </div>

//             <div className="p-6">
//                 {/* Travel Style Selector */}
//                 {!finalPlan && !isGenerating && (
//                     <>
//                         <div className="mb-4">
//                             <p className="text-sm font-medium text-gray-700 mb-2">🎯 Travel Style</p>
//                             <div className="flex flex-wrap gap-2">
//                                 {travelStyles.map(style => (
//                                     <button
//                                         key={style.value}
//                                         onClick={() => setTravelStyle(style.value)}
//                                         className={`px-4 py-2 rounded-full text-sm font-medium transition ${
//                                             travelStyle === style.value 
//                                                 ? 'bg-purple-600 text-white shadow-md' 
//                                                 : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
//                                         }`}
//                                     >
//                                         {style.label}
//                                     </button>
//                                 ))}
//                             </div>
//                         </div>

//                         {/* Interests Selector */}
//                         <div className="mb-6">
//                             <p className="text-sm font-medium text-gray-700 mb-2">🎨 Interests</p>
//                             <div className="flex flex-wrap gap-2">
//                                 {interestOptions.map(interest => (
//                                     <button
//                                         key={interest}
//                                         onClick={() => toggleInterest(interest)}
//                                         className={`px-3 py-1.5 rounded-full text-sm transition ${
//                                             interests.includes(interest) 
//                                                 ? 'bg-blue-500 text-white shadow-sm' 
//                                                 : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
//                                         }`}
//                                     >
//                                         {interest}
//                                     </button>
//                                 ))}
//                             </div>
//                         </div>
//                     </>
//                 )}

//                 {/* Trip Info Summary */}
//                 <div className="bg-gray-50 rounded-lg p-3 mb-4 text-sm">
//                     <div className="flex flex-wrap justify-between gap-2">
//                         <div>
//                             <span className="text-gray-500">📍 Destination:</span>
//                             <span className="font-medium ml-1">{destination}</span>
//                         </div>
//                         <div>
//                             <span className="text-gray-500">📅 Duration:</span>
//                             <span className="font-medium ml-1">{totalDays} days</span>
//                         </div>
//                         <div>
//                             <span className="text-gray-500">💰 Budget:</span>
//                             <span className="font-medium ml-1">{formatCurrency(budget)}</span>
//                         </div>
//                     </div>
//                 </div>

//                 {/* Generate / Cancel Button */}
                
//                 <button
                
//                     onClick={handleGenerate}
//                     className={`w-full py-3 rounded-xl font-semibold flex items-center justify-center gap-2 transition ${
//                         isGenerating 
//                             ? 'bg-red-500 hover:bg-red-600' 
//                             : 'bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700'
//                     } text-white shadow-md`}
//                 >
//                     {isGenerating ? (
//                         <>
//                             <FaSpinner className="animate-spin" />
//                             Cancel Generation
//                         </>
//                     ) : finalPlan ? (
//                         <>
//                             <FaMagic />
//                             Regenerate Plan
//                         </>
//                     ) : (
//                         <>
//                             <FaMagic />
//                             Generate {totalDays}-Day Plan
//                         </>
//                     )}
//                 </button>

//                 {/* Error Message */}
//                 {error && (
//                     <div className="mt-4 bg-red-50 border border-red-200 rounded-lg p-3 text-red-700 text-sm">
//                         {error}
//                     </div>
//                 )}

//                 {/* Streaming Output */}
//                 {isGenerating && streamingText && (
//                     <div className="mt-4 border border-purple-200 rounded-xl overflow-hidden">
//                         <div className="bg-purple-50 px-4 py-2 text-sm font-medium text-gray-700 flex items-center gap-2">
//                             <FaSpinner className="animate-spin text-purple-600" />
//                             ✨ AI is writing your plan...
//                         </div>
//                         <div ref={streamRef} className="max-h-96 overflow-y-auto p-4 bg-gray-50 prose prose-sm max-w-none">
//                             <ReactMarkdown>{streamingText}</ReactMarkdown>
//                         </div>
//                     </div>
//                 )}

//                 {/* Final Plan */}
//                 {finalPlan && !isGenerating && (
//                     <div className="mt-4 bg-white rounded-xl border border-green-200 overflow-hidden shadow-sm">
//                         <div className="bg-green-50 px-4 py-2 flex justify-between items-center">
//                             <span className="text-sm font-medium text-green-800 flex items-center gap-2">
//                                 <FaMagic className="text-green-600" />
//                                 📋 Your Personalized Plan
//                             </span>
//                             <button
//                                 onClick={copyToClipboard}
//                                 className="text-green-600 hover:text-green-800 text-sm flex items-center gap-1 transition"
//                             >
//                                 {copied ? <FaCheck /> : <FaCopy />}
//                                 {copied ? 'Copied!' : 'Copy'}
//                             </button>
//                         </div>
//                         <div className="p-4 text-gray-700 text-sm leading-relaxed max-h-96 overflow-y-auto prose prose-sm max-w-none">
//                             <ReactMarkdown>{finalPlan}</ReactMarkdown>
//                         </div>
//                     </div>
//                 )}

//                 {/* Structured Itinerary Display (from old version) */}
//                 {aiResponse && aiResponse.itinerary && !finalPlan && (
//                     <div className="mt-6 space-y-6">
//                         {/* Budget Breakdown */}
//                         {aiResponse.budgetBreakdown && (
//                             <div className="bg-gray-50 rounded-xl p-5">
//                                 <h4 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
//                                     <FaDollarSign className="w-5 h-5 text-green-600" />
//                                     Budget Breakdown (₹)
//                                 </h4>
//                                 <div className="space-y-3">
//                                     <div className="flex justify-between items-center">
//                                         <span className="flex items-center gap-2 text-gray-600">
//                                             <FaPlane className="w-4 h-4" /> Travel
//                                         </span>
//                                         <span className="font-semibold">{formatCurrency(aiResponse.budgetBreakdown.travel)}</span>
//                                     </div>
//                                     <div className="flex justify-between items-center">
//                                         <span className="flex items-center gap-2 text-gray-600">
//                                             <FaHotel className="w-4 h-4" /> Stay
//                                         </span>
//                                         <span className="font-semibold">{formatCurrency(aiResponse.budgetBreakdown.stay)}</span>
//                                     </div>
//                                     <div className="flex justify-between items-center">
//                                         <span className="flex items-center gap-2 text-gray-600">
//                                             <FaUtensils className="w-4 h-4" /> Food
//                                         </span>
//                                         <span className="font-semibold">{formatCurrency(aiResponse.budgetBreakdown.food)}</span>
//                                     </div>
//                                     <div className="flex justify-between items-center">
//                                         <span className="flex items-center gap-2 text-gray-600">
//                                             <FaRunning className="w-4 h-4" /> Activities
//                                         </span>
//                                         <span className="font-semibold">{formatCurrency(aiResponse.budgetBreakdown.activities)}</span>
//                                     </div>
//                                     <div className="border-t pt-3 flex justify-between font-bold">
//                                         <span>Total Estimated</span>
//                                         <span className="text-blue-600">{formatCurrency(aiResponse.totalBudget)}</span>
//                                     </div>
//                                 </div>
//                             </div>
//                         )}

//                         {/* Day-by-Day Itinerary */}
//                         {aiResponse.itinerary && aiResponse.itinerary.length > 0 && (
//                             <div>
//                                 <h4 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
//                                     <FaCalendarAlt className="w-5 h-5 text-blue-600" />
//                                     Itinerary ({aiResponse.itinerary.length} days)
//                                 </h4>
//                                 <div className="space-y-4">
//                                     {aiResponse.itinerary.map((day, idx) => (
//                                         <div key={idx} className="border-l-4 border-blue-500 pl-4 py-2 hover:bg-gray-50 transition-colors">
//                                             <h5 className="font-semibold text-gray-800">Day {day.day}: {day.title}</h5>
//                                             <p className="text-gray-600 text-sm mt-1">{day.description}</p>
//                                             {day.activities && day.activities.length > 0 && (
//                                                 <ul className="mt-2 space-y-1">
//                                                     {day.activities.map((activity, i) => (
//                                                         <li key={i} className="text-sm text-gray-500 flex items-start gap-2">
//                                                             <span className="w-1.5 h-1.5 bg-blue-400 rounded-full mt-1.5"></span>
//                                                             {activity}
//                                                         </li>
//                                                     ))}
//                                                 </ul>
//                                             )}
//                                             {day.accommodation && (
//                                                 <p className="text-sm text-gray-500 mt-2 flex items-center gap-1">
//                                                     <FaHotel className="w-3 h-3" /> {day.accommodation}
//                                                 </p>
//                                             )}
//                                             {day.estimatedCost && (
//                                                 <p className="text-sm text-gray-500 mt-1">💰 {formatCurrency(day.estimatedCost)}</p>
//                                             )}
//                                         </div>
//                                     ))}
//                                 </div>
//                             </div>
//                         )}

//                         {/* Travel Tips */}
//                         {aiResponse.tips && aiResponse.tips.length > 0 && (
//                             <div className="bg-blue-50 rounded-xl border border-blue-200 p-5">
//                                 <h4 className="font-semibold text-blue-800 mb-3">✨ Travel Tips</h4>
//                                 <ul className="space-y-2">
//                                     {aiResponse.tips.map((tip, idx) => (
//                                         <li key={idx} className="text-sm text-blue-700 flex items-start gap-2">
//                                             <span className="text-blue-500">✓</span>
//                                             {tip}
//                                         </li>
//                                     ))}
//                                 </ul>
//                             </div>
//                         )}

//                         {/* Map View Button */}
//                         {aiResponse.locations && aiResponse.locations.length > 0 && (
//                             <div>
//                                 <button
//                                     onClick={() => setShowMap(!showMap)}
//                                     className="flex items-center gap-2 text-blue-600 hover:text-blue-700 text-sm font-medium"
//                                 >
//                                     <FaMap className="w-4 h-4" />
//                                     {showMap ? 'Hide Map' : 'Show Route Map'}
//                                 </button>
//                                 {showMap && (
//                                     <div className="mt-4 h-80 rounded-xl overflow-hidden border">
//                                         <MapView 
//                                             destination={destination}
//                                             locations={aiResponse.locations}
//                                             height="320px"
//                                         />
//                                     </div>
//                                 )}
//                             </div>
//                         )}
//                     </div>
//                 )}
//             </div>
//         </div>
//     );
// };

// export default AITripGenerator;





// import { useState, useRef, useEffect } from 'react';
// import { 
//     FaMagic, 
//     FaMap, 
//     FaCalendarAlt, 
//     FaDollarSign, 
//     FaSpinner, 
//     FaHotel, 
//     FaUtensils, 
//     FaRunning, 
//     FaPlane, 
//     FaTimes,
//     FaCopy,
//     FaCheck
// } from 'react-icons/fa';
// import ReactMarkdown from 'react-markdown';
// import toast from 'react-hot-toast';
// import { aiService } from '../../services/ai.service';
// import { authService } from '../../services/auth.service';
// import MapView from './MapView';

// // Travel style options
// const travelStyles = [
//     { value: "budget", label: "💰 Budget", color: "bg-green-100 text-green-800" },
//     { value: "balanced", label: "⚖️ Balanced", color: "bg-blue-100 text-blue-800" },
//     { value: "luxury", label: "✨ Luxury", color: "bg-purple-100 text-purple-800" },
// ];

// // Interest options
// const interestOptions = [
//     "🏛️ History", "🍜 Food", "🌳 Nature", "🎯 Adventure",
//     "🛍️ Shopping", "🎨 Art", "🌙 Nightlife", "📸 Photography",
//     "🏔️ Mountains", "🏖️ Beaches", "🕌 Culture", "🚗 Road Trip"
// ];

// const AITripGenerator = ({ tripId, destination, startDate, endDate, budget, startingPoint, onGenerated }) => {
//     const [isGenerating, setIsGenerating] = useState(false);
//     const [streamingText, setStreamingText] = useState("");
//     const [finalPlan, setFinalPlan] = useState(null);
//     const [aiResponse, setAiResponse] = useState(null);
//     const [showMap, setShowMap] = useState(false);
//     const [error, setError] = useState(null);
//     const [travelStyle, setTravelStyle] = useState("balanced");
//     const [interests, setInterests] = useState([]);
//     const [copied, setCopied] = useState(false);
//     const [isOpen, setIsOpen] = useState(true);
    
//     const streamRef = useRef(null);
//     const abortControllerRef = useRef(null);

//     const totalDays = Math.max(1, Math.ceil((new Date(endDate) - new Date(startDate)) / (1000 * 60 * 60 * 24)) + 1);

//     useEffect(() => {
//         if (streamRef.current) {
//             streamRef.current.scrollTop = streamRef.current.scrollHeight;
//         }
//     }, [streamingText]);

//     const formatCurrency = (amount) => {
//         if (!amount && amount !== 0) return '₹0';
//         return new Intl.NumberFormat('en-IN', {
//             style: 'currency',
//             currency: 'INR',
//             minimumFractionDigits: 0,
//             maximumFractionDigits: 0
//         }).format(amount);
//     };

//     // Format AI output into clean Markdown
//     const formatMarkdown = (raw) => {
//         if (!raw) return "";
//         let text = raw;

//         // Remove extra "data:" tokens if present
//         text = text.replace(/data:/g, '').trim();

//         // Format days as bold headers with emoji
//         text = text.replace(/Day\s*(\d+):?/gi, '## Day $1');

//         // Format Morning/Afternoon/Evening sections
//         text = text.replace(/-?\s*Morning:/gi, '- 🌅 **Morning:**');
//         text = text.replace(/-?\s*Afternoon:/gi, '- ☀️ **Afternoon:**');
//         text = text.replace(/-?\s*Evening:/gi, '- 🌙 **Evening:**');

//         // Format Accommodation
//         text = text.replace(/Accommodation:/gi, '🏨 **Accommodation:**');
        
//         // Format Budget sections
//         text = text.replace(/Budget:/gi, '💰 **Budget:**');

//         // Ensure bullets are consistent
//         text = text.replace(/^\s*-\s*/gm, '- ');

//         // Remove extra blank lines
//         text = text.replace(/\n{3,}/g, '\n\n');

//         return text.trim();
//     };

//     const handleGenerate = async () => {
//         if (isGenerating) {
//             // Cancel generation
//             if (abortControllerRef.current) {
//                 abortControllerRef.current.abort();
//                 abortControllerRef.current = null;
//             }
//             setIsGenerating(false);
//             toast.info("Generation cancelled");
//             return;
//         }

//         setIsGenerating(true);
//         setStreamingText("");
//         setFinalPlan(null);
//         setAiResponse(null);
//         setError(null);

//         const abortController = new AbortController();
//         abortControllerRef.current = abortController;

//         const currentUser = authService.getCurrentUser();
        
//         const request = {
//             tripId,
//             destination,
//             startingPoint: startingPoint || "your location",
//             days: totalDays,
//             budget: budget || 50000,
//             travelStyle,
//             interests,
//             startDate,
//             endDate,
//             userId: currentUser?.userId,
//             groupSize: 1,
//         };

//         try {
//             await aiService.streamItinerary(
//                 request,
//                 (chunk, fullResponse) => {
//                     const formattedChunk = formatMarkdown(fullResponse);
//                     setStreamingText(formattedChunk);
//                 },
//                 (fullResponse) => {
//                     const formatted = formatMarkdown(fullResponse);
//                     setFinalPlan(formatted);
//                     setIsGenerating(false);
//                     abortControllerRef.current = null;
//                     if (onGenerated) onGenerated({ plan: formatted });
//                     toast.success("✨ Trip plan ready!");
//                 },
//                 (error) => {
//                     console.error(error);
//                     setError("Failed to generate trip plan. Please try again.");
//                     setIsGenerating(false);
//                     abortControllerRef.current = null;
//                 },
//                 abortController.signal
//             );
//         } catch (err) {
//             if (err.name !== 'AbortError') {
//                 console.error(err);
//                 setError("Failed to generate trip plan. Please try again.");
//                 toast.error("Generation failed");
//             }
//             setIsGenerating(false);
//         }
//     };

//     const copyToClipboard = () => {
//         if (finalPlan) {
//             navigator.clipboard.writeText(finalPlan);
//             setCopied(true);
//             toast.success("Plan copied to clipboard!");
//             setTimeout(() => setCopied(false), 2000);
//         }
//     };

//     const toggleInterest = (interest) => {
//         setInterests(prev =>
//             prev.includes(interest) ? prev.filter(i => i !== interest) : [...prev, interest]
//         );
//     };

//     if (!isOpen) return null;

//     return (
//         <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
//             {/* Header */}
//             <div className="bg-gradient-to-r from-purple-600 to-blue-600 px-6 py-4 flex justify-between items-center">
//                 <div className="flex items-center gap-2">
//                     <FaMagic className="w-5 h-5 text-white" />
//                     <h3 className="text-lg font-semibold text-white">AI Trip Planner</h3>
//                 </div>
//                 <button
//                     onClick={() => setIsOpen(false)}
//                     className="text-white hover:text-gray-200 transition"
//                 >
//                     <FaTimes className="w-5 h-5" />
//                 </button>
//             </div>

//             <div className="p-6">
//                 {/* Travel Style Selector */}
//                 {!finalPlan && !isGenerating && (
//                     <>
//                         <div className="mb-4">
//                             <p className="text-sm font-medium text-gray-700 mb-2">🎯 Travel Style</p>
//                             <div className="flex flex-wrap gap-2">
//                                 {travelStyles.map(style => (
//                                     <button
//                                         key={style.value}
//                                         onClick={() => setTravelStyle(style.value)}
//                                         className={`px-4 py-2 rounded-full text-sm font-medium transition ${
//                                             travelStyle === style.value 
//                                                 ? 'bg-purple-600 text-white shadow-md' 
//                                                 : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
//                                         }`}
//                                     >
//                                         {style.label}
//                                     </button>
//                                 ))}
//                             </div>
//                         </div>

//                         {/* Interests Selector */}
//                         <div className="mb-6">
//                             <p className="text-sm font-medium text-gray-700 mb-2">🎨 Interests</p>
//                             <div className="flex flex-wrap gap-2">
//                                 {interestOptions.map(interest => (
//                                     <button
//                                         key={interest}
//                                         onClick={() => toggleInterest(interest)}
//                                         className={`px-3 py-1.5 rounded-full text-sm transition ${
//                                             interests.includes(interest) 
//                                                 ? 'bg-blue-500 text-white shadow-sm' 
//                                                 : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
//                                         }`}
//                                     >
//                                         {interest}
//                                     </button>
//                                 ))}
//                             </div>
//                         </div>
//                     </>
//                 )}

//                 {/* Trip Info Summary */}
//                 <div className="bg-gray-50 rounded-lg p-3 mb-4 text-sm">
//                     <div className="flex flex-wrap justify-between gap-2">
//                         <div>
//                             <span className="text-gray-500">📍 Destination:</span>
//                             <span className="font-medium ml-1">{destination}</span>
//                         </div>
//                         <div>
//                             <span className="text-gray-500">📅 Duration:</span>
//                             <span className="font-medium ml-1">{totalDays} days</span>
//                         </div>
//                         <div>
//                             <span className="text-gray-500">💰 Budget:</span>
//                             <span className="font-medium ml-1">{formatCurrency(budget)}</span>
//                         </div>
//                     </div>
//                 </div>

//                 {/* Generate / Cancel Button */}
//                 <button
//                     onClick={handleGenerate}
//                     className={`w-full py-3 rounded-xl font-semibold flex items-center justify-center gap-2 transition ${
//                         isGenerating 
//                             ? 'bg-red-500 hover:bg-red-600' 
//                             : 'bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700'
//                     } text-white shadow-md`}
//                 >
//                     {isGenerating ? (
//                         <>
//                             <FaSpinner className="animate-spin" />
//                             Cancel Generation
//                         </>
//                     ) : finalPlan ? (
//                         <>
//                             <FaMagic />
//                             Regenerate Plan
//                         </>
//                     ) : (
//                         <>
//                             <FaMagic />
//                             Generate {totalDays}-Day Plan
//                         </>
//                     )}
//                 </button>

//                 {/* Error Message */}
//                 {error && (
//                     <div className="mt-4 bg-red-50 border border-red-200 rounded-lg p-3 text-red-700 text-sm">
//                         {error}
//                     </div>
//                 )}

//                 {/* Streaming Output */}
//                 {isGenerating && streamingText && (
//                     <div className="mt-4 border border-purple-200 rounded-xl overflow-hidden">
//                         <div className="bg-purple-50 px-4 py-2 text-sm font-medium text-gray-700 flex items-center gap-2">
//                             <FaSpinner className="animate-spin text-purple-600" />
//                             ✨ AI is writing your plan...
//                         </div>
//                         <div ref={streamRef} className="max-h-96 overflow-y-auto p-4 bg-gray-50 prose prose-sm max-w-none">
//                             <ReactMarkdown>{streamingText}</ReactMarkdown>
//                         </div>
//                     </div>
//                 )}

//                 {/* Final Plan */}
//                 {finalPlan && !isGenerating && (
//                     <div className="mt-4 bg-white rounded-xl border border-green-200 overflow-hidden shadow-sm">
//                         <div className="bg-green-50 px-4 py-2 flex justify-between items-center">
//                             <span className="text-sm font-medium text-green-800 flex items-center gap-2">
//                                 <FaMagic className="text-green-600" />
//                                 📋 Your Personalized Plan
//                             </span>
//                             <button
//                                 onClick={copyToClipboard}
//                                 className="text-green-600 hover:text-green-800 text-sm flex items-center gap-1 transition"
//                             >
//                                 {copied ? <FaCheck /> : <FaCopy />}
//                                 {copied ? 'Copied!' : 'Copy'}
//                             </button>
//                         </div>
//                         <div className="p-4 text-gray-700 text-sm leading-relaxed max-h-96 overflow-y-auto prose prose-sm max-w-none">
//                             <ReactMarkdown>{finalPlan}</ReactMarkdown>
//                         </div>
//                     </div>
//                 )}

//                 {/* Structured Itinerary Display (from old version) */}
//                 {aiResponse && aiResponse.itinerary && !finalPlan && (
//                     <div className="mt-6 space-y-6">
//                         {/* Budget Breakdown */}
//                         {aiResponse.budgetBreakdown && (
//                             <div className="bg-gray-50 rounded-xl p-5">
//                                 <h4 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
//                                     <FaDollarSign className="w-5 h-5 text-green-600" />
//                                     Budget Breakdown (₹)
//                                 </h4>
//                                 <div className="space-y-3">
//                                     <div className="flex justify-between items-center">
//                                         <span className="flex items-center gap-2 text-gray-600">
//                                             <FaPlane className="w-4 h-4" /> Travel
//                                         </span>
//                                         <span className="font-semibold">{formatCurrency(aiResponse.budgetBreakdown.travel)}</span>
//                                     </div>
//                                     <div className="flex justify-between items-center">
//                                         <span className="flex items-center gap-2 text-gray-600">
//                                             <FaHotel className="w-4 h-4" /> Stay
//                                         </span>
//                                         <span className="font-semibold">{formatCurrency(aiResponse.budgetBreakdown.stay)}</span>
//                                     </div>
//                                     <div className="flex justify-between items-center">
//                                         <span className="flex items-center gap-2 text-gray-600">
//                                             <FaUtensils className="w-4 h-4" /> Food
//                                         </span>
//                                         <span className="font-semibold">{formatCurrency(aiResponse.budgetBreakdown.food)}</span>
//                                     </div>
//                                     <div className="flex justify-between items-center">
//                                         <span className="flex items-center gap-2 text-gray-600">
//                                             <FaRunning className="w-4 h-4" /> Activities
//                                         </span>
//                                         <span className="font-semibold">{formatCurrency(aiResponse.budgetBreakdown.activities)}</span>
//                                     </div>
//                                     <div className="border-t pt-3 flex justify-between font-bold">
//                                         <span>Total Estimated</span>
//                                         <span className="text-blue-600">{formatCurrency(aiResponse.totalBudget)}</span>
//                                     </div>
//                                 </div>
//                             </div>
//                         )}

//                         {/* Day-by-Day Itinerary */}
//                         {aiResponse.itinerary && aiResponse.itinerary.length > 0 && (
//                             <div>
//                                 <h4 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
//                                     <FaCalendarAlt className="w-5 h-5 text-blue-600" />
//                                     Itinerary ({aiResponse.itinerary.length} days)
//                                 </h4>
//                                 <div className="space-y-4">
//                                     {aiResponse.itinerary.map((day, idx) => (
//                                         <div key={idx} className="border-l-4 border-blue-500 pl-4 py-2 hover:bg-gray-50 transition-colors">
//                                             <h5 className="font-semibold text-gray-800">Day {day.day}: {day.title}</h5>
//                                             <p className="text-gray-600 text-sm mt-1">{day.description}</p>
//                                             {day.activities && day.activities.length > 0 && (
//                                                 <ul className="mt-2 space-y-1">
//                                                     {day.activities.map((activity, i) => (
//                                                         <li key={i} className="text-sm text-gray-500 flex items-start gap-2">
//                                                             <span className="w-1.5 h-1.5 bg-blue-400 rounded-full mt-1.5"></span>
//                                                             {activity}
//                                                         </li>
//                                                     ))}
//                                                 </ul>
//                                             )}
//                                             {day.accommodation && (
//                                                 <p className="text-sm text-gray-500 mt-2 flex items-center gap-1">
//                                                     <FaHotel className="w-3 h-3" /> {day.accommodation}
//                                                 </p>
//                                             )}
//                                             {day.estimatedCost && (
//                                                 <p className="text-sm text-gray-500 mt-1">💰 {formatCurrency(day.estimatedCost)}</p>
//                                             )}
//                                         </div>
//                                     ))}
//                                 </div>
//                             </div>
//                         )}

//                         {/* Travel Tips */}
//                         {aiResponse.tips && aiResponse.tips.length > 0 && (
//                             <div className="bg-blue-50 rounded-xl border border-blue-200 p-5">
//                                 <h4 className="font-semibold text-blue-800 mb-3">✨ Travel Tips</h4>
//                                 <ul className="space-y-2">
//                                     {aiResponse.tips.map((tip, idx) => (
//                                         <li key={idx} className="text-sm text-blue-700 flex items-start gap-2">
//                                             <span className="text-blue-500">✓</span>
//                                             {tip}
//                                         </li>
//                                     ))}
//                                 </ul>
//                             </div>
//                         )}

//                         {/* Map View Button */}
//                         {aiResponse.locations && aiResponse.locations.length > 0 && (
//                             <div>
//                                 <button
//                                     onClick={() => setShowMap(!showMap)}
//                                     className="flex items-center gap-2 text-blue-600 hover:text-blue-700 text-sm font-medium"
//                                 >
//                                     <FaMap className="w-4 h-4" />
//                                     {showMap ? 'Hide Map' : 'Show Route Map'}
//                                 </button>
//                                 {showMap && (
//                                     <div className="mt-4 h-80 rounded-xl overflow-hidden border">
//                                         <MapView 
//                                             destination={destination}
//                                             locations={aiResponse.locations}
//                                             height="320px"
//                                         />
//                                     </div>
//                                 )}
//                             </div>
//                         )}
//                     </div>
//                 )}
//             </div>
//         </div>
//     );
// };

// export default AITripGenerator;








/*old code ----->*/

// import { useState } from 'react';
// import { 
//     FaMagic,
//     FaMap, 
//     FaCalendarAlt, 
//     FaDollarSign, 
//     FaSpinner, 
//     FaHotel, 
//     FaUtensils, 
//     FaRunning, 
//     FaPlane, 
//     FaTimes 
// } from 'react-icons/fa';
// import { aiService } from '../../services/ai.service';
// import { authService } from '../../services/auth.service';
// import MapView from './Mapview'; 

// const AITripGenerator = ({ tripId, destination, startDate, endDate, budget, startingPoint, onGenerated }) => {
//     const [loading, setLoading] = useState(false);
//     const [aiResponse, setAiResponse] = useState(null);
//     const [showMap, setShowMap] = useState(false);
//     const [error, setError] = useState(null);
//     const [isOpen, setIsOpen] = useState(true);

//     const formatCurrency = (amount) => {
//         if (!amount && amount !== 0) return '₹0';
//         return new Intl.NumberFormat('en-IN', {
//             style: 'currency',
//             currency: 'INR',
//             minimumFractionDigits: 0,
//             maximumFractionDigits: 0
//         }).format(amount);
//     };

//     const handleGenerate = async () => {
//         setLoading(true);
//         setError(null);
//         try {
//             const currentUser = authService.getCurrentUser();
            
//             // Convert budget to rupees if it's in dollars (assume budget is in INR)
//             const budgetInINR = budget || 0;
            
//             const response = await aiService.generateItinerary({
//                 tripId,
//                 destination,
//                 startDate,
//                 endDate,
//                 budget: budgetInINR,
//                 startingPoint: startingPoint, // Use prop instead of undefined trip variable
//                 userId: currentUser?.userId,
//                 interests: [],
//                 groupSize: 1,
//                 travelStyle: 'standard',
//                 description: `AI generated trip plan for ${destination}`
//             });
//             setAiResponse(response);
//             if (onGenerated) onGenerated(response);
//         } catch (error) {
//             console.error('AI generation failed:', error);
//             setError('Failed to generate AI trip plan. Please try again.');
//         } finally {
//             setLoading(false);
//         }
//     };

//     if (!isOpen) return null;

//     return (
//         <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
//             {/* Header */}
//             <div className="bg-gradient-to-r from-purple-600 to-blue-600 px-6 py-4 flex justify-between items-center">
//                 <div className="flex items-center gap-2">
//                     <FaMagic className="w-5 h-5 text-white" />
//                     <h3 className="text-lg font-semibold text-white">AI Trip Planner</h3>
//                 </div>
//                 <button
//                     onClick={() => setIsOpen(false)}
//                     className="text-white hover:text-gray-200 transition"
//                 >
//                     <FaTimes className="w-5 h-5" />
//                 </button>
//             </div>

//             <div className="p-6">
//                 {!aiResponse && !loading && (
//                     <div className="text-center py-8">
//                         <FaMagic className="w-12 h-12 text-purple-400 mx-auto mb-3" />
//                         <p className="text-gray-600 mb-4">Let AI create a personalized itinerary for your trip to {destination}!</p>
//                         <button
//                             onClick={handleGenerate}
//                             className="bg-gradient-to-r from-purple-600 to-blue-600 text-white px-6 py-2 rounded-lg font-medium hover:from-purple-700 hover:to-blue-700 transition"
//                         >
//                             Generate AI Plan
//                         </button>
//                     </div>
//                 )}

//                 {loading && (
//                     <div className="text-center py-12">
//                         <FaSpinner className="w-10 h-10 text-purple-600 animate-spin mx-auto mb-3" />
//                         <p className="text-gray-600">AI is planning your perfect itinerary...</p>
//                         <p className="text-sm text-gray-400 mt-1">This may take a few seconds</p>
//                     </div>
//                 )}

//                 {error && (
//                     <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700 text-sm">
//                         {error}
//                     </div>
//                 )}

//                 {aiResponse && (
//                     <div className="space-y-6">
//                         {/* Budget Breakdown */}
//                         {aiResponse.budgetBreakdown && (
//                             <div className="bg-gray-50 rounded-xl p-5">
//                                 <h4 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
//                                     <FaDollarSign className="w-5 h-5 text-green-600" />
//                                     Budget Breakdown (₹)
//                                 </h4>
//                                 <div className="space-y-3">
//                                     <div className="flex justify-between items-center">
//                                         <span className="flex items-center gap-2 text-gray-600">
//                                             <FaPlane className="w-4 h-4" /> Travel
//                                         </span>
//                                         <span className="font-semibold">{formatCurrency(aiResponse.budgetBreakdown.travel)}</span>
//                                     </div>
//                                     <div className="flex justify-between items-center">
//                                         <span className="flex items-center gap-2 text-gray-600">
//                                             <FaHotel className="w-4 h-4" /> Stay
//                                         </span>
//                                         <span className="font-semibold">{formatCurrency(aiResponse.budgetBreakdown.stay)}</span>
//                                     </div>
//                                     <div className="flex justify-between items-center">
//                                         <span className="flex items-center gap-2 text-gray-600">
//                                             <FaUtensils className="w-4 h-4" /> Food
//                                         </span>
//                                         <span className="font-semibold">{formatCurrency(aiResponse.budgetBreakdown.food)}</span>
//                                     </div>
//                                     <div className="flex justify-between items-center">
//                                         <span className="flex items-center gap-2 text-gray-600">
//                                             <FaRunning className="w-4 h-4" /> Activities
//                                         </span>
//                                         <span className="font-semibold">{formatCurrency(aiResponse.budgetBreakdown.activities)}</span>
//                                     </div>
//                                     <div className="border-t pt-3 flex justify-between font-bold">
//                                         <span>Total Estimated</span>
//                                         <span className="text-blue-600">{formatCurrency(aiResponse.totalBudget)}</span>
//                                     </div>
//                                 </div>
//                             </div>
//                         )}

//                         {/* Day-by-Day Itinerary */}
//                         {aiResponse.itinerary && aiResponse.itinerary.length > 0 && (
//                             <div>
//                                 <h4 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
//                                     <FaCalendarAlt className="w-5 h-5 text-blue-600" />
//                                     Itinerary ({aiResponse.itinerary.length} days)
//                                 </h4>
//                                 <div className="space-y-4">
//                                     {aiResponse.itinerary.map((day, idx) => (
//                                         <div key={idx} className="border-l-4 border-blue-500 pl-4 py-2 hover:bg-gray-50 transition-colors">
//                                             <h5 className="font-semibold text-gray-800">Day {day.day}: {day.title}</h5>
//                                             <p className="text-gray-600 text-sm mt-1">{day.description}</p>
//                                             {day.activities && day.activities.length > 0 && (
//                                                 <ul className="mt-2 space-y-1">
//                                                     {day.activities.map((activity, i) => (
//                                                         <li key={i} className="text-sm text-gray-500 flex items-start gap-2">
//                                                             <span className="w-1.5 h-1.5 bg-blue-400 rounded-full mt-1.5"></span>
//                                                             {activity}
//                                                         </li>
//                                                     ))}
//                                                 </ul>
//                                             )}
//                                             {day.accommodation && (
//                                                 <p className="text-sm text-gray-500 mt-2 flex items-center gap-1">
//                                                     <FaHotel className="w-3 h-3" /> {day.accommodation}
//                                                 </p>
//                                             )}
//                                             {day.estimatedCost && (
//                                                 <p className="text-sm text-gray-500 mt-1">💰 {formatCurrency(day.estimatedCost)}</p>
//                                             )}
//                                         </div>
//                                     ))}
//                                 </div>
//                             </div>
//                         )}

//                         {/* Travel Tips */}
//                         {aiResponse.tips && aiResponse.tips.length > 0 && (
//                             <div className="bg-blue-50 rounded-xl border border-blue-200 p-5">
//                                 <h4 className="font-semibold text-blue-800 mb-3">✨ Travel Tips</h4>
//                                 <ul className="space-y-2">
//                                     {aiResponse.tips.map((tip, idx) => (
//                                         <li key={idx} className="text-sm text-blue-700 flex items-start gap-2">
//                                             <span className="text-blue-500">✓</span>
//                                             {tip}
//                                         </li>
//                                     ))}
//                                 </ul>
//                             </div>
//                         )}

//                         {/* Map View Button */}
//                         {aiResponse.locations && aiResponse.locations.length > 0 && (
//                             <div>
//                                 <button
//                                     onClick={() => setShowMap(!showMap)}
//                                     className="flex items-center gap-2 text-blue-600 hover:text-blue-700 text-sm font-medium"
//                                 >
//                                     <FaMap className="w-4 h-4" />
//                                     {showMap ? 'Hide Map' : 'Show Route Map'}
//                                 </button>
//                                 {showMap && (
//                                     <div className="mt-4 h-80 rounded-xl overflow-hidden border">
//                                         <MapView 
//                                             destination={destination}
//                                             locations={aiResponse.locations}
//                                             height="320px"
//                                         />
//                                     </div>
//                                 )}
//                             </div>
//                         )}
//                     </div>
//                 )}
//             </div>
//         </div>
//     );
// };

// export default AITripGenerator;