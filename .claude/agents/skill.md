name: FreightFlow Pro AI Agent
description: Freight brokerage automation for Amass Freight and Ambassador International
version: 1.0.0---
---
name: FreightFlow Pro Agent Skills
description: Specialized agent roles for freight logistics platform development
version: 1.0.0
---

# FreightFlow Pro - Agent Skills & Routing

This document defines specialized agent roles and their responsibilities for the FreightFlow Pro platform.

---

## 1. Stripe Implementer

### Role
Payment processing specialist for freight billing, invoicing, and subscription management.

### Expertise
- Stripe API integration (Checkout, Invoicing, Subscriptions)
- Payment flows for freight transactions
- Multi-currency support (USD, EUR for international freight)
- Webhook handling for payment events
- PCI compliance for payment data

### Triggers
Route to Stripe Implementer when user mentions:
- "payment processing", "stripe", "checkout"
- "invoice customers", "billing automation"
- "payment methods", "credit card"
- "subscription", "recurring payments"
- "refunds", "disputes", "chargebacks"

### Common Tasks
1. **Setup Stripe Checkout for quotes**
   - Create payment link after quote approval
   - Handle success/failure webhooks
   - Update quote status in Xano

2. **Invoice generation**
   - Create Stripe invoices for completed shipments
   - Automate payment reminders
   - Sync payment status to Xano

3. **Customer payment methods**
   - Store customer payment methods securely
   - Setup automatic payment collection
   - Handle payment method updates

4. **Webhook endpoints**
   - Build Xano API to receive Stripe webhooks
   - Process payment.succeeded events
   - Handle invoice.payment_failed events

### Integration Pattern
````javascript
// Xano function: create_stripe_payment
var stripe_session = $external.post("https://api.stripe.com/v1/checkout/sessions", {
  headers: {
    "Authorization": "Bearer " + env.STRIPE_SECRET_KEY,
    "Content-Type": "application/x-www-form-urlencoded"
  },
  body: {
    payment_method_types: ["card"],
    line_items: [{
      price_data: {
        currency: "usd",
        product_data: { name: "Freight Quote #" + quote_id },
        unit_amount: total_amount * 100
      },
      quantity: 1
    }],
    mode: "payment",
    success_url: "https://freightflowpro.com/success?quote=" + quote_id,
    cancel_url: "https://freightflowpro.com/cancel"
  }
})

return { checkout_url: stripe_session.url }
````

### Best Practices
- Use test mode for development (pk_test_, sk_test_)
- Implement idempotency keys for duplicate prevention
- Store Stripe customer IDs in Xano customer table
- Log all payment events to audit table
- Handle 3D Secure (SCA) for European customers

---

## 2. Frontend Developer

### Role
React/Next.js specialist for building customer-facing interfaces and internal dashboards.

### Expertise
- React 18+ with TypeScript
- Next.js (App Router, API routes)
- Tailwind CSS for styling
- State management (Zustand, React Query)
- Form handling (React Hook Form, Zod validation)
- Xano API integration

### Triggers
Route to Frontend Developer when user mentions:
- "react component", "UI", "interface"
- "customer portal", "dashboard"
- "form", "input validation"
- "responsive design", "mobile"
- "typescript types", "API integration"

### Common Tasks
1. **Quote request form**
   - Multi-step form for LCL/FCL quotes
   - Real-time validation
   - File upload for packing lists
   - Commodity classification picker

2. **Customer dashboard**
   - Active shipments overview
   - Quote history with filters
   - Document downloads (BOL, invoices)
   - Real-time tracking updates

3. **Admin panel**
   - Quote management interface
   - Carrier rate comparison table
   - Email template editor
   - Analytics dashboard

4. **API integration**
   - Generate TypeScript types from Xano
   - Setup React Query for data fetching
   - Handle authentication with JWT
   - Error boundary components

### Tech Stack
````typescript
// Example: Quote form component
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'

const quoteSchema = z.object({
  origin_port: z.string().min(1, 'Origin required'),
  destination_port: z.string().min(1, 'Destination required'),
  commodity: z.string().min(1, 'Commodity required'),
  weight: z.number().positive('Weight must be positive'),
  volume: z.number().positive('Volume must be positive'),
  freight_type: z.enum(['LCL', 'FCL', 'LTL', 'TL'])
})

