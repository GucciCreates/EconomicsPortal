/**
 * EconomicsPortal — working together on one task: its parts and comments.
 *
 * Each team has its own parts and comments, which other teams can't see.
 * Leaders who see every team pick one when the task is for the whole class.
 * The dialog redraws itself from each save's reply; the page behind it is
 * refreshed once, when the dialog closes.
 */

import {
  apiAddTaskPart,
  apiEditTaskPart,
  apiDeleteTaskPart,
  apiUpdatePartStatus,
  apiAddTaskComment,
  apiDeleteTaskComment,
} from '../api.js';
import { esc, linkHtml, slug } from '../utils.js';
import { timeHtml } from '../dates.js';
import { isNewer, newPill } from '../lastSeen.js';
import { openModal } from './modal.js';
import { subjectChip } from './subjects.js';
import { bindActions, runAction, alertHtml, emptyState, sameName, teamChip, teamOptions } from './ui.js';

const STATUS = { todo: ['To do', 'badge-open'], doing: ['Doing', ''], done: ['Done', 'badge-done'] };
const forTask = (list, task) => (list || []).filter((x) => String(x.taskId) === String(task.id));

/** Comments by other people since `since`. */
export function countNewComments(data, user, since) {
  return (data.taskComments || []).filter((c) => !sameName(c.author, user.name) && isNewer(c.timestamp, since)).length;
}

export function partsSummary(data, task) {
  const parts = forTask(data.taskParts, task);
  return parts.length ? `${parts.filter((p) => p.status === 'done').length} of ${parts.length} parts done` : '';
}

/** Button that opens the dialog, with how much is in it. */
export function boardButton(task, ctx) {
  const comments = forTask(ctx.data.taskComments, task);
  const since = ctx.seen ? ctx.seen.taskComments : Infinity;
  const fresh = comments.some((c) => !sameName(c.author, ctx.user.name) && isNewer(c.timestamp, since));
  const label = task.mode === 'team' ? 'Parts and comments' : 'Comments';
  return `<button type="button" class="btn btn-secondary btn-sm" data-action="open-task" data-id="${esc(task.id)}" aria-label="${label} for ${esc(task.title)}">${label}${
    comments.length ? ` (${comments.length})` : ''
  }</button>${fresh ? ' <span class="new-pill">New</span>' : ''}`;
}

