import { test, expect } from '@playwright/test';

const uniqueSuffix = () => `${Date.now()}-${Math.floor(Math.random() * 10000)}`;

test.describe('GoWork End-to-End Flows & Security Regressions', () => {
  test('public landing, security headers, and mobile 375px zero horizontal overflow', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    const response = await page.goto('/en');

    expect(response?.status()).toBe(200);
    const headers = response?.headers() ?? {};
    expect(headers['x-frame-options']).toBe('DENY');
    expect(headers['x-content-type-options']).toBe('nosniff');
    expect(headers['content-security-policy']).toContain("default-src 'self'");

    await expect(page.getByText('GoWork').first()).toBeVisible();

    const hasHorizontalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    expect(hasHorizontalOverflow).toBe(false);

    // Open mobile drawer menu and verify navigation links
    await page.getByRole('button', { name: /open menu/i }).click();
    await expect(page.getByRole('navigation', { name: 'Mobile navigation' })).toBeVisible();
  });

  test('employer & candidate end-to-end hiring flow + security checks', async ({ browser }) => {
    const suffix = uniqueSuffix();
    const employerEmail = `emp-${suffix}@example.com`;
    const candidateEmail = `cand-${suffix}@example.com`;
    const password = 'StrongPassword123!';
    const vacancyTitle = `Platform Engineer ${suffix}`;
    const resumeTitle = `Senior Engineer Resume ${suffix}`;

    // --- 1. Employer registers, updates profile (XSS URL blocked), creates vacancy ---
    const empContext = await browser.newContext();
    const empPage = await empContext.newPage();

    await empPage.goto('/en/register');
    await empPage.fill('#email', employerEmail);
    await empPage.fill('#password', password);
    await empPage.getByRole('button', { name: /employer/i }).click();
    await empPage.check('#terms');
    await empPage.getByRole('button', { name: /register/i }).first().click();

    await empPage.waitForURL('**/en/candidates');

    // Verify JWT is NOT leaked to localStorage
    const leakedToken = await empPage.evaluate(() => window.localStorage.getItem('token'));
    expect(leakedToken).toBeNull();

    // Edit employer profile: attempt javascript: XSS website URL -> must be blocked!
    await empPage.goto('/en/profile/edit');
    await empPage.fill('#companyName', `GoWork Labs ${suffix}`);
    await empPage.fill('#website', 'javascript:alert(1)');
    await empPage.getByRole('button', { name: /save/i }).click();
    await expect(empPage.locator('#website:invalid, [role="alert"]').first()).toBeVisible();

    // Save valid HTTPS website
    await empPage.fill('#website', 'https://example.com');
    await empPage.getByRole('button', { name: /save/i }).click();
    await expect(empPage.getByText(/saved successfully/i).first()).toBeVisible();

    // Create a vacancy
    await empPage.goto('/en/vacancies/create');
    await empPage.locator('input[required]').first().fill(vacancyTitle);
    await empPage.locator('textarea[required]').first().fill('Build secure multilingual systems.');
    await empPage.getByRole('button', { name: /publish vacancy/i }).click();

    await empPage.waitForURL('**/en/my-vacancies');
    await expect(empPage.getByText(vacancyTitle)).toBeVisible();

    // --- 2. Candidate registers, blocked from employer routes, creates resume, filters & applies ---
    const candContext = await browser.newContext();
    const candPage = await candContext.newPage();

    await candPage.goto('/en/register');
    await candPage.fill('#email', candidateEmail);
    await candPage.fill('#password', password);
    await candPage.check('#terms');
    await candPage.getByRole('button', { name: /register/i }).first().click();

    await candPage.waitForURL('**/en/vacancies');

    // Security regression: candidate attempting employer route must be redirected
    await candPage.goto('/en/my-vacancies');
    await candPage.waitForURL('**/en/vacancies');

    // Create an active resume
    await candPage.goto('/en/resumes/new');
    await candPage.locator('input[required]').first().fill(resumeTitle);
    await candPage.getByRole('button', { name: /save/i }).click();
    await candPage.waitForURL('**/en/resumes/**');
    await expect(candPage.getByText(resumeTitle)).toBeVisible();

    // Search for the created vacancy and apply
    await candPage.goto('/en/vacancies');
    await candPage.getByPlaceholder(/search/i).fill(vacancyTitle);
    await candPage.getByRole('button', { name: /search/i }).click();
    await expect(candPage.getByText(vacancyTitle)).toBeVisible();

    await candPage.getByText(vacancyTitle).click();
    await candPage.waitForURL('**/en/vacancies/**');

    await candPage.fill('#apply-cover-letter', 'Excited to join the engineering team.');
    await candPage.getByRole('button', { name: /send application/i }).click();
    await expect(candPage.getByText(/application sent/i).first()).toBeVisible();

    // Candidate views /en/applications and sees the applied vacancy
    await candPage.goto('/en/applications');
    await expect(candPage.getByText(vacancyTitle)).toBeVisible();

    // --- 3. Employer views vacancy applications & updates status to INVITED ---
    await empPage.goto('/en/my-vacancies');
    await empPage.getByRole('link', { name: /applications/i }).first().click();
    await empPage.waitForURL('**/en/vacancies/**/applications');
    await expect(empPage.getByText(resumeTitle)).toBeVisible();

    await empPage
      .getByRole('combobox', { name: /vacancy applications/i })
      .first()
      .selectOption('INVITED');
    await expect(empPage.getByText(/status updated/i).first()).toBeVisible();

    await empContext.close();
    await candContext.close();
  });
});
