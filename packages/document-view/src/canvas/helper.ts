import type { MoveDirection } from './types.js'

/**
 * Constrains a value between a minimum and maximum value
 * @param value - The value to constrain
 * @param min - The minimum value
 * @param max - The maximum value
 * @returns The clamped value between min and max
 */
export const clamp = (value: number, min: number, max: number): number => {
  return Math.min(Math.max(value, min), max)
}

export const isMouseEvent = (
  event: MouseEvent | TouchEvent
): event is MouseEvent => 'clientX' in event

export const getPositionOfEvent = (event: MouseEvent | TouchEvent) => {
  const isMouse = isMouseEvent(event)
  const evtX = isMouse ? event.clientX : event.touches?.[0].clientX
  const evtY = isMouse ? event.clientY : event.touches?.[0].clientY

  return {
    x: Math.round(evtX),
    y: Math.round(evtY),
  }
}

// Helper to detect move direction
export const detectMoveDirection = (
  lastPos: { x: number; y: number },
  currentPos: { x: number; y: number }
): MoveDirection => {
  const deltaX = currentPos.x - lastPos.x
  const deltaY = currentPos.y - lastPos.y

  // If movement is primarily horizontal
  if (Math.abs(deltaX) > Math.abs(deltaY)) {
    return deltaX > 0 ? 'right' : 'left'
  }
  // If movement is primarily vertical
  // biome-ignore lint/style/noUselessElse: this is fine
  else if (Math.abs(deltaY) > Math.abs(deltaX)) {
    return deltaY > 0 ? 'down' : 'up'
  }

  return 'none'
}

// Helper to map a range to another range
export const mapToRange = (
  value: number,
  inMin: number,
  inMax: number,
  outMin: number,
  outMax: number
): number => {
  return ((value - inMin) * (outMax - outMin)) / (inMax - inMin) + outMin
}
