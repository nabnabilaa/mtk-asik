/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  safelist: [
    // Dynamic bab color classes used in LearningView
    'bg-blue-100', 'bg-blue-50', 'bg-blue-500', 'text-blue-600',
    'bg-purple-100', 'bg-purple-50', 'bg-purple-500', 'text-purple-600',
    'bg-amber-100', 'bg-amber-50', 'bg-amber-500', 'text-amber-600',
    'bg-emerald-100', 'bg-emerald-50', 'bg-emerald-500', 'text-emerald-600',
    'bg-rose-100', 'bg-rose-50', 'bg-rose-500', 'text-rose-600',
    'bg-sky-100', 'bg-sky-50', 'bg-sky-500', 'text-sky-600',
    'bg-indigo-100', 'bg-indigo-50', 'bg-indigo-500', 'text-indigo-600',
    'hover:border-blue-400', 'hover:border-purple-400', 'hover:border-amber-400',
    'hover:border-emerald-400', 'hover:border-rose-400', 'hover:border-sky-400',
    'hover:border-indigo-400',
    'hover:bg-blue-50', 'hover:bg-purple-50', 'hover:bg-amber-50',
    'hover:bg-emerald-50', 'hover:bg-rose-50', 'hover:bg-sky-50',
    'hover:bg-indigo-50',
    'group-hover:bg-blue-500', 'group-hover:bg-purple-500', 'group-hover:bg-amber-500',
    'group-hover:bg-emerald-500', 'group-hover:bg-rose-500', 'group-hover:bg-sky-500',
    'group-hover:bg-indigo-500',
    'group-hover:text-white',
    // Bab 6 FormulaCard & Tab dynamic colors
    {
      pattern: /bg-(indigo|emerald|rose|amber|blue|purple|teal|sky|orange|fuchsia|violet|slate)-(50|100|200|300|500|700|900)/,
    },
    {
      pattern: /text-(indigo|emerald|rose|amber|blue|purple|teal|sky|orange|fuchsia|violet|slate)-(300|400|500|600|700|800|900)/,
    },
    {
      pattern: /border-(indigo|emerald|rose|amber|blue|purple|teal|sky|orange|fuchsia|violet|slate)-(100|200|300|400|500)/,
    },
    {
      pattern: /hover:bg-(indigo|emerald|rose|amber|blue|purple|teal|sky|orange|fuchsia|violet|slate)-(100|200)/,
    },
  ],


  theme: {
    extend: {},
  },
  plugins: [],
}
