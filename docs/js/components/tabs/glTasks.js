/**
 * Leaders' "Tasks" tab: assign tasks, see who has submitted, and the
 * submissions log.
 */

import { apiEditTask, apiUpdateTaskStatus } from '../../api.js';
import { esc, linkHtml } from '../../utils.js';
import { timeHtml } from '../../dates.js';
import { openEditTaskModal } from '../editModals.js';
import { renderSubmissionTracker } from '../submissionTracker.js';
import { renderTaskForm } from '../taskForm.js';
import { boardButton, openTaskBoard, partsSummary } from '../taskBoard.js';
import { renderSharedFiles } from '../sharedFiles.js';
import { inSubject, renderWithSubjectFilter, subjectChip } from '../subjects.js';
import { bindActions, runAction, emptyState, teamChip } from '../ui.js';

export function renderTasksTab(panel, ctx) {
  const { canLead } = ctx;
  panel.innerHTML = `${canLead ? '<div id="task-form-shell"></div>' : ''}<div id="tasks-shell"></div>`;
  if (canLead) renderTaskForm(panel.querySelector('#task-form-shell'), ctx);
  renderWithSubjectFilter(panel.querySelector('#tasks-shell'), ctx, (body, filter) => drawTasks(body, ctx, filter));
}

function drawTasks(panel, ctx, filter) {
  const { user, data, onRefresh, canLead } = ctx;
  const allTasks = data.tasks || [];
  const tasks = allTasks.filter(inSubject(filter)).sort((a, b) => String(b.dueDate || '').localeCompare(String(a.dueDate || '')));
  const taskOf = (id) => allTasks.find((t) => String(t.id) === String(id));
  const submissions = (data.submissions || [])
    .filter((s) => filter === 'all' || inSubject(filter)(taskOf(s.taskId) || {}))
    .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

  panel.innerHTML = `
    <section class="card">
      <div class="card-header"><h3 class="card-title">Tasks</h3><span class="card-note">${esc(tasks.length)} in total</span></div>
      ${
        tasks.length === 0
          ? emptyState('No tasks yet.', canLead ? 'Assign one above and students can submit it from their dashboard.' : '')
          : `<div class="table-responsive">
        <table class="data-table data-table-cards">
          <thead><tr><th>Task</th><th>For</th><th>Due</th><th>Status</th><th><span class="sr-only">Actions</span></th></tr></thead>
          <tbody>
            ${tasks
              .map((t) => {
                const done = t.status === 'done';
                return `
            <tr>
              <td data-label="Task">
                <strong>${esc(t.title)}</strong> ${subjectChip(data, t.subjectId)}
                ${t.description ? `<p class="muted small">${esc(t.description)}</p>` : ''}
                ${t.mode === 'team' ? `<p class="muted small">One submission per team${partsSummary(data, t) ? ` · ${partsSummary(data, t)}` : ''}</p>` : ''}
                ${linkHtml(t.fileUrl, 'Open the file', 'class="small"')}
              </td>
              <td data-label="For">${teamChip(t.team)}</td>
              <td data-label="Due" class="nowrap">${t.dueDate ? timeHtml(String(t.dueDate).slice(0, 10)) : '—'}</td>
              <td data-label="Status"><span class="badge ${done ? 'badge-done' : 'badge-open'}">${done ? 'Done' : 'Open'}</span></td>
              <td data-label="" class="actions-cell"><div class="btn-group">
                ${boardButton(t, ctx)}
                ${
                  canLead
                    ? `<button type="button" class="btn btn-secondary btn-sm" data-action="edit-task" data-id="${esc(t.id)}" aria-label="Edit ${esc(t.title)}">Edit</button>
                <button type="button" class="btn btn-secondary btn-sm" data-action="toggle-task" data-id="${esc(t.id)}" data-next="${done ? 'open' : 'done'}">${done ? 'Reopen' : 'Mark done'}</button>`
                    : ''
                }
              </div></td>
            </tr>`;
              })
              .join('')}
          </tbody>
        </table>
      </div>`
      }
    </section>

    <div data-tracker></div>

    <section class="card">
      <div class="card-header"><h3 class="card-title">Submissions</h3><span class="card-note">Newest first</span></div>
      ${
        submissions.length === 0
          ? emptyState('No submissions yet.', 'Students submit from the Tasks tab on their dashboard.')
          : `<div class="table-responsive">
        <table class="data-table data-table-cards">
          <thead><tr><th>Student</th><th>Task</th><th>What they sent</th><th>File</th><th>When</th></tr></thead>
          <tbody>
            ${submissions
              .map(
                (s) => `
            <tr>
              <td data-label="Student"><strong>${esc(s.member)}</strong> ${teamChip(s.team)}</td>
              <td data-label="Task">${esc((taskOf(s.taskId) || {}).title || 'Removed task')}${(taskOf(s.taskId) || {}).mode === 'team' ? ' <span class="muted small">for the team</span>' : ''}</td>
              <td data-label="What they sent">${esc(s.content || '—')}</td>
              <td data-label="File">${linkHtml(s.fileUrl, 'Open', '', '—')}</td>
              <td data-label="When" class="nowrap">${timeHtml(s.timestamp)}</td>
            </tr>`,
              )
              .join('')}
          </tbody>
        </table>
      </div>`
      }
    </section>

    <div data-files></div>
  `;

  renderSubmissionTracker(panel.querySelector('[data-tracker]'), { tasks, submissions, roster: data.roster || [], subjects: data.subjects || [] });
  renderSharedFiles(panel.querySelector('[data-files]'), ctx, filter);

  bindActions(panel, {
    click: {
      'open-task': (btn) => openTaskBoard(btn.dataset.id, ctx),
      'edit-task': (btn) => {
        const task = tasks.find((t) => String(t.id) === btn.dataset.id);
        if (!task) return;
        openEditTaskModal(task, { user, data }, (fields) =>
          runAction(null, '', () => apiEditTask({ id: task.id, fields }), { success: 'Task updated.', onDone: onRefresh }),
        );
      },
      'toggle-task': (btn) =>
        runAction(btn, '', () => apiUpdateTaskStatus(btn.dataset.id, btn.dataset.next), {
          success: btn.dataset.next === 'done' ? 'Task marked done.' : 'Task reopened.',
          onDone: onRefresh,
        }),
    },
  });
}
