import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const base = process.env.LIVE_URL || 'https://codyssey-reading-1-2-7b31a.web.app';
const dir = new URL('../docs/evidence/', import.meta.url);
await mkdir(dir, { recursive: true });
const browser = await chromium.launch({
  headless: true, ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {})
});
const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
const page = await context.newPage();
const errors = [];
page.on('pageerror', error => errors.push(error.message));
const title = '배포 검증 독서 기록 ' + Date.now();
const updated = title + ' 수정';
const shot = name => page.screenshot({ path: fileURLToPath(new URL(name + '.png', dir)), animations: 'disabled' });
try {
  await page.goto(base, { waitUntil: 'domcontentloaded' });
  await page.getByText('나의 독서 현황').waitFor();
  await page.getByText('아직 독서 기록이 없습니다.').waitFor({ timeout: 30000 });
  await shot('00-home');
  await page.getByRole('link', { name: '새 기록 쓰기' }).click();
  await page.getByRole('button', { name: '저장하기' }).click();
  await page.getByText('책 제목을 입력해 주세요.').waitFor();
  await shot('01-validation');
  await page.getByLabel('책 제목 *').fill(title);
  await page.getByLabel('저자 *').fill('검증용 저자');
  await page.getByLabel('독서 상태').selectOption('완독');
  await page.getByLabel('별점').selectOption('5');
  await page.getByLabel('감상', { exact: true }).fill('실제 배포 환경에서 저장한 검증용 감상입니다.');
  await shot('02-create-form');
  await page.getByRole('button', { name: '저장하기' }).click();
  await page.getByRole('heading', { name: '독서 기록 상세' }).waitFor({ timeout: 30000 });
  await page.getByRole('heading', { name: title }).waitFor();
  const detailUrl = page.url();
  await shot('03-created-detail');
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.getByRole('heading', { name: title }).waitFor({ timeout: 30000 });
  const other = await browser.newContext();
  try {
    const otherPage = await other.newPage();
    await otherPage.goto(detailUrl, { waitUntil: 'domcontentloaded' });
    await otherPage.getByText('기록을 찾을 수 없습니다.').waitFor({ timeout: 30000 });
  } finally {
    await other.close();
  }
  await page.getByRole('link', { name: '수정하기' }).click();
  await page.getByLabel('책 제목 *').fill(updated);
  await shot('04-edit-form');
  await page.getByRole('button', { name: '저장하기' }).click();
  await page.getByRole('heading', { name: updated }).waitFor({ timeout: 30000 });
  await shot('05-updated-detail');
  await page.getByRole('link', { name: '목록으로' }).click();
  await page.getByRole('link', { name: new RegExp(updated) }).waitFor({ timeout: 30000 });
  await page.getByRole('searchbox').fill('검증 독서 기록');
  await shot('06-filtered-list');
  await page.getByRole('link', { name: new RegExp(updated) }).click();
  await page.getByRole('button', { name: '삭제하기' }).click();
  await shot('07-delete-confirmation');
  await page.getByRole('button', { name: '삭제 확인' }).click();
  await page.getByText('아직 독서 기록이 없습니다.').waitFor({ timeout: 30000 });
  await shot('08-deleted-list');
  await page.goto(detailUrl);
  await page.getByText('기록을 찾을 수 없습니다.').waitFor({ timeout: 30000 });
  await page.goto(base + '/unknown-page');
  await page.getByText('페이지를 찾을 수 없습니다.').waitFor();
  assert.deepEqual(errors, []);
  console.log('PASS live create, read, reload, edit, list/search, delete, missing record, 404');
} finally {
  await browser.close();
}
