import { useState, useEffect, useRef } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useTenant } from '../contexts/TenantContext';
import { useGoogleAuth } from '../hooks/useGoogleAuth';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Checkbox } from '../components/ui/checkbox';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '../components/ui/card';
import { Truck } from 'lucide-react';

const registerSchema = z.object({
    companyName: z.string().min(2, { message: "Company name is required" }),
    fullName: z.string().min(2, { message: "Full name is required" }),
    email: z.string().email({ message: "Invalid email address" }),
    password: z.string().min(6, { message: "Password must be at least 6 characters" }),
    confirmPassword: z.string(),
    terms: z.boolean().refine((val) => val === true, {
        message: "You must accept the terms and conditions",
    }),
}).refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
});

type RegisterFormValues = z.infer<typeof registerSchema>;

export default function Register() {
    const [isLoading, setIsLoading] = useState(false);
    const navigate = useNavigate();
    const { login } = useAuth();
    const { tenant } = useTenant();
    const { isGoogleLoaded, error: googleError, clientId, authenticateWithGoogle } = useGoogleAuth();
    const googleButtonRef = useRef<HTMLDivElement>(null);

    const { register, handleSubmit, control, formState: { errors } } = useForm<RegisterFormValues>({
        resolver: zodResolver(registerSchema),
        defaultValues: {
            companyName: '',
            fullName: '',
            email: '',
            password: '',
            confirmPassword: '',
            terms: false,
        },
    });

    useEffect(() => {
        if (isGoogleLoaded && clientId && googleButtonRef.current && window.google) {
            window.google.accounts.id.initialize({
                client_id: clientId,
                callback: async (response) => {
                    setIsLoading(true);
                    try {
                        const data = await authenticateWithGoogle(response.credential);
                        login({
                            id: data.user?.id || '1',
                            email: data.user?.email || '',
                            name: data.user?.name || '',
                            company: data.user?.company || '',
                            role: data.user?.user_role_v2 || 'admin',
                            status: data.user?.status || 'active',
                            createdAt: data.user?.created_at || new Date().toISOString(),
                            updatedAt: data.user?.updated_at || new Date().toISOString(),
                        }, data.authToken);
                        navigate('/');
                    } catch (error) {
                        console.error('Google authentication error:', error);
                        setIsLoading(false);
                    }
                },
                auto_select: false,
                cancel_on_tap_outside: true,
            });

            window.google.accounts.id.renderButton(googleButtonRef.current, {
                theme: 'outline',
                size: 'large',
                text: 'signup_with',
                width: googleButtonRef.current.offsetWidth,
            });
        }
    }, [isGoogleLoaded, clientId, authenticateWithGoogle, login, navigate]);

    const onSubmit = async (data: RegisterFormValues) => {
        setIsLoading(true);
        // Simulate API call
        setTimeout(() => {
            login({
                id: '1',
                email: data.email,
                name: data.fullName,
                company: data.companyName,
                role: 'admin',
                status: 'active',
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
            }, 'fake-token');
            setIsLoading(false);
            navigate('/');
        }, 1000);
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4 py-8">
            <Card className="w-full max-w-md">
                <CardHeader className="space-y-1 text-center">
                    <div className="flex justify-center mb-4">
                        <div className="bg-primary/10 p-3 rounded-full">
                            <Truck className="h-8 w-8 text-primary" />
                        </div>
                    </div>
                    <CardTitle className="text-2xl font-bold text-primary">Create an account</CardTitle>
                    <CardDescription>
                        Enter your details to get started with {tenant?.name || 'FreightFlow Pro'}
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {googleError && (
                        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md">
                            <p className="text-sm text-red-600">{googleError}</p>
                        </div>
                    )}

                    <div className="space-y-4 mb-6">
                        <div ref={googleButtonRef} className="w-full" />
                        {!isGoogleLoaded && !googleError && (
                            <div className="text-center text-sm text-gray-500">
                                Loading Google Sign-In...
                            </div>
                        )}
                    </div>

                    <div className="relative mb-6">
                        <div className="absolute inset-0 flex items-center">
                            <div className="w-full border-t border-gray-300" />
                        </div>
                        <div className="relative flex justify-center text-sm">
                            <span className="px-2 bg-white text-gray-500">Or continue with email</span>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="companyName">Company Name</Label>
                            <Input
                                id="companyName"
                                placeholder="Acme Logistics"
                                {...register('companyName')}
                            />
                            {errors.companyName && <p className="text-sm text-red-500">{errors.companyName.message}</p>}
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="fullName">Full Name</Label>
                            <Input
                                id="fullName"
                                placeholder="John Doe"
                                {...register('fullName')}
                            />
                            {errors.fullName && <p className="text-sm text-red-500">{errors.fullName.message}</p>}
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="email">Email</Label>
                            <Input
                                id="email"
                                type="email"
                                placeholder="name@example.com"
                                {...register('email')}
                            />
                            {errors.email && <p className="text-sm text-red-500">{errors.email.message}</p>}
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="password">Password</Label>
                            <Input
                                id="password"
                                type="password"
                                {...register('password')}
                            />
                            {errors.password && <p className="text-sm text-red-500">{errors.password.message}</p>}
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="confirmPassword">Confirm Password</Label>
                            <Input
                                id="confirmPassword"
                                type="password"
                                {...register('confirmPassword')}
                            />
                            {errors.confirmPassword && <p className="text-sm text-red-500">{errors.confirmPassword.message}</p>}
                        </div>
                        <div className="flex items-start space-x-2">
                            <Controller
                                name="terms"
                                control={control}
                                render={({ field }) => (
                                    <Checkbox
                                        id="terms"
                                        checked={field.value}
                                        onCheckedChange={field.onChange}
                                        className="mt-1"
                                    />
                                )}
                            />
                            <div className="grid gap-1.5 leading-none">
                                <Label htmlFor="terms" className="text-sm font-normal leading-snug text-gray-500">
                                    I agree to the <Link to="/terms" className="text-primary hover:underline">Terms of Service</Link> and <Link to="/privacy" className="text-primary hover:underline">Privacy Policy</Link>.
                                </Label>
                                {errors.terms && <p className="text-sm text-red-500">{errors.terms.message}</p>}
                            </div>
                        </div>
                        <Button type="submit" className="w-full" disabled={isLoading}>
                            {isLoading ? "Creating account..." : "Create account"}
                        </Button>
                    </form>
                </CardContent>
                <CardFooter className="flex justify-center">
                    <div className="text-sm text-gray-500">
                        Already have an account?{" "}
                        <Link to="/login" className="text-primary hover:underline font-medium">
                            Sign in
                        </Link>
                    </div>
                </CardFooter>
            </Card>
        </div>
    );
}