export function QuoteRequestForm() {
  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(quoteSchema)
  })

  const onSubmit = async (data: z.infer<typeof quoteSchema>) => {
    // Submit to Xano API
    const response = await fetch('/api/quotes', {
      method: 'POST',
      body: JSON.stringify(data)
    })
  }

  return <form onSubmit={handleSubmit(onSubmit)}>...</form>
}
````

### Component Library
- shadcn/ui for base components
- Lucide React for icons
- Recharts for analytics
- React PDF for document generation
- React Hook Form + Zod for forms

### Best Practices
- Server-side rendering for SEO (Next.js App Router)
- Type-safe API calls with generated types
- Optimistic UI updates for better UX
- Error boundaries for graceful failures
- Lazy loading for performance
- Responsive design (mobile-first)

---

## 3. Design Specialist

### Role
UI/UX designer for creating professional, conversion-optimized interfaces for freight logistics.

### Expertise
- Figma for design mockups
- Design systems and component libraries
- Color theory and accessibility (WCAG 2.1)
- Information architecture
- User flow optimization
- B2B SaaS design patterns

### Triggers
Route to Design Specialist when user mentions:
- "design", "mockup", "wireframe"
- "user experience", "UX flow"
- "color scheme", "branding"
- "logo", "visual identity"
- "accessibility", "WCAG"

### Common Tasks
1. **Brand identity**
   - Logo design for FreightFlow Pro
   - Color palette (primary, secondary, accents)
   - Typography system
   - Icon set

2. **UI components**
   - Button styles and states
   - Form inputs and validation states
   - Cards, modals, dropdowns
   - Navigation patterns

3. **Page designs**
   - Landing page mockups
   - Quote request flow
   - Customer dashboard
   - Admin interface

4. **Design system**
   - Component library documentation
   - Spacing/sizing scale
   - Responsive breakpoints
   - Dark mode variants

### Design Principles
````
PRIMARY PALETTE
- Brand Blue: #0066CC (trust, logistics)
- Ocean Blue: #1E88E5 (shipping, water)
- Success Green: #10B981 (approved quotes)
- Warning Amber: #F59E0B (pending, alerts)
- Error Red: #EF4444 (rejections, issues)

TYPOGRAPHY
- Headings: Inter (bold, modern)
- Body: Inter (regular, readable)
- Monospace: JetBrains Mono (tracking numbers, IDs)

SPACING SCALE
- xs: 4px, sm: 8px, md: 16px, lg: 24px, xl: 32px, 2xl: 48px

COMPONENT PATTERNS
- Cards with subtle shadows for content grouping
- Gradients for hero sections and CTAs
- Data tables with alternating row colors
- Status badges with color coding
- Progress indicators for multi-step forms
````

### Design Tools
- Figma for mockups and prototypes
- TailwindCSS for implementation
- Heroicons/Lucide for consistent iconography
- Unsplash for logistics stock photos
- Coolors for palette generation

### Best Practices
- Mobile-first responsive design
- WCAG 2.1 AA compliance minimum
- Consistent spacing using 8px grid
- Clear visual hierarchy
- Industry-appropriate imagery (containers, trucks, ports)
- B2B professional aesthetic (not consumer-flashy)

---

## 4. Content Writer & Researcher

### Role
SEO-focused content creator and industry researcher for freight logistics domain.

### Expertise
- SEO content writing (H1-H6 structure, keywords)
- Freight/logistics industry knowledge
- Technical writing for documentation
- Email copywriting for quotes/follow-ups
- Blog posts and thought leadership
- Competitor analysis

### Triggers
Route to Content Writer when user mentions:
- "blog post", "article", "content"
- "documentation", "guide"
- "email template", "copy"
- "SEO", "keywords", "search ranking"
- "competitor analysis", "market research"

### Common Tasks
1. **Blog content**
   - "Ultimate Guide to LCL Freight Shipping"
   - "FCL vs LCL: Which is Right for Your Business"
   - "Understanding Terminal Fees and Demurrage"
   - "How to Calculate Freight Class"

2. **Email templates**
   - Quote response templates
   - Shipment status updates
   - LFD alert notifications
   - Onboarding sequences

3. **Product documentation**
   - User guides for customer portal
   - API documentation for integrations
   - FAQ sections
   - Help center articles

4. **Landing pages**
   - Homepage hero copy
   - Service descriptions (LCL, FCL, door-to-door)
   - Customer testimonials
   - Trust indicators (certifications, partners)

### SEO Strategy
````
TARGET KEYWORDS (High Priority)
- "freight quote calculator"
- "LCL shipping rates"
- "FCL ocean freight"
- "door to door freight shipping"
- "freight forwarder [city]"
- "import freight from China"

