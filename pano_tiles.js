const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();

  const tileUrls = new Set();

  page.on('response', response => {
    const url = response.url();
    if (url.includes('yimj.kuleiman.com') && url.includes('.jpg')) {
      const status = response.status();
      if (status === 200) {
        tileUrls.add(url);
        const headers = response.headers();
        console.log(`[200] ${url}`);
        if (headers['content-length']) {
          console.log(`  Size: ${(parseInt(headers['content-length'])/1024).toFixed(1)} KB`);
        }
      }
    }
  });

  await page.goto('https://www.kuleiman.com/kuleiman/172110/index.html', {
    waitUntil: 'networkidle',
    timeout: 30000
  });

  // Wait for panorama to fully load and tiles to download
  await page.waitForTimeout(15000);

  console.log('\n=== All loaded tile URLs ===');
  for (const url of tileUrls) {
    console.log(url);
  }

  await browser.close();
})();
