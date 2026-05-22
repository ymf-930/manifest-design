import html2canvas from 'html2canvas'

const DEFAULT_IGNORED_SELECTORS = [
  '.grid-background',
  '.selection-handles',
  '.selection-box',
  '.snap-guide',
  '.multi-selection-area',
  '.context-menu-overlay'
]

const shouldIgnoreElement = (element: Element): boolean => {
  return DEFAULT_IGNORED_SELECTORS.some((selector) => element.matches(selector))
}

export const capturePrintTarget = async (target: HTMLElement): Promise<string> => {
  const canvas = await html2canvas(target, {
    backgroundColor: '#ffffff',
    scale: 2,
    useCORS: true,
    logging: false,
    ignoreElements: (element) => shouldIgnoreElement(element)
  })

  return canvas.toDataURL('image/png')
}
