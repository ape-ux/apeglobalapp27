import { useState } from 'react';
import {
    User,
    Bell,
    Shield,
    CreditCard,
    Building2,
    Globe,
    Palette,
    Key,
    Smartphone,
    Save,
    Check
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';

type SettingsTab = 'profile' | 'notifications' | 'security' | 'billing' | 'company' | 'appearance';

interface TabConfig {
    id: SettingsTab;
    label: string;
    icon: React.ElementType;
}

const tabs: TabConfig[] = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'security', label: 'Security', icon: Shield },
    { id: 'billing', label: 'Billing', icon: CreditCard },
    { id: 'company', label: 'Company', icon: Building2 },
    { id: 'appearance', label: 'Appearance', icon: Palette }
];

export default function SettingsPage() {
    const [activeTab, setActiveTab] = useState<SettingsTab>('profile');
    const [saved, setSaved] = useState(false);

    const handleSave = () => {
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
    };

    const renderTabContent = () => {
        switch (activeTab) {
            case 'profile':
                return (
                    <div className="space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle>Personal Information</CardTitle>
                                <CardDescription>Update your personal details</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="flex items-center gap-4">
                                    <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary to-indigo-600 flex items-center justify-center text-white text-2xl font-bold">
                                        JS
                                    </div>
                                    <div>
                                        <Button variant="outline" size="sm">
                                            Change Photo
                                        </Button>
                                        <p className="text-sm text-gray-500 mt-1">
                                            JPG, GIF or PNG. Max size 2MB
                                        </p>
                                    </div>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            First Name
                                        </label>
                                        <Input defaultValue="John" />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Last Name
                                        </label>
                                        <Input defaultValue="Smith" />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Email
                                        </label>
                                        <Input type="email" defaultValue="john.smith@company.com" />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Phone
                                        </label>
                                        <Input type="tel" defaultValue="(555) 123-4567" />
                                    </div>
                                    <div className="md:col-span-2">
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Job Title
                                        </label>
                                        <Input defaultValue="Operations Manager" />
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                );

            case 'notifications':
                return (
                    <div className="space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle>Email Notifications</CardTitle>
                                <CardDescription>Configure what emails you receive</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {[
                                    { label: 'New quote requests', description: 'Receive email when a new quote is requested', enabled: true },
                                    { label: 'Shipment updates', description: 'Get notified about shipment status changes', enabled: true },
                                    { label: 'Payment received', description: 'Email confirmation when payment is received', enabled: true },
                                    { label: 'Weekly reports', description: 'Receive weekly performance summary', enabled: false },
                                    { label: 'Marketing updates', description: 'News about new features and promotions', enabled: false }
                                ].map((item) => (
                                    <div key={item.label} className="flex items-center justify-between p-3 border border-gray-100 rounded-lg">
                                        <div>
                                            <p className="font-medium text-gray-900">{item.label}</p>
                                            <p className="text-sm text-gray-500">{item.description}</p>
                                        </div>
                                        <label className="relative inline-flex items-center cursor-pointer">
                                            <input
                                                type="checkbox"
                                                defaultChecked={item.enabled}
                                                className="sr-only peer"
                                            />
                                            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                                        </label>
                                    </div>
                                ))}
                            </CardContent>
                        </Card>
                    </div>
                );

            case 'security':
                return (
                    <div className="space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle>Password</CardTitle>
                                <CardDescription>Update your password</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Current Password
                                    </label>
                                    <Input type="password" placeholder="Enter current password" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        New Password
                                    </label>
                                    <Input type="password" placeholder="Enter new password" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Confirm New Password
                                    </label>
                                    <Input type="password" placeholder="Confirm new password" />
                                </div>
                                <Button className="gap-2">
                                    <Key className="h-4 w-4" />
                                    Update Password
                                </Button>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Two-Factor Authentication</CardTitle>
                                <CardDescription>Add an extra layer of security</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                                    <div className="flex items-center gap-3">
                                        <Smartphone className="h-8 w-8 text-gray-400" />
                                        <div>
                                            <p className="font-medium text-gray-900">Authenticator App</p>
                                            <p className="text-sm text-gray-500">Use an authenticator app for 2FA</p>
                                        </div>
                                    </div>
                                    <Button variant="outline">Enable</Button>
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Active Sessions</CardTitle>
                                <CardDescription>Manage your active sessions</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="flex items-center justify-between p-3 border border-gray-100 rounded-lg">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                                            <Globe className="h-5 w-5 text-green-600" />
                                        </div>
                                        <div>
                                            <p className="font-medium text-gray-900">Chrome on Windows</p>
                                            <p className="text-sm text-gray-500">New York, USA • Current session</p>
                                        </div>
                                    </div>
                                    <span className="text-sm text-green-600">Active</span>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                );

            case 'billing':
                return (
                    <div className="space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle>Current Plan</CardTitle>
                                <CardDescription>Your subscription details</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="flex items-center justify-between p-4 bg-primary/5 border border-primary/20 rounded-lg">
                                    <div>
                                        <p className="font-semibold text-lg text-gray-900">Professional Plan</p>
                                        <p className="text-gray-600">$299/month • Up to 50 users</p>
                                    </div>
                                    <Button>Upgrade Plan</Button>
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Payment Method</CardTitle>
                                <CardDescription>Manage your payment methods</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="flex items-center justify-between p-3 border border-gray-100 rounded-lg">
                                    <div className="flex items-center gap-3">
                                        <div className="w-12 h-8 bg-blue-600 rounded flex items-center justify-center text-white text-xs font-bold">
                                            VISA
                                        </div>
                                        <div>
                                            <p className="font-medium text-gray-900">•••• •••• •••• 4242</p>
                                            <p className="text-sm text-gray-500">Expires 12/2026</p>
                                        </div>
                                    </div>
                                    <Button variant="outline" size="sm">Edit</Button>
                                </div>
                                <Button variant="outline" className="gap-2">
                                    <CreditCard className="h-4 w-4" />
                                    Add Payment Method
                                </Button>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Billing History</CardTitle>
                                <CardDescription>View your past invoices</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-3">
                                    {[
                                        { date: 'Jan 1, 2025', amount: '$299.00', status: 'Paid' },
                                        { date: 'Dec 1, 2024', amount: '$299.00', status: 'Paid' },
                                        { date: 'Nov 1, 2024', amount: '$299.00', status: 'Paid' }
                                    ].map((invoice, index) => (
                                        <div key={index} className="flex items-center justify-between p-3 border border-gray-100 rounded-lg">
                                            <div>
                                                <p className="font-medium text-gray-900">{invoice.date}</p>
                                                <p className="text-sm text-gray-500">Professional Plan</p>
                                            </div>
                                            <div className="flex items-center gap-4">
                                                <span className="font-medium">{invoice.amount}</span>
                                                <span className="text-sm text-green-600">{invoice.status}</span>
                                                <Button variant="ghost" size="sm">Download</Button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                );

            case 'company':
                return (
                    <div className="space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle>Company Information</CardTitle>
                                <CardDescription>Update your company details</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Company Name
                                    </label>
                                    <Input defaultValue="Acme Logistics" />
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            MC Number
                                        </label>
                                        <Input defaultValue="MC-123456" />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            DOT Number
                                        </label>
                                        <Input defaultValue="DOT-7891011" />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Address
                                    </label>
                                    <Input defaultValue="123 Logistics Way, Suite 100" />
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            City
                                        </label>
                                        <Input defaultValue="Los Angeles" />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            State
                                        </label>
                                        <Input defaultValue="CA" />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            ZIP Code
                                        </label>
                                        <Input defaultValue="90001" />
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                );

            case 'appearance':
                return (
                    <div className="space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle>Theme</CardTitle>
                                <CardDescription>Choose your preferred theme</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="grid grid-cols-3 gap-4">
                                    {[
                                        { id: 'light', label: 'Light', active: true },
                                        { id: 'dark', label: 'Dark', active: false },
                                        { id: 'system', label: 'System', active: false }
                                    ].map((theme) => (
                                        <button
                                            key={theme.id}
                                            className={`p-4 border-2 rounded-lg text-center transition-colors ${
                                                theme.active
                                                    ? 'border-primary bg-primary/5'
                                                    : 'border-gray-200 hover:border-gray-300'
                                            }`}
                                        >
                                            <div className={`w-12 h-8 mx-auto rounded mb-2 ${
                                                theme.id === 'light' ? 'bg-white border border-gray-200' :
                                                theme.id === 'dark' ? 'bg-gray-800' : 'bg-gradient-to-r from-white to-gray-800'
                                            }`}></div>
                                            <p className="font-medium text-sm">{theme.label}</p>
                                        </button>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Brand Colors</CardTitle>
                                <CardDescription>Customize your dashboard colors</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="flex items-center gap-4">
                                    {['#4F46E5', '#059669', '#DC2626', '#7C3AED', '#0891B2', '#EA580C'].map((color) => (
                                        <button
                                            key={color}
                                            className="w-10 h-10 rounded-full border-2 border-white shadow-md hover:scale-110 transition-transform"
                                            style={{ backgroundColor: color }}
                                        ></button>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                );
        }
    };

    return (
        <div className="space-y-6">
            {/* Page Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
                    <p className="text-gray-500 mt-1">Manage your account and preferences</p>
                </div>
                <Button onClick={handleSave} className="gap-2">
                    {saved ? (
                        <>
                            <Check className="h-4 w-4" />
                            Saved!
                        </>
                    ) : (
                        <>
                            <Save className="h-4 w-4" />
                            Save Changes
                        </>
                    )}
                </Button>
            </div>

            {/* Settings Layout */}
            <div className="flex flex-col lg:flex-row gap-6">
                {/* Sidebar */}
                <Card className="lg:w-64 shrink-0">
                    <CardContent className="p-4">
                        <nav className="space-y-1">
                            {tabs.map((tab) => {
                                const Icon = tab.icon;
                                return (
                                    <button
                                        key={tab.id}
                                        onClick={() => setActiveTab(tab.id)}
                                        className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                                            activeTab === tab.id
                                                ? 'bg-primary text-white'
                                                : 'text-gray-600 hover:bg-gray-100'
                                        }`}
                                    >
                                        <Icon className="h-4 w-4" />
                                        {tab.label}
                                    </button>
                                );
                            })}
                        </nav>
                    </CardContent>
                </Card>

                {/* Content */}
                <div className="flex-1">{renderTabContent()}</div>
            </div>
        </div>
    );
}
