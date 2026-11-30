import { FormEvent, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Pencil, Trash2 } from 'lucide-react';
import { getBug, deleteBug } from '../services/bugApi';
import { listComments, createComment, updateComment, deleteComment } from '../services/commentApi';
import { listActivities } from '../services/activityApi';
import { listProjects } from '../services/projectApi';
import { listUsers } from '../services/userApi';
import { BugActivityWithUser, BugDetail, CommentWithAuthor, Project, User } from '../types';
import { getErrorMessage } from '../utils/errors';
import {
  ENVIRONMENT_LABELS,
  formatActivityFieldLabel,
  formatActivityValue,
} from '../utils/bugDisplay';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import StatusBadge from '../components/StatusBadge';
import SeverityBadge from '../components/SeverityBadge';
import PriorityBadge from '../components/PriorityBadge';
import ConfirmDialog from '../components/ConfirmDialog';
import BugFormModal from '../components/BugFormModal';

type Status = 'idle' | 'loading' | 'success' | 'error';

export default function BugDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState('');
  const [bug, setBug] = useState<BugDetail | null>(null);
  const [comments, setComments] = useState<CommentWithAuthor[]>([]);
  const [activities, setActivities] = useState<BugActivityWithUser[]>([]);

  const [projects, setProjects] = useState<Project[]>([]);
  const [users, setUsers] = useState<User[]>([]);

  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isDeletingBug, setIsDeletingBug] = useState(false);

  const [newComment, setNewComment] = useState('');
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);
  const [editingCommentId, setEditingCommentId] = useState<string | null>(null);
  const [editingContent, setEditingContent] = useState('');
  const [deleteCommentTarget, setDeleteCommentTarget] = useState<CommentWithAuthor | null>(null);
  const [isDeletingComment, setIsDeletingComment] = useState(false);

  useEffect(() => {
    if (!id) return;
    loadAll(id);
    listProjects().then(setProjects).catch(() => undefined);
    listUsers().then(setUsers).catch(() => undefined);
  }, [id]);

  function loadAll(bugId: string) {
    setStatus('loading');
    Promise.all([getBug(bugId), listComments(bugId), listActivities(bugId)])
      .then(([bugData, commentsData, activitiesData]) => {
        setBug(bugData);
        setComments(commentsData);
        setActivities(activitiesData);
        setStatus('success');
      })
      .catch((err) => {
        setError(getErrorMessage(err));
        setStatus('error');
      });
  }

  function refreshActivities() {
    if (!id) return;
    listActivities(id).then(setActivities).catch(() => undefined);
  }

  async function handleDeleteBug() {
    if (!id) return;
    setIsDeletingBug(true);
    try {
      await deleteBug(id);
      showToast('success', 'Bug deleted.');
      navigate('/bugs', { replace: true });
    } catch (err) {
      showToast('error', getErrorMessage(err));
      setIsDeletingBug(false);
    }
  }

  async function handleAddComment(e: FormEvent) {
    e.preventDefault();
    if (!id || !newComment.trim()) return;
    setIsSubmittingComment(true);
    try {
      const comment = await createComment(id, newComment.trim());
      setComments((prev) => [...prev, comment]);
      setNewComment('');
    } catch (err) {
      showToast('error', getErrorMessage(err));
    } finally {
      setIsSubmittingComment(false);
    }
  }

  function startEditComment(comment: CommentWithAuthor) {
    setEditingCommentId(comment.id);
    setEditingContent(comment.content);
  }

  async function handleSaveComment(commentId: string) {
    if (!id || !editingContent.trim()) return;
    try {
      const updated = await updateComment(id, commentId, editingContent.trim());
      setComments((prev) => prev.map((c) => (c.id === commentId ? updated : c)));
      setEditingCommentId(null);
    } catch (err) {
      showToast('error', getErrorMessage(err));
    }
  }

  async function handleConfirmDeleteComment() {
    if (!id || !deleteCommentTarget) return;
    setIsDeletingComment(true);
    try {
      await deleteComment(id, deleteCommentTarget.id);
      setComments((prev) => prev.filter((c) => c.id !== deleteCommentTarget.id));
      setDeleteCommentTarget(null);
    } catch (err) {
      showToast('error', getErrorMessage(err));
    } finally {
      setIsDeletingComment(false);
    }
  }

  if (status === 'loading' || status === 'idle') {
    return <p className="text-sm text-fg-subtle">Loading bug…</p>;
  }

  if (status === 'error' || !bug) {
    return (
      <p role="alert" className="text-sm text-fg-danger">
        {error}
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link to="/bugs" className="mb-3 inline-flex items-center gap-1 text-sm text-fg-subtle hover:text-primary">
          <ArrowLeft size={14} />
          Back to bugs
        </Link>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-xl font-semibold text-fg">{bug.title}</h1>
            <div className="mt-2 flex flex-wrap items-center gap-3">
              <StatusBadge status={bug.status} />
              <SeverityBadge severity={bug.severity} />
              <PriorityBadge priority={bug.priority} />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowEditModal(true)}
              className="flex items-center gap-1.5 rounded-md border border-line-strong px-3 py-1.5 text-sm font-medium text-fg-muted hover:bg-surface-hover"
            >
              <Pencil size={14} />
              Edit
            </button>
            <button
              type="button"
              onClick={() => setShowDeleteConfirm(true)}
              className="flex items-center gap-1.5 rounded-md border border-line-strong px-3 py-1.5 text-sm font-medium text-fg-danger hover:bg-danger-surface"
            >
              <Trash2 size={14} />
              Delete
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="flex flex-col gap-6 lg:col-span-2">
          <Section title="Description">
            <p className="whitespace-pre-wrap text-sm text-fg-muted">{bug.description}</p>
          </Section>

          {bug.resolutionDetails && (
            <Section title="Resolution details">
              <p className="whitespace-pre-wrap text-sm text-fg-muted">{bug.resolutionDetails}</p>
            </Section>
          )}

          <Section title="Comments">
            <div className="flex flex-col gap-4">
              {comments.length === 0 ? (
                <p className="text-sm text-fg-subtle">No comments yet.</p>
              ) : (
                <ul className="flex flex-col gap-3">
                  {comments.map((comment) => (
                    <li key={comment.id} className="rounded-md border border-line bg-surface-muted p-3">
                      <div className="mb-1 flex items-center justify-between">
                        <span className="text-sm font-medium text-fg">{comment.author.name}</span>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-fg-subtle">{new Date(comment.createdAt).toLocaleString()}</span>
                          {comment.authorId === user?.id && editingCommentId !== comment.id && (
                            <>
                              <button
                                type="button"
                                onClick={() => startEditComment(comment)}
                                className="text-xs font-medium text-fg-subtle hover:text-fg"
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeleteCommentTarget(comment)}
                                className="text-xs font-medium text-fg-subtle hover:text-fg-danger"
                              >
                                Delete
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                      {editingCommentId === comment.id ? (
                        <div className="flex flex-col gap-2">
                          <textarea
                            value={editingContent}
                            onChange={(e) => setEditingContent(e.target.value)}
                            rows={2}
                            className="w-full rounded-md border border-line-strong bg-surface px-2 py-1.5 text-sm text-fg placeholder:text-fg-subtle focus:border-focus focus:outline-none focus:ring-1 focus:ring-focus"
                          />
                          <div className="flex justify-end gap-2">
                            <button type="button" onClick={() => setEditingCommentId(null)} className="text-xs font-medium text-fg-subtle">
                              Cancel
                            </button>
                            <button
                              type="button"
                              onClick={() => handleSaveComment(comment.id)}
                              className="text-xs font-medium text-primary underline hover:text-primary-hover"
                            >
                              Save
                            </button>
                          </div>
                        </div>
                      ) : (
                        <p className="whitespace-pre-wrap text-sm text-fg-muted">{comment.content}</p>
                      )}
                    </li>
                  ))}
                </ul>
              )}

              <form onSubmit={handleAddComment} className="flex flex-col gap-2">
                <textarea
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="Add a comment…"
                  rows={2}
                  className="w-full rounded-md border border-line-strong bg-surface px-3 py-2 text-sm text-fg placeholder:text-fg-subtle focus:border-focus focus:outline-none focus:ring-1 focus:ring-focus"
                />
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={isSubmittingComment || !newComment.trim()}
                    className="rounded-md bg-accent px-3 py-1.5 text-sm font-medium text-accent-fg hover:bg-accent-hover disabled:opacity-50"
                  >
                    {isSubmittingComment ? 'Posting…' : 'Post comment'}
                  </button>
                </div>
              </form>
            </div>
          </Section>
        </div>

        <div className="flex flex-col gap-6">
          <Section title="Details">
            <dl className="flex flex-col gap-3 text-sm">
              <Row label="Project" value={bug.project.name} />
              <Row label="Environment" value={ENVIRONMENT_LABELS[bug.environment]} />
              <Row label="Assigned developer" value={bug.assignee?.name ?? 'Unassigned'} />
              <Row label="Reporter" value={bug.reporter.name} />
              <Row label="Created" value={new Date(bug.createdAt).toLocaleString()} />
              <Row label="Updated" value={new Date(bug.updatedAt).toLocaleString()} />
            </dl>
          </Section>

          <Section title="Activity timeline">
            {activities.length === 0 ? (
              <p className="text-sm text-fg-subtle">No activity yet.</p>
            ) : (
              <ul className="flex flex-col gap-3">
                {activities.map((activity) => (
                  <li key={activity.id} className="border-l-2 border-line pl-3 text-sm">
                    <p className="text-fg-muted">
                      <span className="font-medium text-fg">{activity.user.name}</span> changed{' '}
                      <span className="font-medium">{formatActivityFieldLabel(activity.field)}</span> from{' '}
                      <span className="text-fg-subtle">{formatActivityValue(activity.field, activity.oldValue)}</span> to{' '}
                      <span className="text-fg">{formatActivityValue(activity.field, activity.newValue)}</span>
                    </p>
                    <span className="text-xs text-fg-subtle">{new Date(activity.createdAt).toLocaleString()}</span>
                  </li>
                ))}
              </ul>
            )}
          </Section>
        </div>
      </div>

      {showEditModal && (
        <BugFormModal
          mode="edit"
          bug={bug}
          projects={projects}
          users={users}
          onClose={() => setShowEditModal(false)}
          onSuccess={(updated) => {
            setBug(updated);
            refreshActivities();
          }}
        />
      )}

      <ConfirmDialog
        open={showDeleteConfirm}
        title="Delete bug"
        description={`Are you sure you want to delete "${bug.title}"? This cannot be undone.`}
        confirmLabel="Delete"
        destructive
        isLoading={isDeletingBug}
        onConfirm={handleDeleteBug}
        onCancel={() => setShowDeleteConfirm(false)}
      />

      <ConfirmDialog
        open={deleteCommentTarget !== null}
        title="Delete comment"
        description="Are you sure you want to delete this comment? This cannot be undone."
        confirmLabel="Delete"
        destructive
        isLoading={isDeletingComment}
        onConfirm={handleConfirmDeleteComment}
        onCancel={() => setDeleteCommentTarget(null)}
      />
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-lg border border-line bg-surface p-4 shadow-sm">
      <h2 className="mb-3 text-sm font-semibold text-fg">{title}</h2>
      {children}
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-3">
      <dt className="text-fg-subtle">{label}</dt>
      <dd className="text-right font-medium text-fg">{value}</dd>
    </div>
  );
}
