import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { createServer } from 'vite';

if (!process.env.FIRESTORE_EMULATOR_HOST || !process.env.FIREBASE_AUTH_EMULATOR_HOST) {
  throw new Error('Run through the Firebase Emulator Suite.');
}
Object.assign(process.env, {
  VITE_FIREBASE_API_KEY: 'demo-key',
  VITE_FIREBASE_AUTH_DOMAIN: 'demo-codyssey-reading.firebaseapp.com',
  VITE_FIREBASE_PROJECT_ID: 'demo-codyssey-reading',
  VITE_FIREBASE_APP_ID: 'demo-app',
  VITE_USE_FIREBASE_EMULATORS: 'true'
});
const vite = await createServer({ server: { host: '127.0.0.1', port: 4179, strictPort: true } });
let browser;
try {
  await vite.listen();
  browser = await chromium.launch({ headless: true, ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {}) });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const base = 'http://127.0.0.1:4179';
  await page.goto(base);
  await page.getByText('아직 독서 기록이 없습니다.').waitFor();
  await page.getByRole('link', { name: '새 기록 쓰기' }).click();
  await page.getByRole('button', { name: '저장하기' }).click();
  await page.getByText('책 제목을 입력해 주세요.').waitFor();
  await page.getByLabel('책 제목 *').fill('테스트 책');
  await page.getByLabel('저자 *').fill('테스트 저자');
  await page.getByLabel('독서 상태').selectOption('완독');
  await page.getByLabel('별점').selectOption('5');
  await page.getByLabel('감상', { exact: true }).fill('테스트 감상');
  assert.ok(await page.locator('.preview').getByText('테스트 책').isVisible());
  await page.getByRole('button', { name: '저장하기' }).click();
  await page.getByRole('heading', { name: '독서 기록 상세' }).waitFor();
  await page.getByText('테스트 감상').waitFor();
  await page.reload();
  await page.getByText('테스트 감상').waitFor();
  await page.getByRole('link', { name: '수정하기' }).click();
  await page.getByLabel('책 제목 *').fill('수정한 책');
  await page.getByRole('button', { name: '저장하기' }).click();
  await page.getByRole('heading', { name: '수정한 책' }).waitFor();
  await page.getByRole('link', { name: '목록으로' }).click();
  await page.getByRole('searchbox').fill('없는 검색어');
  await page.getByText('검색 결과가 없습니다.').waitFor();
  await page.getByRole('button', { name: '필터 초기화' }).click();
  await page.getByRole('button', { name: '완독', exact: true }).click();
  await page.getByRole('link', { name: /수정한 책/ }).click();
  await page.getByRole('button', { name: '삭제하기' }).click();
  await page.getByRole('button', { name: '삭제 확인' }).click();
  await page.getByText('아직 독서 기록이 없습니다.').waitFor();
  await page.goto(base + '/books/missing-id');
  await page.getByText('기록을 찾을 수 없습니다.').waitFor();
  await page.goto(base + '/unknown');
  await page.getByText('페이지를 찾을 수 없습니다.').waitFor();
  assert.deepEqual(errors, []);
  const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
  await mobile.goto(base);
  await mobile.getByRole('heading', { name: /읽은 시간을/ }).waitFor();
  assert.equal(await mobile.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
  console.log('PASS browser CRUD, validation, preview, search, filter, reload, 404 and mobile layout');
} finally {
  await browser?.close();
  await vite.close();
}
