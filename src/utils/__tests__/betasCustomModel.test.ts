import { mock, describe, expect, test, beforeEach } from "bun:test";

// Mock settings to control customProviders
let mockSettings: Record<string, unknown> = {};

mock.module("src/utils/settings/settings.ts", () => ({
  getSettings_DEPRECATED: () => mockSettings,
  getInitialSettings: () => mockSettings,
  getSettingsForSource: () => mockSettings,
  getSettingsWithErrors: () => ({ settings: mockSettings, errors: [] }),
  getSettingsWithSources: () => ({ effective: mockSettings, sources: [] }),
  loadManagedFileSettings: () => ({}),
  getManagedFileSettingsPresence: () => ({}),
  parseSettingsFile: () => mockSettings,
  getSettingsRootPathForSource: () => "",
  getSettingsFilePathForSource: () => "",
  getRelativeSettingsFilePathForSource: () => "",
  getPolicySettingsOrigin: () => "",
  updateSettingsForSource: () => {},
  settingsMergeCustomizer: () => {},
  getManagedSettingsKeysForLogging: () => [],
  hasSkipDangerousModePermissionPrompt: () => false,
  hasAutoModeOptIn: () => false,
  getUseAutoModeDuringPlan: () => false,
  getAutoModeConfig: () => ({}),
}));

mock.module("src/utils/model/providers.ts", () => ({
  getAPIProvider: () => "firstParty",
  getAPIProviderForStatsig: () => ({}),
  isFirstPartyAnthropicBaseUrl: () => true,
}));

mock.module("src/utils/auth.ts", () => ({
  isClaudeAISubscriber: () => false,
  isAnthropicAuthEnabled: () => false,
  getAuthTokenSource: () => null,
  getAnthropicApiKey: () => null,
  hasAnthropicApiKeyAuth: () => false,
  getAnthropicApiKeyWithSource: () => null,
  getConfiguredApiKeyHelper: () => undefined,
  isAwsAuthRefreshFromProjectSettings: () => false,
  isAwsCredentialExportFromProjectSettings: () => false,
  calculateApiKeyHelperTTL: () => 0,
  getApiKeyHelperElapsedMs: () => 0,
  getApiKeyFromApiKeyHelper: async () => null,
  getApiKeyFromApiKeyHelperCached: () => null,
  clearApiKeyHelperCache: () => {},
  prefetchApiKeyFromApiKeyHelperIfSafe: () => {},
  refreshAwsAuth: async () => false,
  refreshAndGetAwsCredentials: async () => null,
  clearAwsCredentialsCache: () => {},
  isGcpAuthRefreshFromProjectSettings: () => false,
  checkGcpCredentialsValid: async () => false,
  refreshGcpAuth: async () => false,
  refreshGcpCredentialsIfNeeded: async () => null,
  clearGcpCredentialsCache: () => {},
  prefetchGcpCredentialsIfSafe: () => {},
  prefetchAwsCredentialsAndBedRockInfoIfSafe: () => {},
  getApiKeyFromConfigOrMacOSKeychain: async () => null,
  saveApiKey: async () => {},
  isCustomApiKeyApproved: () => false,
  removeApiKey: async () => {},
  saveOAuthTokensIfNeeded: () => {},
  getClaudeAIOAuthTokens: () => null,
  clearOAuthTokenCache: () => {},
  handleOAuth401Error: () => {},
  getClaudeAIOAuthTokensAsync: async () => null,
  checkAndRefreshOAuthTokenIfNeeded: async () => {},
  hasProfileScope: () => false,
  is1PApiCustomer: () => false,
  getOauthAccountInfo: () => undefined,
  isOverageProvisioningAllowed: () => false,
  hasOpusAccess: () => false,
  getSubscriptionType: () => null,
  isMaxSubscriber: () => false,
  isTeamSubscriber: () => false,
  isTeamPremiumSubscriber: () => false,
  isEnterpriseSubscriber: () => false,
  isProSubscriber: () => false,
  getRateLimitTier: () => null,
  getSubscriptionName: () => "",
  isUsing3PServices: () => false,
  isOtelHeadersHelperFromProjectOrLocalSettings: () => false,
  getOtelHeadersFromHelper: () => ({}),
  isConsumerSubscriber: () => false,
  getAccountInformation: async () => null,
  validateForceLoginOrg: async () => ({ valid: false }),
}));

mock.module("src/utils/debug.ts", () => ({
  logForDebugging: () => {},
  isDebugMode: () => false,
  isDebugToStdErr: () => false,
  getMinDebugLogLevel: () => "info",
  getDebugFilter: () => null,
  getDebugFilePath: () => null,
  enableDebugLogging: () => false,
  setHasFormattedOutput: () => {},
  getHasFormattedOutput: () => false,
  flushDebugLogs: async () => {},
}));