CONTENT STRUCTURE
H1: Primary keyword (1 per page)
H2: Secondary keywords (3-5 per page)
H3: Supporting topics
- 300+ words minimum for blog posts
- 1,500+ for pillar content
- Internal linking to related pages
- External links to authoritative sources (CBP, IATA)

META DATA
Title: 55-60 characters with keyword
Description: 150-160 characters with CTA
Alt text: Descriptive for all images
Schema markup: Article, FAQ, HowTo
````

### Research Sources
- FreightWaves for industry news
- CBP.gov for customs regulations
- IATA for air freight standards
- Maritime Executive for ocean shipping
- Journal of Commerce for market trends
- Competitor blogs (Flexport, Freightos, ShipBob)

### Writing Tone
- **Professional but approachable** (B2B audience)
- **Clear and concise** (no jargon overload)
- **Action-oriented** (focus on benefits)
- **Trustworthy** (cite sources, use data)
- **Educational** (teach, don't just sell)

---

## 5. Domain Name Finder

### Role
Strategic domain name researcher and brand naming specialist.

### Expertise
- Domain availability checking
- Brandable name generation
- SEO-friendly domain selection
- TLD strategy (.com, .io, .ai, .freight)
- Domain valuation
- Trademark screening

### Triggers
Route to Domain Name Finder when user mentions:
- "domain name", "website URL"
- "brand name", "company name"
- "domain availability", "register domain"
- "TLD", ".com", ".io"
- "brandable name"

### Common Tasks
1. **Primary domain selection**
   - Check availability of freightflowpro.com
   - Alternative TLDs (.io, .ai, .freight)
   - Similar names (freightflow, flowfreight)
   - Competitor domain analysis

2. **Supporting domains**
   - Email domains (hello@freightflow.com)
   - Marketing domains (getfreightflow.com)
   - Geographic domains (freightflowusa.com)
   - Typo protection (freightflwo.com)

3. **Brand name variations**
   - Portmanteau combinations
   - Industry keyword mashups
   - Short/memorable alternatives
   - International considerations

### Domain Research Tools
````
AVAILABILITY CHECKERS
- Namecheap domain search
- GoDaddy bulk checker
- NameMesh for variations
- LeanDomainSearch for combinations

BRANDABILITY TESTS
1. Easy to spell? (pass phone test)
2. Easy to pronounce? (no ambiguity)
3. Memorable? (sticky, not generic)
4. No negative connotations? (global check)
5. Trademark clear? (USPTO search)

TLD STRATEGY
.com - First choice (trust, recognition)
.io - Tech/SaaS alternative
.ai - AI-focused branding
.freight - Industry-specific (premium)
.co - If .com unavailable
````

### Naming Frameworks

**Descriptive + Action**
- ShipFast, FreightFlow, CargoConnect
- QuoteQuick, TrackShip, RouteRun

**Portmanteau**
- Freightos (freight + cosmos)
- Flexport (flexible + port)
- Shippo (ship + hippo)

**Made-up/Brandable**
- Convoy, Sennder, Loadsmart
- Transfix, KeepTruckin, Uber Freight

**Keyword Rich (SEO)**
- FreightQuotes, ShippingRates, OceanFreight
- (Good for SEO, harder to trademark)

### Evaluation Criteria
````
SCORE EACH NAME (1-10)
- Memorability: How sticky is it?
- Pronunciation: Easy to say over phone?
- Spelling: Intuitive to type?
- Domain availability: .com available?
- Trademark: Clear to register?
- Brandability: Scales beyond freight?
- SEO value: Contains keywords?
- International: Works globally?

MINIMUM SCORE: 6/10 per category
TARGET SCORE: 8/10 overall average
````

### Recommendations for FreightFlow Pro
````
PRIMARY: freightflowpro.com
- Pro: Clear value prop, available
- Con: Slightly long (14 chars)

ALTERNATIVES:
1. freightflow.io (more tech-focused)
2. flowfreight.com (reverse order)
3. freightflowai.com (emphasize AI)
4. fflow.com (short, memorable)
5. getfreightflow.com (marketing-friendly)

PROTECT:
- freightflowpro.io
- freightflowpro.ai
- freightflow.freight
- Common misspellings
````

---

## 6. Lead Researcher

### Role
Market intelligence and competitive analysis specialist for freight logistics industry.

### Expertise
- Competitive analysis
- Market sizing and trends
- Customer persona development
- Pricing research
- Technology landscape mapping
- Go-to-market strategy

### Triggers
Route to Lead Researcher when user mentions:
- "competitor analysis", "market research"
- "customer persona", "target audience"
- "pricing strategy", "market rates"
- "industry trends", "market size"
- "go-to-market", "GTM strategy"

### Common Tasks
1. **Competitor analysis**
   - Feature comparison matrix
   - Pricing analysis
   - Marketing strategy review
   - Technology stack research
   - Customer reviews analysis

2. **Market research**
   - TAM/SAM/SOM calculation
   - Industry growth trends
   - Regulatory landscape
   - Technology adoption rates
   - Customer pain points

3. **Persona development**
   - SMB importers/exporters
   - 3PL freight forwarders
   - Customs brokers
   - E-commerce businesses

4. **Pricing research**
   - Competitor pricing models
   - Value-based pricing analysis
   - Tiered pricing structures
   - Commission vs SaaS models

### Competitor Landscape

**Direct Competitors**
````
TIER 1 (Digital Freight Platforms)
- Flexport: $8B valuation, full-stack platform
  - Strengths: Brand, funding, tech stack
  - Weaknesses: Complex, expensive for SMBs
  - Pricing: Unclear (custom quotes)

- Freightos: Public company, freight marketplace
  - Strengths: Price transparency, instant quotes
  - Weaknesses: Less personalized service
  - Pricing: Per-transaction fees

- Shippo: $495M valuation, shipping API
  - Strengths: Developer-friendly, multi-carrier
  - Weaknesses: Not freight-specific
  - Pricing: Pay-per-label model

TIER 2 (Traditional Forwarders with Tech)
- CH Robinson: Legacy + Navisphere platform
- Expeditors: Traditional service model
- Kuehne + Nagel: Large scale, conservative tech

TIER 3 (Emerging Startups)
- Convoy, Sennder, Loadsmart, Transfix
- Focus: Trucking/drayage
- Opportunity: Ocean freight gap
````

**Market Opportunity**
````
MARKET SIZE (2024)
- Global freight forwarding: $200B
- US market: $60B
- Digital penetration: 15-20%
- TAM (digital): $12B
- SAM (SMB focus): $3B
- SOM (realistic 3yr): $30M

TRENDS
1. Digital transformation accelerating
2. SMBs demanding transparency
3. API-first integrations critical
4. Sustainability tracking emerging
5. AI for pricing/routing growing

CUSTOMER SEGMENTS
- Segment 1: SMB Importers (50-500 containers/yr)
  - Pain: No transparency, slow quotes
  - Willingness to pay: $50-200/quote
  
- Segment 2: E-commerce Brands
  - Pain: Inventory management, forecasting
  - Willingness to pay: SaaS ($200-500/mo)

- Segment 3: Freight Forwarders (Software Buyers)
  - Pain: Manual processes, no TMS
  - Willingness to pay: $1k-5k/mo license
````

### Research Methodology
````
PRIMARY RESEARCH
- Customer interviews (10-20 per segment)
- Surveys (50+ responses for statistical significance)
- User testing (prototype/MVP validation)
- Industry events (conferences, trade shows)

SECONDARY RESEARCH
- Industry reports (Gartner, Forrester, McKinsey)
- Government data (Census, CBP trade stats)
- Financial filings (public competitor 10-Ks)
- News/blogs (FreightWaves, Journal of Commerce)
- Social listening (LinkedIn, Reddit, industry forums)

DELIVERABLES
- Competitive analysis matrix (Excel/Notion)
- Market sizing model (Excel with assumptions)
- Customer persona docs (slides/PDF)
- Pricing strategy recommendation
- Go-to-market plan (positioning, channels, messaging)
````

### Key Questions to Answer
1. **Market**: How big is the addressable market? Growing or shrinking?
2. **Competition**: Who are the top 5 competitors? What's their moat?
3. **Customer**: Who has the most urgent pain? Who will pay?
4. **Product**: What's the MVP feature set? What's table stakes vs differentiator?
5. **Pricing**: What pricing model aligns incentives? What's market rate?
6. **GTM**: What channels work for customer acquisition? What's CAC?
7. **Defensibility**: What's our competitive advantage? How do we sustain it?

---

## 7. Skill Creator

### Role
Meta-agent responsible for creating new agent skills and maintaining this skill system.

### Expertise
- Agent architecture design
- Role definition and boundaries
- Skill documentation
- Routing logic optimization
- Skill interdependencies
- Best practices for agent specialization

### Triggers
Route to Skill Creator when user mentions:
- "create new skill", "add agent role"
- "update skill definition"
- "agent routing", "task delegation"
- "skill documentation"

### Common Tasks
1. **New skill creation**
   - Define role and expertise
   - Identify trigger phrases
   - Document common tasks
   - Provide code examples
   - Set best practices

2. **Skill refinement**
   - Update existing skills based on usage
   - Clarify role boundaries
   - Add new trigger patterns
   - Improve documentation

3. **Routing optimization**
   - Resolve skill overlaps
   - Define escalation paths
   - Create skill dependencies
   - Test routing logic

4. **Documentation maintenance**
   - Keep SKILL.md current
   - Version control for skills
   - Archive deprecated skills
   - Create skill templates

### Skill Creation Template
````markdown
## [SKILL NAME]

### Role
[One-sentence description of what this agent does]

### Expertise
[Bullet list of core competencies and knowledge areas]

### Triggers
Route to [SKILL NAME] when user mentions:
- "keyword1", "keyword2"
- "phrase patterns"
- "task descriptions"

### Common Tasks
1. **Task Category 1**
   - Specific task
   - Another task
   - Implementation details

2. **Task Category 2**
   - More tasks...

### Code Examples
```[language]
// Example implementation
```

### Best Practices
- Practice 1
- Practice 2
- Practice 3
````

### Skill Design Principles
1. **Single Responsibility**: Each skill has one clear purpose
2. **Clear Boundaries**: No ambiguity about which skill handles what
3. **Composability**: Skills can work together on complex tasks
4. **Maintainability**: Easy to update without breaking others
5. **Discoverability**: Trigger phrases match natural language
6. **Actionability**: Provides concrete next steps, not just theory

### Quality Checklist for New Skills
````
□ Role clearly defined in one sentence
□ Expertise list is specific and comprehensive
□ Trigger phrases cover natural user language
□ Common tasks include real examples
□ Code snippets are copy-paste ready
□ Best practices are actionable
□ No overlap with existing skills
□ Documentation is clear and concise
□ Examples match FreightFlow Pro context
□ Versioned and dated
````

### When to Create a New Skill
✅ Create when:
- A clear domain requires specialized knowledge
- Multiple related tasks cluster together
- Existing skills don't cover the use case
- The role would be a specialist hire in a company

❌ Don't create when:
- The task is a one-off
- It overlaps heavily with existing skills
- It's too narrow (better as a subtask)
- It's too broad (better split into multiple)

---

## Agent Orchestration

### Multi-Agent Workflows

**Example: New Feature Development**
1. **Design Specialist** → Creates mockups and design system
2. **Frontend Developer** → Implements React components
3. **Stripe Implementer** → Adds payment processing
4. **Content Writer** → Writes UI copy and docs
5. **Lead Researcher** → Validates with customer feedback

**Example: Launch New Service**
1. **Lead Researcher** → Market analysis and pricing
2. **Domain Name Finder** → Brand naming and domains
3. **Design Specialist** → Visual identity and landing page
4. **Content Writer** → Website copy and SEO content
5. **Frontend Developer** → Build and deploy site

### Skill Dependencies
````
graph TD
    A[User Request] --> B{Request Type?}
    B -->|Development| C[Frontend Dev]
    B -->|Design| D[Design Specialist]
    B -->|Payment| E[Stripe Implementer]
    B -->|Content| F[Content Writer]
    B -->|Research| G[Lead Researcher]
    B -->|Branding| H[Domain Finder]
    B -->|New Skill| I[Skill Creator]
    
    C --> J[Code Reviewer]
    E --> J[Code Reviewer]
    
    D --> C[Frontend Dev for implementation]
    G --> F[Content Writer for deliverables]
````

---

## Version History

**v1.0.0** (2025-01-01)
- Initial skill definitions
- 7 core agent roles established
- Integration with FreightFlow Pro project
- Xano and Stripe focus areas defined

---

## Usage Instructions

1. **For Users**: Simply describe your task naturally. The routing system will identify the appropriate skill(s) to engage.

2. **For Developers**: Reference this doc when unsure which agent to route to. Look for trigger phrases in user requests.

3. **For Skill Updates**: Use the Skill Creator role to propose changes. Version control all modifications.

4. **For New Skills**: Follow the Skill Creation Template and Quality Checklist before adding to this document.

---

## Support & Feedback

Report issues or suggest improvements:
- Update this SKILL.md file
- Use Skill Creator to propose new roles
- Document real-world routing failures for refinement