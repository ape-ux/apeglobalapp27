import { useState, useEffect } from 'react';
import { Check, Download, CreditCard, ExternalLink, Loader2, AlertCircle, Sparkles, Building2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { xano } from '@/lib/xano';
import { useToast } from '@/hooks/use-toast';
import { useActivitiesStore } from '@/hooks/useShippingStore';
import type { Subscription, SubscriptionPlan, BillingHistory, PaymentMethod } from '@/types/shipping';
import { format } from 'date-fns';

const STRIPE_PUBLISHABLE_KEY = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || '';

// Fallback plans if API fails
const fallbackPlans = [
  {
    id: 1,
    name: 'Starter',
    stripe_price_id: 'price_starter_25',
    price_monthly: 25,
    price_annual: 250,
    features: [
      'Up to 100 shipments/month',
      '2 user seats',
      'Basic carrier rate lookups',
      '3 carrier integrations',
      'Email support (48hr response)',
    ],
    is_active: true,
  },
  {
    id: 2,
    name: 'Professional',
    stripe_price_id: 'price_professional_99',
    price_monthly: 99,
    price_annual: 990,
    features: [
      'Up to 500 shipments/month',
      '10 user seats',
      'Full carrier API integrations',
      'AI-powered rate optimization',
      'Priority support (24hr response)',
    ],
    is_active: true,
    popular: true,
  },
  {
    id: 3,
    name: 'Enterprise',
    stripe_price_id: 'price_enterprise_custom',
    price_monthly: 0,
    price_annual: 0,
    features: [
      'Unlimited shipments',
      'Unlimited users',
      'Multi-location support',
      'Dedicated API access',
      'Dedicated account manager',
    ],
    is_active: true,
  },
];

export default function BillingPage() {
  const { toast } = useToast();
  const { addActivity } = useActivitiesStore();

  const [loading, setLoading] = useState(true);
  const [upgradeLoading, setUpgradeLoading] = useState<string | null>(null);
  const [portalLoading, setPortalLoading] = useState(false);

  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [plans, setPlans] = useState<(SubscriptionPlan & { popular?: boolean })[]>(fallbackPlans);
  const [billingHistory, setBillingHistory] = useState<BillingHistory[]>([]);
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);

  useEffect(() => {
    loadBillingData();
  }, []);

  const loadBillingData = async () => {
    setLoading(true);
    try {
      const [subData, plansData, historyData, methodsData] = await Promise.all([
        xano.getCurrentSubscription(),
        xano.getSubscriptionPlans().catch(() => fallbackPlans),
        xano.getBillingHistory().catch(() => ({ items: [], total: 0 })),
        xano.getPaymentMethods().catch(() => []),
      ]);

      setSubscription(subData);
      if (plansData.length > 0) {
        // Sort plans: Starter, Professional, Enterprise
        const planOrder = ['Starter', 'Professional', 'Enterprise'];
        const sortedPlans = [...plansData]
          .map(p => ({ ...p, popular: p.name === 'Professional' }))
          .sort((a, b) => planOrder.indexOf(a.name) - planOrder.indexOf(b.name));
        setPlans(sortedPlans);
      }
      setBillingHistory(historyData.items || []);
      setPaymentMethods(methodsData);
    } catch (error) {
      console.error('Failed to load billing data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpgrade = async (plan: SubscriptionPlan & { popular?: boolean }) => {
    if (plan.price_monthly === 0) {
      // Enterprise - contact sales
      window.open('mailto:sales@apeglobal.com?subject=Enterprise Plan Inquiry', '_blank');
      return;
    }

    setUpgradeLoading(plan.stripe_price_id);
    try {
      const { url } = await xano.createCheckoutSession(plan.stripe_price_id, plan.name);

      // If we have a URL from Xano, redirect there
      if (url) {
        window.location.href = url;
        return;
      }

      // Fallback to client-side Stripe if no URL returned
      if (STRIPE_PUBLISHABLE_KEY && (window as any).Stripe) {
        const stripe = (window as any).Stripe(STRIPE_PUBLISHABLE_KEY);
        const { sessionId } = await xano.createCheckoutSession(plan.stripe_price_id, plan.name);
        await stripe.redirectToCheckout({ sessionId });
      } else {
        throw new Error('Stripe not configured');
      }
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to start checkout. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setUpgradeLoading(null);
    }
  };

  const handleManageSubscription = async () => {
    setPortalLoading(true);
    try {
      const { url } = await xano.createPortalSession();
      window.location.href = url;
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to open billing portal.',
        variant: 'destructive',
      });
    } finally {
      setPortalLoading(false);
    }
  };

  const handleDownloadInvoice = async (invoice: BillingHistory) => {
    try {
      if (invoice.invoice_pdf) {
        window.open(invoice.invoice_pdf, '_blank');
      } else {
        const blob = await xano.downloadInvoicePdf(invoice.id);
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `invoice-${invoice.stripe_invoice_id}.pdf`;
        a.click();
        URL.revokeObjectURL(url);
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to download invoice.',
        variant: 'destructive',
      });
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
      case 'paid':
        return 'bg-green-500/20 text-green-400';
      case 'trialing':
        return 'bg-blue-500/20 text-blue-400';
      case 'past_due':
      case 'open':
        return 'bg-yellow-500/20 text-yellow-400';
      case 'canceled':
      case 'void':
        return 'bg-red-500/20 text-red-400';
      default:
        return 'bg-gray-500/20 text-gray-400';
    }
  };

  const currentPlan = subscription?.plan || plans.find(p => p.stripe_price_id === subscription?.plan_id?.toString());

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-bold">Billing & Subscription</h1>
        {subscription && (
          <Button variant="outline" onClick={handleManageSubscription} disabled={portalLoading}>
            {portalLoading ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <ExternalLink className="h-4 w-4 mr-2" />
            )}
            Manage Subscription
          </Button>
        )}
      </div>

      {/* Current Subscription Status */}
      {subscription && (
        <Card className="border-primary/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary" />
              Current Subscription
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xl font-bold">{currentPlan?.name || 'Unknown Plan'}</h3>
                <p className="text-sm text-muted-foreground">
                  {subscription.status === 'active' && subscription.current_period_end && (
                    <>Renews on {format(new Date(subscription.current_period_end), 'MMM d, yyyy')}</>
                  )}
                  {subscription.status === 'trialing' && subscription.current_period_end && (
                    <>Trial ends on {format(new Date(subscription.current_period_end), 'MMM d, yyyy')}</>
                  )}
                  {subscription.cancelled_at && (
                    <>Cancelled - Access until {format(new Date(subscription.current_period_end), 'MMM d, yyyy')}</>
                  )}
                </p>
              </div>
              <Badge className={getStatusColor(subscription.status)}>
                {subscription.status.charAt(0).toUpperCase() + subscription.status.slice(1)}
              </Badge>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Subscription Plans */}
      <div>
        <h2 className="mb-4 font-display text-lg font-semibold">
          {subscription ? 'Change Plan' : 'Choose a Plan'}
        </h2>
        <div className="grid gap-6 md:grid-cols-3">
          {plans.filter(p => p.is_active).map((plan) => {
            const isCurrentPlan = currentPlan?.id === plan.id;
            const features = Array.isArray(plan.features)
              ? plan.features
              : Object.entries(plan.features || {}).filter(([, v]) => v).map(([k]) => k);

            return (
              <Card
                key={plan.id}
                className={`relative overflow-hidden transition-all hover:border-primary/50 ${
                  plan.popular ? 'border-primary/50 shadow-lg shadow-primary/10' : ''
                } ${isCurrentPlan ? 'ring-2 ring-primary' : ''}`}
              >
                {plan.popular && (
                  <div className="absolute right-0 top-0 bg-primary px-3 py-1 text-xs font-medium text-primary-foreground">
                    Popular
                  </div>
                )}
                {isCurrentPlan && (
                  <div className="absolute left-0 top-0 bg-green-500 px-3 py-1 text-xs font-medium text-white">
                    Current
                  </div>
                )}

                <CardHeader>
                  <CardTitle>{plan.name}</CardTitle>
                  <CardDescription>
                    {plan.price_monthly > 0 ? (
                      <>
                        <span className="text-3xl font-bold text-foreground">${plan.price_monthly}</span>
                        <span className="text-muted-foreground">/month</span>
                      </>
                    ) : (
                      <span className="text-3xl font-bold text-foreground">Custom</span>
                    )}
                  </CardDescription>
                </CardHeader>

                <CardContent className="space-y-4">
                  <ul className="space-y-2">
                    {features.slice(0, 5).map((feature, index) => (
                      <li key={index} className="flex items-start gap-2 text-sm">
                        <Check className="h-4 w-4 shrink-0 text-primary mt-0.5" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>

                  <Button
                    variant={isCurrentPlan ? 'outline' : plan.popular ? 'default' : 'secondary'}
                    className="w-full"
                    disabled={isCurrentPlan || upgradeLoading === plan.stripe_price_id}
                    onClick={() => handleUpgrade(plan)}
                  >
                    {upgradeLoading === plan.stripe_price_id ? (
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    ) : null}
                    {isCurrentPlan
                      ? 'Current Plan'
                      : plan.price_monthly === 0
                        ? 'Contact Sales'
                        : subscription
                          ? 'Switch Plan'
                          : 'Get Started'}
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Payment Methods */}
      {paymentMethods.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CreditCard className="h-5 w-5 text-primary" />
              Payment Methods
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {paymentMethods.map((method) => (
                <div
                  key={method.id}
                  className={`flex items-center justify-between p-3 rounded-lg border ${
                    method.is_default ? 'border-primary bg-primary/5' : 'border-border'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <CreditCard className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="font-medium">
                        {method.type === 'card' ? '•••• •••• •••• ' : ''}
                        {method.last4}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Expires {method.exp_month}/{method.exp_year}
                      </p>
                    </div>
                  </div>
                  {method.is_default && (
                    <Badge variant="secondary">Default</Badge>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Billing History */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CreditCard className="h-5 w-5 text-primary" />
            Billing History
          </CardTitle>
        </CardHeader>
        <CardContent>
          {billingHistory.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <AlertCircle className="h-8 w-8 text-muted-foreground mb-2" />
              <p className="text-muted-foreground">No billing history yet</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Invoice</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {billingHistory.map((invoice) => (
                  <TableRow key={invoice.id}>
                    <TableCell className="font-medium">
                      {invoice.stripe_invoice_id?.slice(-8) || `INV-${invoice.id}`}
                    </TableCell>
                    <TableCell>
                      {format(new Date(invoice.created_at), 'MMM d, yyyy')}
                    </TableCell>
                    <TableCell>
                      {invoice.currency?.toUpperCase() || 'USD'} {invoice.amount.toFixed(2)}
                    </TableCell>
                    <TableCell>
                      <Badge className={getStatusColor(invoice.status)}>
                        {invoice.status.charAt(0).toUpperCase() + invoice.status.slice(1)}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDownloadInvoice(invoice)}
                      >
                        <Download className="mr-2 h-4 w-4" />
                        PDF
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
