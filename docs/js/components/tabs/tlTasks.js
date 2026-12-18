/**
 * Team leader "Tasks" tab: the team's tasks and who has submitted each one.
 */

import { apiEditTask, apiUpdateTaskStatus } from '../../api.js';
import { esc, linkHtml } from '../../utils.js';
import { timeHtml } from '../../dates.js';
import { renderSubmissionTracker } from '../submissionTracker.js';
import { openEditTaskModal } from '../editModals.js';
import { renderTaskForm, submitFormHtml, submitTask } from '../taskForm.js';
import { boardButton, openTaskBoard, partsSummary } from '../taskBoard.js';
import { renderSharedFiles } from '../sharedFiles.js';
import { inSubject, renderWithSubjectFilter, subjectChip } from '../subjects.js';
import { bindActions, runAction, emptyState, sameName, teamChip } from '../ui.js';

export function renderTeamTasksTab(panel, ctx) {
  panel.innerHTML = '<div id="task-form-shell"></div><div id="tasks-shell"></div>';
  renderTaskForm(panel.querySelector('#task-form-shell'), ctx);
  renderWithSubjectFilter(panel.querySelector('#tasks-shell'), ctx, (body, filter) => drawTasks(body, ctx, filter));
}

function drawTasks(panel, ctx, filter) {
  const { user, data, onRefresh } = ctx;
  const submissions = data.submissions || [];
  const tasks = (data.tasks || []).filter(inSubject(filter)).sort((a, b) => String(b.dueDate || '').localeCompare(String(a.dueDate || '')));

  panel.innerHTML = `
    <section class="card">
      <div class="card-header"><h3 class="card-title">Tasks</h3><span class="card-note">Your team's work in every subject</span></div>
      ${
        tasks.length === 0
          ? emptyState('No tasks for your team yet.', 'Tasks assigned to your team or the whole class appear here.')
          : `<div class="stack">${tasks
              .map((t) => {
                const done = t.status === 'done';
                const sent = submissions.find((s) => String(s.taskId) === String(t.id) && (t.mode === 'team' || sameName(s.member, user.name)));
                const summary = partsSummary(data, t);
                return `
          <article class="task-item ${done ? 'done' : ''}">
            <div class="item-head">
              <h4 class="item-title">${esc(t.title)}</h4>
              <span class="badge ${done ? 'badge-done' : 'badge-open'}">${done ? 'Done' : 'Open'}</span>
            </div>
            ${t.description ? `<p class="muted">${esc(t.description)}</p>` : ''}
            <p class="item-meta">${subjectChip(data, t.subjectId)} ${teamChip(t.team)} ${t.mode === 'team' ? `One submission per team${summary ? ` · ${esc(summary)}` : ''} ·` : ''} due ${t.dueDate ? timeHtml(String(t.dueDate).slice(0, 10)) : 'date not set'} ${linkHtml(t.fileUrl, 'Open the file', '')}</p>
            <div class="btn-row">
              ${boardButton(t, ctx)}
              ${t.subjectId && sameName(t.createdBy, user.name) ? `<button type="button" class="btn btn-secondary btn-sm" data-action="edit-task" data-id="${esc(t.id)}" aria-label="Edit ${esc(t.title)}">Edit</button>` : ''}
              ${!done && t.team === user.team ? `<button type="button" class="btn btn-teal btn-sm btn-relay-task" data-action="done" data-id="${esc(t.id)}">Mark done for the team</button>` : ''}
            </div>
            ${
              sent
                ? `<p class="task-submit text-teal">${sameName(sent.member, user.name) ? 'You' : esc(sent.member)} submitted ${timeHtml(sent.timestamp)} ${linkHtml(sent.fileUrl, 'Open the file', '')}</p>`
                : done
                  ? ''
                  : `<details class="more-fields"><summary>${t.mode === 'team' ? 'Submit for the team' : 'Submit my own work'}</summary>${submitFormHtml(t)}</details>`
            }
          </article>`;
              })
              .join('')}</div>`
      }
    </section>
    <div data-tracker></div>
    <div data-files></div>
  `;

  renderSubmissionTracker(panel.querySelector('[data-tracker]'), { tasks, submissions, roster: data.roster || [], subjects: data.subjects || [] });
  renderSharedFiles(panel.querySelector('[data-files]'), ctx, filter);

  bindActions(panel, {
    submit: { 'submit-task': (form) => submitTask(form, onRefresh) },
    click: {
      'open-task': (btn) => openTaskBoard(btn.dataset.id, ctx),
      'edit-task': (btn) => {
        const task = tasks.find((t) => String(t.id) === btn.dataset.id);
        if (!task) return;
        openEditTaskModal(task, { user, data }, (fields) =>
          runAction(null, '', () => apiEditTask({ id: task.id, fields }), { success: 'Task updated.', onDone: onRefresh }),
        );
      },
      done: (btn) => runAction(btn, '', () => apiUpdateTaskStatus(btn.dataset.id, 'done'), { success: 'Task marked done.', onDone: onRefresh }),
    },
  });
}
