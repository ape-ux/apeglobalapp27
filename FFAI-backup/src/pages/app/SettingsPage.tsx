import { useState, useEffect, useRef } from 'react';
import { Save, Key, Eye, EyeOff, Check, Upload, User as UserIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { xano } from '@/lib/xano';

export default function SettingsPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [llmApiKey, setLlmApiKey] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploadingPicture, setIsUploadingPicture] = useState(false);
  const { user, refreshUser } = useAuth();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setEmail(user.email || '');
      setLlmApiKey(user.llm_api_key || '');
    }
  }, [user]);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      console.log('Saving profile:', { name, email, llm_api_key: llmApiKey });

      await xano.updateProfile({
        name,
        email,
        llm_api_key: llmApiKey,
      });

      await refreshUser();

      console.log('Profile saved successfully');

      toast({
        title: 'Profile updated',
        description: 'Your profile has been saved successfully.',
      });
    } catch (error: any) {
      console.error('Save profile error:', error);
      toast({
        title: 'Error',
        description: error.message || 'Failed to save profile.',
        variant: 'destructive',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleProfilePictureChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {
      console.log('No file selected');
      return;
    }

    console.log('File selected:', {
      name: file.name,
      type: file.type,
      size: file.size
    });

    // Validate file type
    if (!file.type.startsWith('image/')) {
      console.error('Invalid file type:', file.type);
      toast({
        title: 'Invalid file type',
        description: 'Please select an image file.',
        variant: 'destructive',
      });
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      console.error('File too large:', file.size);
      toast({
        title: 'File too large',
        description: 'Please select an image smaller than 5MB.',
        variant: 'destructive',
      });
      return;
    }

    setIsUploadingPicture(true);
    try {
      console.log('Starting upload...');
      const result = await xano.uploadProfilePicture(file);
      console.log('Upload successful:', result);

      await refreshUser();
      console.log('User refreshed');

      toast({
        title: 'Profile picture updated',
        description: 'Your profile picture has been uploaded successfully.',
      });
    } catch (error: any) {
      console.error('Upload error:', error);
      toast({
        title: 'Upload failed',
        description: error.message || 'Failed to upload profile picture.',
        variant: 'destructive',
      });
    } finally {
      setIsUploadingPicture(false);
    }
  };

  return (
    <div className="p-6">
      <div className="mx-auto max-w-2xl">
        <h1 className="mb-6 font-display text-2xl font-bold">Settings</h1>

        {/* Profile Section */}
        <div className="glass-card mb-6 p-6">
          <h2 className="mb-4 font-display text-lg font-semibold">Profile</h2>

          {/* Profile Picture */}
          <div className="mb-6 flex items-center gap-4">
            <div className="relative">
              {user?.profile_picture?.url ? (
                <img
                  src={user.profile_picture.url}
                  alt={user.name}
                  className="h-20 w-20 rounded-full object-cover ring-2 ring-primary/20"
                />
              ) : (
                <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary/10 ring-2 ring-primary/20">
                  <UserIcon className="h-10 w-10 text-primary" />
                </div>
              )}
              {isUploadingPicture && (
                <div className="absolute inset-0 flex items-center justify-center rounded-full bg-black/50">
                  <div className="h-6 w-6 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                </div>
              )}
            </div>
            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleProfilePictureChange}
                className="hidden"
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploadingPicture}
              >
                <Upload className="mr-2 h-4 w-4" />
                {user?.profile_picture?.url ? 'Change Picture' : 'Upload Picture'}
              </Button>
              <p className="mt-1 text-xs text-muted-foreground">
                Max size: 5MB. Formats: JPG, PNG, GIF
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Name</Label>
              <Input
                id="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your@email.com"
              />
            </div>

            {/* Read-only fields from database schema */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-muted-foreground">User ID</Label>
                <p className="mt-1 text-sm text-foreground">{user?.id || '-'}</p>
              </div>
              <div>
                <Label className="text-muted-foreground">Created At</Label>
                <p className="mt-1 text-sm text-foreground">
                  {user?.created_at ? new Date(user.created_at * 1000).toLocaleDateString() : '-'}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-muted-foreground">Account ID</Label>
                <p className="mt-1 text-sm text-foreground">{user?.account_id || 22}</p>
              </div>
              <div>
                <Label className="text-muted-foreground">Role</Label>
                <p className="mt-1 text-sm text-foreground capitalize">{user?.role || 'member'}</p>
              </div>
            </div>

            <Button onClick={handleSave} disabled={isSaving} className="w-full sm:w-auto">
              {isSaving ? (
                <>
                  <Check className="mr-2 h-4 w-4" />
                  Saved
                </>
              ) : (
                <>
                  <Save className="mr-2 h-4 w-4" />
                  Save Profile
                </>
              )}
            </Button>
          </div>
        </div>

        {/* LLM API Key Section */}
        <div className="glass-card p-6">
          <h2 className="mb-4 font-display text-lg font-semibold flex items-center gap-2">
            <Key className="h-5 w-5 text-primary" />
            LLM API Configuration
          </h2>
          <p className="mb-4 text-sm text-muted-foreground">
            Enter your LLM API key to enable AI-powered features. This key will be stored locally and used for chat interactions.
          </p>
          
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="llmApiKey">API Key</Label>
              <div className="relative">
                <Input
                  id="llmApiKey"
                  type={showKey ? 'text' : 'password'}
                  value={llmApiKey}
                  onChange={(e) => setLlmApiKey(e.target.value)}
                  placeholder="Enter your LLM API key..."
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowKey(!showKey)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <Button onClick={handleSave} disabled={isSaving} className="w-full sm:w-auto">
              {isSaving ? (
                <>
                  <Check className="mr-2 h-4 w-4" />
                  Saved
                </>
              ) : (
                <>
                  <Save className="mr-2 h-4 w-4" />
                  Save API Key
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
