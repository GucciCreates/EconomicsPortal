/**
 * EconomicsPortal — shared files: links to notes, slides and past papers.
 * The files themselves stay in Google Drive (or wherever they are).
 * Students and team leaders share with their own team; leaders with anyone.
 */

import { apiAddResource, apiDeleteResource } from '../api.js';
import { esc, linkHtml } from '../utils.js';
import { timeHtml } from '../dates.js';
import { bindActions, runAction, alertHtml, emptyState, sameName, teamChip, teamOptions } from './ui.js';
import { MAIN_SUBJECT, inSubject, subjectChip, subjectOptions } from './subjects.js';

const KINDS = { notes: 'Notes', slides: 'Slides', past_paper: 'Past paper', doc: 'Working document', other: 'Other' };

export function renderSharedFiles(shell, ctx, filter) {
  const { user, data, onRefresh } = ctx;
  const ownTeamOnly = user.role === 'member' || user.role === 'team_leader';
  const subjects = [MAIN_SUBJECT, ...(data.subjects || []).filter((s) => !s.archived)];
  const files = (data.resources || []).filter(inSubject(filter)).sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  const canRemove = (f) =>
    sameName(f.addedBy, user.name) ||
    user.role === 'group_leader' ||
    (user.role === 'instructor' && !f.subjectId) ||
    (user.role === 'team_leader' && f.team === user.team);

  shell.innerHTML = `
    <section class="card">
      <div class="card-header"><h3 class="card-title">Shared files</h3><span class="card-note">Notes, slides and past papers</span></div>
      ${
        files.length === 0
          ? emptyState('No files shared yet.', 'Add a link below so everyone can find it here.')
          : `<ul class="plain-list">${files
              .map(
                (f) => `
        <li class="list-row">
          <div>
            <strong>${linkHtml(f.url, esc(f.title), '', esc(f.title))}</strong>
            <p class="item-meta">${subjectChip(data, f.subjectId)} ${teamChip(f.team)} ${esc(KINDS[f.kind] || KINDS.other)} · ${esc(f.addedBy)}, ${timeHtml(f.timestamp)}</p>
          </div>
          ${canRemove(f) ? `<button type="button" class="btn btn-danger btn-sm" data-action="remove-file" data-id="${esc(f.id)}" aria-label="Remove ${esc(f.title)}">Remove</button>` : ''}
        </li>`,
              )
              .join('')}</ul>`
      }
      <details class="more-fields">
        <summary>Share a file</summary>
        <div data-feedback aria-live="polite"></div>
        <form data-form="share-file">
          <div class="form-grid form-grid-2">
            <div class="form-group">
              <label class="form-label" for="file-title">Title</label>
              <input type="text" id="file-title" class="form-control" maxlength="200" placeholder="e.g. Chapter 3 notes" required />
            </div>
            <div class="form-group">
              <label class="form-label" for="file-url">Link</label>
              <input type="url" id="file-url" class="form-control" maxlength="1000" placeholder="https://drive.google.com/…" required />
            </div>
            ${
              subjects.length > 1
                ? `<div class="form-group">
              <label class="form-label" for="file-subject">Subject</label>
              <select id="file-subject" class="form-control">${subjectOptions(subjects, filter)}</select>
            </div>`
                : ''
            }
            <div class="form-group">
              <label class="form-label" for="file-kind">Type</label>
              <select id="file-kind" class="form-control">${Object.entries(KINDS).map(([v, l]) => `<option value="${v}">${l}</option>`).join('')}</select>
            </div>
            ${
              ownTeamOnly
                ? ''
                : `<div class="form-group">
              <label class="form-label" for="file-team">Share with</label>
              <select id="file-team" class="form-control">${teamOptions('ALL')}</select>
            </div>`
            }
          </div>
          <p class="form-hint">${ownTeamOnly ? `Shared with Team ${esc(user.team)}. ` : ''}Make sure the link is set so your classmates can open it.</p>
          <button type="submit" class="btn btn-primary btn-sm">Share file</button>
        </form>
      </details>
    </section>`;

  bindActions(shell, {
    submit: {
      'share-file': (form) => {
        const val = (id) => form.querySelector(id)?.value.trim() ?? '';
        runAction(
          form.querySelector('[type="submit"]'),
          'Sharing…',
          () =>
            apiAddResource({
              title: val('#file-title'),
              url: val('#file-url'),
              subjectId: val('#file-subject'),
              kind: val('#file-kind'),
              team: ownTeamOnly ? user.team : val('#file-team'),
            }),
          { success: 'File shared.', onDone: onRefresh, onError: (m) => (shell.querySelector('[data-feedback]').innerHTML = alertHtml(m)) },
        );
      },
    },
    click: {
      'remove-file': (btn) => {
        if (!window.confirmEconomicsAction('Remove this link? The file itself is not deleted.')) return;
        runAction(btn, '', () => apiDeleteResource(btn.dataset.id), { success: 'Link removed.', onDone: onRefresh });
      },
    },
  });
}
