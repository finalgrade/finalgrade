import { Chalk, type ChalkInstance } from 'chalk'

export const chalk = new Chalk()

export type ChalkColor = keyof ChalkInstance
