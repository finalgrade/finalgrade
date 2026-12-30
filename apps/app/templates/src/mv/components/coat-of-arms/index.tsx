import type { DetailedHTMLProps, FC, ImgHTMLAttributes } from 'react'
// @ts-expect-error the file exists
import CoatOfArmsSvg from './coat_of_arms_mv_small.svg?react'

export const CoatOfArmsMVsmall: FC<
  DetailedHTMLProps<ImgHTMLAttributes<HTMLImageElement>, HTMLImageElement>
> = (props) => {
  return <CoatOfArmsSvg alt="Wappen von Mecklenburg-Vorpommern" {...props} />
}
