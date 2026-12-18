/**
 * Subjects, team tasks, parts, comments and shared files (v8).
 * Every scenario runs against BOTH backend/Code.gs and js/demoServer.js, so
 * Demo Mode can't drift from the real rules.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('path');
const { pathToFileURL } = require('url');
const { createBackend } = require('./gasFakes');

const WHO = {
  real: { ins: ['Dr. Numan', '010203'], gl: ['Shehroz', '120100'], ast: ['Sajal', '120200'], tl: ['Amina', '2101'], m1: ['Ramesh', '2102'], m2: ['Mamoon', '2103'], tl2: ['Lareb', '4101'], other: ['Shaiman', '4102'] },
  demo: { ins: ['Dr. Numan', '100200'], gl: ['Shehroz', '111222'], ast: ['Sajal', '111333'], tl: ['Amina', '2101'], m1: ['Bilal', '2002'], m2: ['Danish', '2003'], tl2: ['Lareb', '4101'], other: ['Kamran', '4002'] },
};

async function openServer(kind) {
  const who = WHO[kind];
  let post;
  let backend = null;
  if (kind === 'real') {
    backend = createBackend();
    backend.api.setup();
    Object.values(who).forEach(([name, pin]) => backend.api.setPinForUser(name, pin));
    post = async (p) => backend.post(p);
  } else {
    const mem = () => {
      const m = new Map();
      return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
    };
    globalThis.sessionStorage = mem();
    globalThis.localStorage = mem();
    const demo = await import(pathToFileURL(path.join(__dirname, '..', 'js', 'demoServer.js')).href);
    demo.resetDemoStore();
    post = demo.handleDemoRequest;
  }
  const tokens = {};
  for (const [k, [name, pin]] of Object.entries(who)) {
    const res = await post({ action: 'login', name, pin });
    assert.ok(res.token, `${kind} login ${k}: ${res.error}`);
    tokens[k] = res.token;
  }
  const s = {
    backend,
    name: (k) => who[k][0],
    as: (k, action, p = {}) => post({ ...p, action, token: tokens[k] }),
    data: async (k) => (await post({ action: 'dashboard', token: tokens[k] })).data,
    ok: async (k, action, p) => {
      const res = await s.as(k, action, p);
      assert.equal(res.ok, true, `${action} as ${k}: ${res.error}`);
      return res;
    },
    refused: async (k, action, p, code = 'FORBIDDEN') => {
      const res = await s.as(k, action, p);
      assert.equal(res.code, code, `${action} as ${k} should be ${code}, got ${res.ok ? 'ok' : `${res.code}: ${res.error}`}`);
      return res;
    },
  };
  return s;
}

const ids = (list) => (list || []).map((x) => x.id);
const both = (name, fn) => ['real', 'demo'].forEach((kind) => test(`${name} [${kind}]`, async () => fn(await openServer(kind), kind)));

both('subjects: only the group leader adds them; names are unique; archiving hides them from students', async (s) => {
  const subjectId = (await s.ok('gl', 'addSubject', { name: 'Marketing', color: 'red' })).id;
  await s.refused('gl', 'addSubject', { name: 'marketing' }, 'VALIDATION');
  await s.refused('gl', 'addSubject', { name: 'Economics' }, 'VALIDATION');
  await s.refused('tl', 'addSubject', { name: 'Law' });
  const task = (await s.ok('gl', 'addTask', { title: 'Poster', team: 'ALL', subjectId })).id;
  assert.ok(ids((await s.data('m1')).tasks).includes(task));

  await s.ok('gl', 'editSubject', { id: subjectId, fields: { archived: true } });
  const student = await s.data('m1');
  assert.ok(!ids(student.tasks).includes(task) && !ids(student.subjects).includes(subjectId));
  assert.ok(ids((await s.data('gl')).tasks).includes(task), 'the group leader still sees it');
  await s.refused('gl', 'addTask', { title: 'More', team: 'ALL', subjectId }, 'VALIDATION');
  await s.ok('gl', 'editSubject', { id: subjectId, fields: { archived: false } });
  assert.ok(ids((await s.data('m1')).tasks).includes(task), 'restoring brings it back');
});

both('who can assign: team leaders only in other subjects for their own team; the instructor only Economics', async (s) => {
  const subjectId = (await s.ok('gl', 'addSubject', { name: 'Marketing' })).id;
  await s.refused('tl', 'addTask', { title: 'A', team: 'Amina' });
  await s.refused('tl', 'addTask', { title: 'A', team: 'ALL', subjectId });
  await s.refused('tl', 'addTask', { title: 'A', team: 'Lareb', subjectId });
  await s.refused('m1', 'addTask', { title: 'A', team: 'Amina', subjectId });
  await s.refused('ins', 'addTask', { title: 'A', team: 'ALL', subjectId });
  await s.refused('gl', 'addTask', { title: 'A', team: 'ALL', subjectId: 'nope' }, 'VALIDATION');
  const mine = (await s.ok('tl', 'addTask', { title: 'Survey', team: 'Amina', subjectId })).id;
  const fromLeader = (await s.ok('gl', 'addTask', { title: 'Report', team: 'Amina', subjectId })).id;

  await s.ok('tl', 'editTask', { id: mine, fields: { title: 'Survey 2' } });
  await s.refused('tl', 'editTask', { id: mine, fields: { team: 'ALL' } });
  await s.refused('tl', 'editTask', { id: mine, fields: { subjectId: '' } });
  await s.refused('tl', 'editTask', { id: fromLeader, fields: { title: 'X' } });
  await s.refused('tl2', 'editTask', { id: mine, fields: { title: 'X' } });
  await s.refused('ins', 'editTask', { id: mine, fields: { title: 'X' } });
  await s.refused('ins', 'updateTaskStatus', { id: mine, status: 'done' });
});

both('the instructor never receives anything from another subject, in the dashboard or the log', async (s) => {
  const subjectId = (await s.ok('gl', 'addSubject', { name: 'Marketing' })).id;
  const task = (await s.ok('gl', 'addTask', { title: 'SECRET task', team: 'ALL', subjectId, mode: 'team' })).id;
  const part = (await s.ok('tl', 'addTaskPart', { taskId: task, title: 'SECRET part', owner: s.name('m1') })).id;
  await s.ok('m1', 'updatePartStatus', { id: part, status: 'doing' });
  await s.ok('tl', 'editTaskPart', { id: part, fields: { title: 'SECRET part 2' } });
  const comment = (await s.ok('m1', 'addTaskComment', { taskId: task, message: 'SECRET comment' })).id;
  const file = (await s.ok('m1', 'addResource', { title: 'SECRET file', url: 'https://example.com/a', team: 'Amina', subjectId })).id;
  const sub = (await s.ok('m1', 'addSubmission', { taskId: task, content: 'SECRET work' })).id;
  await s.ok('tl', 'requestGrading', { submissionId: sub, reviewNotes: 'SECRET note' });
  await s.ok('gl', 'editTask', { id: task, fields: { description: 'SECRET text' } });
  await s.ok('m1', 'deleteTaskComment', { id: comment });
  await s.ok('tl', 'deleteTaskPart', { id: part });
  await s.ok('m1', 'deleteResource', { id: file });
  await s.ok('gl', 'updateTaskStatus', { id: task, status: 'done' });
  const econ = (await s.ok('gl', 'addTask', { title: 'Visible essay', team: 'ALL' })).id;

  const data = await s.data('ins');
  assert.deepEqual(data.subjects, []);
  assert.ok(ids(data.tasks).includes(econ));
  assert.ok([...data.tasks, ...data.resources].every((x) => !x.subjectId));
  const log = (await s.ok('ins', 'auditLog')).entries;
  const leak = new RegExp(`SECRET|Marketing|${[subjectId, task, part, comment, file, sub].join('|')}`);
  assert.doesNotMatch(JSON.stringify(data), leak);
  assert.doesNotMatch(JSON.stringify(log), leak);
  assert.ok(log.some((e) => e.targetId === econ), 'Economics entries are still there');
  assert.ok((await s.ok('gl', 'auditLog')).entries.some((e) => e.targetId === task), 'the group leader sees it all');
  await s.refused('ins', 'addTaskComment', { taskId: task, team: 'Amina', message: 'hi' });
  await s.refused('ins', 'addResource', { title: 'x', url: 'https://example.com', team: 'ALL', subjectId });
});

both('a task moved out of Economics takes its history with it', async (s) => {
  const subjectId = (await s.ok('gl', 'addSubject', { name: 'Marketing' })).id;
  const task = (await s.ok('gl', 'addTask', { title: 'Moved', team: 'ALL' })).id;
  await s.ok('m1', 'addSubmission', { taskId: task, content: 'work' });
  await s.ok('gl', 'editTask', { id: task, fields: { subjectId } });
  assert.doesNotMatch(JSON.stringify((await s.ok('ins', 'auditLog')).entries), new RegExp(task));
});

both('one team submission counts for the whole team, and only once', async (s) => {
  const task = (await s.ok('gl', 'addTask', { title: 'Presentation', team: 'ALL', mode: 'team' })).id;
  await s.ok('m1', 'addSubmission', { taskId: task, content: 'Slides' });
  const again = await s.refused('m2', 'addSubmission', { taskId: task, content: 'Slides too' }, 'VALIDATION');
  assert.match(again.error, new RegExp(s.name('m1')));
  const has = async (k) => (await s.data(k)).mySubmissions.some((x) => x.taskId === task);
  assert.equal(await has('m2'), true, 'a teammate sees it as submitted');
  assert.equal(await has('other'), false, 'another team does not see it');
  await s.ok('other', 'addSubmission', { taskId: task, content: 'Our slides' });
  await s.refused('gl', 'editTask', { id: task, fields: { mode: 'individual' } }, 'VALIDATION');
  const solo = (await s.ok('gl', 'addTask', { title: 'Essay', team: 'ALL' })).id;
  await s.ok('m1', 'addSubmission', { taskId: solo, content: 'Mine' });
  assert.ok(!(await s.data('m2')).mySubmissions.some((x) => x.taskId === solo), "a classmate's own work stays private");
});

both('parts: leaders split the work, the owner updates it, other teams are kept out', async (s) => {
  const task = (await s.ok('gl', 'addTask', { title: 'Presentation', team: 'ALL', mode: 'team' })).id;
  const solo = (await s.ok('gl', 'addTask', { title: 'Essay', team: 'ALL' })).id;
  await s.refused('tl', 'addTaskPart', { taskId: solo, title: 'x', owner: s.name('m1') }, 'VALIDATION');
  await s.refused('tl', 'addTaskPart', { taskId: task, title: 'x', owner: s.name('other') }, 'VALIDATION');
  await s.refused('m1', 'addTaskPart', { taskId: task, title: 'x', owner: s.name('m1') });
  const part = (await s.ok('tl', 'addTaskPart', { taskId: task, team: 'Lareb', title: 'Intro', owner: s.name('m1'), dueDate: '2030-01-05' })).id;
  const saved = (await s.data('m2')).taskParts.find((p) => p.id === part);
  assert.equal(saved.team, 'Amina', "a team leader can't write into another team");
  assert.equal(saved.dueDate, '2030-01-05');
  assert.ok(!ids((await s.data('other')).taskParts).includes(part));

  await s.ok('m1', 'updatePartStatus', { id: part, status: 'done' });
  await s.refused('m2', 'updatePartStatus', { id: part, status: 'todo' });
  await s.refused('other', 'updatePartStatus', { id: part, status: 'todo' });
  await s.refused('tl2', 'deleteTaskPart', { id: part });
  await s.refused('tl', 'updatePartStatus', { id: part, status: 'later' }, 'VALIDATION');
  await s.refused('gl', 'editTask', { id: task, fields: { team: 'Lareb' } }, 'VALIDATION');
  await s.ok('gl', 'addTaskPart', { taskId: task, team: 'Lareb', title: 'Their intro', owner: s.name('other') });
});

both('comments stay inside the team; leaders can read them', async (s) => {
  const task = (await s.ok('gl', 'addTask', { title: 'Presentation', team: 'ALL' })).id;
  const c = (await s.ok('m1', 'addTaskComment', { taskId: task, team: 'Lareb', message: 'Hello team' })).id;
  const sees = async (k) => ids((await s.data(k)).taskComments).includes(c);
  assert.deepEqual([await sees('m2'), await sees('tl'), await sees('gl'), await sees('ast')], [true, true, true, true]);
  assert.deepEqual([await sees('other'), await sees('tl2')], [false, false]);
  await s.refused('m2', 'deleteTaskComment', { id: c });
  await s.refused('tl2', 'deleteTaskComment', { id: c });
  await s.refused('gl', 'addTaskComment', { taskId: task, message: 'Which team?' }, 'VALIDATION');
  const amina = (await s.ok('gl', 'addTask', { title: 'Amina only', team: 'Amina' })).id;
  await s.refused('other', 'addTaskComment', { taskId: amina, message: 'hi' });
  await s.ok('tl', 'deleteTaskComment', { id: c });
});

both('shared files: students share with their own team, leaders with everyone', async (s) => {
  const file = (await s.ok('m1', 'addResource', { title: 'Notes', url: 'https://example.com/n', kind: 'notes', team: 'Amina' })).id;
  await s.refused('m1', 'addResource', { title: 'Notes', url: 'https://example.com/n', team: 'ALL' });
  await s.refused('m1', 'addResource', { title: 'Notes', url: 'javascript:alert(1)', team: 'Amina' }, 'VALIDATION');
  await s.refused('m1', 'addResource', { title: 'Notes', url: '', team: 'Amina' }, 'VALIDATION');
  const all = (await s.ok('ast', 'addResource', { title: 'Past paper', url: 'https://example.com/p', team: 'ALL' })).id;
  const other = ids((await s.data('other')).resources);
  assert.ok(other.includes(all) && !other.includes(file));
  await s.refused('m2', 'deleteResource', { id: file });
  await s.refused('tl', 'deleteResource', { id: all });
  await s.ok('tl', 'deleteResource', { id: file });
});

const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

test('emails: reminders know about team submissions and parts; the Monday summary is Economics only', async () => {
  const s = await openServer('real');
  const b = s.backend;
  const subjectId = (await s.ok('gl', 'addSubject', { name: 'Marketing' })).id;
  await s.ok('m1', 'setReminders', { reminders: true, email: 'one@example.com' });
  await s.ok('m2', 'setReminders', { reminders: true, email: 'two@example.com' });
  const task = (await s.ok('gl', 'addTask', { title: 'Campaign', team: 'Amina', subjectId, mode: 'team', dueDate: '2035-01-01' })).id;
  await s.ok('tl', 'addTaskPart', { taskId: task, title: 'Slogan', owner: s.name('m1'), dueDate: today() });
  assert.equal(b.api.sendDeadlineReminders(), 1);
  assert.equal(b.mail.sent.at(-1).to, 'one@example.com');
  assert.match(b.mail.sent.at(-1).body, /Your part of Campaign: Slogan \(Marketing/);

  await s.ok('gl', 'editTask', { id: task, fields: { dueDate: today() } });
  assert.equal(b.api.sendDeadlineReminders(), 2, 'the whole team is reminded');
  await s.ok('m2', 'addSubmission', { taskId: task, content: 'done' });
  assert.equal(b.api.sendDeadlineReminders(), 0, 'one submission clears the team');

  b.props.INSTRUCTOR_EMAIL = 'numan@example.com';
  const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  await s.ok('gl', 'addTask', { title: 'Hidden marketing', team: 'ALL', subjectId, dueDate: yesterday });
  const econ = (await s.ok('gl', 'addTask', { title: 'Team essay', team: 'Amina', mode: 'team', dueDate: yesterday })).id;
  b.api.sendWeeklySummary();
  assert.doesNotMatch(b.mail.sent.at(-1).body, /Hidden marketing/);
  assert.match(b.mail.sent.at(-1).body, /Team essay/);
  await s.ok('m1', 'addSubmission', { taskId: econ, content: 'done' });
  b.api.sendWeeklySummary();
  assert.doesNotMatch(b.mail.sent.at(-1).body, /Team essay/);
});

test('upgrading: a v7 sheet gains the new columns and tabs, and old tasks stay in Economics', async () => {
  const s = await openServer('real');
  const b = s.backend;
  const sheet = b.ss.getSheetByName('Tasks');
  sheet.data = [
    ['id', 'title', 'description', 'team', 'dueDate', 'fileUrl', 'createdBy', 'status', 'timestamp'],
    ['old-1', 'Old task', '', 'ALL', '2026-11-30', '', 'Shehroz', 'open', new Date()],
  ];
  b.api.setup();
  b.api.setup();
  assert.deepEqual(sheet.data[0].filter(Boolean).slice(-2), ['subjectId', 'mode']);
  ['Subjects', 'TaskParts', 'TaskComments', 'Resources'].forEach((n) => assert.ok(b.ss.getSheetByName(n), n));
  for (const k of ['ins', 'gl', 'tl', 'm1']) {
    const t = (await s.data(k)).tasks.find((x) => x.id === 'old-1');
    assert.ok(t, `${k} still sees the old task`);
    assert.equal(t.subjectId, '');
    assert.equal(t.mode, 'individual');
  }
});
