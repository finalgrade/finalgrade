import { getByKey } from '@repo/utils'
import { last } from 'remeda'
import type { OptionId } from '#api/library/entites/templates/options/option-id.js'
import type { OptionValueOverrideMap } from '#api/library/entites/templates/options/option-override.js'
import type {
  ResolvedLayerState,
  ResolvedOptionValueDetailsMap,
} from './types.js'

export const resolveOptions = <L extends string>(
  defaults: OptionValueOverrideMap,
  layerStack: ReadonlyArray<{ name: L; overrides?: OptionValueOverrideMap }>
): ResolvedOptionValueDetailsMap<L> => {
  const layers = {} as Record<
    L,
    {
      state: Record<OptionId, ResolvedLayerState<L>>
      effectiveMap: OptionValueOverrideMap
    }
  >

  layerStack.forEach(({ name }) => {
    layers[name] = { effectiveMap: {}, state: {} }
  })

  Object.entries(defaults).forEach(([optionId, { value: defaultValue }]) => {
    let runningValue: unknown = defaultValue
    let runningSource: L = (layerStack[0]?.name ?? '') as L

    layerStack.forEach((layer, index) => {
      if (index === 0) {
        // First layer is always the "definition" — represents the raw defaults
        layers[layer.name].effectiveMap[optionId] = { value: defaultValue }
        layers[layer.name].state[optionId] = {
          effectiveSource: layer.name,
          effectiveValue: defaultValue,
          layer: layer.name,
          resolution: 'inherited',
        }
        return
      }

      const override =
        layer.overrides !== undefined
          ? getByKey(layer.overrides, optionId)
          : undefined

      if (override) {
        layers[layer.name].effectiveMap[optionId] = { value: override.value }
        layers[layer.name].state[optionId] = {
          effectiveSource: layer.name,
          effectiveValue: override.value,
          layer: layer.name,
          localValue: override,
          resolution: 'overridden',
        }

        runningValue = override.value
        runningSource = layer.name
      } else {
        layers[layer.name].effectiveMap[optionId] = { value: runningValue }
        layers[layer.name].state[optionId] = {
          effectiveSource: runningSource,
          effectiveValue: runningValue,
          layer: layer.name,
          resolution: 'inherited',
        }
      }
    })
  })

  const lastLayer = last(layerStack)

  return {
    final: layers[lastLayer?.name as L]?.effectiveMap ?? {},
    layers,
  }
}
