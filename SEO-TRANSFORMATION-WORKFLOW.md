# SEO Transformation Workflow
## APE Global: From Static SPA to Dynamic Search-Optimized Platform
**Target Markets:** USA 🇺🇸 | LATAM 🌎 | Brazil 🇧🇷

---

## 🎯 WORKFLOW OVERVIEW

```
┌─────────────────────────────────────────────────────────────────────┐
│                    SEO TRANSFORMATION PIPELINE                       │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  PHASE 1          PHASE 2           PHASE 3          PHASE 4        │
│  ─────────        ─────────         ─────────        ─────────      │
│  Technical        Multilingual      Content          Performance    │
│  Foundation       Setup             Strategy         & Monitoring   │
│                                                                      │
│  • Meta Tags      • i18n Setup      • Keyword        • SSR/SSG      │
│  • Schema.org     • Translations    • Blog Posts     • Core Vitals  │
│  • Sitemap        • hreflang        • Landing Pages  • Analytics    │
│  • robots.txt     • Routing         • Case Studies   • Tracking     │
│                                                                      │
│  Week 1-2         Week 3-4          Week 5-8         Ongoing        │
└─────────────────────────────────────────────────────────────────────┘
```

---

## 📋 PHASE 1: Technical SEO Foundation

### Task 1.1: Update index.html with Complete Meta Tags

**File:** `ApeGlobal/index.html`

```html
<!DOCTYPE html>
<html lang="en" class="dark">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    
    <!-- Primary Meta Tags -->
    <title>APE Global | AI-Powered Freight Logistics Platform | USA & LATAM</title>
    <meta name="title" content="APE Global | AI-Powered Freight Logistics Platform | USA & LATAM" />
    <meta name="description" content="Transform your supply chain with APE Global's AI-powered logistics platform. Get instant freight quotes, real-time tracking, and automated management. Serving USA, Brazil, and Latin America." />
    <meta name="keywords" content="freight logistics, shipping software, LTL quotes, freight tracking, supply chain management, logistics automation, Brazil freight, LATAM logistics, Miami freight forwarder" />
    <meta name="author" content="APE Global" />
    <meta name="robots" content="index, follow" />
    <link rel="canonical" href="https://apeglobal.io/" />
    
    <!-- Geographic Targeting -->
    <meta name="geo.region" content="US-FL" />
    <meta name="geo.placename" content="Miami, Florida" />
    <meta name="geo.position" content="25.7617;-80.1918" />
    <meta name="ICBM" content="25.7617, -80.1918" />
    
    <!-- Language Alternates -->
    <link rel="alternate" hreflang="en" href="https://apeglobal.io/" />
    <link rel="alternate" hreflang="es" href="https://apeglobal.io/es/" />
    <link rel="alternate" hreflang="pt-BR" href="https://apeglobal.io/pt-br/" />
    <link rel="alternate" hreflang="x-default" href="https://apeglobal.io/" />
    
    <!-- Open Graph / Facebook -->
    <meta property="og:type" content="website" />
    <meta property="og:url" content="https://apeglobal.io/" />
    <meta property="og:title" content="APE Global | AI-Powered Freight Logistics Platform" />
    <meta property="og:description" content="Transform your supply chain with AI-powered logistics. Instant quotes, real-time tracking, automated management." />
    <meta property="og:image" content="https://apeglobal.io/og-image.jpg" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:site_name" content="APE Global" />
    <meta property="og:locale" content="en_US" />
    <meta property="og:locale:alternate" content="es_MX" />
    <meta property="og:locale:alternate" content="pt_BR" />
    
    <!-- Twitter -->
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:url" content="https://apeglobal.io/" />
    <meta name="twitter:title" content="APE Global | AI-Powered Freight Logistics Platform" />
    <meta name="twitter:description" content="Transform your supply chain with AI-powered logistics. Serving USA, Brazil & LATAM." />
    <meta name="twitter:image" content="https://apeglobal.io/og-image.jpg" />
    
    <!-- Structured Data - Organization -->
    <script type="application/ld+json">
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      "name": "APE Global",
      "alternateName": "APE Global Ecosystem",
      "url": "https://apeglobal.io",
      "logo": "https://apeglobal.io/logo.png",
      "description": "AI-powered freight logistics platform serving USA and Latin America",
      "foundingDate": "2024",
      "address": [
        {
          "@type": "PostalAddress",
          "streetAddress": "150 SE 2nd Avenue, Suite 300",
          "addressLocality": "Miami",
          "addressRegion": "FL",
          "postalCode": "33131",
          "addressCountry": "US"
        },
        {
          "@type": "PostalAddress",
          "addressLocality": "São Paulo",
          "addressCountry": "BR"
        },
        {
          "@type": "PostalAddress",
          "addressLocality": "Panama City",
          "addressCountry": "PA"
        }
      ],
      "contactPoint": [
        {
          "@type": "ContactPoint",
          "telephone": "+1-786-305-3888",
          "contactType": "sales",
          "email": "ape@apeglobal.io",
          "areaServed": ["US", "BR", "MX", "CO", "CL", "AR", "PA"],
          "availableLanguage": ["English", "Spanish", "Portuguese"]
        },
        {
          "@type": "ContactPoint",
          "telephone": "+1-386-786-5532",
          "contactType": "customer support",
          "email": "support@apeglobal.io"
        }
      ],
      "sameAs": [
        "https://www.linkedin.com/company/apeglobal",
        "https://twitter.com/apeglobal"
      ],
      "areaServed": [
        {
          "@type": "Country",
          "name": "United States"
        },
        {
          "@type": "Country",
          "name": "Brazil"
        },
        {
          "@type": "Country",
          "name": "Mexico"
        },
        {
          "@type": "Country",
          "name": "Colombia"
        },
        {
          "@type": "Country",
          "name": "Chile"
        },
        {
          "@type": "Country",
          "name": "Argentina"
        },
        {
          "@type": "Country",
          "name": "Panama"
        }
      ]
    }
    </script>
    
    <!-- Structured Data - SoftwareApplication -->
    <script type="application/ld+json">
    {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      "name": "FreightFlow Pro",
      "applicationCategory": "BusinessApplication",
      "operatingSystem": "Web Browser",
      "description": "AI-powered logistics management platform for freight quotes, tracking, and supply chain optimization",
      "offers": {
        "@type": "AggregateOffer",
        "priceCurrency": "USD",
        "lowPrice": "25",
        "highPrice": "99",
        "offerCount": "3"
      },
      "featureList": [
        "Real-time shipment tracking",
        "AI-powered rate optimization",
        "Multi-carrier rate shopping",
        "Automated document management",
        "200+ carrier integrations"
      ]
    }
    </script>
    
    <!-- Preconnect for Performance -->
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link rel="preconnect" href="https://api.apeglobal.io" />
    
    <!-- Fonts with display swap -->
    <link href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&family=Noto+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
    <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200&display=swap" rel="stylesheet" />
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

---

### Task 1.2: Create robots.txt

**File:** `ApeGlobal/public/robots.txt`

```txt
# APE Global - Robots.txt
# https://apeglobal.io/robots.txt

