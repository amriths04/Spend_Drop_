const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  });
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', err => errors.push('PAGE ERROR: ' + err.message));

  await page.goto('http://localhost:5173/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);
  await page.click('text=Buckets');
  await page.waitForTimeout(800);

  // Create a bucket
  await page.click('text=Create Bucket');
  await page.waitForTimeout(300);
  await page.fill('input[placeholder="Bucket name"]', 'Test Bucket');
  await page.locator('.space-y-3 button:has-text("Create")').last().click({ force: true });
  await page.waitForTimeout(500);

  const menuBtn = await page.$('.bucket-menu');
  const box = await menuBtn.boundingBox();
  console.log('Menu button box:', JSON.stringify(box), 'size:', box.width + 'x' + box.height);

  const items = await page.$$('[id^="bucket-menu-"]');
  const checkOpen = async () => {
    for (const item of items) {
      const cls = await item.getAttribute('class');
      const vis = await item.isVisible();
      if (vis && !cls.includes('hidden')) return true;
    }
    return false;
  };

  // Test 1: center click
  await menuBtn.click({ position: { x: box.width / 2, y: box.height / 2 }, force: true });
  await page.waitForTimeout(400);
  const c1 = await checkOpen();
  // toggle closed
  await menuBtn.click({ position: { x: box.width / 2, y: box.height / 2 }, force: true });
  await page.waitForTimeout(200);

  // Test 2: top-left edge
  await menuBtn.click({ position: { x: 2, y: 2 }, force: true });
  await page.waitForTimeout(400);
  const c2 = await checkOpen();
  await menuBtn.click({ position: { x: box.width / 2, y: box.height / 2 }, force: true });
  await page.waitForTimeout(200);

  // Test 3: bottom-right edge
  const cornerEl = await page.evaluate((b) => {
    const el = document.elementFromPoint(b.x + b.width - 2, b.y + b.height - 2);
    return el ? { tag: el.tagName, class: el.className?.toString().substring(0,60) } : null;
  }, box);
  console.log('Element at bottom-right corner:', JSON.stringify(cornerEl));

  await menuBtn.click({ position: { x: box.width - 2, y: box.height - 2 }, force: true });
  await page.waitForTimeout(400);
  const c3 = await checkOpen();

  console.log('Center click opens menu:', c1);
  console.log('Top-left edge click opens menu:', c2);
  console.log('Bottom-right edge click opens menu:', c3);
  if (errors.length) console.log('Errors:', errors.join('\n'));
  console.log('RESULT:', (c1 && c2 && c3) ? 'PASS - menu clickable everywhere' : 'FAIL');
  await browser.close();
})();