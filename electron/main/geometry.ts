export const DEFAULT_SIZE = { width: 360, height: 440 }
export const MIN_SIZE = { width: 320, height: 340 }
export const MINI_SIZE = { width: 320, height: 72 }

export function topRight(area: Electron.Rectangle, width: number) {
  return { x: area.x + Math.max(0, area.width - width), y: area.y }
}

export function fitWidget(normalSize: Electron.Size, area: Electron.Size, adapt: boolean, mini: boolean) {
  const availableWidth = Math.max(1, area.width)
  const availableHeight = Math.max(1, area.height)
  const size = mini ? MINI_SIZE : normalSize
  const minimum = mini ? MINI_SIZE : MIN_SIZE
  const zoom = adapt ? Math.min(1, availableWidth / minimum.width, availableHeight / minimum.height) : 1
  return {
    width: adapt ? Math.min(availableWidth, Math.ceil(size.width * zoom)) : size.width,
    height: adapt ? Math.min(availableHeight, Math.ceil(size.height * zoom)) : size.height,
    minWidth: Math.ceil(minimum.width * zoom),
    minHeight: Math.ceil(minimum.height * zoom),
    zoom,
  }
}
