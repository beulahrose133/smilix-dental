export const BrandLogo = ({ size = 34, showText = true }) => (
  <div className="inline-flex items-center gap-2.5 select-none">
    <div
      style={{ width: size, height: size }}
      className="flex items-center justify-center rounded-xl bg-brand-teal p-1.5"
    >
      <svg viewBox="0 0 48 48" fill="none" className="w-full h-full">
        <path
          d="M16 10C11.5 10 8.5 14 9 19.5C9.5 25 12 31 14 37C15 39.8 17.6 40 19 37L22 30C23 27.5 25 27.5 26 30L29 37C30.4 40 33 39.8 34 37C36 31 38.5 25 39 19.5C39.5 14 36.5 10 32 10C29 10 26.8 11.7 24 11.7C21.2 11.7 19 10 16 10Z"
          fill="#FFFFFF"
        />
        <path
          d="M17.5 21.5C20 24.5 28 24.5 30.5 21.5"
          stroke="#0D9488"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
      </svg>
    </div>
    {showText && (
      <div className="leading-tight">
        <span className="block font-display text-lg font-extrabold tracking-tight text-slate-900">
          Smilix Dental
        </span>
        <span className="block text-[10px] font-semibold uppercase tracking-wider text-brand-tealDark">
          Navalur · Chennai
        </span>
      </div>
    )}
  </div>
);
