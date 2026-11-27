import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  CheckCircle2,
  FileText,
  Lock,
  MessageSquare,
  Shield,
  Users,
} from 'lucide-react';
import { useApp } from '../contexts/AppContext';

interface AdminOverview {
  stats: {
    totalUsers: number;
    publishedCourses: number;
    totalLessons: number;
    completedLessons: number;
    quizAttempts: number;
    completedLabs: number;
    ctfSubmissions: number;
    issuedCertificates: number;
    openSupportRequests: number;
  };
  recentAudits: Array<{
    id: number;
    adminUid: string;
    actionType: string;
    targetResource: string;
    summary: string;
    createdAt: string;
  }>;
}

interface AdminUserRow {
  uid: string;
  email: string;
  username: string;
  displayName: string;
  role: string;
  totalXp: number;
  isSuspended: boolean;
  createdAt: string;
}

interface AdminCertRow {
  certificateId: string;
  studentName: string;
  courseTitle: string;
  issuedAt: string;
  isRevoked: boolean;
  revokedReason: string | null;
}

interface SupportRow {
  id: number;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: string;
  createdAt: string;
}

export const AdminPage: React.FC = () => {
  const { me, authReady, apiFetch, addToast } = useApp();
  const [tab, setTab] = useState<'overview' | 'users' | 'certificates' | 'content' | 'support'>('overview');
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [usersList, setUsersList] = useState<AdminUserRow[]>([]);
  const [certsList, setCertsList] = useState<AdminCertRow[]>([]);
  const [supportList, setSupportList] = useState<SupportRow[]>([]);

  const [annSlug, setAnnSlug] = useState('welcome-update');
  const [annTitle, setAnnTitle] = useState('');
  const [annBody, setAnnBody] = useState('');
  const [annStatus, setAnnStatus] = useState<'published' | 'draft'>('published');

  const isAuthorized = me?.user.role === 'admin' || me?.user.role === 'moderator';
  const isAdmin = me?.user.role === 'admin';

  const loadAll = async () => {
    try {
      const [ov, us, cs, sp] = await Promise.all([
        apiFetch<AdminOverview>('/api/admin/overview'),
        apiFetch<{ users: AdminUserRow[] }>('/api/admin/users'),
        apiFetch<{ certificates: AdminCertRow[] }>('/api/admin/certificates'),
        apiFetch<{ requests: SupportRow[] }>('/api/admin/support'),
      ]);
      setOverview(ov);
      setUsersList(us.users);
      setCertsList(cs.certificates);
      setSupportList(sp.requests);
    } catch (err) {
      addToast(err instanceof Error ? err.message : 'Failed to load admin console.', 'error');
    }
  };

  useEffect(() => {
    if (isAuthorized) {
      loadAll();
    }
  }, [isAuthorized]);

  if (!authReady) {
    return <div className="max-w-5xl mx-auto px-4 py-16 text-sm text-[#64748B]">Checking authorization...</div>;
  }

  if (!isAuthorized) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16">
        <div className="p-8 rounded-2xl border border-[#E2E8F0] dark:border-[#243244] bg-white dark:bg-[#111C2D] text-center space-y-4">
          <Lock className="w-8 h-8 mx-auto text-[#F59E0B]" />
          <h1 className="text-xl font-bold text-[#0F172A] dark:text-white">Administrator Access Required</h1>
          <p className="text-sm text-[#475569] dark:text-[#94A3B8]">
            This area is strictly protected by server-side RBAC. Only verified Cybersmart India administrators or moderators may access administrative routes.
          </p>
          <Link to="/dashboard" className="inline-block text-sm font-semibold text-[#059669] dark:text-[#00E69C] hover:underline">
            ← Return to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  const updateUser = async (uid: string, patch: { role?: string; isSuspended?: boolean }) => {
    try {
      await apiFetch(`/api/admin/users/${uid}`, {
        method: 'PATCH',
        body: JSON.stringify(patch),
      });
      addToast('User updated and recorded in audit log.', 'success');
      await loadAll();
    } catch (err) {
      addToast(err instanceof Error ? err.message : 'Update failed.', 'error');
    }
  };

  const revokeCertificate = async (certId: string) => {
    try {
      await apiFetch(`/api/admin/certificates/${certId}/revoke`, {
        method: 'POST',
        body: JSON.stringify({ reason: 'Revoked by administrator via Admin Console' }),
      });
      addToast(`Certificate ${certId} revoked.`, 'success');
      await loadAll();
    } catch (err) {
      addToast(err instanceof Error ? err.message : 'Revocation failed.', 'error');
    }
  };

  const publishAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/api/admin/content', {
        method: 'POST',
        body: JSON.stringify({
          contentType: 'announcement',
          slug: annSlug.trim().toLowerCase().replace(/[^a-z0-9-]/g, '-'),
          title: annTitle.trim(),
          status: annStatus,
          payloadJson: JSON.stringify({ message: annBody.trim() }),
        }),
      });
      addToast('Announcement saved to PostgreSQL.', 'success');
      setAnnTitle('');
      setAnnBody('');
      await loadAll();
    } catch (err) {
      addToast(err instanceof Error ? err.message : 'Failed to save announcement.', 'error');
    }
  };

  const toggleSupportStatus = async (id: number, current: string) => {
    try {
      await apiFetch(`/api/admin/support/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: current === 'open' ? 'resolved' : 'open' }),
      });
      addToast('Support ticket status updated.', 'success');
      await loadAll();
    } catch (err) {
      addToast(err instanceof Error ? err.message : 'Failed to update ticket.', 'error');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-mono text-[#059669] dark:text-[#00E69C]">
            RBAC Role: {me?.user.role.toUpperCase()} · Audited PostgreSQL Operations
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#0F172A] dark:text-white">
            Cybersmart India Admin Console
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          {[
            ['overview', 'Overview', Shield],
            ['users', 'Users', Users],
            ['certificates', 'Certificates', Award],
            ['content', 'Announcements', FileText],
            ['support', 'Support', MessageSquare],
          ].map(([key, label, Icon]) => {
            const IconComp = Icon as React.FC<{ className?: string }>;
            return (
              <button
                key={String(key)}
                type="button"
                onClick={() => setTab(key as typeof tab)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors ${
                  tab === key
                    ? 'border-[#059669] dark:border-[#00E69C] bg-[#059669]/10 dark:bg-[#00E69C]/10 text-[#059669] dark:text-[#00E69C]'
                    : 'border-[#E2E8F0] dark:border-[#243244] bg-white dark:bg-[#111C2D] text-[#475569] dark:text-[#94A3B8]'
                }`}
              >
                <IconComp className="w-3.5 h-3.5" /> {String(label)}
              </button>
            );
          })}
        </div>
      </div>

      {/* Overview Tab */}
      {tab === 'overview' && overview && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {[
              ['Registered Users', overview.stats.totalUsers],
              ['Completed Lessons', overview.stats.completedLessons],
              ['Labs & Missions', overview.stats.completedLabs],
              ['Quiz Attempts', overview.stats.quizAttempts],
              ['CTF Submissions', overview.stats.ctfSubmissions],
              ['Issued Certificates', overview.stats.issuedCertificates],
              ['Open Support Tickets', overview.stats.openSupportRequests],
              ['Published Courses', overview.stats.publishedCourses],
              ['Total Lessons', overview.stats.totalLessons],
            ].map(([label, val]) => (
              <div
                key={String(label)}
                className="p-4 rounded-xl border border-[#E2E8F0] dark:border-[#243244] bg-white dark:bg-[#111C2D]"
              >
                <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">{String(label)}</p>
                <p className="text-2xl font-bold font-mono tabular-nums text-[#0F172A] dark:text-white mt-1">
                  {String(val)}
                </p>
              </div>
            ))}
          </div>

          <div className="p-6 rounded-xl border border-[#E2E8F0] dark:border-[#243244] bg-white dark:bg-[#111C2D] space-y-4">
            <h2 className="text-base font-bold text-[#0F172A] dark:text-white">Recent Admin Audit Trail</h2>
            {overview.recentAudits.length === 0 ? (
              <p className="text-sm text-[#64748B] dark:text-[#94A3B8]">No admin mutations logged yet.</p>
            ) : (
              <div className="divide-y divide-[#E2E8F0] dark:divide-[#243244] text-xs font-mono">
                {overview.recentAudits.map((a) => (
                  <div key={a.id} className="py-2.5 flex flex-wrap justify-between gap-2">
                    <span className="text-[#059669] dark:text-[#00E69C] font-semibold">{a.actionType}</span>
                    <span className="text-[#0F172A] dark:text-[#E2E8F0]">{a.targetResource} — {a.summary}</span>
                    <span className="text-[#64748B] dark:text-[#94A3B8]">{new Date(a.createdAt).toLocaleString()}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Users Tab */}
      {tab === 'users' && (
        <div className="rounded-xl border border-[#E2E8F0] dark:border-[#243244] bg-white dark:bg-[#111C2D] overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F8FAFC] dark:bg-[#0F172A] text-[#64748B] dark:text-[#94A3B8]">
              <tr>
                <th className="py-3 px-4">User</th>
                <th className="py-3 px-4">Email</th>
                <th className="py-3 px-4">XP</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4">Status</th>
                {isAdmin && <th className="py-3 px-4">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0] dark:divide-[#243244] text-[#0F172A] dark:text-[#E2E8F0]">
              {usersList.map((u) => (
                <tr key={u.uid}>
                  <td className="py-3 px-4 font-semibold">{u.displayName} (@{u.username})</td>
                  <td className="py-3 px-4 font-mono">{u.email}</td>
                  <td className="py-3 px-4 font-mono tabular-nums">{u.totalXp}</td>
                  <td className="py-3 px-4 font-mono uppercase">{u.role}</td>
                  <td className="py-3 px-4">
                    {u.isSuspended ? (
                      <span className="text-[#DC2626] dark:text-[#F87171] font-semibold">Suspended</span>
                    ) : (
                      <span className="text-[#16A34A] dark:text-[#22C55E]">Active</span>
                    )}
                  </td>
                  {isAdmin && (
                    <td className="py-3 px-4 flex items-center gap-2">
                      <select
                        value={u.role}
                        onChange={(e) => updateUser(u.uid, { role: e.target.value })}
                        className="px-2 py-1 rounded border border-[#CBD5E1] dark:border-[#243244] bg-transparent text-xs"
                      >
                        <option value="student">student</option>
                        <option value="moderator">moderator</option>
                        <option value="admin">admin</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => updateUser(u.uid, { isSuspended: !u.isSuspended })}
                        className="px-2.5 py-1 rounded border border-[#CBD5E1] dark:border-[#243244] text-xs hover:border-[#F59E0B]"
                      >
                        {u.isSuspended ? 'Unsuspend' : 'Suspend'}
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Certificates Tab */}
      {tab === 'certificates' && (
        <div className="rounded-xl border border-[#E2E8F0] dark:border-[#243244] bg-white dark:bg-[#111C2D] overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F8FAFC] dark:bg-[#0F172A] text-[#64748B] dark:text-[#94A3B8]">
              <tr>
                <th className="py-3 px-4">Certificate ID</th>
                <th className="py-3 px-4">Learner</th>
                <th className="py-3 px-4">Course</th>
                <th className="py-3 px-4">Status</th>
                {isAdmin && <th className="py-3 px-4">Action</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0] dark:divide-[#243244] text-[#0F172A] dark:text-[#E2E8F0]">
              {certsList.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-6 px-4 text-center text-[#64748B]">
                    No certificates issued yet.
                  </td>
                </tr>
              ) : (
                certsList.map((c) => (
                  <tr key={c.certificateId}>
                    <td className="py-3 px-4 font-mono">{c.certificateId}</td>
                    <td className="py-3 px-4">{c.studentName}</td>
                    <td className="py-3 px-4">{c.courseTitle}</td>
                    <td className="py-3 px-4">
                      {c.isRevoked ? (
                        <span className="text-[#DC2626] dark:text-[#F87171]">Revoked</span>
                      ) : (
                        <span className="text-[#16A34A] dark:text-[#22C55E]">Valid</span>
                      )}
                    </td>
                    {isAdmin && (
                      <td className="py-3 px-4">
                        {!c.isRevoked && (
                          <button
                            type="button"
                            onClick={() => revokeCertificate(c.certificateId)}
                            className="px-2.5 py-1 rounded border border-[#DC2626]/40 text-[#DC2626] dark:text-[#F87171] hover:bg-[#DC2626]/10"
                          >
                            Revoke
                          </button>
                        )}
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Announcements Tab */}
      {tab === 'content' && (
        <form
          onSubmit={publishAnnouncement}
          className="max-w-2xl p-6 rounded-xl border border-[#E2E8F0] dark:border-[#243244] bg-white dark:bg-[#111C2D] space-y-4"
        >
          <h2 className="text-base font-bold text-[#0F172A] dark:text-white">
            Publish Homepage Platform Announcement
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="space-y-1 text-xs">
              <span className="font-semibold text-[#0F172A] dark:text-white">Slug</span>
              <input
                type="text"
                required
                value={annSlug}
                onChange={(e) => setAnnSlug(e.target.value)}
                className="w-full px-3 py-2 font-mono rounded-lg border border-[#CBD5E1] dark:border-[#243244] bg-[#F8FAFC] dark:bg-[#0F172A] text-[#0F172A] dark:text-white"
              />
            </label>
            <label className="space-y-1 text-xs">
              <span className="font-semibold text-[#0F172A] dark:text-white">Status</span>
              <select
                value={annStatus}
                onChange={(e) => setAnnStatus(e.target.value as 'published' | 'draft')}
                className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] dark:border-[#243244] bg-[#F8FAFC] dark:bg-[#0F172A] text-[#0F172A] dark:text-white"
              >
                <option value="published">Published</option>
                <option value="draft">Draft</option>
              </select>
            </label>
          </div>
          <label className="block space-y-1 text-xs">
            <span className="font-semibold text-[#0F172A] dark:text-white">Announcement Title</span>
            <input
              type="text"
              required
              value={annTitle}
              onChange={(e) => setAnnTitle(e.target.value)}
              placeholder="e.g., New Linux & SOC Scenarios Live"
              className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] dark:border-[#243244] bg-[#F8FAFC] dark:bg-[#0F172A] text-[#0F172A] dark:text-white"
            />
          </label>
          <label className="block space-y-1 text-xs">
            <span className="font-semibold text-[#0F172A] dark:text-white">Message</span>
            <textarea
              rows={3}
              required
              value={annBody}
              onChange={(e) => setAnnBody(e.target.value)}
              placeholder="Announcement body shown cleanly on the homepage banner..."
              className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] dark:border-[#243244] bg-[#F8FAFC] dark:bg-[#0F172A] text-[#0F172A] dark:text-white"
            />
          </label>
          <button
            type="submit"
            disabled={!isAdmin}
            className="px-5 py-2.5 rounded-lg bg-[#059669] dark:bg-[#00E69C] text-white dark:text-[#041510] text-sm font-semibold disabled:opacity-50"
          >
            Save Announcement
          </button>
        </form>
      )}

      {/* Support Tickets Tab */}
      {tab === 'support' && (
        <div className="space-y-3">
          {supportList.length === 0 ? (
            <div className="p-6 rounded-xl border border-[#E2E8F0] dark:border-[#243244] bg-white dark:bg-[#111C2D] text-sm text-[#64748B]">
              No support requests submitted yet.
            </div>
          ) : (
            supportList.map((req) => (
              <div
                key={req.id}
                className="p-5 rounded-xl border border-[#E2E8F0] dark:border-[#243244] bg-white dark:bg-[#111C2D] flex flex-col sm:flex-row sm:items-start justify-between gap-4"
              >
                <div className="space-y-1">
                  <p className="text-xs font-mono text-[#64748B] dark:text-[#94A3B8]">
                    #{req.id} · {req.name} ({req.email})
                  </p>
                  <h3 className="text-sm font-bold text-[#0F172A] dark:text-white">{req.subject}</h3>
                  <p className="text-xs text-[#475569] dark:text-[#94A3B8]">{req.message}</p>
                </div>
                <button
                  type="button"
                  onClick={() => toggleSupportStatus(req.id, req.status)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 ${
                    req.status === 'resolved'
                      ? 'bg-[#16A34A]/15 text-[#16A34A] dark:text-[#22C55E]'
                      : 'border border-[#CBD5E1] dark:border-[#243244] text-[#0F172A] dark:text-white'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {req.status === 'resolved' ? 'Resolved' : 'Mark Resolved'}
                </button>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};