User-agent: *
Allow: /
Disallow: /dashboard/
Disallow: /api/
Disallow: /auth/
Disallow: /admin/

# Sitemaps
Sitemap: https://apeglobal.io/sitemap.xml
Sitemap: https://apeglobal.io/sitemap-es.xml
Sitemap: https://apeglobal.io/sitemap-pt-br.xml

# Crawl-delay for bots that respect it
Crawl-delay: 1

# Google specific
User-agent: Googlebot
Allow: /

# Bing specific
User-agent: Bingbot
Allow: /
```

---

### Task 1.3: Create sitemap.xml

**File:** `ApeGlobal/public/sitemap.xml`

```xml
<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
  
  <!-- Homepage -->
  <url>
    <loc>https://apeglobal.io/</loc>
    <xhtml:link rel="alternate" hreflang="en" href="https://apeglobal.io/"/>
    <xhtml:link rel="alternate" hreflang="es" href="https://apeglobal.io/es/"/>
    <xhtml:link rel="alternate" hreflang="pt-BR" href="https://apeglobal.io/pt-br/"/>
    <lastmod>2025-12-26</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>
  
  <!-- Solutions -->
  <url>
    <loc>https://apeglobal.io/solutions</loc>
    <xhtml:link rel="alternate" hreflang="en" href="https://apeglobal.io/solutions"/>
    <xhtml:link rel="alternate" hreflang="es" href="https://apeglobal.io/es/soluciones"/>
    <xhtml:link rel="alternate" hreflang="pt-BR" href="https://apeglobal.io/pt-br/solucoes"/>
    <lastmod>2025-12-26</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.9</priority>
  </url>
  
  <!-- Pricing -->
  <url>
    <loc>https://apeglobal.io/pricing</loc>
    <xhtml:link rel="alternate" hreflang="en" href="https://apeglobal.io/pricing"/>
    <xhtml:link rel="alternate" hreflang="es" href="https://apeglobal.io/es/precios"/>
    <xhtml:link rel="alternate" hreflang="pt-BR" href="https://apeglobal.io/pt-br/precos"/>
    <lastmod>2025-12-26</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.8</priority>
  </url>
  
  <!-- Blog/Resources -->
  <url>
    <loc>https://apeglobal.io/blog</loc>
    <xhtml:link rel="alternate" hreflang="en" href="https://apeglobal.io/blog"/>
    <xhtml:link rel="alternate" hreflang="es" href="https://apeglobal.io/es/blog"/>
    <xhtml:link rel="alternate" hreflang="pt-BR" href="https://apeglobal.io/pt-br/blog"/>
    <lastmod>2025-12-26</lastmod>
    <changefreq>daily</changefreq>
    <priority>0.7</priority>
  </url>
  
  <!-- Contact -->
  <url>
    <loc>https://apeglobal.io/contact</loc>
    <xhtml:link rel="alternate" hreflang="en" href="https://apeglobal.io/contact"/>
    <xhtml:link rel="alternate" hreflang="es" href="https://apeglobal.io/es/contacto"/>
    <xhtml:link rel="alternate" hreflang="pt-BR" href="https://apeglobal.io/pt-br/contato"/>
    <lastmod>2025-12-26</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.6</priority>
  </url>
  
  <!-- Location Pages (NEW - Create these) -->
  <url>
    <loc>https://apeglobal.io/locations/miami</loc>
    <lastmod>2025-12-26</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.7</priority>
  </url>
  
  <url>
    <loc>https://apeglobal.io/pt-br/localidades/sao-paulo</loc>
    <lastmod>2025-12-26</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.7</priority>
  </url>
  
  <url>
    <loc>https://apeglobal.io/es/ubicaciones/panama</loc>
    <lastmod>2025-12-26</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.7</priority>
  </url>
  
