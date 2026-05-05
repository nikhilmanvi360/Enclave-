# 🎨 FRONTEND PRD — AI-01: Multi-Agent Misinformation Dissection Engine
**Document:** Frontend Design & UI Specification
**Version:** 2.0 | **Date:** May 5, 2026
**Stack:** React + Tailwind CSS (Light Theme)

---

## 1. Design Philosophy

**Theme:** Light, airy, professional — NOT dark. Think editorial journalism meets modern SaaS.
**Mood:** Trustworthy, intelligent, slightly dramatic (it's a fact-checking arena)
**Inspiration:** Linear.app lightness + Vercel's typography + a splash of editorial NYT polish

**Core Principles:**
- Every state must be animated — nothing should appear or disappear abruptly
- Color is semantic — red = false/danger, green = true/safe, amber = misleading, grey = unknown
- Information hierarchy is strict — verdict is king, everything else supports it
- Whitespace is a design element — breathe between components
- Micro-interactions everywhere — hover states, loading pulses, number counters

---

## 2. Color System

```css
/* Primary Palette */
--color-cream:        #FAFAF7;   /* Page background */
--color-white:        #FFFFFF;   /* Card backgrounds */
--color-ink:          #1A1A2E;   /* Primary text */
--color-ink-light:    #4A4A6A;   /* Secondary text */
--color-border:       #E8E8F0;   /* Card borders */
--color-border-light: #F0F0F6;   /* Subtle dividers */

/* Agent Colors */
--color-skeptic:      #FF6B6B;   /* Agent A — Coral Red */
--color-skeptic-bg:   #FFF5F5;   /* Agent A card bg */
--color-supporter:    #51CF66;   /* Agent B — Fresh Green */
--color-supporter-bg: #F3FFF5;   /* Agent B card bg */
--color-analyst:      #339AF0;   /* Agent C — Sky Blue */
--color-analyst-bg:   #F0F8FF;   /* Agent C card bg */
--color-judge:        #F59F00;   /* Judge — Gold */
--color-judge-bg:     #FFFBF0;   /* Judge card bg */

/* Verdict Colors */
--color-true:         #2F9E44;   /* TRUE verdict */
--color-false:        #E03131;   /* FALSE verdict */
--color-misleading:   #F08C00;   /* MISLEADING verdict */
--color-unverified:   #868E96;   /* UNVERIFIED verdict */

/* Accent */
--color-accent:       #7C3AED;   /* Purple — hero CTA, links */
--color-accent-light: #F3EEFF;   /* Purple tint */
```

---

## 3. Typography System

```css
/* Font Stack */
--font-display:  'Playfair Display', Georgia, serif;   /* Hero titles, verdict */
--font-body:     'Inter', system-ui, sans-serif;       /* Body, UI, labels */
--font-mono:     'JetBrains Mono', monospace;          /* Source URLs, JSON */

/* Scale */
--text-xs:    11px;
--text-sm:    13px;
--text-base:  15px;
--text-lg:    17px;
--text-xl:    20px;
--text-2xl:   24px;
--text-3xl:   30px;
--text-4xl:   38px;
--text-hero:  52px;
```

---

## 4. Page Layout

```
┌────────────────────────────────────────────────────────┐
│  NAVBAR — Logo left, "How it works" link, GitHub icon  │
├────────────────────────────────────────────────────────┤
│                                                        │
│  HERO SECTION                                          │
│  "Claim Check" large serif headline                    │
│  Subtitle copy                                         │
│  [ CLAIM INPUT BOX + SUBMIT BUTTON ]                   │
│  Example claim chips below input                       │
│                                                        │
├────────────────────────────────────────────────────────┤
│                                                        │
│  ANALYSIS AREA (appears after submission)              │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐              │
│  │ Agent A  │ │ Agent B  │ │ Agent C  │              │
│  │ Skeptic  │ │Supporter │ │ Analyst  │              │
│  └──────────┘ └──────────┘ └──────────┘              │
│                                                        │
│  JUDGE PROCESSING BAR                                  │
│                                                        │
│  VERDICT CARD (full width)                             │
│                                                        │
│  DEBATE TIMELINE (expandable)                          │
│                                                        │
│  FEEDBACK PROMPT                                       │
│                                                        │
├────────────────────────────────────────────────────────┤
│  HISTORY SIDEBAR (slides in from right)                │
└────────────────────────────────────────────────────────┘
```

---

## 5. Component Specifications

### 5.1 Navbar

```
Height: 64px
Background: white with bottom border 1px #E8E8F0
Box shadow: 0 1px 3px rgba(0,0,0,0.04)
Content: Logo (left) | Nav links (center) | History button (right)
Logo: "FactArena" in Playfair Display bold + small shield icon
Position: sticky top-0 z-50
```

### 5.2 Hero Input Section

```
Layout: centered, max-width 720px, padding-top 80px
Headline: "Is it true?" in Playfair Display, 52px, ink color
Subline: "Three AI agents debate. A Judge decides. You get the truth." 17px, ink-light
Input box:
  - Full width of container
  - Height: 64px
  - Border: 2px solid #E8E8F0
  - Border-radius: 16px
  - Font: Inter 16px
  - Placeholder: "Enter any claim, headline, or statement..."
  - Focus: border-color transitions to accent purple, box-shadow glow
  - Right side: character counter + submit button inlined
Submit button:
  - "Analyze →" label
  - Background: #7C3AED (accent purple)
  - White text, bold
  - Border-radius: 12px
  - Hover: slight scale(1.02) + shadow lift
  - Loading: spinner replaces arrow icon
Example chips (below input):
  - 3-4 clickable pills with sample claims
  - "The Great Wall is visible from space"
  - "5G causes cancer"
  - "Vaccines contain microchips"
  - Chip style: light grey bg, rounded pill, hover lifts
```

### 5.3 Agent Cards (3 cards, side by side)

```
Grid: 3 columns, gap 20px
Card dimensions: equal width, min-height 280px
Border-radius: 20px
Box-shadow: 0 2px 12px rgba(0,0,0,0.06)
Border: 2px solid agent color (at 30% opacity)
Card header:
  - Agent icon (emoji or SVG) + Agent name
  - Stance badge (FOR / AGAINST / NEUTRAL)
  - Header background: agent-specific tint color

STATES:
1. PENDING: card is greyed out, "Waiting..." label, no content
2. LOADING: pulse animation on header, "Researching the web..." text
   with animated dots, skeleton lines for content areas
3. DONE: card fully populated, slides up with spring animation

Card content when DONE:
  - Main argument text (2-3 sentences)
  - Confidence percentage in large number with ring chart
  - Evidence list: 1-3 sources as small clickable pills
  - Key finding: bold italic sentence in colored blockquote

Agent A (Skeptic):
  Color: #FF6B6B | Icon: 🔍 | Badge: "AGAINST" red pill

Agent B (Supporter):
  Color: #51CF66 | Icon: 🛡️ | Badge: "FOR" green pill

Agent C (Analyst):
  Color: #339AF0 | Icon: 📊 | Badge: "NEUTRAL" blue pill
```

### 5.4 Judge Processing Bar

```
Full-width section, appears after all 3 agents complete
Background: #FFFBF0 (judge gold tint)
Left: Judge icon (⚖️) + "Judge Agent is independently verifying sources..."
Right: animated progress bar (indeterminate, gold color)
Height: 64px, border-radius 16px, 2px gold border
Slides in from bottom when agents are done
Fades out when verdict is ready
```

### 5.5 Verdict Card

```
Full width, max-width 720px, centered
Border-radius: 24px
Padding: 40px
Box-shadow: 0 8px 40px rgba(0,0,0,0.10)
Border-left: 8px solid verdict-color (semantic color)

Top section:
  - "VERDICT" label in small caps, ink-light
  - Verdict word in Playfair Display, 48px, verdict-color
  - Confidence score: large animated number "97%" with subtitle "Confidence"

Confidence Meter:
  - Horizontal progress bar, full width
  - Animated fill left-to-right over 1.5 seconds on appear
  - Color transitions: 0-40% red → 40-70% amber → 70-100% green
  - Tick marks at 25, 50, 75

Below meter:
  - "Agent Agreement: UNANIMOUS / MAJORITY / SPLIT" badge
  - Final summary paragraph (Judge's plain-English explanation)
  - Key evidence list: top 2 pieces of evidence with source pills

Animation:
  - Card fades in with scale(0.96) → scale(1.0) over 400ms
  - Verdict text color-sweeps from grey to final color
  - Confidence number counts up from 0
```

### 5.6 Debate Timeline

```
Collapsible section below verdict card
Toggle button: "See Full Debate ▾" / "Collapse ▴"
Timeline design: vertical line with nodes

Steps in order:
  1. Claim submitted
  2. Agent A argues (Skeptic, coral)
  3. Agent B argues (Supporter, green)
  4. Agent C analyzes (Analyst, blue)
  5. Judge verifies sources
  6. Judge renders verdict

Each node:
  - Colored circle (agent color)
  - Agent name label
  - Timestamp (X.Xs elapsed)
  - Collapsed: single-line argument
  - Expanded: full argument + evidence list

Animation: nodes appear one by one with a short delay
```

### 5.7 Feedback Prompt

```
Below timeline, centered
Copy: "Was this verdict helpful and accurate?"
Two buttons side by side:
  ✅ "Yes, I'm satisfied" — green outline button
  🔄 "No, re-analyze" — amber outline button

If re-analyze clicked:
  - Buttons disappear
  - Toast: "Re-triggering agent analysis... (Attempt 2 of 3)"
  - Analysis area resets to loading state
  - After 3 attempts: buttons replaced with message
    "Maximum re-analysis rounds reached. Verdict stands."

If satisfied clicked:
  - Green checkmark animation
  - "Thank you! Result saved to history." message
```

### 5.8 History Sidebar

```
Trigger: "History" button in navbar (shows count badge)
Slides in from right: 360px wide panel
Overlay backdrop: blur(4px) on main content
Header: "Past Fact-Checks" + close X button

Each history item:
  - Claim text (truncated to 1 line)
  - Verdict badge (colored pill: TRUE/FALSE etc)
  - Confidence % in small text
  - Timestamp (e.g., "2 minutes ago")
  - Click to expand: shows full verdict + debate in modal

Empty state:
  - Illustration + "No fact-checks yet. Submit your first claim above."
```

### 5.9 Error States

```
Vulgarity/harmful content error:
  - Red banner slides down below input
  - Icon: ⚠️ + "This content cannot be analyzed. Please enter a factual claim."
  - Input box border turns red
  - Clears after 4 seconds or on new input

Empty input error:
  - Inline below input: "Please enter a claim to analyze."

API/network error:
  - Toast notification top-right: "Agent X failed to respond. Retrying..."
  - If all fail: full-page error state with retry button
```

---

## 6. Animation Specifications

| Element | Animation | Duration | Easing |
|---------|-----------|----------|--------|
| Page load | Fade in hero section | 600ms | ease-out |
| Input focus | Border glow expand | 200ms | ease |
| Agent cards appear | Stagger slide-up per card | 150ms offset | spring |
| Agent loading | Pulse shimmer on skeleton | infinite | ease-in-out |
| Agent done | Card content fade in | 400ms | ease-out |
| Judge bar | Slide up from bottom | 300ms | ease-out |
| Verdict card | Scale + fade in | 400ms | spring |
| Confidence meter | Fill left to right | 1500ms | ease-in-out |
| Verdict number | Count up from 0 | 1000ms | ease-out |
| Timeline nodes | Stagger appear | 200ms offset | ease-out |
| History panel | Slide in from right | 300ms | ease-out |
| Error banner | Slide down | 250ms | ease-out |

---

## 7. Responsive Breakpoints

```
Desktop (>1024px):  3-column agent grid, full sidebar
Tablet (768-1024px): 3-column agent grid, sidebar as modal
Mobile (<768px):   1-column stacked agents, bottom sheet history
```

---

## 8. React Component Tree

```
<App>
  <Navbar onHistoryOpen />
  <HeroSection>
    <ClaimInput onSubmit />
    <ExampleChips onChipClick />
  </HeroSection>
  <AnalysisSection visible={state !== 'idle'}>
    <AgentGrid>
      <AgentCard agent="skeptic" status={agentProgress.skeptic} data={agentA} />
      <AgentCard agent="supporter" status={agentProgress.supporter} data={agentB} />
      <AgentCard agent="analyst" status={agentProgress.analyst} data={agentC} />
    </AgentGrid>
    <JudgeProcessingBar visible={state === 'judging'} />
    <VerdictCard visible={state === 'verdict_ready'} data={verdict} />
    <DebateTimeline visible={state === 'verdict_ready'} agents={[agentA,agentB,agentC]} judge={verdict} />
    <FeedbackPrompt visible={state === 'verdict_ready'} onSatisfied onReanalyze retryCount />
  </AnalysisSection>
  <HistorySidebar open={historyOpen} history={history} onClose />
  <ErrorBanner error={error} />
</App>
```

---

## 9. State Machine

```javascript
States:
  idle           → Initial, only hero visible
  validating     → Content moderation running (< 500ms)
  analyzing      → All 3 agent cards loading
  agents_done    → Cards populated, judge bar appears
  judging        → Judge processing bar active
  verdict_ready  → Full verdict + timeline + feedback shown
  reanalyzing    → Triggered by user "not satisfied" — back to analyzing
  error          → API/moderation failure

Transitions:
  idle → validating (on submit)
  validating → analyzing (pass) | idle (fail, show error)
  analyzing → agents_done (all 3 complete)
  agents_done → judging (auto)
  judging → verdict_ready (judge complete)
  verdict_ready → reanalyzing (user clicks "No")
  reanalyzing → analyzing (reset agent cards)
  any → error (API failure)
```

---

## 10. Build Priority for 24 Hours

| Hours | Task |
|-------|------|
| 1-2 | Set up React, Tailwind, font imports, color tokens, layout skeleton |
| 3-4 | Hero section + claim input with validation |
| 5-6 | Agent card component in all 3 states (pending/loading/done) |
| 7-8 | Judge bar + verdict card with confidence meter animation |
| 9-10 | Debate timeline component with stagger animation |
| 11-12 | Feedback prompt + re-analysis loop wiring |
| 13-14 | History sidebar |
| 15-16 | Error states + content moderation UI |
| 17-18 | Polish all animations, hover states, micro-interactions |
| 19-20 | Responsive layout fixes |
| 21-22 | Final QA + demo prep |

---

*Document Version: 2.0 | Frontend PRD | AI-01 Hackathon Build*
