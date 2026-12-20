import { useTheme } from '../contexts/ThemeContext'

interface LogoProps {
  className?: string
  size?: 'sm' | 'md' | 'lg'
  showText?: boolean
}

const sizeMap = {
  sm: 'h-8',
  md: 'h-12',
  lg: 'h-16',
}

const textSizeMap = {
  sm: {
    title: 'text-base',
    subtitle: 'text-[8px]',
  },
  md: {
    title: 'text-xl',
    subtitle: 'text-[10px]',
  },
  lg: {
    title: 'text-2xl',
    subtitle: 'text-xs',
  },
}

export default function Logo({ className = '', size = 'md', showText = false }: LogoProps) {
  const { theme } = useTheme()

  // APE Global logo with maritime theme colors (port-green and cargo-orange)
  // Works beautifully on both light and dark backgrounds
  // The gradient text and themed astronaut create visual interest

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      {/* Logo SVG - optimized for web performance */}
      <img
        src="/logo.svg"
        alt="APE Global"
        className={`${sizeMap[size]} w-auto transition-all duration-300 hover:scale-105`}
        loading="eager"
        decoding="async"
      />

      {/* Optional text with responsive sizing */}
      {showText && (
        <div className="flex flex-col">
          <span
            className={`font-display font-bold ${textSizeMap[size].title} leading-none
                       text-white dark:text-white transition-colors`}
          >
            APE GLOBAL
          </span>
          <span
            className={`${textSizeMap[size].subtitle} text-steel-light dark:text-steel-gray
                       uppercase tracking-wider mt-0.5 transition-colors`}
          >
            Automated Logistics
          </span>
        </div>
      )}
    </div>
  )
}
