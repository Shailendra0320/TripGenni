import { useState } from 'react';
import {
  FaSun, FaMoon, FaCloudSun, FaHotel, FaUtensils,
  FaBriefcase, FaChevronDown, FaChevronUp, FaLeaf,
  FaLightbulb, FaShoppingBag, FaClock
} from 'react-icons/fa';

// ─────────────────────────────────────────────────
//  Helpers
// ─────────────────────────────────────────────────
const formatINR = (n) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency', currency: 'INR',
    minimumFractionDigits: 0, maximumFractionDigits: 0,
  }).format(n ?? 0);

const BUDGET_COLORS = {
  travel:        { bg: '#EEEDFE', text: '#3C3489', bar: '#534AB7' },
  stay:          { bg: '#E1F5EE', text: '#085041', bar: '#0F6E56' },
  food:          { bg: '#FAEEDA', text: '#633806', bar: '#BA7517' },
  activities:    { bg: '#E6F1FB', text: '#0C447C', bar: '#185FA5' },
  miscellaneous: { bg: '#FAECE7', text: '#712B13', bar: '#993C1D' },
};

// ─────────────────────────────────────────────────
//  Sub-components
// ─────────────────────────────────────────────────

/** Collapsible day card */
const DayCard = ({ day, index, formatCurrency }) => {
  const [open, setOpen] = useState(index === 0);

  return (
    <div className="border border-gray-100 rounded-xl bg-white overflow-hidden shadow-sm mb-3">
      {/* Header */}
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center gap-3 px-5 py-4 hover:bg-gray-50 transition-colors text-left"
      >
        <div className="w-9 h-9 rounded-full bg-purple-100 text-purple-800 flex items-center justify-center text-sm font-medium flex-shrink-0">
          {day.day}
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-medium text-gray-900 text-sm truncate">{day.title}</p>
        </div>
        <span className="text-emerald-700 font-medium text-sm flex-shrink-0 mr-2">
          {formatCurrency(day.estimatedCost)}
        </span>
        {open
          ? <FaChevronUp className="text-gray-400 text-xs flex-shrink-0" />
          : <FaChevronDown className="text-gray-400 text-xs flex-shrink-0" />}
      </button>

      {/* Body */}
      {open && (
        <div className="px-5 pb-5 border-t border-gray-100">
          {/* Morning / Afternoon / Evening */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-4">
            {[
              { icon: FaSun,      label: 'Morning',   text: day.morning,   bg: 'bg-amber-50',  text_c: 'text-amber-900',  label_c: 'text-amber-600' },
              { icon: FaCloudSun, label: 'Afternoon', text: day.afternoon, bg: 'bg-blue-50',   text_c: 'text-blue-900',   label_c: 'text-blue-600' },
              { icon: FaMoon,     label: 'Evening',   text: day.evening,   bg: 'bg-purple-50', text_c: 'text-purple-900', label_c: 'text-purple-600' },
            ].map(({ icon: Icon, label, text, bg, text_c, label_c }) => (
              <div key={label} className={`${bg} rounded-lg p-3`}>
                <div className={`flex items-center gap-1.5 mb-1.5 ${label_c}`}>
                  <Icon className="text-xs" />
                  <span className="text-xs font-medium uppercase tracking-wide">{label}</span>
                </div>
                <p className={`text-xs leading-relaxed ${text_c}`}>{text}</p>
              </div>
            ))}
          </div>

          {/* Meals */}
          {day.meals && (
            <div className="grid grid-cols-3 gap-2 mt-3">
              {[
                { label: 'Breakfast', text: day.meals.breakfast, bg: 'bg-green-50',  tc: 'text-green-900',  lc: 'text-green-700' },
                { label: 'Lunch',     text: day.meals.lunch,     bg: 'bg-sky-50',    tc: 'text-sky-900',    lc: 'text-sky-700' },
                { label: 'Dinner',    text: day.meals.dinner,    bg: 'bg-orange-50', tc: 'text-orange-900', lc: 'text-orange-700' },
              ].map(({ label, text, bg, tc, lc }) => (
                <div key={label} className={`${bg} rounded-lg p-2.5`}>
                  <p className={`text-xs font-medium ${lc} mb-1`}>{label}</p>
                  <p className={`text-xs leading-relaxed ${tc}`}>{text}</p>
                </div>
              ))}
            </div>
          )}

          {/* Accommodation */}
          {day.accommodation && (
            <div className="flex items-start gap-2 mt-3 bg-gray-50 rounded-lg px-3 py-2.5">
              <FaHotel className="text-gray-500 text-xs mt-0.5 flex-shrink-0" />
              <p className="text-xs text-gray-700 leading-relaxed">{day.accommodation}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

/** Donut-style budget bar */
const BudgetBar = ({ label, value, total }) => {
  const key = label.toLowerCase();
  const colors = BUDGET_COLORS[key] || { bg: '#F1EFE8', text: '#444441', bar: '#888780' };
  const pct = total > 0 ? Math.min(100, Math.round((value / total) * 100)) : 0;

  return (
    <div className="flex items-center gap-3 mb-3">
      <span
        className="text-xs font-medium px-2 py-0.5 rounded-full flex-shrink-0 w-24 text-center"
        style={{ background: colors.bg, color: colors.text }}
      >
        {label.charAt(0).toUpperCase() + label.slice(1)}
      </span>
      <div className="flex-1 h-1.5 rounded-full bg-gray-100 overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-700"
          style={{ width: `${pct}%`, background: colors.bar }}
        />
      </div>
      <span className="text-xs font-medium text-gray-700 w-20 text-right">
        {formatINR(value)} <span className="text-gray-400 font-normal">({pct}%)</span>
      </span>
    </div>
  );
};

// ─────────────────────────────────────────────────
//  Main Component
// ─────────────────────────────────────────────────
const AIItineraryResult = ({ data, tripInfo = {} }) => {
  if (!data) return null;

  const {
    tripSummary,
    dailyItinerary = [],
    budgetBreakdown = {},
    totalBudget = 0,
    tips = [],
    packingList = [],
    bestTimeToVisit,
    localCuisine = [],
  } = data;

  const { destination, startDate, endDate, groupSize, travelStyle } = tripInfo;

  const budgetKeys = ['travel', 'stay', 'food', 'activities', 'miscellaneous'];

  return (
    <div className="space-y-6 py-2">

      {/* ── Trip Summary ── */}
      <div className="bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-100 rounded-xl p-5">
        <div className="flex flex-wrap gap-3 mb-3">
          {destination && (
            <span className="bg-purple-100 text-purple-800 text-xs font-medium px-3 py-1 rounded-full">
              {destination}
            </span>
          )}
          {travelStyle && (
            <span className="bg-blue-100 text-blue-800 text-xs font-medium px-3 py-1 rounded-full capitalize">
              {travelStyle}
            </span>
          )}
          {groupSize > 1 && (
            <span className="bg-emerald-100 text-emerald-800 text-xs font-medium px-3 py-1 rounded-full">
              {groupSize} people
            </span>
          )}
        </div>
        <p className="text-gray-800 text-sm leading-relaxed">{tripSummary}</p>
      </div>

      {/* ── Quick Stats ── */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: 'Total budget',   value: formatINR(totalBudget),              color: 'text-emerald-700' },
          { label: 'Days planned',   value: `${dailyItinerary.length} days`,     color: 'text-purple-700'  },
          { label: 'Per day',        value: formatINR(totalBudget / Math.max(1, dailyItinerary.length)), color: 'text-blue-700' },
          { label: 'Meals included', value: `${dailyItinerary.length * 3} meals`,color: 'text-amber-700'  },
        ].map(({ label, value, color }) => (
          <div key={label} className="bg-white border border-gray-100 rounded-xl p-4 shadow-sm">
            <p className="text-xs text-gray-500 mb-1">{label}</p>
            <p className={`text-lg font-medium ${color}`}>{value}</p>
          </div>
        ))}
      </div>

      {/* ── Daily Itinerary ── */}
      <div>
        <h3 className="text-xs font-medium text-gray-500 uppercase tracking-widest mb-3">
          Daily itinerary
        </h3>
        {dailyItinerary.map((day, idx) => (
          <DayCard
            key={day.day ?? idx}
            day={day}
            index={idx}
            formatCurrency={formatINR}
          />
        ))}
      </div>

      {/* ── Budget Breakdown ── */}
      {Object.keys(budgetBreakdown).length > 0 && (
        <div className="bg-white border border-gray-100 rounded-xl p-5 shadow-sm">
          <h3 className="text-xs font-medium text-gray-500 uppercase tracking-widest mb-4">
            Budget breakdown
          </h3>
          {budgetKeys
            .filter(k => budgetBreakdown[k])
            .map(k => (
              <BudgetBar
                key={k}
                label={k}
                value={budgetBreakdown[k]}
                total={totalBudget}
              />
            ))}
          <div className="flex justify-between items-center border-t border-gray-100 pt-3 mt-3">
            <span className="text-sm font-medium text-gray-700">Total</span>
            <span className="text-sm font-medium text-emerald-700">{formatINR(totalBudget)}</span>
          </div>
        </div>
      )}

      {/* ── Best Time & Local Cuisine ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {bestTimeToVisit && (
          <div className="bg-amber-50 border border-amber-100 rounded-xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <FaClock className="text-amber-600 text-xs" />
              <h3 className="text-xs font-medium text-amber-700 uppercase tracking-wide">Best time to visit</h3>
            </div>
            <p className="text-sm text-amber-900 leading-relaxed">{bestTimeToVisit}</p>
          </div>
        )}

        {localCuisine.length > 0 && (
          <div className="bg-green-50 border border-green-100 rounded-xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <FaUtensils className="text-green-600 text-xs" />
              <h3 className="text-xs font-medium text-green-700 uppercase tracking-wide">Local cuisine</h3>
            </div>
            <div className="flex flex-wrap gap-2">
              {localCuisine.map((item, i) => (
                <span key={i} className="bg-green-100 text-green-800 text-xs px-2.5 py-1 rounded-full">
                  {item}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* ── Tips ── */}
      {tips.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-3">
            <FaLightbulb className="text-yellow-500 text-xs" />
            <h3 className="text-xs font-medium text-gray-500 uppercase tracking-widest">Travel tips</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {tips.map((tip, i) => (
              <div key={i} className="bg-white border border-gray-100 rounded-lg px-4 py-3 shadow-sm">
                <p className="text-xs text-gray-700 leading-relaxed">{tip}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Packing List ── */}
      {packingList.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-3">
            <FaBriefcase className="text-gray-500 text-xs" />
            <h3 className="text-xs font-medium text-gray-500 uppercase tracking-widest">Packing list</h3>
          </div>
          <div className="flex flex-wrap gap-2">
            {packingList.map((item, i) => (
              <span key={i} className="bg-purple-50 text-purple-800 text-xs font-medium px-3 py-1.5 rounded-full border border-purple-100">
                {item}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default AIItineraryResult;