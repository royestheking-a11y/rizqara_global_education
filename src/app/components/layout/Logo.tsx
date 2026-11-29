interface LogoProps {
  className?: string;
  variant?: 'light' | 'dark';
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

// Crest + wordmark lockup. The tagline is tracked so it spans roughly the width of "RizQara".
const sizeStyles = {
  sm: { img: 'h-8', brand: 'text-[17px]', sub: 'text-[7.5px] tracking-[0.2em] mt-[3px]', gap: 'gap-2', rule: 'h-6' },
  md: { img: 'h-10', brand: 'text-[21px]', sub: 'text-[8.5px] tracking-[0.21em] mt-1', gap: 'gap-2.5', rule: 'h-8' },
  lg: { img: 'h-14', brand: 'text-3xl', sub: 'text-[11px] tracking-[0.24em] mt-1.5', gap: 'gap-3.5', rule: 'h-11' },
  xl: { img: 'h-20', brand: 'text-4xl', sub: 'text-[13px] tracking-[0.26em] mt-2', gap: 'gap-4', rule: 'h-14' },
};

export function Logo({ className = '', variant = 'dark', size = 'md' }: LogoProps) {
  const isLight = variant === 'light';
  const s = sizeStyles[size];

  return (
    <div className={`flex items-center no-zoom select-none notranslate ${s.gap} ${className}`} translate="no">
      <img src="/mainlogo.webp" alt="" className={`${s.img} w-auto object-contain`} />
      <span className={`w-px ${s.rule} ${isLight ? 'bg-white/25' : 'bg-[#500000]/15'}`} aria-hidden="true" />
      <div className="flex flex-col leading-none">
        <span
          className={`${s.brand} font-bold tracking-[-0.02em] ${isLight ? 'text-white' : 'text-[#500000]'}`}
          style={{ fontFamily: 'Poppins, Inter, system-ui, sans-serif' }}
        >
          RizQara
        </span>
        <span className={`${s.sub} uppercase font-semibold ${isLight ? 'text-white/70' : 'text-[#7A4A52]'}`}>
          Global Education
        </span>
      </div>
    </div>
  );
}