mock.module("src/bootstrap/state.ts", () => ({
  getIsNonInteractiveSession: () => false,
  getSdkBetas: () => undefined,
  getSessionId: () => "test-session",
  getLastApiCompletionTimestamp: () => null,
  setLastApiCompletionTimestamp: () => {},
  getMainLoopModelOverride: () => undefined,
  getCwdState: () => "/tmp/test",
  setCwdState: () => {},
  getOriginalCwd: () => "/tmp/test",
  setOriginalCwd: () => {},
  getProjectRoot: () => "/tmp/test",
  setProjectRoot: () => {},
  getSessionProjectDir: () => null,
  getParentSessionId: () => undefined,
  getDirectConnectServerUrl: () => undefined,
  setDirectConnectServerUrl: () => {},
  addToTotalDurationState: () => {},
  resetTotalDurationStateAndCost_FOR_TESTS_ONLY: () => {},
  addToTotalCostState: () => {},
  getTotalCostUSD: () => 0,
  getTotalAPIDuration: () => 0,
  getTotalDuration: () => 0,
  getTotalAPIDurationWithoutRetries: () => 0,
  getTotalToolDuration: () => 0,
  addToToolDuration: () => {},
  getTurnHookDurationMs: () => 0,
  addToTurnHookDuration: () => {},
  resetTurnHookDuration: () => {},
  getTurnHookCount: () => 0,
  getTurnToolDurationMs: () => 0,
  resetTurnToolDuration: () => {},
  getTurnToolCount: () => 0,
  getTurnClassifierDurationMs: () => 0,
  addToTurnClassifierDuration: () => {},
  resetTurnClassifierDuration: () => {},
  getTurnClassifierCount: () => 0,
  getStatsStore: () => ({}),
  setStatsStore: () => {},
  updateLastInteractionTime: () => {},
  flushInteractionTime: () => {},
  regenerateSessionId: () => {},
  switchSession: () => {},
  onSessionSwitch: { subscribe: () => () => {} },
}));

mock.module("src/services/analytics/growthbook.ts", () => ({
  checkStatsigFeatureGate_CACHED_MAY_BE_STALE: () => false,
  getFeatureValue_CACHED_MAY_BE_STALE: () => false,
}));

mock.module("src/utils/context.ts", () => ({
  has1mContext: () => false,
  is1mContextDisabled: () => false,
  modelSupports1M: () => false,
  getContextWindowForModel: () => 200000,
  MODEL_CONTEXT_WINDOW_DEFAULT: 200000,
  COMPACT_MAX_OUTPUT_TOKENS: 20000,
  CAPPED_DEFAULT_MAX_TOKENS: 8000,
  ESCALATED_MAX_TOKENS: 64000,
  getSonnet1mExpTreatmentEnabled: () => false,
  calculateContextPercentages: () => ({ used: 0, remaining: 100 }),
}));

mock.module("src/utils/model/model.ts", () => ({
  getCanonicalName: (name: string) => name,
  normalizeModelStringForAPI: (name: string) => name,
  parseUserSpecifiedModel: (name: string) => name,
  getSmallFastModel: () => "claude-haiku-4-5-20251001",
  getRuntimeMainLoopModel: () => "claude-sonnet-4-5-20250514",
  getDefaultModel: () => "claude-sonnet-4-5-20250514",
  getModelStrings: () => ({
    opus46: "claude-opus-4-6",
    opus45: "claude-opus-4-5",
    opus41: "claude-opus-4-1",
    sonnet46: "claude-sonnet-4-6",
    sonnet45: "claude-sonnet-4-5",
    sonnet40: "claude-sonnet-4-0",
    haiku45: "claude-haiku-4-5-20251001",
    haiku35: "claude-3-5-haiku-20241022",
  }),
  resolveOverriddenModel: (name: string) => name,
  renderModelName: (name: string) => name,
}));

mock.module("src/utils/model/modelSupportOverrides.ts", () => ({
  get3PModelCapabilityOverride: () => undefined,
}));

// Import after mocks are set up
const { getAllModelBetas, clearBetasCaches } = await import("../betas.js");
const { isCustomModel } = await import("../model/customProviders.js");

describe("getAllModelBetas - custom model filtering", () => {
  beforeEach(() => {
    mockSettings = {};
    clearBetasCaches();
  });

  test("returns empty array for registered custom model", () => {
    mockSettings = {
      customProviders: [
        {
          name: "glm",
          apiKey: "sk-glm-test",
          baseUrl: "https://open.bigmodel.cn/api/anthropic",
          models: [{ id: "GLM-5.1", name: "GLM 5.1" }],
        },
      ],
    };

    expect(isCustomModel("GLM-5.1")).toBe(true);
    const betas = getAllModelBetas("GLM-5.1");
    expect(betas).toEqual([]);
  });

  test("returns empty array for DeepSeek custom model", () => {
    mockSettings = {
      customProviders: [
        {
          name: "deepseek",
          apiKey: "sk-deepseek-test",
          baseUrl: "https://api.deepseek.com/anthropic",
          models: [{ id: "deepseek-v4-pro", name: "DeepSeek V4 Pro" }],
        },
      ],
    };

    expect(isCustomModel("deepseek-v4-pro")).toBe(true);
    const betas = getAllModelBetas("deepseek-v4-pro");
    expect(betas).toEqual([]);
  });

  test("returns non-empty array for standard Claude model", () => {
    mockSettings = {};

    // claude-sonnet-4-5-20250514 is NOT a custom model
    expect(isCustomModel("claude-sonnet-4-5-20250514")).toBe(false);
    const betas = getAllModelBetas("claude-sonnet-4-5-20250514");
    // Should have at least claude-code-20250219 and other Anthropic betas
    expect(betas.length).toBeGreaterThan(0);
    expect(betas).toContain("claude-code-20250219");
  });

  test("multiple custom models all return empty betas", () => {
    mockSettings = {
      customProviders: [
        {
          name: "provider-a",
          apiKey: "sk-a",
          baseUrl: "https://a.com",
          models: [
            { id: "model-a" },
            { id: "model-b" },
          ],
        },
        {
          name: "provider-b",
          apiKey: "sk-b",
          baseUrl: "https://b.com",
          models: [{ id: "model-c" }],
        },
      ],
    };

    expect(getAllModelBetas("model-a")).toEqual([]);
    expect(getAllModelBetas("model-b")).toEqual([]);
    expect(getAllModelBetas("model-c")).toEqual([]);
  });
});
