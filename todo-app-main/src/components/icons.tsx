import type { SVGProps } from 'react'

type IconProps = SVGProps<SVGSVGElement>

const base = {
  viewBox: '0 0 16 16',
  fill: 'none',
  stroke: 'currentColor',
  'aria-hidden': true,
} as const

export const ArrowIcon = (props: IconProps) => (
  <svg {...base} strokeWidth={1.75} {...props}>
    <path d="M4.5 11.5l7-7M5.5 4.5h6v6" />
  </svg>
)

export const CheckIcon = (props: IconProps) => (
  <svg {...base} strokeWidth={2.5} {...props}>
    <path d="M3 8.5l3.25 3.25L13 5" />
  </svg>
)

export const CrossIcon = (props: IconProps) => (
  <svg {...base} strokeWidth={1.75} {...props}>
    <path d="M4 4l8 8M12 4l-8 8" />
  </svg>
)

export const StarIcon = ({ filled, ...props }: IconProps & { filled?: boolean }) => (
  <svg {...base} strokeWidth={1.5} strokeLinejoin="round" {...props}>
    <path
      fill={filled ? 'currentColor' : 'none'}
      d="M8 1.75l1.9 3.9 4.3.6-3.1 3 .73 4.25L8 11.5l-3.83 2 .73-4.25-3.1-3 4.3-.6z"
    />
  </svg>
)

export const PencilIcon = (props: IconProps) => (
  <svg {...base} strokeWidth={1.5} strokeLinejoin="round" {...props}>
    <path d="M10.5 2.5l3 3-8 8H2.5v-3z" />
  </svg>
)
