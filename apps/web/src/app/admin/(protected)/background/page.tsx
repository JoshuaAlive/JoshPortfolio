'use client';

import { useCallback, useEffect, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { FormField, Input, Textarea } from '@/components/ui/form-field';
import { AdminApiError, adminRequest } from '@/lib/admin-api';

type TabKey = 'experience' | 'education' | 'certifications' | 'recommendations';

interface ExperienceItem {
  id: string;
  company: string;
  role: string;
  location: string | null;
  employmentType: string | null;
  startDate: string;
  endDate: string | null;
  isCurrent: boolean;
  description: string | null;
  responsibilities: string[];
  achievements: string[];
  displayOrder: number;
  isVisible: boolean;
}

interface EducationItem {
  id: string;
  institution: string;
  qualification: string;
  fieldOfStudy: string | null;
  location: string | null;
  startDate: string;
  endDate: string | null;
  isCurrent: boolean;
  grade: string | null;
  description: string | null;
  displayOrder: number;
  isVisible: boolean;
}

interface CertificationItem {
  id: string;
  name: string;
  issuer: string;
  issueDate: string;
  expiryDate: string | null;
  credentialId: string | null;
  credentialUrl: string | null;
  fileUrl: string | null;
  displayOrder: number;
  isVisible: boolean;
}

interface RecommendationItem {
  id: string;
  authorName: string;
  authorRole: string | null;
  company: string | null;
  relationship: string | null;
  content: string;
  authorUrl: string | null;
  fileUrl: string | null;
  displayOrder: number;
  isVisible: boolean;
}

function toDateInput(value: string | null): string {
  if (!value) return '';
  return value.slice(0, 10);
}

export default function AdminBackgroundPage() {
  const [tab, setTab] = useState<TabKey>('experience');
  const [experiences, setExperiences] = useState<ExperienceItem[]>([]);
  const [educations, setEducations] = useState<EducationItem[]>([]);
  const [certifications, setCertifications] = useState<CertificationItem[]>([]);
  const [recommendations, setRecommendations] = useState<RecommendationItem[]>([]);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Experience form state
  const [expEditId, setExpEditId] = useState<string | null>(null);
  const [expCompany, setExpCompany] = useState('');
  const [expRole, setExpRole] = useState('');
  const [expLocation, setExpLocation] = useState('');
  const [expType, setExpType] = useState('Full-time');
  const [expStart, setExpStart] = useState('');
  const [expEnd, setExpEnd] = useState('');
  const [expCurrent, setExpCurrent] = useState(false);
  const [expDesc, setExpDesc] = useState('');
  const [expResp, setExpResp] = useState('');
  const [expAch, setExpAch] = useState('');
  const [expOrder, setExpOrder] = useState(0);
  const [expVisible, setExpVisible] = useState(true);

  // Education form state
  const [eduEditId, setEduEditId] = useState<string | null>(null);
  const [eduInst, setEduInst] = useState('');
  const [eduQual, setEduQual] = useState('');
  const [eduField, setEduField] = useState('');
  const [eduStart, setEduStart] = useState('');
  const [eduEnd, setEduEnd] = useState('');
  const [eduCurrent, setEduCurrent] = useState(false);
  const [eduGrade, setEduGrade] = useState('');
  const [eduOrder, setEduOrder] = useState(0);
  const [eduVisible, setEduVisible] = useState(true);

  // Certification form state
  const [certEditId, setCertEditId] = useState<string | null>(null);
  const [certName, setCertName] = useState('');
  const [certIssuer, setCertIssuer] = useState('');
  const [certIssueDate, setCertIssueDate] = useState('');
  const [certCredId, setCertCredId] = useState('');
  const [certCredUrl, setCertCredUrl] = useState('');
  const [certFileUrl, setCertFileUrl] = useState('');
  const [certUploading, setCertUploading] = useState(false);
  const [certOrder, setCertOrder] = useState(0);
  const [certVisible, setCertVisible] = useState(true);

  // Recommendation form state
  const [recEditId, setRecEditId] = useState<string | null>(null);
  const [recAuthorName, setRecAuthorName] = useState('');
  const [recAuthorRole, setRecAuthorRole] = useState('');
  const [recCompany, setRecCompany] = useState('');
  const [recRelationship, setRecRelationship] = useState('');
  const [recContent, setRecContent] = useState('');
  const [recAuthorUrl, setRecAuthorUrl] = useState('');
  const [recFileUrl, setRecFileUrl] = useState('');
  const [recUploading, setRecUploading] = useState(false);
  const [recOrder, setRecOrder] = useState(0);
  const [recVisible, setRecVisible] = useState(true);

  const loadAll = useCallback(async () => {
    try {
      const [exp, edu, cert, rec] = await Promise.all([
        adminRequest<ExperienceItem[]>('/admin/experience'),
        adminRequest<EducationItem[]>('/admin/education'),
        adminRequest<CertificationItem[]>('/admin/certifications'),
        adminRequest<RecommendationItem[]>('/admin/recommendations'),
      ]);
      setExperiences(exp);
      setEducations(edu);
      setCertifications(cert);
      setRecommendations(rec);
    } catch (err) {
      setMessage({
        type: 'error',
        text: err instanceof AdminApiError ? err.message : 'Failed to load background records',
      });
    }
  }, []);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const resetExpForm = () => {
    setExpEditId(null);
    setExpCompany('');
    setExpRole('');
    setExpLocation('');
    setExpType('Full-time');
    setExpStart('');
    setExpEnd('');
    setExpCurrent(false);
    setExpDesc('');
    setExpResp('');
    setExpAch('');
    setExpOrder(0);
    setExpVisible(true);
  };

  const resetEduForm = () => {
    setEduEditId(null);
    setEduInst('');
    setEduQual('');
    setEduField('');
    setEduStart('');
    setEduEnd('');
    setEduCurrent(false);
    setEduGrade('');
    setEduOrder(0);
    setEduVisible(true);
  };

  const resetCertForm = () => {
    setCertEditId(null);
    setCertName('');
    setCertIssuer('');
    setCertIssueDate('');
    setCertCredId('');
    setCertCredUrl('');
    setCertFileUrl('');
    setCertOrder(0);
    setCertVisible(true);
  };

  const resetRecForm = () => {
    setRecEditId(null);
    setRecAuthorName('');
    setRecAuthorRole('');
    setRecCompany('');
    setRecRelationship('');
    setRecContent('');
    setRecAuthorUrl('');
    setRecFileUrl('');
    setRecOrder(0);
    setRecVisible(true);
  };

  const handleSaveExperience = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    const payload = {
      company: expCompany,
      role: expRole,
      location: expLocation || null,
      employmentType: expType || null,
      startDate: expStart,
      endDate: expCurrent || !expEnd ? null : expEnd,
      isCurrent: expCurrent,
      description: expDesc || null,
      responsibilities: expResp.split('\n').map((s) => s.trim()).filter(Boolean),
      achievements: expAch.split('\n').map((s) => s.trim()).filter(Boolean),
      displayOrder: Number(expOrder) || 0,
      isVisible: expVisible,
    };

    try {
      if (expEditId) {
        await adminRequest(`/admin/experience/${expEditId}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
      } else {
        await adminRequest('/admin/experience', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
      }
      resetExpForm();
      await loadAll();
      setMessage({ type: 'success', text: 'Experience saved.' });
    } catch (err) {
      setMessage({
        type: 'error',
        text: err instanceof AdminApiError ? err.message : 'Failed to save experience',
      });
    }
  };

  const handleSaveEducation = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    const payload = {
      institution: eduInst,
      qualification: eduQual,
      fieldOfStudy: eduField || null,
      startDate: eduStart,
      endDate: eduCurrent || !eduEnd ? null : eduEnd,
      isCurrent: eduCurrent,
      grade: eduGrade || null,
      displayOrder: Number(eduOrder) || 0,
      isVisible: eduVisible,
    };

    try {
      if (eduEditId) {
        await adminRequest(`/admin/education/${eduEditId}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
      } else {
        await adminRequest('/admin/education', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
      }
      resetEduForm();
      await loadAll();
      setMessage({ type: 'success', text: 'Education saved.' });
    } catch (err) {
      setMessage({
        type: 'error',
        text: err instanceof AdminApiError ? err.message : 'Failed to save education',
      });
    }
  };

  const handleSaveCertification = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    const payload = {
      name: certName,
      issuer: certIssuer,
      issueDate: certIssueDate,
      credentialId: certCredId || null,
      credentialUrl: certCredUrl || null,
      fileUrl: certFileUrl || null,
      displayOrder: Number(certOrder) || 0,
      isVisible: certVisible,
    };

    try {
      if (certEditId) {
        await adminRequest(`/admin/certifications/${certEditId}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
      } else {
        await adminRequest('/admin/certifications', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
      }
      resetCertForm();
      await loadAll();
      setMessage({ type: 'success', text: 'Certification saved.' });
    } catch (err) {
      setMessage({
        type: 'error',
        text: err instanceof AdminApiError ? err.message : 'Failed to save certification',
      });
    }
  };

  const handleCertificateUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setCertUploading(true);
    setMessage(null);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const uploaded = await adminRequest<{ url: string }>('/admin/certifications/upload', {
        method: 'POST',
        body: formData,
      });
      setCertFileUrl(uploaded.url);
      setMessage({ type: 'success', text: 'Certificate file uploaded. Click Save/Add to attach it.' });
    } catch (err) {
      setMessage({
        type: 'error',
        text: err instanceof AdminApiError ? err.message : 'Failed to upload certificate file',
      });
    } finally {
      setCertUploading(false);
      event.target.value = '';
    }
  };

  const handleRecommendationUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setRecUploading(true);
    setMessage(null);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const uploaded = await adminRequest<{ url: string }>('/admin/recommendations/upload', {
        method: 'POST',
        body: formData,
      });
      setRecFileUrl(uploaded.url);
      if (recEditId) {
        await adminRequest(`/admin/recommendations/${recEditId}`, {
          method: 'PUT',
          body: JSON.stringify({
            authorName: recAuthorName,
            authorRole: recAuthorRole || null,
            company: recCompany || null,
            relationship: recRelationship || null,
            content: recContent || null,
            authorUrl: recAuthorUrl || null,
            fileUrl: uploaded.url,
            displayOrder: Number(recOrder) || 0,
            isVisible: recVisible,
          }),
        });
        await loadAll();
        setMessage({ type: 'success', text: 'Recommendation letter uploaded and saved!' });
      } else {
        setMessage({
          type: 'success',
          text: 'Recommendation letter uploaded. Click Add Recommendation to save.',
        });
      }
    } catch (err) {
      setMessage({
        type: 'error',
        text: err instanceof AdminApiError ? err.message : 'Failed to upload recommendation file',
      });
    } finally {
      setRecUploading(false);
      event.target.value = '';
    }
  };

  const handleSaveRecommendation = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    const payload = {
      authorName: recAuthorName,
      authorRole: recAuthorRole || null,
      company: recCompany || null,
      relationship: recRelationship || null,
      content: recContent,
      authorUrl: recAuthorUrl || null,
      fileUrl: recFileUrl || null,
      displayOrder: Number(recOrder) || 0,
      isVisible: recVisible,
    };

    try {
      if (recEditId) {
        await adminRequest(`/admin/recommendations/${recEditId}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
      } else {
        await adminRequest('/admin/recommendations', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
      }
      resetRecForm();
      await loadAll();
      setMessage({ type: 'success', text: 'Recommendation saved.' });
    } catch (err) {
      setMessage({
        type: 'error',
        text: err instanceof AdminApiError ? err.message : 'Failed to save recommendation',
      });
    }
  };

  const handleDelete = async (endpoint: string) => {
    setMessage(null);
    try {
      await adminRequest(endpoint, { method: 'DELETE' });
      await loadAll();
      setMessage({ type: 'success', text: 'Record deleted.' });
    } catch (err) {
      setMessage({
        type: 'error',
        text: err instanceof AdminApiError ? err.message : 'Failed to delete record',
      });
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          Experience, Education &amp; Certifications
        </h1>
        <p className="mt-1 text-sm text-muted">
          Manage your professional timeline, academic background, and credentials.
        </p>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-border pb-3">
        {(
          [
            ['experience', `Experience (${experiences.length})`],
            ['education', `Education (${educations.length})`],
            ['certifications', `Certifications (${certifications.length})`],
            ['recommendations', `Recommendations (${recommendations.length})`],
          ] as const
        ).map(([key, label]) => (
          <Button
            key={key}
            variant={tab === key ? 'primary' : 'outline'}
            size="sm"
            onClick={() => setTab(key)}
          >
            {label}
          </Button>
        ))}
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

      {tab === 'experience' ? (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>{expEditId ? 'Edit Experience' : 'Add Experience'}</CardTitle>
              <CardDescription>Roles, dates, responsibilities, and achievements.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSaveExperience} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <FormField label="Company" htmlFor="exp-company" required>
                    <Input
                      id="exp-company"
                      required
                      value={expCompany}
                      onChange={(e) => setExpCompany(e.target.value)}
                    />
                  </FormField>
                  <FormField label="Role" htmlFor="exp-role" required>
                    <Input
                      id="exp-role"
                      required
                      value={expRole}
                      onChange={(e) => setExpRole(e.target.value)}
                    />
                  </FormField>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <FormField label="Location" htmlFor="exp-loc">
                    <Input
                      id="exp-loc"
                      value={expLocation}
                      onChange={(e) => setExpLocation(e.target.value)}
                    />
                  </FormField>
                  <FormField label="Employment Type" htmlFor="exp-type">
                    <Input
                      id="exp-type"
                      value={expType}
                      onChange={(e) => setExpType(e.target.value)}
                    />
                  </FormField>
                  <FormField label="Display Order" htmlFor="exp-order">
                    <Input
                      id="exp-order"
                      type="number"
                      min={0}
                      value={expOrder}
                      onChange={(e) => setExpOrder(Number(e.target.value))}
                    />
                  </FormField>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <FormField label="Start Date" htmlFor="exp-start" required>
                    <Input
                      id="exp-start"
                      type="date"
                      required
                      value={expStart}
                      onChange={(e) => setExpStart(e.target.value)}
                    />
                  </FormField>
                  <FormField label="End Date" htmlFor="exp-end">
                    <Input
                      id="exp-end"
                      type="date"
                      disabled={expCurrent}
                      value={expCurrent ? '' : expEnd}
                      onChange={(e) => setExpEnd(e.target.value)}
                    />
                  </FormField>
                </div>

                <div className="flex flex-wrap gap-6 text-sm">
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={expCurrent}
                      onChange={(e) => setExpCurrent(e.target.checked)}
                    />
                    <span>Current Role</span>
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={expVisible}
                      onChange={(e) => setExpVisible(e.target.checked)}
                    />
                    <span>Publicly Visible</span>
                  </label>
                </div>

                <FormField label="Description" htmlFor="exp-desc">
                  <Textarea
                    id="exp-desc"
                    rows={2}
                    value={expDesc}
                    onChange={(e) => setExpDesc(e.target.value)}
                  />
                </FormField>

                <div className="grid gap-4 sm:grid-cols-2">
                  <FormField label="Responsibilities (one per line)" htmlFor="exp-resp">
                    <Textarea
                      id="exp-resp"
                      rows={3}
                      value={expResp}
                      onChange={(e) => setExpResp(e.target.value)}
                    />
                  </FormField>
                  <FormField label="Achievements (one per line)" htmlFor="exp-ach">
                    <Textarea
                      id="exp-ach"
                      rows={3}
                      value={expAch}
                      onChange={(e) => setExpAch(e.target.value)}
                    />
                  </FormField>
                </div>

                <div className="flex gap-2">
                  <Button type="submit" variant="primary">
                    {expEditId ? 'Update Experience' : 'Add Experience'}
                  </Button>
                  {expEditId ? (
                    <Button type="button" variant="ghost" onClick={resetExpForm}>
                      Cancel
                    </Button>
                  ) : null}
                </div>
              </form>
            </CardContent>
          </Card>

          <div className="space-y-3">
            {experiences.map((item) => (
              <Card key={item.id}>
                <CardContent className="flex flex-wrap items-center justify-between gap-4 pt-6">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold">
                        {item.role} — {item.company}
                      </span>
                      {item.isCurrent ? <Badge variant="accent">Current</Badge> : null}
                      {!item.isVisible ? <Badge variant="outline">Hidden</Badge> : null}
                    </div>
                    <p className="mt-1 text-xs text-muted">
                      {toDateInput(item.startDate)} to{' '}
                      {item.isCurrent ? 'Present' : toDateInput(item.endDate)}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setExpEditId(item.id);
                        setExpCompany(item.company);
                        setExpRole(item.role);
                        setExpLocation(item.location ?? '');
                        setExpType(item.employmentType ?? '');
                        setExpStart(toDateInput(item.startDate));
                        setExpEnd(toDateInput(item.endDate));
                        setExpCurrent(item.isCurrent);
                        setExpDesc(item.description ?? '');
                        setExpResp(item.responsibilities.join('\n'));
                        setExpAch(item.achievements.join('\n'));
                        setExpOrder(item.displayOrder);
                        setExpVisible(item.isVisible);
                      }}
                    >
                      Edit
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(`/admin/experience/${item.id}`)}
                    >
                      Delete
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      ) : null}

      {tab === 'education' ? (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>{eduEditId ? 'Edit Education' : 'Add Education'}</CardTitle>
              <CardDescription>Institution, qualification, and field of study.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSaveEducation} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <FormField label="Institution" htmlFor="edu-inst" required>
                    <Input
                      id="edu-inst"
                      required
                      value={eduInst}
                      onChange={(e) => setEduInst(e.target.value)}
                    />
                  </FormField>
                  <FormField label="Qualification" htmlFor="edu-qual" required>
                    <Input
                      id="edu-qual"
                      required
                      placeholder="B.Tech"
                      value={eduQual}
                      onChange={(e) => setEduQual(e.target.value)}
                    />
                  </FormField>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <FormField label="Field of Study" htmlFor="edu-field">
                    <Input
                      id="edu-field"
                      value={eduField}
                      onChange={(e) => setEduField(e.target.value)}
                    />
                  </FormField>
                  <FormField label="Grade" htmlFor="edu-grade">
                    <Input
                      id="edu-grade"
                      value={eduGrade}
                      onChange={(e) => setEduGrade(e.target.value)}
                    />
                  </FormField>
                  <FormField label="Display Order" htmlFor="edu-order">
                    <Input
                      id="edu-order"
                      type="number"
                      min={0}
                      value={eduOrder}
                      onChange={(e) => setEduOrder(Number(e.target.value))}
                    />
                  </FormField>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <FormField label="Start Date" htmlFor="edu-start" required>
                    <Input
                      id="edu-start"
                      type="date"
                      required
                      value={eduStart}
                      onChange={(e) => setEduStart(e.target.value)}
                    />
                  </FormField>
                  <FormField label="End Date" htmlFor="edu-end">
                    <Input
                      id="edu-end"
                      type="date"
                      disabled={eduCurrent}
                      value={eduCurrent ? '' : eduEnd}
                      onChange={(e) => setEduEnd(e.target.value)}
                    />
                  </FormField>
                </div>

                <div className="flex flex-wrap gap-6 text-sm">
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={eduCurrent}
                      onChange={(e) => setEduCurrent(e.target.checked)}
                    />
                    <span>Currently Enrolled</span>
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={eduVisible}
                      onChange={(e) => setEduVisible(e.target.checked)}
                    />
                    <span>Publicly Visible</span>
                  </label>
                </div>

                <div className="flex gap-2">
                  <Button type="submit" variant="primary">
                    {eduEditId ? 'Update Education' : 'Add Education'}
                  </Button>
                  {eduEditId ? (
                    <Button type="button" variant="ghost" onClick={resetEduForm}>
                      Cancel
                    </Button>
                  ) : null}
                </div>
              </form>
            </CardContent>
          </Card>

          <div className="space-y-3">
            {educations.map((item) => (
              <Card key={item.id}>
                <CardContent className="flex flex-wrap items-center justify-between gap-4 pt-6">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold">
                        {item.qualification}
                        {item.fieldOfStudy ? ` in ${item.fieldOfStudy}` : ''}
                      </span>
                      {!item.isVisible ? <Badge variant="outline">Hidden</Badge> : null}
                    </div>
                    <p className="mt-1 text-xs text-muted">
                      {item.institution} · {toDateInput(item.startDate)} to{' '}
                      {item.isCurrent ? 'Present' : toDateInput(item.endDate)}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setEduEditId(item.id);
                        setEduInst(item.institution);
                        setEduQual(item.qualification);
                        setEduField(item.fieldOfStudy ?? '');
                        setEduStart(toDateInput(item.startDate));
                        setEduEnd(toDateInput(item.endDate));
                        setEduCurrent(item.isCurrent);
                        setEduGrade(item.grade ?? '');
                        setEduOrder(item.displayOrder);
                        setEduVisible(item.isVisible);
                      }}
                    >
                      Edit
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(`/admin/education/${item.id}`)}
                    >
                      Delete
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      ) : null}

      {tab === 'certifications' ? (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>{certEditId ? 'Edit Certification' : 'Add Certification'}</CardTitle>
              <CardDescription>Issuer, issue date, and verification URL.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSaveCertification} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <FormField label="Certification Name" htmlFor="cert-name" required>
                    <Input
                      id="cert-name"
                      required
                      value={certName}
                      onChange={(e) => setCertName(e.target.value)}
                    />
                  </FormField>
                  <FormField label="Issuer" htmlFor="cert-issuer" required>
                    <Input
                      id="cert-issuer"
                      required
                      value={certIssuer}
                      onChange={(e) => setCertIssuer(e.target.value)}
                    />
                  </FormField>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <FormField label="Issue Date" htmlFor="cert-date" required>
                    <Input
                      id="cert-date"
                      type="date"
                      required
                      value={certIssueDate}
                      onChange={(e) => setCertIssueDate(e.target.value)}
                    />
                  </FormField>
                  <FormField label="Credential ID" htmlFor="cert-id">
                    <Input
                      id="cert-id"
                      value={certCredId}
                      onChange={(e) => setCertCredId(e.target.value)}
                    />
                  </FormField>
                  <FormField label="Display Order" htmlFor="cert-order">
                    <Input
                      id="cert-order"
                      type="number"
                      min={0}
                      value={certOrder}
                      onChange={(e) => setCertOrder(Number(e.target.value))}
                    />
                  </FormField>
                </div>

                <FormField label="Credential URL" htmlFor="cert-url">
                  <Input
                    id="cert-url"
                    type="url"
                    placeholder="https://..."
                    value={certCredUrl}
                    onChange={(e) => setCertCredUrl(e.target.value)}
                  />
                </FormField>

                <FormField
                  label="Upload Certificate File (PDF or Image, max 5 MB)"
                  htmlFor="cert-file"
                  hint={certFileUrl ? `Uploaded: ${certFileUrl}` : 'Optional if Credential URL is provided.'}
                >
                  <div className="flex flex-wrap items-center gap-3">
                    <input
                      id="cert-file"
                      type="file"
                      accept="application/pdf,image/png,image/jpeg,image/webp"
                      disabled={certUploading}
                      onChange={handleCertificateUpload}
                      className="block text-sm text-muted file:mr-4 file:rounded-lg file:border file:border-border file:bg-surface-muted file:px-3.5 file:py-2 file:text-sm file:font-medium file:text-foreground"
                    />
                    {certFileUrl ? (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setCertFileUrl('')}
                      >
                        Remove File
                      </Button>
                    ) : null}
                  </div>
                </FormField>

                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={certVisible}
                    onChange={(e) => setCertVisible(e.target.checked)}
                  />
                  <span>Publicly Visible</span>
                </label>

                <div className="flex gap-2">
                  <Button type="submit" variant="primary">
                    {certEditId ? 'Update Certification' : 'Add Certification'}
                  </Button>
                  {certEditId ? (
                    <Button type="button" variant="ghost" onClick={resetCertForm}>
                      Cancel
                    </Button>
                  ) : null}
                </div>
              </form>
            </CardContent>
          </Card>

          <div className="space-y-3">
            {certifications.map((item) => (
              <Card key={item.id}>
                <CardContent className="flex flex-wrap items-center justify-between gap-4 pt-6">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold">{item.name}</span>
                      {!item.isVisible ? <Badge variant="outline">Hidden</Badge> : null}
                    </div>
                    <p className="mt-1 text-xs text-muted">
                      {item.issuer} · Issued {toDateInput(item.issueDate)}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setCertEditId(item.id);
                        setCertName(item.name);
                        setCertIssuer(item.issuer);
                        setCertIssueDate(toDateInput(item.issueDate));
                        setCertCredId(item.credentialId ?? '');
                        setCertCredUrl(item.credentialUrl ?? '');
                        setCertFileUrl(item.fileUrl ?? '');
                        setCertOrder(item.displayOrder);
                        setCertVisible(item.isVisible);
                      }}
                    >
                      Edit
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(`/admin/certifications/${item.id}`)}
                    >
                      Delete
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      ) : null}

      {tab === 'recommendations' ? (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>{recEditId ? 'Edit Recommendation' : 'Add Recommendation'}</CardTitle>
              <CardDescription>
                Testimonials, endorsements, or recommendation letters from colleagues and managers.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSaveRecommendation} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <FormField label="Author Name" htmlFor="rec-author" required>
                    <Input
                      id="rec-author"
                      required
                      value={recAuthorName}
                      onChange={(e) => setRecAuthorName(e.target.value)}
                    />
                  </FormField>
                  <FormField label="Author Role" htmlFor="rec-role">
                    <Input
                      id="rec-role"
                      placeholder="Engineering Manager"
                      value={recAuthorRole}
                      onChange={(e) => setRecAuthorRole(e.target.value)}
                    />
                  </FormField>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <FormField label="Company" htmlFor="rec-company">
                    <Input
                      id="rec-company"
                      value={recCompany}
                      onChange={(e) => setRecCompany(e.target.value)}
                    />
                  </FormField>
                  <FormField label="Display Order" htmlFor="rec-order">
                    <Input
                      id="rec-order"
                      type="number"
                      min={0}
                      value={recOrder}
                      onChange={(e) => setRecOrder(Number(e.target.value))}
                    />
                  </FormField>
                </div>

                <FormField label="Author Profile / LinkedIn URL" htmlFor="rec-url">
                  <Input
                    id="rec-url"
                    type="url"
                    placeholder="https://linkedin.com/in/..."
                    value={recAuthorUrl}
                    onChange={(e) => setRecAuthorUrl(e.target.value)}
                  />
                </FormField>

                <FormField
                  label="Upload Recommendation Letter (PDF or Image, max 5 MB)"
                  htmlFor="rec-file"
                  hint={recFileUrl ? `Uploaded: ${recFileUrl}` : 'Optional signed letter.'}
                >
                  <div className="flex flex-wrap items-center gap-3">
                    <input
                      id="rec-file"
                      type="file"
                      accept="application/pdf,image/png,image/jpeg,image/webp"
                      disabled={recUploading}
                      onChange={handleRecommendationUpload}
                      className="block text-sm text-muted file:mr-4 file:rounded-lg file:border file:border-border file:bg-surface-muted file:px-3.5 file:py-2 file:text-sm file:font-medium file:text-foreground"
                    />
                    {recFileUrl ? (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setRecFileUrl('')}
                      >
                        Remove File
                      </Button>
                    ) : null}
                  </div>
                </FormField>

                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={recVisible}
                    onChange={(e) => setRecVisible(e.target.checked)}
                  />
                  <span>Publicly Visible</span>
                </label>

                <div className="flex gap-2">
                  <Button type="submit" variant="primary" disabled={recUploading}>
                    {recUploading
                      ? 'Uploading letter...'
                      : recEditId
                        ? 'Update Recommendation'
                        : 'Add Recommendation'}
                  </Button>
                  {recEditId ? (
                    <Button type="button" variant="ghost" onClick={resetRecForm}>
                      Cancel
                    </Button>
                  ) : null}
                </div>
              </form>
            </CardContent>
          </Card>

          <div className="space-y-3">
            {recommendations.map((item) => (
              <Card key={item.id}>
                <CardContent className="flex flex-wrap items-center justify-between gap-4 pt-6">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold">{item.authorName}</span>
                      {item.fileUrl ? <Badge variant="accent">Letter Attached</Badge> : null}
                      {!item.isVisible ? <Badge variant="outline">Hidden</Badge> : null}
                    </div>
                    <p className="mt-1 text-xs text-muted">
                      {[item.authorRole, item.company].filter(Boolean).join(' · ') ||
                        item.relationship ||
                        'Recommendation'}
                    </p>
                    <p className="mt-2 line-clamp-2 text-xs text-foreground/80">{item.content}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setRecEditId(item.id);
                        setRecAuthorName(item.authorName);
                        setRecAuthorRole(item.authorRole ?? '');
                        setRecCompany(item.company ?? '');
                        setRecRelationship(item.relationship ?? '');
                        setRecContent(item.content);
                        setRecAuthorUrl(item.authorUrl ?? '');
                        setRecFileUrl(item.fileUrl ?? '');
                        setRecOrder(item.displayOrder);
                        setRecVisible(item.isVisible);
                      }}
                    >
                      Edit
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(`/admin/recommendations/${item.id}`)}
                    >
                      Delete
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
