import { useMemo } from 'react'

export function useMmToPx(): (mm: number) => number {
  return useMemo(() => {
    const div = document.createElement('div')
    div.style.width = '1mm'
    div.style.position = 'absolute'
    div.style.visibility = 'hidden'
    document.body.appendChild(div)

    const pxPerMm = Number.parseFloat(getComputedStyle(div).width)

    document.body.removeChild(div)

    return (mm) => mm * pxPerMm
  }, [])
}
