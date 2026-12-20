import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { xano } from '@/lib/xano';
import { Check, Sparkles, Zap, Building2, Loader2 } from 'lucide-react';
import type { SubscriptionPlan } from '@/types/shipping';

const STRIPE_PUBLISHABLE_KEY = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || '';

// Default plans with icons
const defaultPlans = [
  {
    id: 1,
    name: 'Starter',
    icon: Zap,
    stripe_price_id: 'price_starter_25',
    price_monthly: 25,
    price_annual: 250,
    description: 'Ideal for independent freight brokers, small agencies, and owner-operators.',
    idealFor: 'Independent freight brokers, small agencies, owner-operators',
    features: [
      'Up to 100 shipments/month',
      '2 user seats',
      'Basic carrier rate lookups',
      '3 carrier integrations',
      'Quote generator with standard templates',
      'Shipment tracking dashboard',
      'Email support (48hr response)',
      'Basic reporting (monthly summaries)',
    ],
    is_active: true,
    popular: false,
  },
  {
    id: 2,
    name: 'Professional',
    icon: Sparkles,
    stripe_price_id: 'price_professional_99',
    price_monthly: 99,
    price_annual: 990,
    description: 'Perfect for growing freight brokerages and regional logistics companies.',
    idealFor: 'Growing freight brokerages, regional logistics companies',
    features: [
      'Everything in Starter, plus:',
      'Up to 500 shipments/month',
      '10 user seats',
      'Full carrier API integrations (TQL, STG, TAI Cloud)',
      'AI-powered rate optimization & lane analysis',
      'Custom quote templates with branding',
      'CFS fee calculator & accessorial management',
      'Gross profit tracking by lane/client',
      'Customer portal for shipper visibility',
      'Priority support (24hr response)',
      'Advanced analytics & margin reports',
    ],
    is_active: true,
    popular: true,
  },
  {
    id: 3,
    name: 'Enterprise',
    icon: Building2,
    stripe_price_id: 'price_enterprise_custom',
    price_monthly: 0,
    price_annual: 0,
    description: 'Built for multi-location operations, 3PLs, and large freight forwarders.',
    idealFor: 'Multi-location operations, 3PLs, large freight forwarders',
    features: [
      'Everything in Professional, plus:',
      'Unlimited shipments',
      'Unlimited users',
      'Multi-location support (NYC, LAX, etc.)',
      'Dedicated API access for custom integrations',
      'White-label customer portal',
      'Commission tracking & agent payouts',
      'Automated document generation (BOL, POD)',
      'Dedicated account manager',
      'Custom onboarding & training',
      'SLA-backed uptime guarantee',
      'SSO & advanced security features',
    ],
    is_active: true,
    popular: false,
  },
];

type PlanWithIcon = typeof defaultPlans[number];

