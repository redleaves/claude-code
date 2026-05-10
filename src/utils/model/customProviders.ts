import { clearBetasCaches } from '../betas.js'
import { logForDebugging } from '../debug.js'
import { getSettings_DEPRECATED } from '../settings/settings.js'

export interface CustomModelEntry {
  id: string
  name?: string
  description?: string
  apiKey: string
  baseUrl: string
  providerName: string
}

/**
 * Cache for custom models. Invalidated when the providers array reference changes.
 */
let cachedProvidersRef: unknown = null
let cachedModels: CustomModelEntry[] = []
let cachedModelMap: Map<string, CustomModelEntry> = new Map()

function ensureCache(): { models: CustomModelEntry[]; modelMap: Map<string, CustomModelEntry> } {
  const settings = getSettings_DEPRECATED() || {}
  const providers = settings.customProviders

  // Cache hit: same providers array reference
  if (providers === cachedProvidersRef) {
    return { models: cachedModels, modelMap: cachedModelMap }
  }

  // Cache miss: rebuild
  cachedProvidersRef = providers ?? null
  cachedModels = []
  cachedModelMap = new Map()
  clearBetasCaches()

  if (!providers) {
    return { models: cachedModels, modelMap: cachedModelMap }
  }

  const seen = new Map<string, string>() // modelId → first providerName

  for (const provider of providers) {
    for (const model of provider.models) {
      // Duplicate model ID detection
      const firstProvider = seen.get(model.id)
      if (firstProvider) {
        logForDebugging(
          `[customProviders] Duplicate model ID "${model.id}" in provider "${provider.name}" ` +
          `(already registered by "${firstProvider}"). First registration wins. ` +
          `This may cause credential leakage if providers use different API keys.`,
        )
        continue
      }
      seen.set(model.id, provider.name)

      const entry: CustomModelEntry = {
        id: model.id,
        name: model.name,
        description: model.description,
        apiKey: provider.apiKey,
        baseUrl: provider.baseUrl,
        providerName: provider.name,
      }
      cachedModels.push(entry)
      cachedModelMap.set(model.id, entry)
    }
  }

  return { models: cachedModels, modelMap: cachedModelMap }
}

/**
 * Flatten all custom providers into a list of custom models with their API config.
 * Results are cached until the providers array reference changes.
 */
export function getCustomModels(): CustomModelEntry[] {
  return ensureCache().models
}

/**
 * Find the custom model entry (with API config) for a given model ID.
 * Uses a Map for O(1) lookup. Returns undefined if the model is not a registered custom model.
 */
export function findCustomModel(
  modelId: string,
): CustomModelEntry | undefined {
  return ensureCache().modelMap.get(modelId)
}

/**
 * Check if a model ID is a registered custom model.
 * Uses a Map for O(1) lookup.
 */
export function isCustomModel(modelId: string): boolean {
  return ensureCache().modelMap.has(modelId)
}
