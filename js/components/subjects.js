/**
 * EconomicsPortal — subjects: names, chips, the filter on the Tasks tabs and
 * the group leader's "Manage subjects" dialog.
 *
 * Economics is built in: a blank subjectId means Economics. Other subjects
 * come from the server, which never sends them to the instructor.
 */

import { apiAddSubject, apiEditSubject } from '../api.js';
import { esc } from '../utils.js';
import { openModal } from './modal.js';
import { bindActions, runAction, alertHtml } from './ui.js';

export const MAIN_SUBJECT = { id: '', name: 'Economics', teacher: '', color: 'blue', archived: false };
const ALL = 'all';
const COLORS = [
  ['blue', 'Blue'],
  ['teal', 'Green'],
  ['amber', 'Yellow'],
  ['red', 'Red'],
  ['violet', 'Violet'],
  ['gray', 'Gray'],
];
const colorClass = (c) => `subject-${COLORS.some(([id]) => id === c) ? c : 'gray'}`;

export function subjectOf(data, id) {
  if (!id) return MAIN_SUBJECT;
  return (data.subjects || []).find((s) => String(s.id) === String(id)) || { id, name: 'Other subject', color: 'gray', archived: false };
}

const otherSubjects = (data) => (data.subjects || []).filter((s) => !s.archived);

/** Subject label for a task or file. Left out when the person only has Economics. */
export function subjectChip(data, id) {
  if (!id && !(data.subjects || []).length) return '';
  const s = subjectOf(data, id);
  return `<span class="chip subject-chip ${colorClass(s.color)}">${esc(s.name)}</span>`;
}

/** Subjects this person may assign work in. */
export function assignableSubjects(user, data) {
  return user.role === 'team_leader' ? otherSubjects(data) : [MAIN_SUBJECT, ...otherSubjects(data)];
}

export function subjectOptions(subjects, selected = '') {
  return subjects
    .map((s) => `<option value="${esc(s.id)}"${String(s.id) === String(selected) ? ' selected' : ''}>${esc(s.name)}</option>`)
    .join('');
}

// The chosen filter survives a refresh of the dashboard, but not a reload.
const chosen = {};

export function currentSubject(user, data) {
  const id = chosen[user.name];
  if (id === undefined || id === ALL) return ALL;
  return id === '' || otherSubjects(data).some((s) => s.id === id) ? id : ALL;
}

export const inSubject = (filter) => (row) => filter === ALL || String(row.subjectId || '') === filter;

/**
 * Subject buttons above a list. `draw(body, filter)` fills a fresh element
 * each time, so listeners are never attached twice.
 */
export function renderWithSubjectFilter(shell, ctx, draw) {
  const { user, data } = ctx;
  const subjects = [MAIN_SUBJECT, ...otherSubjects(data)];
  shell.innerHTML = `
    ${
      subjects.length > 1
        ? `<div class="chip-row subject-filter" role="group" aria-label="Show one subject">
        <button type="button" class="filter-chip" data-action="subject" data-id="${ALL}">All subjects</button>
        ${subjects.map((s) => `<button type="button" class="filter-chip" data-action="subject" data-id="${esc(s.id)}">${esc(s.name)}</button>`).join('')}
      </div>`
        : ''
    }
    <div class="stack" data-subject-body></div>`;
  let body = shell.querySelector('[data-subject-body]');

  function show() {
    const filter = currentSubject(user, data);
    shell.querySelectorAll('[data-action="subject"]').forEach((b) => {
      const on = b.dataset.id === filter;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', String(on));
    });
    const fresh = document.createElement('div');
    fresh.className = 'stack';
    fresh.dataset.subjectBody = '';
    body.replaceWith(fresh);
    body = fresh;
    draw(fresh, filter);
  }

  bindActions(shell, {
    click: {
      subject: (btn) => {
        chosen[user.name] = btn.dataset.id;
        show();
      },
    },
  });
  show();
}

