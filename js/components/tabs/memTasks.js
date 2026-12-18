/**
 * Student "Tasks" tab: tasks for my team, with a submit form on each.
 */

import { esc, linkHtml } from '../../utils.js';
import { timeHtml } from '../../dates.js';
import { newPill } from '../../lastSeen.js';
import { submitFormHtml, submitTask } from '../taskForm.js';
import { boardButton, openTaskBoard, partsSummary } from '../taskBoard.js';
import { renderSharedFiles } from '../sharedFiles.js';
import { inSubject, renderWithSubjectFilter, subjectChip } from '../subjects.js';
import { bindActions, emptyState, sameName, teamChip } from '../ui.js';

const PART_STATUS = { todo: 'to do', doing: 'in progress', done: 'done' };

export function renderMyTasksTab(panel, ctx) {
  renderWithSubjectFilter(panel, ctx, (body, filter) => drawTasks(body, ctx, filter));
}

function drawTasks(panel, ctx, filter) {
  const { user, data, onRefresh, isOverdue, seen } = ctx;
  const mySubmissions = data.mySubmissions || [];
  const tasks = (data.tasks || []).filter(inSubject(filter)).sort((a, b) => {
    const sa = mySubmissions.some((s) => String(s.taskId) === String(a.id)) || a.status === 'done';
    const sb = mySubmissions.some((s) => String(s.taskId) === String(b.id)) || b.status === 'done';
    if (sa !== sb) return sa ? 1 : -1; // things still to do first
    return String(a.dueDate || '9999').localeCompare(String(b.dueDate || '9999'));
  });

  panel.innerHTML = `
    <section class="card">
      <div class="card-header"><h3 class="card-title">Tasks</h3><span class="card-note">Still to do first</span></div>
      ${
        tasks.length === 0
          ? emptyState('No tasks yet.', 'Work assigned to you or your team appears here.')
          : `<div class="stack" id="tasks-list">${tasks
              .map((task) => {
                const submission = mySubmissions.find((s) => String(s.taskId) === String(task.id));
                const done = task.status === 'done';
                const overdue = isOverdue(task);
                const myParts = (data.taskParts || []).filter((p) => String(p.taskId) === String(task.id) && sameName(p.owner, user.name));
                const summary = partsSummary(data, task);
                return `
          <article class="task-item ${done ? 'done' : ''} ${overdue ? 'overdue' : ''}">
            <div class="item-head">
              <h4 class="item-title">${esc(task.title)}${newPill(task.timestamp, seen.tasks)}${overdue ? ' <span class="badge badge-atrisk">Overdue</span>' : ''}</h4>
              <span class="badge ${submission ? 'badge-done' : done ? 'badge-closed' : 'badge-open'}">${submission ? 'Submitted' : done ? 'Closed' : 'To do'}</span>
            </div>
            ${task.description ? `<p class="pre-wrap">${esc(task.description)}</p>` : ''}
            <p class="item-meta">Due ${task.dueDate ? timeHtml(String(task.dueDate).slice(0, 10)) : 'date not set'} · ${subjectChip(data, task.subjectId)} ${teamChip(task.team)} ${linkHtml(task.fileUrl, 'Open the file', '')}</p>
            ${task.mode === 'team' ? `<p class="item-meta">One submission per team${summary ? ` · ${esc(summary)}` : ''}</p>` : ''}
            ${myParts.map((p) => `<p><strong>Your part:</strong> ${esc(p.title)} (${esc(PART_STATUS[p.status] || p.status)}${p.dueDate ? `, due ${timeHtml(p.dueDate)}` : ''})</p>`).join('')}
            <div class="btn-row">${boardButton(task, ctx)}</div>
            <div class="task-submit">
              ${
                submission
                  ? `<p class="text-teal">${sameName(submission.member, user.name) ? 'You' : esc(submission.member)} submitted ${timeHtml(submission.timestamp)}: ${esc(submission.content || '')} ${linkHtml(submission.fileUrl, 'Open the file', '')}</p>`
                  : done
                    ? `<p class="muted">This task is closed.</p>`
                    : submitFormHtml(task)
              }
            </div>
          </article>`;
              })
              .join('')}</div>`
      }
    </section>
    <div data-files></div>
  `;

  renderSharedFiles(panel.querySelector('[data-files]'), ctx, filter);
  bindActions(panel, {
    submit: { 'submit-task': (form) => submitTask(form, onRefresh) },
    click: { 'open-task': (btn) => openTaskBoard(btn.dataset.id, ctx) },
  });
}