export function openTaskBoard(taskId, ctx) {
  const { user, onRefresh } = ctx;
  let data = ctx.data;
  const taskNow = () => (data.tasks || []).find((t) => String(t.id) === String(taskId));
  const first = taskNow();
  if (!first) return;

  const seesAllTeams = ['instructor', 'group_leader', 'assistant'].includes(user.role);
  const picksTeam = seesAllTeams && first.team === 'ALL';
  const leads = user.role === 'group_leader' || user.role === 'team_leader';
  let team = seesAllTeams ? first.team : user.team;
  if (picksTeam) {
    const busy = [...(data.taskComments || []), ...(data.taskParts || [])].filter((x) => String(x.taskId) === String(taskId));
    team = (busy[busy.length - 1] || {}).team || (user.team && user.team !== '-' ? user.team : 'Shehroz');
  }
  let editing = null;
  let changed = false;

  const { dialog, overlay } = openModal({
    title: first.title,
    maxWidth: '640px',
    bodyHtml: '<div data-board></div>',
    onClose: async () => {
      if (!changed) return;
      await onRefresh();
      const opener = [...document.querySelectorAll('[data-action="open-task"]')].find((b) => b.dataset.id === String(taskId));
      if (opener) opener.focus();
    },
  });
  const root = dialog.querySelector('[data-board]');

  const teammates = () =>
    (data.users || data.roster || []).filter((p) => p.team === team).map((p) => p.name);

  function partsHtml(task) {
    const parts = forTask(data.taskParts, task).filter((p) => p.team === team);
    const done = parts.filter((p) => p.status === 'done').length;
    const edit = parts.find((p) => p.id === editing) || null;
    return `
      <section aria-labelledby="board-parts">
        <div class="item-head">
          <h4 class="item-title" id="board-parts">Parts</h4>
          ${parts.length ? `<span class="muted small">${done} of ${parts.length} done</span>` : ''}
        </div>
        ${parts.length ? `<progress class="parts-progress" max="${parts.length}" value="${done}" aria-label="Parts done"></progress>` : ''}
        ${
          parts.length
            ? `<ul class="plain-list">${parts
                .map((p) => {
                  const mine = sameName(p.owner, user.name);
                  const id = slug(p.id);
                  const [label, cls] = STATUS[p.status] || STATUS.todo;
                  return `
            <li class="list-row ${mine ? 'is-mine' : ''}">
              <div>
                <strong>${esc(p.title)}</strong>
                <p class="item-meta">${mine ? 'You' : esc(p.owner)}${p.dueDate ? ` · due ${timeHtml(p.dueDate)}` : ''}</p>
              </div>
              <div class="btn-group">
                ${
                  mine || leads
                    ? `<label class="sr-only" for="part-${esc(id)}">Status of ${esc(p.title)}</label>
                <select id="part-${esc(id)}" class="form-control form-control-sm" data-action="part-status" data-id="${esc(p.id)}">
                  ${Object.entries(STATUS).map(([v, [l]]) => `<option value="${v}"${v === p.status ? ' selected' : ''}>${l}</option>`).join('')}
                </select>`
                    : `<span class="badge ${cls}">${label}</span>`
                }
                ${
                  leads
                    ? `<button type="button" class="btn btn-secondary btn-sm" data-action="edit-part" data-id="${esc(p.id)}" aria-label="Edit ${esc(p.title)}">Edit</button>
                <button type="button" class="btn btn-danger btn-sm" data-action="delete-part" data-id="${esc(p.id)}" aria-label="Remove ${esc(p.title)}">Remove</button>`
                    : ''
                }
              </div>
            </li>`;
                })
                .join('')}</ul>`
            : emptyState('Not split up yet.', leads ? 'Add a part below and choose who does it.' : 'Your team leader can split this into parts and give each one an owner.')
        }
        ${
          leads
            ? `<form data-form="part" class="inset-form">
          <div class="form-grid form-grid-3">
            <div class="form-group">
              <label class="form-label" for="part-title">${edit ? 'Edit part' : 'New part'}</label>
              <input type="text" id="part-title" class="form-control" maxlength="200" value="${esc(edit ? edit.title : '')}" placeholder="e.g. Introduction" required />
            </div>
            <div class="form-group">
              <label class="form-label" for="part-owner">Who</label>
              <select id="part-owner" class="form-control" required>
                <option value="">Choose</option>
                ${teammates().map((n) => `<option value="${esc(n)}"${edit && sameName(edit.owner, n) ? ' selected' : ''}>${esc(n)}</option>`).join('')}
              </select>
            </div>
            <div class="form-group">
              <label class="form-label" for="part-due">Due <span class="optional">optional</span></label>
              <input type="date" id="part-due" class="form-control" value="${esc(edit ? edit.dueDate || '' : '')}" />
            </div>
          </div>
          <div class="btn-row">
            <button type="submit" class="btn btn-primary btn-sm">${edit ? 'Save part' : 'Add part'}</button>
            ${edit ? '<button type="button" class="btn btn-secondary btn-sm" data-action="cancel-part">Cancel</button>' : ''}
          </div>
        </form>`
            : ''
        }
      </section>`;
  }

  function draw(focusId) {
    const task = taskNow();
    if (!task) return overlay.remove();
    const draft = root.querySelector('#board-comment')?.value || '';
    const since = ctx.seen ? ctx.seen.taskComments : Infinity;
    const comments = forTask(data.taskComments, task)
      .filter((c) => c.team === team)
      .sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));

    root.innerHTML = `
      <p class="item-meta">${subjectChip(data, task.subjectId)} ${teamChip(task.team)} ${task.dueDate ? `due ${timeHtml(task.dueDate)}` : ''} ${linkHtml(task.fileUrl, 'Open the file', '')}</p>
      ${task.description ? `<p class="pre-wrap">${esc(task.description)}</p>` : ''}
      ${
        picksTeam
          ? `<div class="form-group">
        <label class="form-label" for="board-team">Team</label>
        <select id="board-team" class="form-control" data-action="team">${teamOptions(team, { includeAll: false })}</select>
      </div>`
          : ''
      }
      <div data-feedback aria-live="polite"></div>
      ${task.mode === 'team' ? partsHtml(task) : ''}
      <section aria-labelledby="board-comments">
        <h4 class="item-title" id="board-comments">Comments</h4>
        <p class="muted small">Seen by Team ${esc(team)}, ${task.subjectId ? '' : 'Dr. Numan, '}Shehroz and Sajal. Other teams can't see them.</p>
        ${
          comments.length
            ? `<ol class="doubt-replies" aria-label="Comments">${comments
                .map((c) => {
                  const mine = sameName(c.author, user.name);
                  return `
          <li class="doubt-reply">
            <div class="doubt-reply-meta">
              <strong>${esc(c.author)}</strong> <span>${timeHtml(c.timestamp)}</span> ${mine ? '' : newPill(c.timestamp, since)}
              ${mine || leads ? `<button type="button" class="btn-text-toggle" data-action="delete-comment" data-id="${esc(c.id)}" aria-label="Delete comment by ${esc(c.author)}">Delete</button>` : ''}
            </div>
            <p>${esc(c.message)}</p>
          </li>`;
                })
                .join('')}</ol>`
            : ''
        }
        <form data-form="comment" class="inset-form">
          <label class="form-label" for="board-comment">Add a comment</label>
          <textarea id="board-comment" class="form-control" rows="2" maxlength="5000" placeholder="Ask a question or share an update" required></textarea>
          <div class="btn-row"><button type="submit" class="btn btn-primary btn-sm">Post comment</button></div>
        </form>
      </section>`;
    root.querySelector('#board-comment').value = draft;
    if (focusId) root.querySelector(`#${focusId}`)?.focus();
  }

  async function save(button, busy, call, { success, focusId, done } = {}) {
    const res = await runAction(button, busy, call, {
      success,
      onError: (m) => (root.querySelector('[data-feedback]').innerHTML = alertHtml(m)),
    });
    if (res && res.code === 'AUTH') return overlay.remove();
    if (!res || !res.ok) return;
    changed = true;
    if (res.data) data = res.data;
    if (done) done();
    draw(focusId);
  }

  bindActions(root, {
    submit: {
      part: (form) => {
        const fields = {
          title: form.querySelector('#part-title').value.trim(),
          owner: form.querySelector('#part-owner').value,
          dueDate: form.querySelector('#part-due').value,
        };
        const id = editing;
        save(form.querySelector('[type="submit"]'), 'Saving…', () => (id ? apiEditTaskPart(id, fields) : apiAddTaskPart({ taskId, team, ...fields })), {
          success: id ? 'Part saved.' : 'Part added.',
          focusId: 'part-title',
          done: () => (editing = null),
        });
      },
      comment: (form) => {
        const box = form.querySelector('#board-comment');
        const message = box.value.trim();
        if (!message) return;
        save(form.querySelector('[type="submit"]'), 'Posting…', () => apiAddTaskComment({ taskId, team, message }), {
          focusId: 'board-comment',
          done: () => (box.value = ''),
        });
      },
    },
    change: {
      team: (sel) => {
        team = sel.value;
        editing = null;
        draw('board-team');
      },
      'part-status': async (sel) => {
        const part = (data.taskParts || []).find((p) => p.id === sel.dataset.id);
        await save(sel, '', () => apiUpdatePartStatus(sel.dataset.id, sel.value), { success: 'Status updated.', focusId: sel.id });
        if (sel.isConnected && part) sel.value = part.status; // the save failed
      },
    },
    click: {
      'edit-part': (btn) => {
        editing = btn.dataset.id;
        draw('part-title');
      },
      'cancel-part': () => {
        editing = null;
        draw('part-title');
      },
      'delete-part': (btn) => {
        if (!window.confirmEconomicsAction('Remove this part?')) return;
        save(btn, '', () => apiDeleteTaskPart(btn.dataset.id), { success: 'Part removed.', focusId: 'part-title', done: () => (editing = null) });
      },
      'delete-comment': (btn) => {
        if (!window.confirmEconomicsAction('Delete this comment?')) return;
        save(btn, '', () => apiDeleteTaskComment(btn.dataset.id), { success: 'Comment deleted.', focusId: 'board-comment' });
      },
    },
  });
  draw();
}
