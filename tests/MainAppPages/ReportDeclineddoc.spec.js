const { test, expect } = require('@playwright/test');
const { loginCredentials } = require('../TestData/GlobalVar/global-setup');
const CommonSteps = require('../utils/CommonSteps');
const path = require('path');
test.describe('Declined documents', () => {
test('Verify that revoked document from the In Progress document is available on the declined documents report.', async ({ page }) => {
    const commonSteps = new CommonSteps(page);
    const documentTitle = `Offer Letter declined report ${Date.now()}`;
    // Step 1: Navigate to Base URL and log in
    await commonSteps.navigateToBaseUrl();
    await commonSteps.login();
  //const title = await page.title()
    //Expects page to have a heading with the name of dashboard.
  //expect(title).toBe('Dashboard - OpenSign™');
  await page.getByRole('menuitem', { name: 'Request signatures' }).click();
   
    const fileChooserPromise = page.waitForEvent('filechooser');
  await page.locator('input[type="file"]').click();
  const fileChooser = await fileChooserPromise;
  await fileChooser.setFiles(path.join(__dirname, '../TestData/Samplepdfs/Sample-Joining-Letter.pdf'));
  await page.locator('div').filter({ hasText: /^Signers\*Select\.\.\.$/ }).locator('svg').click();
  await page.getByRole('option', { name: 'Pravin Testing account<pravin' }).click();
  await page.locator('input[name="Name"]').click();
  await expect(page.getByRole('button', { name: 'Next' })).toBeEnabled({ timeout: 90000 }); // Wait up to 90s
  await page.locator('input[name="Name"]').fill(documentTitle);
  await page.locator('input[name="Note"]').fill('Note Offer Letter for QA1144');
  await page.getByRole('button', { name: 'Next' }).click();
  await commonSteps.LoadPlaceholder(page);
  await commonSteps.DragAndDropWidget('signature', 600, 300);
  await page.getByRole('button', { name: 'Next' }).click();
  await page.locator("//div[i[contains(@class,'fa-envelope')] and .//span[text()='Send to Email']]").click();
    await page.getByRole('button', { name: 'Send' }).click();
  await expect(page.locator('#selectSignerModal canvas')).toBeVisible();
  await expect(page.locator('#selectSignerModal')).toContainText('Subsequent signers will get email(s) once you sign the document.');
  await page.locator("//dialog[@id='selectSignerModal']//button[normalize-space()='No']").click();
  // Wait up to 90 seconds for the text to appear
  await page.locator('#renderList').waitFor({ state: 'visible', timeout: 90000 });
  // Now assert the text
  await expect(page.locator('#renderList')).toContainText('In-progress documents');
  await page.locator('.text-base-content > .text-base-content').first().click();
  await page.locator('//span[contains(text(),"Revoke")]').click();
  await expect(page.getByRole('heading')).toContainText('Revoke document');
    await expect(page.locator('#selectSignerModal')).toContainText('Are you sure you want to revoke this document?');
    await page.getByPlaceholder('Reason (optional)').fill('Invalid document');
    await page.getByRole('button', { name: 'Yes' }).click();
    await page.locator('//span[@class="flex items-center mb-0.5" and text()="Documents"]').click();
    await page.getByRole('menuitem', { name: 'Declined' }).click();
    await expect(page.locator('#renderList')).toContainText('Declined documents');
await expect(page.locator('thead')).toContainText('Title');
  await expect(page.locator('thead')).toContainText('Reason');
  await expect(page.locator('thead')).toContainText('Folder');
  await expect(page.locator('thead')).toContainText('File');
  await expect(page.locator('thead')).toContainText('Owner');
  await expect(page.locator('thead')).toContainText('Signers');
  const declinedRow = page.locator('tbody tr').filter({ hasText: documentTitle });
  await expect(declinedRow).toHaveCount(1);
  await expect(declinedRow.locator('.p-2 > .font-semibold')).toContainText(documentTitle);
  await expect(declinedRow.locator('td:nth-child(2)')).toContainText('Invalid document');
  await expect(declinedRow.locator('td:nth-child(3)')).toContainText('OpenSign™ Drive');
  await expect(declinedRow.locator('td:nth-child(4)')).toContainText('Download');
  await expect(declinedRow.locator('td:nth-child(5)')).toContainText('Pravin Testing account');
  await declinedRow.locator('[role="button"][title="View"]').click();
 await expect(page.getByRole('heading')).toContainText('Document declined');
 await expect(page.getByRole('dialog')).toContainText('You cannot sign this document because it has been declined or revoked. Declined/revoked by : pravin+testaccount@nxglabs.in Reason : Invalid document');
 await page.goto(await page.getByRole('menuitem', { name: 'Declined' }).evaluate(element => element.href));
 await expect(page.locator('#renderList')).toContainText('Declined documents');
 await declinedRow.locator('[role="button"][title="Delete"]').click();
 await expect(page.getByRole('heading')).toContainText('Delete document');
  await expect(page.locator('#selectSignerModal')).toContainText('Are you sure you want to delete this document?');
  await page.getByRole('button', { name: 'Yes' }).click();
  await expect(page.locator('#renderList')).toContainText('Record deleted successfully!');
  await expect(page.locator('tbody')).not.toContainText(documentTitle);
  });
});
  