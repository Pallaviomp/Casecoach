# MBA Case Study Platform - Design Guidelines

## Design Approach
**Reference-Based**: Drawing inspiration from Medium's clean reading experience and Khan Academy's educational interface, adapted for professional MBA students with a focus on clarity, readability, and interactive learning.

## Color System

### Core Palette (User-Specified)
- **Primary**: #1B365D (Deep Blue) - Headers, CTAs, key interactive elements
- **Secondary**: #F39C12 (Warm Orange) - Accents, progress indicators, active states
- **Background**: #FAFAFA (Light Grey) - Page backgrounds
- **Surface**: #FFFFFF (White) - Cards, content containers
- **Text Primary**: #2C3E50 (Dark Slate) - Body text, headings
- **Success**: #27AE60 (Green) - Completion states, positive feedback

### Extended Palette
- **Text Secondary**: #7F8C8D (Muted grey) - Supporting text, metadata
- **Border**: #E0E0E0 - Card borders, dividers
- **Hover States**: #152A4D (Darker blue) - Interactive element hover
- **Warning**: #E67E22 (Orange variant) - Hints, guidance alerts
- **Error**: #E74C3C (Red) - Critical feedback

## Typography

### Font Families (Google Fonts CDN)
- **Headings**: Merriweather (Serif) - weights 300, 400, 700
- **Body/UI**: Open Sans (Sans-serif) - weights 400, 600, 700

### Type Scale
- **Hero Title**: 3.5rem/4rem Merriweather 700
- **Section Headers**: 2.5rem/3rem Merriweather 700
- **Card Titles**: 1.5rem Merriweather 400
- **Body Large**: 1.125rem Open Sans 400 (case content)
- **Body**: 1rem Open Sans 400
- **UI Elements**: 0.875rem Open Sans 600
- **Metadata**: 0.8125rem Open Sans 400

## Layout System

### Spacing Scale (Tailwind Units)
Primary spacing: **4, 6, 8, 12, 16, 24** (p-4, p-6, p-8, etc.)
- Card padding: p-6 to p-8
- Section spacing: py-16 to py-24
- Component gaps: gap-4 to gap-6

### Grid Structure
- **Max Container**: max-w-7xl (1280px)
- **Content Width**: max-w-4xl for reading content
- **Case Library**: 3-column grid (lg:grid-cols-3 md:grid-cols-2)
- **Dashboard**: 2-column split for stats/content

## Component Library

### Navigation
- Sticky header with platform logo, main navigation, user profile
- Clean horizontal nav with subtle underline indicators
- Mobile: Hamburger menu with slide-in drawer
- Background: White with subtle shadow on scroll

### Hero Section
**Image Strategy**: YES - Include a professional hero image showing MBA students collaborating or working on business cases
- Full-width hero with overlay (60vh on desktop, 50vh mobile)
- Gradient overlay: linear-gradient(135deg, #1B365D 0%, rgba(27, 54, 93, 0.8) 100%)
- Centered content with large heading + subheading + primary CTA
- Statistics bar below hero (cases available, users, completion rate)

### Case Library Cards
- White cards with subtle shadow (shadow-md hover:shadow-lg)
- Card structure: Thumbnail image → Category badge → Title → Difficulty indicator → Metadata (industry, duration)
- Difficulty: Color-coded pills (Easy: #27AE60, Medium: #F39C12, Hard: #E74C3C)
- Hover: Slight lift with shadow increase

### Interactive Case Solver
- **Chat Interface**: WhatsApp/iMessage-inspired design
- User messages: Align right, Primary blue background (#1B365D), white text
- AI responses: Align left, Light grey background (#F5F5F5), dark text
- Hint bubbles: Orange accent (#F39C12) with icon
- Input area: Fixed bottom, white background, rounded corners

### Feedback Dashboard
- **Progress Circle**: Large circular progress (using SVG)
- **Performance Metrics**: Card grid with icons
- **Strength/Weakness**: Two-column layout with bullet lists
- **Recommendations**: Card carousel with suggested cases

### Progress Indicators
- Linear progress bars with orange fill (#F39C12)
- Step indicators for multi-part cases (numbered circles connected by lines)
- Completion badges with green accents

## Page Layouts

### Homepage Structure
1. **Hero**: Image with overlay + CTA (60vh)
2. **Stats Bar**: 4-column metrics (Tailwind: grid-cols-4)
3. **Featured Cases**: 3-card showcase with images
4. **How It Works**: 3-step visual guide with icons
5. **Benefits**: 2-column text/image split
6. **CTA Section**: Centered with button

### Case Library Page
- **Filter Sidebar**: Left-aligned, sticky (20% width)
- **Case Grid**: 3-column card layout (75% width)
- **Search Bar**: Prominent top placement with dropdown filters

### Case Solving Page
- **Top Bar**: Case title, timer, progress (10% height)
- **Content Area**: Split view - case text (60%) + notes/workspace (40%)
- **Chat Interface**: Bottom drawer that expands (initially 30% height)

### Dashboard/Profile
- **Summary Cards**: 4-column grid (cases completed, hours spent, avg score, streak)
- **Performance Chart**: Line graph showing improvement over time
- **Recent Activity**: List view with case thumbnails

## Images

### Hero Section Image
Professional photograph of MBA students in modern study environment or business meeting setting. Should convey collaboration and professionalism. Aspect ratio 16:9, minimum 1920x1080px.

### Case Thumbnails
Industry-specific stock images for each case category (Finance: charts/trading floor, Marketing: branding materials, Operations: supply chain/manufacturing, Strategy: corporate boardroom). Consistent aspect ratio 4:3, 800x600px minimum.

### Feature Icons
Use Heroicons library (CDN) for all interface icons - outline style for navigation, solid style for actions.

## Interactive Elements

### Buttons
- **Primary**: bg-[#1B365D] text-white rounded-lg px-6 py-3
- **Secondary**: border-[#1B365D] text-[#1B365D] rounded-lg px-6 py-3
- **CTA**: bg-[#F39C12] text-white rounded-lg px-8 py-4 (larger)
- **Blur Background**: When on images, add backdrop-blur-sm bg-white/10

### Cards
- Base: bg-white rounded-xl shadow-md p-6
- Hover: transform hover:scale-105 transition-transform
- Border: border border-[#E0E0E0]

### Forms
- Input fields: border-[#E0E0E0] rounded-lg p-3 focus:border-[#1B365D]
- Labels: Open Sans 600, text-[#2C3E50]

## Responsive Behavior
- Desktop (lg:): Full multi-column layouts
- Tablet (md:): 2-column grids, preserved sidebar
- Mobile (base): Single column, collapsible navigation, stacked layouts, chat interface remains primary

## Animation Philosophy
**Minimal & Purposeful**: Limit animations to micro-interactions
- Page transitions: Fade only (300ms)
- Card hovers: Scale + shadow (200ms)
- Progress indicators: Smooth fill animations
- NO: Complex scroll animations, parallax, elaborate page transitions