export default function Pricing() {
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [loading, setLoading] = useState<string | null>(null);
  const [plans, setPlans] = useState<PlanWithIcon[]>(defaultPlans);
  const [plansLoading, setPlansLoading] = useState(true);

  useEffect(() => {
    loadPlans();
  }, []);

  const loadPlans = async () => {
    try {
      const apiPlans = await xano.getSubscriptionPlans();
      if (apiPlans.length > 0) {
        // Merge API plans with default icons and descriptions
        const mergedPlans = apiPlans.map((apiPlan) => {
          const defaultPlan = defaultPlans.find(d => d.name === apiPlan.name);
          return {
            ...defaultPlan,
            ...apiPlan,
            icon: defaultPlan?.icon || Zap,
            description: defaultPlan?.description || '',
            idealFor: defaultPlan?.idealFor || '',
            popular: apiPlan.name === 'Professional',
          };
        });
        // Sort plans: Starter, Professional, Enterprise
        const planOrder = ['Starter', 'Professional', 'Enterprise'];
        mergedPlans.sort((a, b) => planOrder.indexOf(a.name) - planOrder.indexOf(b.name));
        setPlans(mergedPlans);
      }
    } catch (error) {
      console.error('Failed to load plans:', error);
    } finally {
      setPlansLoading(false);
    }
  };

  const handleSubscribe = async (plan: PlanWithIcon) => {
    if (!isAuthenticated) {
      toast({
        title: 'Sign in required',
        description: 'Please sign in to subscribe to a plan.',
      });
      navigate('/auth?redirect=/pricing');
      return;
    }

    // Enterprise - contact sales
    if (plan.price_monthly === 0) {
      window.open(
        'mailto:sales@apeglobal.com?subject=Enterprise Plan Inquiry&body=Hi, I\'m interested in the Enterprise plan. Please contact me to discuss custom pricing.',
        '_blank'
      );
      toast({
        title: 'Contact Request',
        description: 'Our sales team will reach out to you shortly to discuss Enterprise pricing.',
      });
      return;
    }

    setLoading(plan.stripe_price_id);

    try {
      const response = await xano.createCheckoutSession(plan.stripe_price_id, plan.name);

      // If we have a URL from Xano, redirect there
      if (response.url) {
        window.location.href = response.url;
        return;
      }

      // Fallback to client-side Stripe redirect
      if (STRIPE_PUBLISHABLE_KEY && response.sessionId && (window as any).Stripe) {
        const stripe = (window as any).Stripe(STRIPE_PUBLISHABLE_KEY);
        const { error } = await stripe.redirectToCheckout({ sessionId: response.sessionId });
        if (error) {
          throw new Error(error.message);
        }
      } else {
        throw new Error('Stripe checkout not available');
      }
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to initiate subscription. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="pt-24 pb-16">
        <div className="container mx-auto px-4">
          {/* Header */}
          <div className="mb-16 text-center">
            <span className="mb-4 inline-block text-sm font-semibold uppercase tracking-wider text-primary">
              Pricing
            </span>
            <h1 className="mb-4 font-display text-4xl font-bold md:text-5xl">
              Simple, Transparent <span className="gradient-text">Pricing</span>
            </h1>
            <p className="mx-auto max-w-2xl text-lg text-muted-foreground">
              Choose the plan that best fits your shipping needs.
              All plans include our core features with no hidden fees.
            </p>
          </div>

          {/* Pricing Cards */}
          {plansLoading ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : (
            <div className="mx-auto grid max-w-6xl gap-8 md:grid-cols-3">
              {plans.filter(p => p.is_active).map((plan) => (
                <div
                  key={plan.id}
                  className={`glass-card relative flex flex-col p-8 transition-all hover:border-primary/50 ${
                    plan.popular ? 'border-primary/50 shadow-lg shadow-primary/10' : ''
                  }`}
                >
                  {plan.popular && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                      <span className="inline-flex items-center gap-1 rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground">
                        <Sparkles className="h-3 w-3" />
                        Most Popular
                      </span>
                    </div>
                  )}

                  <div className="mb-6">
                    <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
                      <plan.icon className="h-6 w-6 text-primary" />
                    </div>
                    <h3 className="mb-2 font-display text-2xl font-bold">{plan.name}</h3>
                    <p className="text-sm text-muted-foreground">{plan.description}</p>
                  </div>

                  <div className="mb-6">
                    {plan.price_monthly > 0 ? (
                      <>
                        <span className="font-display text-5xl font-bold">${plan.price_monthly}</span>
                        <span className="text-muted-foreground">/month</span>
                      </>
                    ) : (
                      <>
                        <span className="font-display text-5xl font-bold">Custom</span>
                        <span className="text-muted-foreground block text-sm mt-2">Contact for pricing</span>
                      </>
                    )}
                  </div>

                  {plan.idealFor && (
                    <div className="mb-4 rounded-lg bg-muted/30 p-3">
                      <p className="text-xs text-muted-foreground">
                        <strong>Ideal for:</strong> {plan.idealFor}
                      </p>
                    </div>
                  )}

                  <ul className="mb-8 flex-1 space-y-3">
                    {(Array.isArray(plan.features)
                      ? plan.features
                      : Object.entries(plan.features || {}).filter(([, v]) => v).map(([k]) => k)
                    ).map((feature, index) => (
                      <li key={index} className="flex items-start gap-3 text-sm">
                        <Check className="h-5 w-5 shrink-0 text-primary" />
                        <span className={typeof feature === 'string' && feature.includes('Everything in') ? 'font-semibold' : ''}>
                          {feature}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <Button
                    variant={plan.popular ? 'hero' : 'glass'}
                    size="lg"
                    className="w-full"
                    onClick={() => handleSubscribe(plan)}
                    disabled={loading === plan.stripe_price_id}
                  >
                    {loading === plan.stripe_price_id ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Processing...
                      </>
                    ) : plan.price_monthly === 0 ? (
                      'Contact Sales'
                    ) : (
                      'Get Started'
                    )}
                  </Button>
                </div>
              ))}
            </div>
          )}

          {/* FAQ / Additional Info */}
          <div className="mx-auto mt-16 max-w-3xl text-center">
            <p className="text-muted-foreground">
              All plans come with a 14-day free trial. No credit card required to start.
              Need a custom solution?{' '}
              <a href="mailto:sales@apeglobal.com" className="text-primary hover:underline">
                Contact our sales team
              </a>
              .
            </p>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