</urlset>
```

---

## 📋 PHASE 2: Multilingual Setup (i18n)

### Task 2.1: Install i18n Dependencies

```bash
cd ApeGlobal
npm install react-i18next i18next i18next-browser-languagedetector i18next-http-backend
```

### Task 2.2: Create i18n Configuration

**File:** `ApeGlobal/src/lib/i18n.ts`

```typescript
import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import LanguageDetector from 'i18next-browser-languagedetector'

// Translation resources
const resources = {
  en: {
    translation: {
      // Navigation
      nav: {
        solutions: 'Solutions',
        pricing: 'Pricing',
        resources: 'Resources',
        contact: 'Contact',
        signIn: 'Sign In',
        getStarted: 'Get Started',
      },
      // Hero Section
      hero: {
        title: 'Revolutionize Your Supply Chain with',
        brand: 'APE Global',
        subtitle: 'The all-in-one ecosystem for seamless freight logistics, real-time tracking, and automated management.',
        cta: {
          demo: 'Request Demo',
          pricing: 'See Pricing',
        },
      },
      // Features
      features: {
        title: 'Everything You Need for Modern Logistics',
        rateShop: {
          title: 'Instant Rate Shopping',
          description: 'Compare rates from 200+ carriers in seconds. AI-powered optimization ensures the best price.',
        },
        tracking: {
          title: 'Real-Time Tracking',
          description: 'Track every shipment across modes with predictive ETAs and proactive exception alerts.',
        },
        documents: {
          title: 'Automated Documents',
          description: 'Generate BOLs, PODs, and customs forms automatically. Paperless operations.',
        },
        analytics: {
          title: 'Smart Analytics',
          description: 'Actionable insights to optimize routes, reduce costs, and improve delivery times.',
        },
      },
      // Pricing
      pricing: {
        title: 'Transparent Pricing for Modern Logistics',
        subtitle: 'Choose the plan that fits your fleet size and shipping volume.',
        starter: {
          name: 'Starter',
          description: 'Perfect for owner-operators.',
          price: '$25',
          period: '/month',
        },
        professional: {
          name: 'Professional',
          description: 'For growing fleets & efficiency.',
          price: '$99',
          period: '/month',
          badge: 'Most Popular',
        },
        enterprise: {
          name: 'Enterprise',
          description: 'For global logistics hubs.',
          price: 'Custom',
          cta: 'Contact Sales',
        },
      },
      // Footer
      footer: {
        tagline: 'Simplifying global trade with intelligent technology and seamless logistics solutions.',
        product: 'Product',
        company: 'Company',
        resources: 'Resources',
        offices: 'Offices',
        copyright: '© {year} APE Global Ecosystem. All rights reserved.',
      },
      // SEO Meta (used by Helmet)
      seo: {
        home: {
          title: 'APE Global | AI-Powered Freight Logistics Platform | USA & LATAM',
          description: 'Transform your supply chain with AI-powered logistics. Get instant freight quotes, real-time tracking, and automated management across USA, Brazil, and Latin America.',
        },
        solutions: {
          title: 'Logistics Solutions | FreightFlow Pro Platform | APE Global',
          description: 'Discover how FreightFlow Pro streamlines your freight operations with AI-powered rate shopping, real-time tracking, and automated document management.',
        },
        pricing: {
          title: 'Pricing Plans | Transparent Freight Software Costs | APE Global',
          description: 'Affordable logistics software plans starting at $25/month. No hidden fees. Scale as your business grows across USA, LATAM, and Brazil.',
        },
        contact: {
          title: 'Contact Us | APE Global Logistics | Miami, São Paulo, Panama',
          description: 'Get in touch with APE Global. Offices in Miami (HQ), São Paulo, and Panama. 24/7 support for your freight logistics needs.',
        },
      },
    },
  },
  es: {
    translation: {
      // Navigation
      nav: {
        solutions: 'Soluciones',
        pricing: 'Precios',
        resources: 'Recursos',
        contact: 'Contacto',
        signIn: 'Iniciar Sesión',
        getStarted: 'Comenzar',
      },
      // Hero Section
      hero: {
        title: 'Revoluciona tu Cadena de Suministro con',
        brand: 'APE Global',
        subtitle: 'El ecosistema todo-en-uno para logística de carga fluida, rastreo en tiempo real y gestión automatizada.',
        cta: {
          demo: 'Solicitar Demo',
          pricing: 'Ver Precios',
        },
      },
      // Features
      features: {
        title: 'Todo lo que Necesitas para la Logística Moderna',
        rateShop: {
          title: 'Cotización Instantánea',
          description: 'Compara tarifas de más de 200 transportistas en segundos. Optimización con IA.',
        },
        tracking: {
          title: 'Rastreo en Tiempo Real',
          description: 'Rastrea cada envío con ETAs predictivas y alertas proactivas de excepciones.',
        },
        documents: {
          title: 'Documentos Automatizados',
          description: 'Genera BOLs, PODs y formularios de aduana automáticamente. Operaciones sin papel.',
        },
        analytics: {
          title: 'Análisis Inteligente',
          description: 'Insights accionables para optimizar rutas, reducir costos y mejorar tiempos de entrega.',
        },
      },
      // Pricing
      pricing: {
        title: 'Precios Transparentes para Logística Moderna',
        subtitle: 'Elige el plan que se ajuste a tu flota y volumen de envíos.',
        starter: {
          name: 'Inicial',
          description: 'Perfecto para propietarios-operadores.',
          price: '$25',
          period: '/mes',
        },
        professional: {
          name: 'Profesional',
          description: 'Para flotas en crecimiento.',
          price: '$99',
          period: '/mes',
          badge: 'Más Popular',
        },
        enterprise: {
          name: 'Empresarial',
          description: 'Para centros logísticos globales.',
          price: 'Personalizado',
          cta: 'Contactar Ventas',
        },
      },
      // Footer
      footer: {
        tagline: 'Simplificando el comercio global con tecnología inteligente y soluciones logísticas.',
        product: 'Producto',
        company: 'Empresa',
        resources: 'Recursos',
        offices: 'Oficinas',
        copyright: '© {year} APE Global Ecosystem. Todos los derechos reservados.',
      },
      // SEO Meta
      seo: {
        home: {
          title: 'APE Global | Plataforma de Logística de Carga con IA | USA y LATAM',
          description: 'Transforma tu cadena de suministro con logística impulsada por IA. Cotizaciones instantáneas, rastreo en tiempo real. Sirviendo USA, México, Colombia, Chile, Argentina.',
        },
        solutions: {
          title: 'Soluciones Logísticas | Plataforma FreightFlow Pro | APE Global',
          description: 'Descubre cómo FreightFlow Pro optimiza tus operaciones de carga con cotización de tarifas con IA y rastreo en tiempo real.',
        },
        pricing: {
          title: 'Planes de Precios | Software de Logística | APE Global',
          description: 'Planes de software logístico desde $25/mes. Sin costos ocultos. Escala tu negocio en USA, LATAM y más.',
        },
        contact: {
          title: 'Contáctanos | APE Global Logística | Miami, São Paulo, Panamá',
          description: 'Ponte en contacto con APE Global. Oficinas en Miami, São Paulo y Panamá. Soporte 24/7.',
        },
      },
    },
  },
  'pt-BR': {
    translation: {
      // Navigation
      nav: {
        solutions: 'Soluções',
        pricing: 'Preços',
        resources: 'Recursos',
        contact: 'Contato',
        signIn: 'Entrar',
        getStarted: 'Começar',
      },
      // Hero Section
      hero: {
        title: 'Revolucione sua Cadeia de Suprimentos com',
        brand: 'APE Global',
        subtitle: 'O ecossistema completo para logística de frete, rastreamento em tempo real e gestão automatizada.',
        cta: {
          demo: 'Solicitar Demo',
          pricing: 'Ver Preços',
        },
      },
      // Features
      features: {
        title: 'Tudo que Você Precisa para Logística Moderna',
        rateShop: {
          title: 'Cotação Instantânea',
          description: 'Compare tarifas de mais de 200 transportadoras em segundos. Otimização com IA.',
        },
        tracking: {
          title: 'Rastreamento em Tempo Real',
          description: 'Rastreie cada remessa com ETAs preditivas e alertas proativos.',
        },
        documents: {
          title: 'Documentos Automatizados',
          description: 'Gere conhecimentos de frete e documentos aduaneiros automaticamente.',
        },
        analytics: {
          title: 'Análises Inteligentes',
          description: 'Insights acionáveis para otimizar rotas, reduzir custos e melhorar entregas.',
        },
      },
      // Pricing
      pricing: {
        title: 'Preços Transparentes para Logística Moderna',
        subtitle: 'Escolha o plano ideal para sua frota e volume de envios.',
        starter: {
          name: 'Inicial',
          description: 'Perfeito para transportadores autônomos.',
          price: 'R$125',
          period: '/mês',
        },
        professional: {
          name: 'Profissional',
          description: 'Para frotas em crescimento.',
          price: 'R$495',
          period: '/mês',
          badge: 'Mais Popular',
        },
        enterprise: {
          name: 'Empresarial',
          description: 'Para hubs logísticos globais.',
          price: 'Personalizado',
          cta: 'Falar com Vendas',
        },
      },
      // Footer
      footer: {
        tagline: 'Simplificando o comércio global com tecnologia inteligente e soluções logísticas.',
        product: 'Produto',
        company: 'Empresa',
        resources: 'Recursos',
        offices: 'Escritórios',
        copyright: '© {year} APE Global Ecosystem. Todos os direitos reservados.',
      },
      // SEO Meta
      seo: {
        home: {
          title: 'APE Global | Plataforma de Logística de Frete com IA | Brasil e LATAM',
          description: 'Transforme sua cadeia de suprimentos com logística potencializada por IA. Cotações instantâneas de frete, rastreamento em tempo real. Atendemos Brasil, USA e América Latina.',
        },
        solutions: {
          title: 'Soluções de Logística | Plataforma FreightFlow Pro | APE Global',
          description: 'Descubra como o FreightFlow Pro otimiza suas operações de frete com cotação de tarifas com IA e rastreamento em tempo real.',
        },
        pricing: {
          title: 'Planos e Preços | Software de Logística | APE Global',
          description: 'Software de logística a partir de R$125/mês. Sem custos ocultos. Escale seu negócio no Brasil, USA e América Latina.',
        },
        contact: {
          title: 'Fale Conosco | APE Global Logística | São Paulo, Miami, Panamá',
          description: 'Entre em contato com a APE Global. Escritórios em São Paulo, Miami e Panamá. Suporte 24/7.',
        },
      },
    },
  },
}

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: 'en',
    supportedLngs: ['en', 'es', 'pt-BR'],
    interpolation: {
      escapeValue: false,
    },
    detection: {
      order: ['path', 'localStorage', 'navigator', 'htmlTag'],
      lookupFromPathIndex: 0,
    },
  })

