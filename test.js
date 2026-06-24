const { test, expect } = require('@playwright/test');
const fs = require('fs');
const JSZip = require('jszip');

test('PDF to PNG zip conversion', async ({ page }) => {
  await page.goto('http://127.0.0.1:8080');

  // Wait for the download
  const downloadPromise = page.waitForEvent('download');

  // Upload the PDF
  const fileInput = await page.locator('#pdfInput');
  await fileInput.setInputFiles('test.pdf');

  // Click the convert button
  await page.locator('#convertBtn').click();

  const download = await downloadPromise;

  // Save the downloaded zip
  const zipPath = 'downloaded.zip';
  await download.saveAs(zipPath);

  // Read the zip and verify its contents
  const zipData = fs.readFileSync(zipPath);
  const zip = await JSZip.loadAsync(zipData);

  expect(zip.files['slide1.png']).toBeDefined();
  expect(zip.files['slide2.png']).toBeDefined();
  expect(zip.files['slide3.png']).toBeDefined();

  // Clean up
  fs.unlinkSync(zipPath);
});
