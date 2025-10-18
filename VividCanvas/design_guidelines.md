# Advanced Waste Detection System - Design Guidelines

## Design Approach
**System-Based Design** with custom premium aesthetics inspired by Linear's precision + Stripe's sophistication + modern fintech dashboards. This is a utility-focused application where clarity and real-time feedback are paramount, enhanced with premium visual treatment.

## Core Design Principles
1. **Professional Precision**: Clean, technical aesthetic that commands authority
2. **Real-time Clarity**: Immediate visual feedback for system status and performance
3. **Premium Blue Palette**: Sophisticated, non-generic blue scheme that feels cutting-edge
4. **Subtle Motion**: Purposeful animations that enhance understanding, not distract

## Color Palette

### Primary Blues (Dark Mode Focus)
- **Deep Navy Base**: 222 47% 11% - Primary background, conveys depth and professionalism
- **Electric Blue Primary**: 199 89% 48% - Main interactive elements, vibrant yet professional
- **Bright Cyan Accent**: 191 91% 55% - Active states, success indicators, data highlights
- **Royal Blue Secondary**: 217 91% 60% - Secondary actions, info states

### Supporting Colors
- **Slate Surfaces**: 220 13% 18% - Card backgrounds, elevated surfaces
- **Success Green**: 142 71% 45% - Detection success, positive metrics
- **Warning Amber**: 38 92% 50% - Alert states, attention needed
- **Error Red**: 0 84% 60% - Critical errors, stop states
- **White/Text**: 0 0% 100% - Primary text on dark backgrounds
- **Muted Text**: 220 9% 65% - Secondary text, labels

## Typography
- **Primary Font**: 'Inter' - Clean, technical, excellent for UI and data
- **Monospace**: 'JetBrains Mono' - Debug logs, technical data, metrics
- **Headings**: Font weights 700-800, sizes from text-2xl to text-4xl
- **Body**: Font weight 400-500, text-sm to text-base
- **Data/Metrics**: Font weight 600-700, larger sizes for emphasis

## Layout System
**Spacing Units**: Use Tailwind units of 2, 4, 6, 8, 12, 16, 24
- Component padding: p-6 to p-8
- Section gaps: gap-6 to gap-8
- Container spacing: space-y-6
- Consistent vertical rhythm throughout

## Component Library

### Dashboard Cards (Glass Effect)
- Background: Semi-transparent with backdrop blur (backdrop-blur-xl)
- Border: 1px solid white/10
- Rounded corners: rounded-2xl
- Shadow: Subtle glow with blue tint (shadow-2xl with blue/20)
- Padding: p-6 to p-8
- Hover state: Slight brightness increase, border color shift to cyan

### Buttons
**Primary (Start/Action)**: 
- Background: Electric Blue gradient (199 89% 48% to 191 91% 55%)
- Hover: Scale 1.02, brightness increase
- Active: Scale 0.98
- Transition: all 200ms ease

**Danger (Stop)**: 
- Background: Error Red with gradient
- Same interaction pattern as primary
- Disabled state: Reduced opacity, grayscale

### Live Feed Container
- Aspect ratio: 16:9
- Black background: 0 0% 0%
- Border: 2px solid Electric Blue when active
- Pulsing border animation when processing (2s ease-in-out infinite)
- Loading state: Centered spinner with Electric Blue

### Stat Cards/Metrics
- Individual metric cards: bg-white/5 with rounded-lg
- Large numbers: text-3xl, font-bold, Electric Blue color
- Labels: text-sm, Muted Text color
- Progress bars: Height h-2, rounded-full, gradient from Cyan to Electric Blue
- Animated width transitions: transition-all duration-500 ease-out

### Debug/System Info Panel
- Background: Black with 20% opacity overlay
- Font: Monospace (JetBrains Mono)
- Text color: Bright Cyan for active messages, Muted for historical
- Auto-scroll to latest entry
- Max height with overflow-y-auto

## Animations & Interactions

### On Click/Interaction
- **Buttons**: Scale transform (0.95 active, 1.02 hover), color shift, shadow expansion
- **Cards**: Border color pulse, slight lift (translateY -1px), glow enhancement
- **Stats Update**: Number count-up animation (0.5s), progress bar smooth fill
- **Status Changes**: Fade transition (300ms), color morph for state indicators

### Real-time Feedback
- **FPS Counter**: Smooth number transitions, color-coded (green >24fps, amber 15-24fps, red <15fps)
- **Detection Count**: Pop effect on increment (+scale 1.1 then back)
- **Live Feed Update**: Subtle flash border pulse per frame (100ms)
- **Processing Indicator**: Rotating spinner, pulsing glow effect

### Micro-interactions
- **Hover States**: 150ms ease-out transitions, subtle brightness/scale changes
- **Focus States**: 2px blue outline with offset, clear keyboard navigation
- **Loading States**: Skeleton screens with shimmer effect, blue-tinted
- **Success Feedback**: Checkmark icon fade-in with scale spring animation

## Layout Structure
- **Max Container Width**: max-w-7xl
- **Grid System**: Responsive 12-column grid, main content 2/3, sidebar 1/3 on desktop
- **Vertical Flow**: Header → Status Bar → Main Content (Live Feed + Controls) → Stats → System Info → Footer
- **Responsive**: Single column mobile, 2-column tablet, 3-section desktop
- **Spacing Rhythm**: Consistent gap-6 between major sections, gap-4 within components

## Visual Hierarchy
1. **Live Feed**: Largest visual element, primary focus
2. **Control Buttons**: High contrast, immediately accessible
3. **Real-time Stats**: Secondary but prominent, color-coded for quick scanning
4. **System Info**: Supporting context, lower visual weight
5. **Header/Footer**: Minimal but professional branding

## Performance Indicators
- Use gradient progress bars for visual appeal
- Animate metric changes smoothly (never snap)
- Color-code performance levels (green/amber/red thresholds)
- Provide visual feedback within 100ms of any interaction
- Loading states should feel premium, never generic spinners

## Professional Polish
- Consistent 8px grid alignment throughout
- No sharp transitions, all easing curves
- Subtle ambient glow effects on active elements
- Professional iconography (use Lucide or Heroicons via CDN)
- Refined focus states for accessibility
- Dark mode optimized (no pure white backgrounds, use off-black tones)