# Gmail Filter Manager - Design Guidelines

## Design Approach

**Selected Approach**: Design System - Material Design (Google ecosystem alignment) + Linear-inspired productivity patterns

**Justification**: As a data-heavy productivity tool for Gmail management, users expect:
- Familiar Google/Gmail visual patterns for cognitive ease
- Efficient information density without clutter
- Clear hierarchical relationships for parent-child rules
- Professional, trustworthy interface for authentication

## Core Design Elements

### Typography
- **Primary Font**: Inter via Google Fonts CDN
- **Headings**: 
  - H1: text-2xl font-semibold (Main sections: "Filter Rules", "Connected Accounts")
  - H2: text-lg font-medium (Rule names, account names)
  - H3: text-base font-medium (Condition cards, action sections)
- **Body**: text-sm (Rule details, descriptions, queries)
- **Labels/Meta**: text-xs font-medium uppercase tracking-wide (Filter counts, status badges)
- **Monospace**: font-mono text-sm (Query syntax display)

### Layout System
**Spacing Units**: Tailwind units of 2, 3, 4, 6, and 8
- **Component padding**: p-4 for cards, p-6 for panels
- **Section spacing**: space-y-6 for major sections, space-y-4 for related groups
- **Inline spacing**: gap-2 for pill collections, gap-3 for button groups
- **Container margins**: mx-auto max-w-6xl px-6

### Component Library

#### Authentication & Account Management
- **Google Sign-in Button**: Standard Google branding with icon, "Continue with Google" text
- **Account Switcher**: Dropdown with avatar + email + "Connected" badge, support for multiple accounts
- **Add Account Button**: Secondary style with Google icon

#### Rule Management Interface
- **Rule List Item**: Expandable card with:
  - Rule name (editable inline)
  - Match count badge (clickable, opens Gmail)
  - Expand/collapse chevron
  - Action menu (3-dot)
  - Preview area showing first 5 messages when expanded
- **Parent-Child Hierarchy**: 
  - Visual indentation (pl-8 for children)
  - Connecting lines on left border
  - Distinct parent badge/icon

#### Rule Builder Components
- **Condition Cards**: 
  - White cards with subtle border
  - Header showing field type (From, To, Subject, etc.)
  - Pill input for email addresses
  - Remove button (X icon)
- **Logic Combinators**: Toggle buttons for AND/OR between cards, visually centered
- **Email Pill Input**: 
  - Individual pills with email + X button
  - Input field for adding new emails
  - Autocomplete dropdown for suggestions
- **Label Picker**: 
  - Dropdown with search
  - Visual label color indicators
  - Multi-select with pills display
- **Query Display**: 
  - Monospace text area
  - Syntax highlighting for Gmail operators
  - Toggle between visual builder and raw query

#### Actions & Controls
- **Primary Actions**: Solid buttons (Export, Save Rule, Apply to Gmail)
- **Secondary Actions**: Ghost buttons (Cancel, Import XML)
- **Destructive Actions**: Red accent (Delete Rule)
- **File Upload**: Drag-and-drop zone with "Upload XML" prompt

#### Data Display
- **Message Preview Cards** (in expanded rules):
  - Compact layout with from/subject/snippet
  - Timestamp on right
  - Truncated text with ellipsis
  - Clickable to open in Gmail
- **Statistics Badges**: 
  - Match count in pill format
  - "Broken into X rules" warning badge when query is split

### Navigation
- **Top Bar**: Logo + Connected accounts dropdown + User menu
- **Main Content**: Single column layout with sticky top bar
- **Sidebar** (optional): Quick filters (All Rules, Active, Inactive, Parents Only)

### Interaction Patterns
- **Drag & Drop**: Rule reordering with visual feedback (shadow, placeholder)
- **Inline Editing**: Click rule name to edit
- **Expand/Collapse**: Smooth height transitions
- **Loading States**: Skeleton loaders for message previews, spinner for rule operations

### Animations
**Minimal, purposeful animations only:**
- Smooth expand/collapse (duration-200)
- Pill add/remove fade (duration-150)
- Drag feedback (slight elevation increase)
- No distracting scroll animations or page transitions

## Images
**No hero image required** - This is a functional dashboard application that should prioritize immediate utility over visual branding. Focus on clean data presentation and efficient workflows.