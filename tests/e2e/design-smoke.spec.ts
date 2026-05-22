import { test, expect } from '@playwright/test'

const CONTROL_KEY = process.platform === 'darwin' ? 'Meta' : 'Control'

const bootstrapDesignPage = async (page: Parameters<typeof test>[0]['page']) => {
  await page.addInitScript(() => {
    ;(window as any).__e2eWindowErrors = []
    window.addEventListener('error', (event) => {
      ;(window as any).__e2eWindowErrors.push({
        message: event.message,
        filename: event.filename,
        lineno: event.lineno,
        colno: event.colno,
        stack: (event.error as Error | undefined)?.stack || ''
      })
    })
  })

  const pageErrors: string[] = []
  const consoleErrors: string[] = []
  const failedResponses: string[] = []

  page.on('pageerror', (error) => {
    pageErrors.push(`${error.message}\n${error.stack || ''}`)
  })
  page.on('console', (message) => {
    if (message.type() === 'error') {
      consoleErrors.push(message.text())
    }
  })
  page.on('response', async (response) => {
    if (response.status() >= 400) {
      const body = (await response.text()).slice(0, 500)
      failedResponses.push(`${response.status()} ${response.url()}\n${body}`)
    }
  })

  await page.goto('/design', { waitUntil: 'domcontentloaded' })
  await page.waitForLoadState('networkidle')
  await page.waitForURL('**/design')

  const designContainer = page.locator('.design-container')
  const isVisible = await designContainer.isVisible()
  if (!isVisible) {
    const html = await page.content()
    const windowErrors = await page.evaluate(() => (window as any).__e2eWindowErrors || [])
    throw new Error(
      [
        `Design container not visible.`,
        `URL: ${page.url()}`,
        `Title: ${await page.title()}`,
        `PageErrors: ${pageErrors.join(' | ') || 'none'}`,
        `ConsoleErrors: ${consoleErrors.join(' | ') || 'none'}`,
        `WindowErrors: ${JSON.stringify(windowErrors) || 'none'}`,
        `FailedResponses: ${failedResponses.join('\n---\n') || 'none'}`,
        `HTML: ${html.slice(0, 1200)}`
      ].join('\n')
    )
  }

  await expect(designContainer).toBeVisible({ timeout: 15000 })
  expect(pageErrors, `页面运行时错误: ${pageErrors.join(' | ')}`).toEqual([])
  await expect(page.locator('.canvas')).toBeVisible({ timeout: 15000 })
  await expect(page.locator('.component-item').first()).toBeVisible()
}

test.describe('Design Page Smoke', () => {
  test('can add component and perform copy/paste + undo/redo', async ({ page }) => {
    await bootstrapDesignPage(page)

    const textComponentButton = page.locator('.component-item').filter({ hasText: '文本' }).first()
    await textComponentButton.click()

    const components = page.locator('.canvas-component')
    await expect(components).toHaveCount(1)

    await page.keyboard.press(`${CONTROL_KEY}+c`)
    await page.keyboard.press(`${CONTROL_KEY}+v`)
    await expect(components).toHaveCount(2)

    await page.keyboard.press(`${CONTROL_KEY}+z`)
    await expect(components).toHaveCount(1)

    await page.keyboard.press(`${CONTROL_KEY}+y`)
    await expect(components).toHaveCount(2)
  })

  test('can save template and load it back', async ({ page }) => {
    await bootstrapDesignPage(page)

    await page.evaluate(() => {
      localStorage.removeItem('design-templates')
      localStorage.removeItem('design_templates')
    })
    await page.reload({ waitUntil: 'domcontentloaded' })
    await page.waitForLoadState('networkidle')
    await expect(page.locator('.design-container')).toBeVisible({ timeout: 15000 })

    const textComponentButton = page.locator('.component-item').filter({ hasText: '文本' }).first()
    await textComponentButton.click()
    const components = page.locator('.canvas-component')
    await expect(components).toHaveCount(1)

    const toolbarButtons = page.locator('.toolbar .ant-space .ant-btn')

    await toolbarButtons.nth(4).click()
    const templateModal = page.locator('.ant-modal').filter({ hasText: '模板管理' })
    await expect(templateModal).toBeVisible()
    await templateModal.getByRole('tab', { name: '保存模板' }).click()
    await templateModal.getByPlaceholder('请输入模板名称').fill('E2E_模板_回归')
    await templateModal.getByRole('button', { name: '保存模板' }).click()
    await templateModal.locator('.ant-modal-close').click()
    await expect(templateModal).toBeHidden()

    await toolbarButtons.nth(0).click()
    await expect(components).toHaveCount(0)

    await toolbarButtons.nth(2).click()
    await expect(templateModal).toBeVisible()
    await templateModal.locator('.template-card').filter({ hasText: 'E2E_模板_回归' }).first().click()
    await expect(components).toHaveCount(1)
  })

  test('loads print engine/mode preferences and migrates legacy keys', async ({ page }) => {
    await bootstrapDesignPage(page)

    const printButton = page.locator('.print-trigger-btn')
    const printModal = page.locator('.ant-modal').filter({ hasText: '打印设置' })

    await page.evaluate(() => {
      localStorage.setItem('manifest-print-engine', 'clodop')
      localStorage.setItem('manifest-print-mode', 'native')
    })
    await page.reload({ waitUntil: 'domcontentloaded' })
    await page.waitForLoadState('networkidle')
    await expect(page.locator('.design-container')).toBeVisible({ timeout: 15000 })
    await printButton.click()
    await expect(printModal).toBeVisible()
    await expect(page.locator('.print-engine-select .ant-select-selection-item')).toContainText(/clodop/i)
    await expect(page.locator('.print-mode-select .ant-select-selection-item')).toContainText('原生模式')
    await printModal.getByRole('button', { name: /取\s*消/ }).click()

    await page.evaluate(() => {
      localStorage.removeItem('manifest-print-engine')
      localStorage.removeItem('manifest-print-mode')
      localStorage.setItem('print_engine', 'browser')
      localStorage.setItem('print_mode', 'image')
    })
    await page.reload({ waitUntil: 'domcontentloaded' })
    await page.waitForLoadState('networkidle')
    await expect(page.locator('.design-container')).toBeVisible({ timeout: 15000 })
    await printButton.click()
    await expect(printModal).toBeVisible()
    await expect(page.locator('.print-engine-select .ant-select-selection-item')).toContainText('浏览器')
    await expect(page.locator('.print-mode-select')).toHaveCount(0)
    await expect(printModal).toContainText('浏览器引擎固定为截图模式，无需选择打印模式')
    await printModal.getByRole('button', { name: /取\s*消/ }).click()

    await expect.poll(async () => {
      return page.evaluate(() => localStorage.getItem('manifest-print-engine'))
    }).toBe('browser')

    await expect.poll(async () => {
      return page.evaluate(() => localStorage.getItem('manifest-print-mode'))
    }).toBe('image')
  })
})
