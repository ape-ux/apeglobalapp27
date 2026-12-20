import { useState, useEffect, useRef } from 'react';
import {
  User as UserIcon,
  Building,
  MapPin,
  Phone,
  Mail,
  Globe,
  Clock,
  Bell,
  Truck,
  Package,
  Save,
  Upload,
  Loader2,
  Check,
  Camera,
  DollarSign,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Switch } from '@/components/ui/switch';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/AuthContext';
import { xano } from '@/lib/xano';
import type { AppUserProfile } from '@/types/shipping';

const TIMEZONES = [
  { value: 'America/New_York', label: 'Eastern Time (ET)' },
  { value: 'America/Chicago', label: 'Central Time (CT)' },
  { value: 'America/Denver', label: 'Mountain Time (MT)' },
  { value: 'America/Los_Angeles', label: 'Pacific Time (PT)' },
  { value: 'America/Anchorage', label: 'Alaska Time (AKT)' },
  { value: 'Pacific/Honolulu', label: 'Hawaii Time (HT)' },
  { value: 'UTC', label: 'UTC' },
];

const CURRENCIES = [
  { value: 'USD', label: 'USD - US Dollar' },
  { value: 'EUR', label: 'EUR - Euro' },
  { value: 'GBP', label: 'GBP - British Pound' },
  { value: 'CAD', label: 'CAD - Canadian Dollar' },
  { value: 'MXN', label: 'MXN - Mexican Peso' },
];

const FREIGHT_CLASSES = ['50', '55', '60', '65', '70', '77.5', '85', '92.5', '100', '110', '125', '150', '175', '200', '250', '300', '400', '500'];

interface ProfileFormData {
  company_name: string;
  job_title: string;
  phone: string;
  address_line_1: string;
  address_line_2: string;
  city: string;
  state: string;
  zip_code: string;
  country: string;
  timezone: string;
  preferred_currency: string;
}

interface NotificationPrefs {
  email_quotes: boolean;
  email_shipments: boolean;
  email_billing: boolean;
  push_enabled: boolean;
}

interface ShippingPrefs {
  default_origin_zip: string;
  default_freight_class: string;
  preferred_carriers: string[];
}

const initialFormData: ProfileFormData = {
  company_name: '',
  job_title: '',
  phone: '',
  address_line_1: '',
  address_line_2: '',
  city: '',
  state: '',
  zip_code: '',
  country: 'USA',
  timezone: 'America/New_York',
  preferred_currency: 'USD',
};

const initialNotificationPrefs: NotificationPrefs = {
  email_quotes: true,
  email_shipments: true,
  email_billing: true,
  push_enabled: false,
};

const initialShippingPrefs: ShippingPrefs = {
  default_origin_zip: '',
  default_freight_class: '70',
  preferred_carriers: [],
};

