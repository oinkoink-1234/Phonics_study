import { test, expect } from '@playwright/test';

test('설치된 PWA는 오프라인에서 다시 열리고 카드 학습이 된다', async ({ page, context, browserName }) => {
  test.skip(browserName !== 'chromium', '서비스 워커 네트워크 전환은 Chromium에서 검증');
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /오늘도 한 단어/ })).toBeVisible();
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  await page.reload();
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true);
  await context.setOffline(true);
  await page.reload();
  await page.getByRole('button', { name: '카드 학습', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'cat', exact: true })).toBeVisible();
  await page.getByRole('button', { name: '뜻 보기 ↻' }).click();
  await expect(page.getByText('고양이', { exact: true })).toBeVisible();
});

test('실제 영어 모델로 사진의 단어를 추출한다', async ({ page, browserName }) => {
  test.skip(process.env.REAL_OCR !== '1' || browserName !== 'chromium', '온라인 모델 다운로드가 필요한 선택 검사');
  test.setTimeout(120000);
  await page.goto('/');
  const image = await page.evaluate(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 900;
    canvas.height = 240;
    const context = canvas.getContext('2d')!;
    context.fillStyle = 'white';
    context.fillRect(0, 0, 900, 240);
    context.fillStyle = 'black';
    context.font = '80px Arial';
    context.fillText('cat dog sun', 60, 140);
    return canvas.toDataURL('image/png').split(',')[1];
  });
  await page.getByRole('button', { name: '단어 관리' }).click();
  await page.getByRole('button', { name: '▧ 사진에서 등록' }).click();
  await page.getByLabel('앨범 / 파일 선택').setInputFiles({ name: 'words.png', mimeType: 'image/png', buffer: Buffer.from(image, 'base64') });
  await expect(page.getByLabel('cat 선택')).toBeVisible({ timeout: 100000 });
  await expect(page.getByLabel('sun 선택')).toBeVisible();
});

test('단어 추가, 학습, 복습 기록, 재시작, 백업', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: '단어 관리' }).click();
  await page.getByRole('button', { name: '+ 직접 등록' }).click();
  await page.getByLabel('영단어', { exact: true }).fill('ship');
  await page.getByLabel('한글 뜻', { exact: true }).fill('배');
  await page.getByRole('button', { name: '저장', exact: true }).click();
  await expect(page.getByRole('button', { name: 'ship 수정' })).toBeVisible();
  await page.reload();
  await page.getByRole('button', { name: '카드 학습', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'cat', exact: true })).toBeVisible();
  await page.getByRole('button', { name: '✓ 기억나요' }).click();
  await expect(page.getByText('기록했어요!')).toBeVisible();
  await page.getByRole('button', { name: '← 이전 카드' }).click();
  await expect(page.getByRole('heading', { name: 'ship', exact: true })).toBeVisible();
  await page.getByRole('button', { name: '뜻 보기 ↻' }).click();
  await expect(page.getByText('배', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: '✓ 기억나요' }).click();
  await expect(page.getByText('기록했어요!')).toBeVisible();
  await page.reload();
  await page.getByRole('button', { name: '복습', exact: true }).click();
  const row = page.locator('.word-row').filter({ has: page.getByText('ship', { exact: true }) });
  await expect(row).toContainText('복습 예정');
  await page.getByRole('button', { name: '단어 관리' }).click();
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'JSON 내보내기' }).click();
  expect((await download).suggestedFilename()).toMatch(/sorissok.*json/);
});

test('필기 획은 리사이즈 후 유지되고 취소할 수 있다', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: '쓰기 연습', exact: true }).click();
  const canvas = page.getByLabel('단어 쓰기 연습장');
  const box = (await canvas.boundingBox())!;
  await page.mouse.move(box.x + 30, box.y + 30);
  await page.mouse.down();
  await page.mouse.move(box.x + 150, box.y + 100, { steps: 8 });
  await page.mouse.up();
  await expect(page.getByRole('button', { name: '한 획 취소' })).toBeEnabled();
  await page.setViewportSize({ width: 820, height: 1180 });
  const hasInk = await canvas.evaluate(element => {
    const canvas = element as HTMLCanvasElement;
    return canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height).data.some((value, index) => index % 4 === 3 && value > 0);
  });
  expect(hasInk).toBe(true);
  await page.getByRole('button', { name: '한 획 취소' }).click();
  await expect(page.getByRole('button', { name: '한 획 취소' })).toBeDisabled();
});