/** Group leader: add, rename, archive and restore subjects. */
export function openSubjectManager(ctx) {
  let subjects = ctx.data.subjects || [];
  let editing = null;
  let changed = false;
  const { dialog, overlay } = openModal({
    title: 'Subjects',
    maxWidth: '560px',
    bodyHtml: '<div data-subjects></div>',
    onClose: () => changed && ctx.onRefresh(),
  });
  const root = dialog.querySelector('[data-subjects]');

  function draw(focusId) {
    const s = editing ? subjects.find((x) => x.id === editing) || {} : {};
    root.innerHTML = `
      <p class="modal-intro">Economics is always here. Dr. Numan doesn't see the subjects you add, or anything in them.</p>
      <ul class="plain-list">
        ${subjects
          .map(
            (x) => `
          <li class="list-row">
            <div>
              <span class="chip subject-chip ${colorClass(x.color)}">${esc(x.name)}</span>
              <span class="muted small">${esc(x.archived ? 'Archived: hidden from students' : x.teacher || 'No teacher added')}</span>
            </div>
            <div class="btn-group">
              <button type="button" class="btn btn-secondary btn-sm" data-action="edit" data-id="${esc(x.id)}" aria-label="Edit ${esc(x.name)}">Edit</button>
              <button type="button" class="btn btn-secondary btn-sm" data-action="archive" data-id="${esc(x.id)}" aria-label="${x.archived ? 'Restore' : 'Archive'} ${esc(x.name)}">${x.archived ? 'Restore' : 'Archive'}</button>
            </div>
          </li>`,
          )
          .join('')}
      </ul>
      <div data-feedback aria-live="polite"></div>
      <form data-form="save" class="inset-form">
        <h4 class="item-title">${editing ? `Edit ${esc(s.name)}` : 'Add a subject'}</h4>
        <div class="form-grid form-grid-2">
          <div class="form-group">
            <label class="form-label" for="subject-name">Name</label>
            <input type="text" id="subject-name" class="form-control" maxlength="60" value="${esc(s.name || '')}" placeholder="e.g. Statistics" required />
          </div>
          <div class="form-group">
            <label class="form-label" for="subject-teacher">Teacher <span class="optional">optional</span></label>
            <input type="text" id="subject-teacher" class="form-control" maxlength="100" value="${esc(s.teacher || '')}" />
          </div>
          <div class="form-group">
            <label class="form-label" for="subject-color">Colour</label>
            <select id="subject-color" class="form-control">
              ${COLORS.map(([id, label]) => `<option value="${id}"${(s.color || 'teal') === id ? ' selected' : ''}>${label}</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="btn-row">
          <button type="submit" class="btn btn-primary">${editing ? 'Save subject' : 'Add subject'}</button>
          ${editing ? '<button type="button" class="btn btn-secondary" data-action="cancel">Cancel</button>' : ''}
        </div>
      </form>`;
    if (focusId) root.querySelector(`#${focusId}`)?.focus();
  }

  const save = async (button, call, success) => {
    const res = await runAction(button, '', call, {
      success,
      onError: (m) => (root.querySelector('[data-feedback]').innerHTML = alertHtml(m)),
    });
    if (res && res.code === 'AUTH') return overlay.remove();
    if (!res || !res.ok) return;
    changed = true;
    editing = null;
    subjects = (res.data && res.data.subjects) || subjects;
    draw('subject-name');
  };

  bindActions(root, {
    submit: {
      save: (form) => {
        const fields = {
          name: form.querySelector('#subject-name').value.trim(),
          teacher: form.querySelector('#subject-teacher').value.trim(),
          color: form.querySelector('#subject-color').value,
        };
        const id = editing;
        save(form.querySelector('[type="submit"]'), () => (id ? apiEditSubject(id, fields) : apiAddSubject(fields)), id ? 'Subject saved.' : 'Subject added.');
      },
    },
    click: {
      edit: (btn) => {
        editing = btn.dataset.id;
        draw('subject-name');
      },
      cancel: () => {
        editing = null;
        draw('subject-name');
      },
      archive: (btn) => {
        const s = subjects.find((x) => x.id === btn.dataset.id);
        if (!s) return;
        save(btn, () => apiEditSubject(s.id, { archived: !s.archived }), s.archived ? 'Subject restored.' : 'Subject archived.');
      },
    },
  });
  draw();
}