export default i18n
```

### Task 2.3: Create Language Switcher Component

**File:** `ApeGlobal/src/components/LanguageSwitcher.tsx`

```typescript
import { useTranslation } from 'react-i18next'
import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { MaterialIcon } from './MaterialIcon'
import { cn } from '@/lib/utils'

const languages = [
  { code: 'en', name: 'English', flag: '🇺🇸', prefix: '' },
  { code: 'es', name: 'Español', flag: '🇪🇸', prefix: '/es' },
  { code: 'pt-BR', name: 'Português', flag: '🇧🇷', prefix: '/pt-br' },
]

export function LanguageSwitcher() {
  const { i18n } = useTranslation()
  const [isOpen, setIsOpen] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()

  const currentLang = languages.find((l) => l.code === i18n.language) || languages[0]

  const handleLanguageChange = (langCode: string) => {
    const lang = languages.find((l) => l.code === langCode)
    if (!lang) return

    i18n.changeLanguage(langCode)
    
    // Update URL to include language prefix
    let newPath = location.pathname
    
    // Remove existing language prefix
    languages.forEach((l) => {
      if (l.prefix && newPath.startsWith(l.prefix)) {
        newPath = newPath.replace(l.prefix, '')
      }
    })
    
    // Add new language prefix
    if (lang.prefix) {
      newPath = lang.prefix + (newPath === '' ? '/' : newPath)
    }
    
    navigate(newPath)
    setIsOpen(false)
  }

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-2 rounded-xl transition-colors dark:text-text-sub-dark dark:hover:text-white dark:hover:bg-surface-dark text-text-sub-light hover:text-text-main-light hover:bg-surface-light"
      >
        <span className="text-lg">{currentLang.flag}</span>
        <span className="text-sm font-medium hidden sm:inline">{currentLang.code.toUpperCase()}</span>
        <MaterialIcon name="expand_more" size="sm" className={cn('transition-transform', isOpen && 'rotate-180')} />
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
          <div className="absolute right-0 mt-2 py-2 w-48 bg-white dark:bg-surface-dark rounded-xl shadow-lg border dark:border-border-dark border-border-light z-50">
            {languages.map((lang) => (
              <button
                key={lang.code}
                onClick={() => handleLanguageChange(lang.code)}
                className={cn(
                  'w-full flex items-center gap-3 px-4 py-2.5 text-sm transition-colors',
                  lang.code === currentLang.code
                    ? 'bg-navy-600/10 dark:bg-primary/10 text-navy-600 dark:text-primary'
                    : 'hover:bg-surface-light dark:hover:bg-[#1a2530]'
                )}
              >
                <span className="text-lg">{lang.flag}</span>
                <span className="font-medium">{lang.name}</span>
                {lang.code === currentLang.code && (
                  <MaterialIcon name="check" size="sm" className="ml-auto" />
                )}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
```

---

## 📋 PHASE 3: Location-Specific Landing Pages

### Task 3.1: Create Miami Location Page

**File:** `ApeGlobal/src/pages/locations/MiamiPage.tsx`

```typescript
import { Helmet } from 'react-helmet-async'
import { Header } from '@/components/Header'
import { Footer } from '@/components/Footer'
import { MaterialIcon } from '@/components/MaterialIcon'
import { Link } from 'react-router-dom'

export function MiamiPage() {
  return (
    <>
      <Helmet>
        <title>Miami Freight Logistics | APE Global HQ | South Florida</title>
        <meta name="description" content="APE Global's Miami headquarters. Leading freight logistics in South Florida with direct connections to Latin America, Caribbean, and South America. LTL, FCL, Air Cargo." />
        <meta name="keywords" content="Miami freight forwarder, South Florida logistics, LATAM shipping Miami, Port Miami freight, MIA cargo, Miami customs broker" />
        <link rel="canonical" href="https://apeglobal.io/locations/miami" />
        
        {/* Local Business Schema */}
        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "LocalBusiness",
            "name": "APE Global - Miami Headquarters",
            "image": "https://apeglobal.io/images/miami-office.jpg",
            "description": "APE Global headquarters in Miami, FL. Full-service freight forwarding and logistics for USA-LATAM trade.",
            "address": {
              "@type": "PostalAddress",
              "streetAddress": "150 SE 2nd Avenue, Suite 300",
              "addressLocality": "Miami",
              "addressRegion": "FL",
              "postalCode": "33131",
              "addressCountry": "US"
            },
            "geo": {
              "@type": "GeoCoordinates",
              "latitude": 25.7617,
              "longitude": -80.1918
            },
            "telephone": "+1-786-305-3888",
            "email": "miami@apeglobal.io",
            "openingHoursSpecification": {
              "@type": "OpeningHoursSpecification",
              "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
              "opens": "08:00",
              "closes": "18:00"
            },
            "areaServed": ["Florida", "Southeast US", "Caribbean", "Latin America", "South America"]
          })}
        </script>
      </Helmet>

      <div className="min-h-screen dark:bg-background-dark bg-background-light">
        <Header />
        <main className="pt-20">
          {/* Hero */}
          <section className="py-20 relative overflow-hidden">
            <div className="max-w-[1200px] mx-auto px-4 lg:px-6">
              <div className="flex flex-col gap-8">
                <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 text-sm font-bold w-fit">
                  <MaterialIcon name="location_on" size="sm" />
                  Headquarters
                </span>
                
                <h1 className="text-4xl md:text-5xl lg:text-6xl font-black leading-tight">
                  Miami: Gateway to the{' '}
                  <span className="text-navy-600 dark:text-primary">Americas</span>
                </h1>
                
                <p className="text-xl text-text-sub-light dark:text-text-sub-dark max-w-3xl">
                  Our Miami headquarters serves as the strategic hub connecting North American businesses 
                  with Latin America, the Caribbean, and South America. Direct access to Port Miami, 
                  MIA cargo terminals, and a network of 200+ carriers.
                </p>

                <div className="flex flex-wrap gap-4">
                  <Link to="/contact" className="btn-primary">
                    Contact Miami Office
                  </Link>
                  <Link to="/demo" className="btn-secondary">
                    Schedule Demo
                  </Link>
                </div>
              </div>
            </div>
          </section>

          {/* Services in Miami */}
          <section className="py-16 bg-surface-light dark:bg-surface-dark">
            <div className="max-w-[1200px] mx-auto px-4 lg:px-6">
              <h2 className="text-3xl font-bold mb-8">Miami Logistics Services</h2>
              <div className="grid md:grid-cols-3 gap-6">
                {[
                  {
                    icon: 'sailing',
                    title: 'Ocean Freight',
                    description: 'FCL & LCL shipping to/from Port Miami. Direct services to Brazil, Argentina, Colombia, and more.',
                  },
                  {
                    icon: 'flight',
                    title: 'Air Cargo',
                    description: 'Express and standard air freight from MIA. Same-day quotes for time-critical shipments.',
                  },
                  {
                    icon: 'local_shipping',
                    title: 'Trucking (LTL/FTL)',
                    description: 'Domestic trucking across Florida, Southeast US, and cross-border to Mexico.',
                  },
                  {
                    icon: 'inventory',
                    title: 'Warehousing',
                    description: 'Bonded warehouse and distribution services near Port Miami and MIA.',
                  },
                  {
                    icon: 'assignment',
                    title: 'Customs Brokerage',
                    description: 'Licensed customs broker. FDA, ISF, and compliance for all modes.',
                  },
                  {
                    icon: 'public',
                    title: 'LATAM Specialist',
                    description: 'Deep expertise in Brazil, Mexico, Colombia, Chile, Argentina shipping.',
                  },
                ].map((service) => (
                  <div key={service.title} className="p-6 bg-white dark:bg-background-dark rounded-xl border dark:border-border-dark">
                    <MaterialIcon name={service.icon} size="lg" className="text-navy-600 dark:text-primary mb-4" />
                    <h3 className="text-lg font-bold mb-2">{service.title}</h3>
                    <p className="text-text-sub-light dark:text-text-sub-dark text-sm">{service.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Contact Info */}
          <section className="py-16">
            <div className="max-w-[1200px] mx-auto px-4 lg:px-6">
              <div className="grid lg:grid-cols-2 gap-12">
                <div>
                  <h2 className="text-3xl font-bold mb-6">Visit Our Miami Office</h2>
                  <div className="space-y-4">
                    <div className="flex items-start gap-3">
                      <MaterialIcon name="location_on" className="text-navy-600 dark:text-primary shrink-0" />
                      <div>
                        <p className="font-medium">Address</p>
                        <p className="text-text-sub-light dark:text-text-sub-dark">
                          150 SE 2nd Avenue, Suite 300<br />
                          Miami, FL 33131
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <MaterialIcon name="call" className="text-navy-600 dark:text-primary shrink-0" />
                      <div>
                        <p className="font-medium">Phone</p>
                        <a href="tel:+17863053888" className="text-navy-600 dark:text-primary">
                          +1 (786) 305-3888
                        </a>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <MaterialIcon name="mail" className="text-navy-600 dark:text-primary shrink-0" />
                      <div>
                        <p className="font-medium">Email</p>
                        <a href="mailto:miami@apeglobal.io" className="text-navy-600 dark:text-primary">
                          miami@apeglobal.io
                        </a>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <MaterialIcon name="schedule" className="text-navy-600 dark:text-primary shrink-0" />
                      <div>
                        <p className="font-medium">Hours</p>
                        <p className="text-text-sub-light dark:text-text-sub-dark">
                          Monday - Friday: 8:00 AM - 6:00 PM EST
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
                
                {/* Map placeholder */}
                <div className="bg-surface-light dark:bg-surface-dark rounded-xl h-80 flex items-center justify-center">
                  <div className="text-center text-text-sub-light dark:text-text-sub-dark">
                    <MaterialIcon name="map" size="lg" className="mb-2" />
                    <p>Interactive Map</p>
                    <p className="text-sm">Google Maps embed here</p>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </main>
        <Footer />
      </div>
    </>
  )
}
```

---

## 📋 PHASE 4: SEO Component for Dynamic Meta Tags

### Task 4.1: Create SEO Component with react-helmet-async

```bash
npm install react-helmet-async
```

**File:** `ApeGlobal/src/components/SEO.tsx`

```typescript
import { Helmet } from 'react-helmet-async'
import { useTranslation } from 'react-i18next'

interface SEOProps {
  page: 'home' | 'solutions' | 'pricing' | 'contact' | 'blog'
  customTitle?: string
  customDescription?: string
  customImage?: string
  canonicalPath?: string
}

export function SEO({ page, customTitle, customDescription, customImage, canonicalPath }: SEOProps) {
  const { t, i18n } = useTranslation()
  const currentLang = i18n.language

  const title = customTitle || t(`seo.${page}.title`)
  const description = customDescription || t(`seo.${page}.description`)
  const image = customImage || 'https://apeglobal.io/og-image.jpg'
  const baseUrl = 'https://apeglobal.io'
  
  // Build canonical URL
  const langPrefix = currentLang === 'en' ? '' : `/${currentLang.toLowerCase()}`
  const canonical = canonicalPath 
    ? `${baseUrl}${langPrefix}${canonicalPath}`
    : `${baseUrl}${langPrefix}${window.location.pathname}`

  return (
    <Helmet>
      {/* Primary Meta Tags */}
      <html lang={currentLang} />
      <title>{title}</title>
      <meta name="title" content={title} />
      <meta name="description" content={description} />
      <link rel="canonical" href={canonical} />

      {/* Open Graph */}
      <meta property="og:type" content="website" />
      <meta property="og:url" content={canonical} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={image} />
      <meta property="og:locale" content={currentLang === 'pt-BR' ? 'pt_BR' : currentLang === 'es' ? 'es_MX' : 'en_US'} />

      {/* Twitter */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:url" content={canonical} />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={image} />

      {/* Hreflang */}
      <link rel="alternate" hreflang="en" href={`${baseUrl}${canonicalPath || window.location.pathname}`} />
      <link rel="alternate" hreflang="es" href={`${baseUrl}/es${canonicalPath || window.location.pathname}`} />
      <link rel="alternate" hreflang="pt-BR" href={`${baseUrl}/pt-br${canonicalPath || window.location.pathname}`} />
      <link rel="alternate" hreflang="x-default" href={`${baseUrl}${canonicalPath || window.location.pathname}`} />
    </Helmet>
  )
}
```

---

## 📋 IMPLEMENTATION CHECKLIST

### Week 1-2: Technical Foundation
- [ ] Update index.html with complete meta tags
- [ ] Create robots.txt
- [ ] Create sitemap.xml
- [ ] Add structured data (Organization, SoftwareApplication)
- [ ] Set up react-helmet-async
- [ ] Create SEO component

### Week 3-4: Multilingual
- [ ] Install i18n dependencies
- [ ] Configure i18next
- [ ] Create translation files (EN, ES, PT-BR)
- [ ] Build LanguageSwitcher component
- [ ] Update routing for language prefixes
- [ ] Add hreflang tags

### Week 5-8: Content & Pages
- [ ] Create Miami location page
- [ ] Create São Paulo location page (PT-BR)
- [ ] Create Panama location page (ES)
- [ ] Build service detail pages
- [ ] Launch blog with SEO-optimized articles
- [ ] Create case study pages

### Ongoing: Performance & Monitoring
- [ ] Set up Google Search Console
- [ ] Configure Google Analytics 4
- [ ] Monitor Core Web Vitals
- [ ] Track keyword rankings
- [ ] Build backlink strategy

---

## 📊 TRACKING & KPIs

| Metric | Tool | Target |
|--------|------|--------|
| Organic Traffic | GA4 | +500% in 6 months |
| Keyword Rankings | Ahrefs/SEMrush | Top 50 for 20 keywords |
| Page Load Speed | PageSpeed Insights | >90 score |
| Index Coverage | Search Console | 100% indexed |
| LATAM Traffic % | GA4 | 35% of total |
| Brazil Traffic | GA4 | 15% of total |

---

## 🚀 NEXT STEPS

1. **Immediate:** Apply the meta tags update to `index.html`
2. **This Week:** Create robots.txt and sitemap.xml
3. **Next Week:** Install and configure i18n
4. **Following Weeks:** Build out multilingual content

Would you like me to implement any of these changes now?
