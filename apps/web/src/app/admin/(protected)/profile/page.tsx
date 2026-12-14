'use client';

import { useEffect, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { FormField, Input, Textarea } from '@/components/ui/form-field';
import { Skeleton } from '@/components/ui/skeleton';
import { AdminApiError, adminRequest } from '@/lib/admin-api';

interface SocialLink {
  id: string;
  platform: string;
  label: string;
  url: string;
  icon: string | null;
  displayOrder: number;
  isVisible: boolean;
}

interface AdminProfile {
  id: string;
  fullName: string;
  headline: string;
  shortBio: string;
  bio: string;
  location: string | null;
  email: string | null;
  phone: string | null;
  avatarUrl: string | null;
  availabilityStatus: string | null;
  isPublic: boolean;
  socialLinks: SocialLink[];
}

export default function AdminProfilePage() {
  const [profile, setProfile] = useState<AdminProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // New social link form
  const [platform, setPlatform] = useState('');
  const [label, setLabel] = useState('');
  const [url, setUrl] = useState('');
  const [displayOrder, setDisplayOrder] = useState(0);

  const loadProfile = async () => {
    try {
      const data = await adminRequest<AdminProfile>('/admin/profile');
      setProfile(data);
    } catch (err) {
      setMessage({
        type: 'error',
        text: err instanceof AdminApiError ? err.message : 'Failed to load profile',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadProfile();
  }, []);

  const handleSaveProfile = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!profile) return;
    setSaving(true);
    setMessage(null);

    try {
      const updated = await adminRequest<AdminProfile>('/admin/profile', {
        method: 'PUT',
        body: JSON.stringify({
          fullName: profile.fullName,
          headline: profile.headline,
          shortBio: profile.shortBio,
          bio: profile.bio,
          location: profile.location || null,
          email: profile.email || null,
          phone: profile.phone || null,
          avatarUrl: profile.avatarUrl || null,
          availabilityStatus: profile.availabilityStatus || null,
          isPublic: profile.isPublic,
        }),
      });
      setProfile(updated);
      setMessage({ type: 'success', text: 'Profile updated successfully.' });
    } catch (err) {
      setMessage({
        type: 'error',
        text: err instanceof AdminApiError ? err.message : 'Failed to update profile',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleAddSocialLink = async (event: React.FormEvent) => {
    event.preventDefault();
    setMessage(null);
    try {
      await adminRequest('/admin/social-links', {
        method: 'POST',
        body: JSON.stringify({
          platform,
          label,
          url,
          displayOrder: Number(displayOrder) || 0,
          isVisible: true,
        }),
      });
      setPlatform('');
      setLabel('');
      setUrl('');
      setDisplayOrder(0);
      await loadProfile();
      setMessage({ type: 'success', text: 'Social link added.' });
    } catch (err) {
      setMessage({
        type: 'error',
        text: err instanceof AdminApiError ? err.message : 'Failed to add social link',
      });
    }
  };

  const handleToggleSocialVisibility = async (link: SocialLink) => {
    setMessage(null);
    try {
      await adminRequest(`/admin/social-links/${link.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ isVisible: !link.isVisible }),
      });
      await loadProfile();
    } catch (err) {
      setMessage({
        type: 'error',
        text: err instanceof AdminApiError ? err.message : 'Failed to update social link',
      });
    }
  };

  const handleDeleteSocialLink = async (id: string) => {
    setMessage(null);
    try {
      await adminRequest(`/admin/social-links/${id}`, { method: 'DELETE' });
      await loadProfile();
      setMessage({ type: 'success', text: 'Social link removed.' });
    } catch (err) {
      setMessage({
        type: 'error',
        text: err instanceof AdminApiError ? err.message : 'Failed to delete social link',
      });
    }
  };

  if (loading || !profile) {
    return <Skeleton className="h-96 w-full rounded-2xl" />;
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Profile &amp; Social Links</h1>
        <p className="mt-1 text-sm text-muted">
          Control your public introduction, availability, and external profile links.
        </p>
      </div>

      {message ? (
        <div
          role="status"
          className={`rounded-xl border px-4 py-3 text-sm ${
            message.type === 'success'
              ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300'
              : 'border-red-300 bg-red-50 text-red-700 dark:border-red-900 dark:bg-red-950/60 dark:text-red-300'
          }`}
        >
          {message.text}
        </div>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>Developer Profile</CardTitle>
          <CardDescription>Displayed on the Home and About pages when public.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label="Full Name" htmlFor="prof-name" required>
                <Input
                  id="prof-name"
                  required
                  value={profile.fullName}
                  onChange={(e) => setProfile({ ...profile, fullName: e.target.value })}
                />
              </FormField>
              <FormField label="Headline" htmlFor="prof-headline" required>
                <Input
                  id="prof-headline"
                  required
                  value={profile.headline}
                  onChange={(e) => setProfile({ ...profile, headline: e.target.value })}
                />
              </FormField>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label="Location" htmlFor="prof-location">
                <Input
                  id="prof-location"
                  value={profile.location ?? ''}
                  onChange={(e) => setProfile({ ...profile, location: e.target.value })}
                />
              </FormField>
              <FormField label="Availability Status" htmlFor="prof-avail">
                <Input
                  id="prof-avail"
                  value={profile.availabilityStatus ?? ''}
                  onChange={(e) => setProfile({ ...profile, availabilityStatus: e.target.value })}
                />
              </FormField>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label="Public Email" htmlFor="prof-email">
                <Input
                  id="prof-email"
                  type="email"
                  value={profile.email ?? ''}
                  onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                />
              </FormField>
              <FormField label="Avatar URL" htmlFor="prof-avatar">
                <Input
                  id="prof-avatar"
                  value={profile.avatarUrl ?? ''}
                  onChange={(e) => setProfile({ ...profile, avatarUrl: e.target.value })}
                />
              </FormField>
            </div>

            <FormField label="Short Bio" htmlFor="prof-short-bio" required>
              <Textarea
                id="prof-short-bio"
                rows={2}
                required
                value={profile.shortBio}
                onChange={(e) => setProfile({ ...profile, shortBio: e.target.value })}
              />
            </FormField>

            <FormField label="Full Biography" htmlFor="prof-bio" required>
              <Textarea
                id="prof-bio"
                rows={5}
                required
                value={profile.bio}
                onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
              />
            </FormField>

            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={profile.isPublic}
                onChange={(e) => setProfile({ ...profile, isPublic: e.target.checked })}
                className="h-4 w-4 rounded border-border"
              />
              <span>Profile is publicly visible</span>
            </label>

            <Button type="submit" variant="primary" disabled={saving}>
              {saving ? 'Saving...' : 'Save Profile'}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Social Links</CardTitle>
          <CardDescription>Add, hide, or remove links shown on your portfolio.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-3">
            {profile.socialLinks.map((link) => (
              <div
                key={link.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-surface-muted/40 p-3.5"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{link.label}</span>
                    <Badge variant="outline">{link.platform}</Badge>
                    <Badge variant={link.isVisible ? 'accent' : 'default'}>
                      {link.isVisible ? 'Visible' : 'Hidden'}
                    </Badge>
                  </div>
                  <p className="mt-1 text-xs text-muted">{link.url}</p>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleToggleSocialVisibility(link)}
                  >
                    {link.isVisible ? 'Hide' : 'Show'}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDeleteSocialLink(link.id)}
                  >
                    Delete
                  </Button>
                </div>
              </div>
            ))}
          </div>

          <form
            onSubmit={handleAddSocialLink}
            className="grid gap-3 border-t border-border pt-5 sm:grid-cols-12"
          >
            <div className="sm:col-span-3">
              <FormField label="Platform" htmlFor="soc-platform" required>
                <Input
                  id="soc-platform"
                  required
                  placeholder="github"
                  value={platform}
                  onChange={(e) => setPlatform(e.target.value)}
                />
              </FormField>
            </div>
            <div className="sm:col-span-3">
              <FormField label="Label" htmlFor="soc-label" required>
                <Input
                  id="soc-label"
                  required
                  placeholder="GitHub"
                  value={label}
                  onChange={(e) => setLabel(e.target.value)}
                />
              </FormField>
            </div>
            <div className="sm:col-span-4">
              <FormField label="URL" htmlFor="soc-url" required>
                <Input
                  id="soc-url"
                  required
                  placeholder="https://github.com/..."
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                />
              </FormField>
            </div>
            <div className="sm:col-span-2">
              <FormField label="Order" htmlFor="soc-order">
                <Input
                  id="soc-order"
                  type="number"
                  min={0}
                  value={displayOrder}
                  onChange={(e) => setDisplayOrder(Number(e.target.value))}
                />
              </FormField>
            </div>
            <div className="sm:col-span-12">
              <Button type="submit" variant="secondary" size="sm">
                Add Social Link
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
