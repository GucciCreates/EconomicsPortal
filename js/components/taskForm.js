/**
 * EconomicsPortal — the "Assign a task" card, and the submit form on a task.
 * Leaders assign to anyone; team leaders to their own team, outside Economics.
 */

import { apiAddTask, apiAddSubmission } from '../api.js';
import { esc, slug } from '../utils.js';
import { bindActions, runAction, alertHtml, emptyState, teamOptions } from './ui.js';
import { assignableSubjects, currentSubject, openSubjectManager, subjectOptions } from './subjects.js';

export const MODE_LABELS = { individual: 'Each student submits', team: 'One submission per team' };

export function modeOptions(selected = 'individual') {
  return Object.entries(MODE_LABELS)
    .map(([v, label]) => `<option value="${v}"${v === selected ? ' selected' : ''}>${label}</option>`)
    .join('');
}

export function renderTaskForm(shell, ctx) {
  const { user, data, onRefresh } = ctx;
  const teamOnly = user.role === 'team_leader';
  const canManage = user.role === 'group_leader';
  const subjects = assignableSubjects(user, data);

  shell.innerHTML = `
    <section class="card">
      <div class="card-header">
        <h3 class="card-title">${teamOnly ? 'Assign a task to your team' : 'Assign a task'}</h3>
        ${canManage ? '<button type="button" class="btn btn-secondary btn-sm" data-action="subjects">Manage subjects</button>' : ''}
      </div>
      ${
        subjects.length === 0
          ? emptyState('No other subjects yet.', 'Economics tasks are set for you. Once Shehroz adds another subject, you can assign tasks in it here.')
          : `<div id="task-feedback" aria-live="polite"></div>
      <form id="form-gl-add-task" data-form="add-task">
        <div class="form-group">
          <label class="form-label" for="gl-task-title">Title</label>
          <input type="text" id="gl-task-title" class="form-control" maxlength="200" placeholder="e.g. Problem set 4" required />
        </div>
        <div class="form-grid form-grid-2">
          ${
            subjects.length > 1 || teamOnly
              ? `<div class="form-group">
            <label class="form-label" for="gl-task-subject">Subject</label>
            <select id="gl-task-subject" class="form-control">${subjectOptions(subjects, currentSubject(user, data))}</select>
          </div>`
              : ''
          }
          ${
            teamOnly
              ? ''
              : `<div class="form-group">
            <label class="form-label" for="gl-task-team">For</label>
            <select id="gl-task-team" class="form-control">${teamOptions('ALL')}</select>
          </div>`
          }
          <div class="form-group">
            <label class="form-label" for="gl-task-mode">How it's submitted</label>
            <select id="gl-task-mode" class="form-control">${modeOptions()}</select>
          </div>
          <div class="form-group">
            <label class="form-label" for="gl-task-due">Due date</label>
            <input type="date" id="gl-task-due" class="form-control" required />
          </div>
        </div>
        <div class="form-group">
          <label class="form-label" for="gl-task-desc">Instructions</label>
          <textarea id="gl-task-desc" class="form-control" rows="2" maxlength="5000" placeholder="What to do and how it's marked"></textarea>
        </div>
        <div class="form-group">
          <label class="form-label" for="gl-task-file">Link to the file <span class="optional">optional</span></label>
          <input type="url" id="gl-task-file" class="form-control" placeholder="https://drive.google.com/…" />
        </div>
        <button type="submit" class="btn btn-primary">Assign task</button>
      </form>`
      }
    </section>`;

  bindActions(shell, {
    click: { subjects: () => openSubjectManager(ctx) },
    submit: {
      'add-task': (form) => {
        const val = (id) => form.querySelector(id)?.value.trim() ?? '';
        runAction(
          form.querySelector('button[type="submit"]'),
          'Assigning…',
          () =>
            apiAddTask({
              title: val('#gl-task-title'),
              description: val('#gl-task-desc'),
              subjectId: val('#gl-task-subject'),
              team: teamOnly ? user.team : val('#gl-task-team'),
              mode: val('#gl-task-mode'),
              dueDate: val('#gl-task-due'),
              fileUrl: val('#gl-task-file'),
            }),
          {
            success: 'Task assigned.',
            onDone: onRefresh,
            onError: (m) => (shell.querySelector('#task-feedback').innerHTML = alertHtml(m)),
          },
        );
      },
    },
  });
}

export function submitFormHtml(task) {
  const id = slug(task.id);
  const forTeam = task.mode === 'team';
  return `
    <form class="form-submit-task" data-form="submit-task" data-task-id="${esc(task.id)}">
      <div class="form-grid form-grid-2">
        <div class="form-group">
          <label class="form-label" for="sub-content-${esc(id)}">What you're submitting</label>
          <input type="text" id="sub-content-${esc(id)}" class="form-control sub-content" maxlength="5000" placeholder="e.g. Questions 1–5 with diagrams" required />
        </div>
        <div class="form-group">
          <label class="form-label" for="sub-file-${esc(id)}">Link to your file <span class="optional">optional</span></label>
          <input type="url" id="sub-file-${esc(id)}" class="form-control sub-file" placeholder="https://drive.google.com/…" />
        </div>
      </div>
      <button type="submit" class="btn btn-primary btn-sm">${forTeam ? 'Submit for the team' : 'Submit'}</button>
      ${forTeam ? '<span class="muted small">One submission counts for everyone on your team.</span>' : ''}
    </form>`;
}

export function submitTask(form, onRefresh) {
  return runAction(
    form.querySelector('button[type="submit"]'),
    'Submitting…',
    () =>
      apiAddSubmission({
        taskId: form.dataset.taskId,
        content: form.querySelector('.sub-content').value.trim(),
        fileUrl: form.querySelector('.sub-file').value.trim(),
      }),
    { success: 'Submitted.', onDone: onRefresh },
  );
}
