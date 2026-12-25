export type PresetBadgeVariant = 'hot' | 'new' | 'glass' | 'duration' | 'in-use'

export interface Preset {
  id: string
  name: string
  category: string
  duration: string
  description: string
  image: string
  position: string
  active?: boolean
  badge?: { label: string; variant: PresetBadgeVariant }
  eyebrowColor?: string
  descriptionColor?: string
  overlay: string
}

export const ASPECT_RATIOS = [
  { value: '16:9', label: 'Landscape' },
  { value: '9:16', label: 'Portrait' },
  { value: '1:1', label: 'Square' },
] as const

export type AspectRatio = (typeof ASPECT_RATIOS)[number]['value']

export const DURATION_OPTIONS = [5, 8, 12] as const
export type DurationOption = (typeof DURATION_OPTIONS)[number]

export const STUDIO_MODEL = {
  id: 'minimax/hailuo-3',
  name: 'Hailuo 3',
  provider: 'OpenRouter',
} as const

export const RESOLUTION_LABEL = '2K'

export const PROMPT_TEXT
  = 'A woman turns toward the camera in a sunlit garden, slow push in, warm lens bloom, wind in her hair, quiet golden-hour mood.'

export const PROMPT_SUGGESTIONS = [
  {
    label: 'Neon alley',
    prompt: 'A lone figure walks through a rain-slicked neon alley at night, slow tracking shot, reflections on wet asphalt, moody cyan and magenta glow, shallow depth of field.',
  },
  {
    label: 'Product macro',
    prompt: 'A glass perfume bottle on a black stone pedestal, macro lens orbit, soft studio rim light, slow drifting particles, glossy reflections, luxury product commercial.',
  },
  {
    label: 'Runner at dawn',
    prompt: 'A runner sprinting along a misty ridge at dawn, low angle tracking shot, golden sunlight flaring over the horizon, slow motion, cinematic atmosphere.',
  },
]

export const PRESET_CATEGORIES = ['All', 'Camera', 'Portrait', 'Fashion', 'Product', 'Nature', 'Surreal']

export const PRESETS: Preset[] = [
  {
    id: 'flash-frame',
    name: 'Flash Frame',
    category: 'Camera',
    duration: '8s',
    description: 'Freeze the peak. Hard flash, fast push.',
    image: '/images/flash-frame.jpg',
    position: '50% 24%',
    badge: { label: 'HOT', variant: 'hot' },
    overlay: 'linear-gradient(180deg, #0809084D 0%, #08090800 24%, #0809080F 44%, #080908F0 100%)',
  },
  {
    id: 'slow-push',
    name: 'Slow Push',
    category: 'Portrait',
    duration: '8s',
    description: 'A gentle dolly-in for quiet, golden portraits.',
    image: '/images/slow-push.jpg',
    position: '50% 25%',
    active: true,
    badge: { label: 'IN USE', variant: 'in-use' },
    eyebrowColor: '#D8FF3E',
    overlay: 'linear-gradient(180deg, #08090857 0%, #08090800 24%, #0809080F 42%, #080908F0 100%)',
  },
  {
    id: 'midnight-drift',
    name: 'Midnight Drift',
    category: 'Camera',
    duration: '8s',
    description: 'Neon reflections slide past. Slow lateral drift.',
    image: '/images/take-04.jpg',
    position: '50% 52%',
    badge: { label: 'HOT', variant: 'hot' },
    overlay: 'linear-gradient(180deg, #0809084D 0%, #08090800 24%, #0809080F 44%, #080908F0 100%)',
  },
  {
    id: 'runway-snap',
    name: 'Runway Snap',
    category: 'Fashion',
    duration: '5s',
    description: 'A crisp waist-up push with editorial flash.',
    image: '/images/take-01.jpg',
    position: '50% 20%',
    badge: { label: 'NEW', variant: 'new' },
    overlay: 'linear-gradient(180deg, #0809084D 0%, #08090800 24%, #08090814 44%, #080908F0 100%)',
  },
  {
    id: 'dune-drift',
    name: 'Dune Drift',
    category: 'Nature',
    duration: '12s',
    description: 'Lift off the road. Warm haze, long shadows.',
    image: '/images/dune-drift.jpg',
    position: '50% 48%',
    badge: { label: '12s', variant: 'duration' },
    overlay: 'linear-gradient(180deg, #0809084D 0%, #08090800 24%, #08090814 44%, #080908F0 100%)',
  },
  {
    id: 'object-study',
    name: 'Object Study',
    category: 'Product',
    duration: '5s',
    description: 'A slow pedestal orbit for hero objects.',
    image: '/images/object-study.jpg',
    position: '50% 50%',
    badge: { label: 'NEW', variant: 'new' },
    overlay: 'linear-gradient(180deg, #08090838 0%, #08090800 24%, #08090814 44%, #080908F0 100%)',
  },
  {
    id: 'vanity-pop',
    name: 'Vanity Pop',
    category: 'Product',
    duration: '8s',
    description: 'Glossy flat-lay turn with candy-colored bounce.',
    image: '/images/vanity-pop.jpg',
    position: '50% 45%',
    badge: { label: 'HOT', variant: 'hot' },
    eyebrowColor: '#F0E8DF',
    descriptionColor: '#E0D8CF',
    overlay: 'linear-gradient(180deg, #08090833 0%, #08090800 24%, #0809081A 44%, #080908F0 100%)',
  },
  {
    id: 'skyline-loop',
    name: 'Skyline Loop',
    category: 'Camera',
    duration: '8s',
    description: 'A patient aerial arc over a waking city.',
    image: '/images/skyline-loop.jpg',
    position: '50% 36%',
    badge: { label: 'NEW', variant: 'glass' },
    overlay: 'linear-gradient(180deg, #08090847 0%, #08090800 24%, #0809081A 44%, #080908F0 100%)',
  },
]

export const EDITOR_TOOLS = [
  { id: 'trim', label: 'Trim' },
  { id: 'frame', label: 'Frame' },
  { id: 'motion', label: 'Motion' },
  { id: 'look', label: 'Look' },
  { id: 'audio', label: 'Audio' },
] as const

export const FRAME_RATIOS = ['16:9', '9:16', '1:1']

export const LOOKS = [
  { id: 'original', label: 'Original', swatch: 'linear-gradient(135deg, #E9B36B 0%, #6E513A 55%, #202B2B 100%)' },
  { id: 'warm', label: 'Warm', swatch: 'linear-gradient(135deg, #FFD08A 0%, #C06B3A 55%, #37251D 100%)' },
  { id: 'night', label: 'Night', swatch: 'linear-gradient(135deg, #A6C8FF 0%, #40577D 55%, #111827 100%)' },
  { id: 'mono', label: 'Mono', swatch: 'linear-gradient(135deg, #E5E5E5 0%, #808080 55%, #1D1D1D 100%)' },
]

export const TIMELINE_MARKS = ['0s', '1s', '2s', '3s', '4s', '5s', '6s', '7s', '8s']