export default function ProfilePage() {
  const { user, refreshUser } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploadingPicture, setIsUploadingPicture] = useState(false);
  const [formData, setFormData] = useState<ProfileFormData>(initialFormData);
  const [notificationPrefs, setNotificationPrefs] = useState<NotificationPrefs>(initialNotificationPrefs);
  const [shippingPrefs, setShippingPrefs] = useState<ShippingPrefs>(initialShippingPrefs);
  const [appProfile, setAppProfile] = useState<AppUserProfile | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    setIsLoading(true);
    try {
      const profile = await xano.getAppUserProfile();
      if (profile) {
        setAppProfile(profile);
        setFormData({
          company_name: profile.company_name || '',
          job_title: profile.job_title || '',
          phone: profile.phone || '',
          address_line_1: profile.address_line_1 || '',
          address_line_2: profile.address_line_2 || '',
          city: profile.city || '',
          state: profile.state || '',
          zip_code: profile.zip_code || '',
          country: profile.country || 'USA',
          timezone: profile.timezone || 'America/New_York',
          preferred_currency: profile.preferred_currency || 'USD',
        });
        if (profile.notification_preferences) {
          setNotificationPrefs(profile.notification_preferences as NotificationPrefs);
        }
        if (profile.shipping_preferences) {
          setShippingPrefs(profile.shipping_preferences as ShippingPrefs);
        }
      }
    } catch (error) {
      console.error('Failed to load profile:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (field: keyof ProfileFormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleNotificationChange = (field: keyof NotificationPrefs, value: boolean) => {
    setNotificationPrefs(prev => ({ ...prev, [field]: value }));
  };

  const handleShippingPrefChange = (field: keyof ShippingPrefs, value: string | string[]) => {
    setShippingPrefs(prev => ({ ...prev, [field]: value }));
  };

  const handleSaveProfile = async () => {
    setIsSaving(true);
    try {
      const profileData: Partial<AppUserProfile> = {
        ...formData,
        notification_preferences: notificationPrefs,
        shipping_preferences: shippingPrefs,
      };

      if (appProfile) {
        await xano.updateAppUserProfile(profileData);
      } else {
        await xano.upsertAppUserProfile(profileData);
      }

      toast.success('Profile saved successfully');
      await loadProfile();
    } catch (error) {
      console.error('Failed to save profile:', error);
      toast.error('Failed to save profile');
    } finally {
      setIsSaving(false);
    }
  };

  const handleProfilePictureChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image must be smaller than 5MB');
      return;
    }

    setIsUploadingPicture(true);
    try {
      await xano.uploadProfilePicture(file);
      await refreshUser();
      toast.success('Profile picture updated');
    } catch (error) {
      console.error('Failed to upload picture:', error);
      toast.error('Failed to upload profile picture');
    } finally {
      setIsUploadingPicture(false);
    }
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp * 1000).toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  };

  if (isLoading) {
    return (
      <div className="p-6 flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold flex items-center gap-2">
          <UserIcon className="h-6 w-6 text-primary" />
          My Profile
        </h1>
        <p className="text-muted-foreground mt-1">
          Manage your account settings and preferences
        </p>
      </div>

      {/* Profile Header Card */}
      <Card className="glass-card mb-6">
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
            {/* Profile Picture */}
            <div className="relative group">
              {user?.profile_picture?.url ? (
                <img
                  src={user.profile_picture.url}
                  alt={user.name}
                  className="h-24 w-24 rounded-full object-cover ring-4 ring-primary/20"
                />
              ) : (
                <div className="h-24 w-24 rounded-full bg-primary/10 flex items-center justify-center ring-4 ring-primary/20">
                  <UserIcon className="h-12 w-12 text-primary" />
                </div>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleProfilePictureChange}
                className="hidden"
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploadingPicture}
                className="absolute inset-0 rounded-full bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
              >
                {isUploadingPicture ? (
                  <Loader2 className="h-6 w-6 text-white animate-spin" />
                ) : (
                  <Camera className="h-6 w-6 text-white" />
                )}
              </button>
            </div>

            {/* User Info */}
            <div className="flex-1">
              <div className="flex items-center gap-3">
                <h2 className="text-2xl font-bold">{user?.name || 'User'}</h2>
                <Badge variant={user?.role === 'admin' ? 'default' : 'secondary'}>
                  {user?.role || 'member'}
                </Badge>
              </div>
              <p className="text-muted-foreground flex items-center gap-2 mt-1">
                <Mail className="h-4 w-4" />
                {user?.email}
              </p>
              <p className="text-sm text-muted-foreground mt-2">
                Member since {user?.created_at ? formatDate(user.created_at) : 'N/A'}
              </p>
            </div>

            {/* Quick Stats */}
            <div className="flex gap-6">
              <div className="text-center">
                <p className="text-2xl font-bold text-primary">12</p>
                <p className="text-xs text-muted-foreground">Quotes</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-primary">5</p>
                <p className="text-xs text-muted-foreground">Shipments</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-primary">$4.2K</p>
                <p className="text-xs text-muted-foreground">Saved</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="general" className="space-y-6">
        <TabsList>
          <TabsTrigger value="general" className="flex items-center gap-2">
            <UserIcon className="h-4 w-4" />
            General
          </TabsTrigger>
          <TabsTrigger value="business" className="flex items-center gap-2">
            <Building className="h-4 w-4" />
            Business
          </TabsTrigger>
          <TabsTrigger value="shipping" className="flex items-center gap-2">
            <Truck className="h-4 w-4" />
            Shipping
          </TabsTrigger>
          <TabsTrigger value="notifications" className="flex items-center gap-2">
            <Bell className="h-4 w-4" />
            Notifications
          </TabsTrigger>
        </TabsList>

        {/* General Tab */}
        <TabsContent value="general" className="space-y-6">
          <Card className="glass-card">
            <CardHeader>
              <CardTitle>Personal Information</CardTitle>
              <CardDescription>Your basic profile information visible to the system.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Full Name</Label>
                  <Input value={user?.name || ''} disabled className="bg-muted/50" />
                  <p className="text-xs text-muted-foreground">Edit in account settings</p>
                </div>
                <div className="space-y-2">
                  <Label>Email Address</Label>
                  <Input value={user?.email || ''} disabled className="bg-muted/50" />
                  <p className="text-xs text-muted-foreground">Edit in account settings</p>
                </div>
              </div>

              <Separator />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number</Label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="phone"
                      placeholder="+1 (555) 123-4567"
                      value={formData.phone}
                      onChange={(e) => handleInputChange('phone', e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="job_title">Job Title</Label>
                  <Input
                    id="job_title"
                    placeholder="e.g., Logistics Manager"
                    value={formData.job_title}
                    onChange={(e) => handleInputChange('job_title', e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="timezone">Timezone</Label>
                  <Select
                    value={formData.timezone}
                    onValueChange={(value) => handleInputChange('timezone', value)}
                  >
                    <SelectTrigger>
                      <Clock className="h-4 w-4 mr-2 text-muted-foreground" />
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {TIMEZONES.map((tz) => (
                        <SelectItem key={tz.value} value={tz.value}>
                          {tz.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="currency">Preferred Currency</Label>
                  <Select
                    value={formData.preferred_currency}
                    onValueChange={(value) => handleInputChange('preferred_currency', value)}
                  >
                    <SelectTrigger>
                      <DollarSign className="h-4 w-4 mr-2 text-muted-foreground" />
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {CURRENCIES.map((c) => (
                        <SelectItem key={c.value} value={c.value}>
                          {c.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Business Tab */}
        <TabsContent value="business" className="space-y-6">
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building className="h-5 w-5" />
                Business Information
              </CardTitle>
              <CardDescription>Your company details for shipping and billing purposes.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="company_name">Company Name</Label>
                <Input
                  id="company_name"
                  placeholder="Your company name"
                  value={formData.company_name}
                  onChange={(e) => handleInputChange('company_name', e.target.value)}
                />
              </div>

              <Separator />

              <h4 className="font-medium flex items-center gap-2">
                <MapPin className="h-4 w-4" />
                Business Address
              </h4>

              <div className="space-y-2">
                <Label htmlFor="address_line_1">Address Line 1</Label>
                <Input
                  id="address_line_1"
                  placeholder="Street address"
                  value={formData.address_line_1}
                  onChange={(e) => handleInputChange('address_line_1', e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="address_line_2">Address Line 2</Label>
                <Input
                  id="address_line_2"
                  placeholder="Suite, unit, building (optional)"
                  value={formData.address_line_2}
                  onChange={(e) => handleInputChange('address_line_2', e.target.value)}
                />
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="city">City</Label>
                  <Input
                    id="city"
                    placeholder="City"
                    value={formData.city}
                    onChange={(e) => handleInputChange('city', e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="state">State</Label>
                  <Input
                    id="state"
                    placeholder="State"
                    value={formData.state}
                    onChange={(e) => handleInputChange('state', e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="zip_code">ZIP Code</Label>
                  <Input
                    id="zip_code"
                    placeholder="12345"
                    value={formData.zip_code}
                    onChange={(e) => handleInputChange('zip_code', e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="country">Country</Label>
                  <Select
                    value={formData.country}
                    onValueChange={(value) => handleInputChange('country', value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="USA">United States</SelectItem>
                      <SelectItem value="CAN">Canada</SelectItem>
                      <SelectItem value="MEX">Mexico</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Shipping Tab */}
        <TabsContent value="shipping" className="space-y-6">
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Truck className="h-5 w-5" />
                Shipping Preferences
              </CardTitle>
              <CardDescription>Set your default shipping options for faster quoting.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="default_origin_zip">Default Origin ZIP</Label>
                  <Input
                    id="default_origin_zip"
                    placeholder="e.g., 90001"
                    value={shippingPrefs.default_origin_zip}
                    onChange={(e) => handleShippingPrefChange('default_origin_zip', e.target.value)}
                    maxLength={5}
                  />
                  <p className="text-xs text-muted-foreground">
                    Pre-fill origin ZIP when creating quotes
                  </p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="default_freight_class">Default Freight Class</Label>
                  <Select
                    value={shippingPrefs.default_freight_class}
                    onValueChange={(value) => handleShippingPrefChange('default_freight_class', value)}
                  >
                    <SelectTrigger>
                      <Package className="h-4 w-4 mr-2 text-muted-foreground" />
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {FREIGHT_CLASSES.map((fc) => (
                        <SelectItem key={fc} value={fc}>
                          Class {fc}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground">
                    Used when auto-calculate is disabled
                  </p>
                </div>
              </div>

              <Separator />

              <div className="space-y-2">
                <Label>Preferred Carriers</Label>
                <p className="text-sm text-muted-foreground">
                  Select carriers to prioritize in your rate results.
                </p>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mt-2">
                  {['FedEx Freight', 'UPS Freight', 'YRC', 'XPO', 'Estes', 'Old Dominion', 'ABF', 'SAIA'].map((carrier) => (
                    <label
                      key={carrier}
                      className={`flex items-center gap-2 p-3 rounded-lg border cursor-pointer transition-colors ${
                        shippingPrefs.preferred_carriers?.includes(carrier)
                          ? 'bg-primary/10 border-primary'
                          : 'hover:bg-muted/50'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={shippingPrefs.preferred_carriers?.includes(carrier) || false}
                        onChange={(e) => {
                          const newCarriers = e.target.checked
                            ? [...(shippingPrefs.preferred_carriers || []), carrier]
                            : (shippingPrefs.preferred_carriers || []).filter(c => c !== carrier);
                          handleShippingPrefChange('preferred_carriers', newCarriers);
                        }}
                        className="rounded"
                      />
                      <span className="text-sm">{carrier}</span>
                    </label>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Notifications Tab */}
        <TabsContent value="notifications" className="space-y-6">
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="h-5 w-5" />
                Email Notifications
              </CardTitle>
              <CardDescription>Choose what email notifications you'd like to receive.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Quote Notifications</p>
                  <p className="text-sm text-muted-foreground">
                    Receive emails when quotes are ready or expire
                  </p>
                </div>
                <Switch
                  checked={notificationPrefs.email_quotes}
                  onCheckedChange={(checked) => handleNotificationChange('email_quotes', checked)}
                />
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Shipment Updates</p>
                  <p className="text-sm text-muted-foreground">
                    Get notified about shipment status changes
                  </p>
                </div>
                <Switch
                  checked={notificationPrefs.email_shipments}
                  onCheckedChange={(checked) => handleNotificationChange('email_shipments', checked)}
                />
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Billing Alerts</p>
                  <p className="text-sm text-muted-foreground">
                    Receive invoices and payment reminders
                  </p>
                </div>
                <Switch
                  checked={notificationPrefs.email_billing}
                  onCheckedChange={(checked) => handleNotificationChange('email_billing', checked)}
                />
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card">
            <CardHeader>
              <CardTitle>Push Notifications</CardTitle>
              <CardDescription>Enable browser push notifications for real-time updates.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Enable Push Notifications</p>
                  <p className="text-sm text-muted-foreground">
                    Get instant alerts in your browser
                  </p>
                </div>
                <Switch
                  checked={notificationPrefs.push_enabled}
                  onCheckedChange={(checked) => handleNotificationChange('push_enabled', checked)}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Save Button */}
      <div className="flex justify-end mt-6">
        <Button onClick={handleSaveProfile} disabled={isSaving} size="lg" variant="hero">
          {isSaving ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Save className="h-4 w-4 mr-2" />
              Save All Changes
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
