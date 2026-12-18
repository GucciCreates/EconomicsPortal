/**
 * v8 browser tests: subjects, team tasks, parts, comments and shared files.
 * Run: npm run test:e2e
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const { openApp } = require('./harness');
const { createBackend } = require('../gasFakes');

const XSS = '<img src=x onerror="window.__xss=(window.__xss||0)+1">';

async function login(page, name) {
  const chip = page.locator(`.quick-login-chip[data-demo-name="${name}"]`);
  if (await chip.count()) await chip.click();
  else {
    await page.fill('#login-name', name);
    await page.fill('#login-pin', { Danish: '2003' }[name]);
    await page.click('#btn-submit-login');
  }
  await page.waitForSelector('.tab-nav');
  await page.click('.tab-btn[data-tab="tasks"]');
}
async function logout(page) {
  await page.click('#btn-account-menu');
  await page.click('#btn-logout');
  await page.waitForSelector('#form-login');
}
const row = (page, title) => page.locator('tr, article.task-item').filter({ hasText: title }).first();
const closeDialog = async (page) => {
  await page.keyboard.press('Escape');
  await page.waitForSelector('.modal-overlay', { state: 'detached' });
};

test('a group task from start to finish: subject, assign, split, comment, submit once', { timeout: 120000 }, async () => {
  const { browser, page, errors } = await openApp();
  try {
    await login(page, 'Shehroz');
    await page.click('[data-action="subjects"]');
    await page.fill('#subject-name', 'Marketing');
    await page.click('.modal-content form [type=submit]');
    await page.waitForSelector('.modal-content .subject-chip:has-text("Marketing")');
    await closeDialog(page);
    await page.waitForSelector('.subject-filter :text("Marketing")');
    await page.fill('#gl-task-title', 'Poster ' + XSS);
    await page.selectOption('#gl-task-subject', { label: 'Marketing' });
    await page.selectOption('#gl-task-mode', 'team');
    await page.fill('#gl-task-due', '2035-01-10');
    await page.click('#form-gl-add-task [type=submit]');
    await row(page, 'Poster').waitFor();
    await logout(page);

    await login(page, 'Amina');
    await row(page, 'Poster').locator('[data-action="open-task"]').click();
    await page.fill('#part-title', 'Headline');
    await page.selectOption('#part-owner', 'Bilal');
    await page.click('form[data-form="part"] [type=submit]');
    await page.waitForSelector('.list-row:has-text("Headline")');
    await page.fill('#board-comment', 'Please use blue ' + XSS);
    await page.click('form[data-form="comment"] [type=submit]');
    await page.waitForSelector('.doubt-reply:has-text("Please use blue")');
    await closeDialog(page);
    await row(page, '0 of 1 parts done').waitFor();
    assert.equal(await page.evaluate(() => document.activeElement.dataset.action), 'open-task', 'focus returns to the button');
    await logout(page);

    await login(page, 'Bilal');
    await row(page, 'Poster').getByText('Your part:').waitFor();
    await row(page, 'Poster').locator('[data-action="open-task"]').click();
    await page.selectOption('.list-row.is-mine select', 'done');
    await page.waitForSelector('.modal-content :text("1 of 1 done")');
    assert.equal(await page.locator('form[data-form="part"]').count(), 0, "students can't split tasks");
    await closeDialog(page);
    await row(page, 'Poster').locator('.sub-content').fill('Final poster');
    await row(page, 'Poster').locator('form [type=submit]').click();
    await row(page, 'You submitted').waitFor();
    await logout(page);

    await login(page, 'Danish');
    assert.match(await row(page, 'Poster').textContent(), /Bilal submitted/);
    await logout(page);

    await login(page, 'Dr. Numan');
    assert.doesNotMatch(await page.textContent('main'), /Poster|Marketing|Statistics/);
    assert.equal(await page.locator('.subject-filter').count(), 0);
    assert.equal(await page.evaluate(() => window.__xss || 0), 0);
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
});

test('the subject filter narrows tasks and files; a student can share a file', { timeout: 60000 }, async () => {
  const { browser, page, errors } = await openApp();
  try {
    await login(page, 'Bilal');
    await page.click('.subject-filter :text("Statistics")');
    const text = await page.textContent('[data-subject-body]');
    assert.match(text, /Probability worksheet/);
    assert.match(text, /Statistics past paper/);
    assert.doesNotMatch(text, /IS-LM/);
    await page.click('summary:has-text("Share a file")');
    assert.equal(await page.locator('#file-subject option:checked').textContent(), 'Statistics');
    await page.fill('#file-title', 'My formula sheet');
    await page.fill('#file-url', 'https://example.com/sheet');
    await page.click('form[data-form="share-file"] [type=submit]');
    await page.waitForSelector('.list-row:has-text("My formula sheet")');
    assert.equal(await page.getAttribute('.subject-filter .active', 'aria-pressed'), 'true');
    assert.equal(await page.textContent('.subject-filter .active'), 'Statistics', 'the filter survives a save');
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
});

test('team leaders: no Economics in the form, and they can edit only their own tasks', { timeout: 60000 }, async () => {
  const { browser, page, errors } = await openApp();
  try {
    await login(page, 'Amina');
    const options = await page.$$eval('#gl-task-subject option', (o) => o.map((x) => x.textContent));
    assert.ok(options.length && !options.includes('Economics'), options.join());
    assert.equal(await row(page, 'Group presentation').locator('[data-action="edit-task"]').count(), 0);
    await row(page, 'Probability worksheet').locator('[data-action="edit-task"]').click();
    await page.fill('#edit-task-title', 'Probability worksheet 2');
    await page.click('#btn-save-edit-task');
    await row(page, 'Probability worksheet 2').waitFor();
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
});

test('the task dialog fits a phone, and a save in it takes one request', { timeout: 60000 }, async () => {
  const phone = await openApp({ viewport: { width: 390, height: 844 } });
  try {
    for (const who of ['Shehroz', 'Amina', 'Bilal']) {
      await login(phone.page, who);
      await row(phone.page, 'Group presentation').locator('[data-action="open-task"]').click();
      await phone.page.waitForSelector('#board-comment');
      const over = await phone.page.$eval('.modal-content', (el) => el.scrollWidth - el.clientWidth);
      assert.ok(over <= 1, `${who}: the dialog scrolls sideways by ${over}px`);
      await closeDialog(phone.page);
      await logout(phone.page);
    }
  } finally {
    await phone.browser.close();
  }

  const backend = createBackend();
  backend.api.setup();
  backend.api.setPinForUser('Shehroz', '246810');
  const token = backend.post({ action: 'login', name: 'Shehroz', pin: '246810' }).token;
  backend.post({ action: 'addTask', token, title: 'Group report', team: 'Amina', mode: 'team' });
  const { browser, page, apiCalls, errors } = await openApp({ demo: false, backend });
  try {
    await page.fill('#login-name', 'Shehroz');
    await page.fill('#login-pin', '246810');
    await page.click('#btn-submit-login');
    await page.waitForSelector('.tab-nav');
    await page.click('.tab-btn[data-tab="tasks"]');
    await row(page, 'Group report').locator('[data-action="open-task"]').click();
    apiCalls.length = 0;
    await page.fill('#board-comment', 'One request');
    await page.click('form[data-form="comment"] [type=submit]');
    await page.waitForSelector('.doubt-reply:has-text("One request")');
    await closeDialog(page);
    await row(page, 'Comments').or(row(page, 'Parts and comments (1)')).first().waitFor();
    assert.deepEqual(apiCalls, ['addTaskComment']);
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
});
