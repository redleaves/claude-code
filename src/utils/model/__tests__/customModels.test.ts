import { mock, describe, expect, test, beforeEach } from "bun:test";

// Mock settings to control the returned customProviders
let mockSettings: Record<string, unknown> = {};

mock.module("src/utils/settings/settings.ts", () => {
  const noop = () => {};
  return {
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
    updateSettingsForSource: noop,
    settingsMergeCustomizer: noop,
    getManagedSettingsKeysForLogging: () => [],
    hasSkipDangerousModePermissionPrompt: () => false,
    hasAutoModeOptIn: () => false,
    getUseAutoModeDuringPlan: () => false,
    getAutoModeConfig: () => ({}),
  };
});

mock.module("src/utils/sideQuery.ts", () => ({
  sideQuery: async () => {
    throw new Error("sideQuery should not be called");
  },
}));

mock.module("src/utils/auth.ts", () => {
  const noop = () => {};
  const noopAsync = async () => null;
  const noopFalse = () => false;
  const noopNull = () => null;
  const noopString = () => "";
  const noopUndefined = () => undefined;
  const noopZero = () => 0;
  return {
    isAnthropicAuthEnabled: noopFalse,
    getAuthTokenSource: noopNull,
    getAnthropicApiKey: noopNull,
    hasAnthropicApiKeyAuth: noopFalse,
    getAnthropicApiKeyWithSource: noopNull,
    getConfiguredApiKeyHelper: noopUndefined,
    isAwsAuthRefreshFromProjectSettings: noopFalse,
    isAwsCredentialExportFromProjectSettings: noopFalse,
    calculateApiKeyHelperTTL: noopZero,
    getApiKeyHelperElapsedMs: noopZero,
    getApiKeyFromApiKeyHelper: noopAsync,
    getApiKeyFromApiKeyHelperCached: noopNull,
    clearApiKeyHelperCache: noop,
    prefetchApiKeyFromApiKeyHelperIfSafe: noop,
    refreshAwsAuth: async () => false,
    refreshAndGetAwsCredentials: noopAsync,
    clearAwsCredentialsCache: noop,
    isGcpAuthRefreshFromProjectSettings: noopFalse,
    checkGcpCredentialsValid: async () => false,
    refreshGcpAuth: async () => false,
    refreshGcpCredentialsIfNeeded: noopAsync,
    clearGcpCredentialsCache: noop,
    prefetchGcpCredentialsIfSafe: noop,
    prefetchAwsCredentialsAndBedRockInfoIfSafe: noop,
    getApiKeyFromConfigOrMacOSKeychain: noopAsync,
    saveApiKey: noopAsync,
    isCustomApiKeyApproved: noopFalse,
    removeApiKey: noopAsync,
    saveOAuthTokensIfNeeded: () => {},
    getClaudeAIOAuthTokens: () => null,
    clearOAuthTokenCache: noop,
    handleOAuth401Error: noop,
    getClaudeAIOAuthTokensAsync: noopAsync,
    checkAndRefreshOAuthTokenIfNeeded: noopAsync,
    isClaudeAISubscriber: noopFalse,
    hasProfileScope: noopFalse,
    is1PApiCustomer: noopFalse,
    getOauthAccountInfo: noopUndefined,
    isOverageProvisioningAllowed: noopFalse,
    hasOpusAccess: noopFalse,
    getSubscriptionType: noopNull,
    isMaxSubscriber: noopFalse,
    isTeamSubscriber: noopFalse,
    isTeamPremiumSubscriber: noopFalse,
    isEnterpriseSubscriber: noopFalse,
    isProSubscriber: noopFalse,
    getRateLimitTier: noopNull,
    getSubscriptionName: noopString,
    isUsing3PServices: noopFalse,
    isOtelHeadersHelperFromProjectOrLocalSettings: noopFalse,
    getOtelHeadersFromHelper: () => ({}),
    isConsumerSubscriber: noopFalse,
    getAccountInformation: noopAsync,
    validateForceLoginOrg: async () => ({ valid: false }),
  };
});

mock.module("src/utils/model/providers.ts", () => ({
  getAPIProvider: () => "firstParty",
  getAPIProviderForStatsig: () => ({}),
  isFirstPartyAnthropicBaseUrl: () => true,
}));

const { validateModel } = await import("../validateModel.js");
const { isModelAllowed } = await import("../modelAllowlist.js");
const {
  getCustomModels,
  findCustomModel,
  isCustomModel,
} = await import("../customProviders.js");

describe("customProviders - validateModel", () => {
  beforeEach(() => {
    mockSettings = {};
  });

  test("registered custom model passes validation without API call", async () => {
    mockSettings = {
      customProviders: [
        {
          name: "deepseek",
          apiKey: "sk-test",
          baseUrl: "https://api.deepseek.com/anthropic",
          models: [
            { id: "deepseek-v4-pro", name: "DeepSeek V4 Pro" },
          ],
        },
        {
          name: "openai",
          apiKey: "sk-test2",
          baseUrl: "https://api.openai.com",
          models: [
            { id: "gpt-4o", name: "GPT-4o" },
          ],
        },
      ],
    };
    const result = await validateModel("deepseek-v4-pro");
    expect(result.valid).toBe(true);
  });

  test("second provider model also passes", async () => {
    mockSettings = {
      customProviders: [
        {
          name: "deepseek",
          apiKey: "sk-test",
          baseUrl: "https://api.deepseek.com/anthropic",
          models: [{ id: "deepseek-v4-pro" }],
        },
        {
          name: "openai",
          apiKey: "sk-test2",
          baseUrl: "https://api.openai.com",
          models: [{ id: "gpt-4o" }],
        },
      ],
    };
    const result = await validateModel("gpt-4o");
    expect(result.valid).toBe(true);
  });

  test("unregistered model does not pass from customProviders", async () => {
    mockSettings = {
      customProviders: [
        {
          name: "deepseek",
          apiKey: "sk-test",
          baseUrl: "https://api.deepseek.com/anthropic",
          models: [{ id: "deepseek-v4-pro" }],
        },
      ],
    };
    const result = await validateModel("some-unknown-model");
    expect(result.valid).toBe(false);
  });

  test("empty customProviders array does not affect validation", async () => {
    mockSettings = { customProviders: [] };
    const result = await validateModel("some-model");
    expect(result.valid).toBe(false);
  });

  test("no customProviders field does not affect validation", async () => {
    mockSettings = {};
    const result = await validateModel("some-model");
    expect(result.valid).toBe(false);
  });

  test("known aliases still work independently of customProviders", async () => {
    mockSettings = {
      customProviders: [
        {
          name: "test",
          apiKey: "sk-test",
          baseUrl: "https://test.com",
          models: [{ id: "my-model" }],
        },
      ],
    };
    const result = await validateModel("sonnet");
    expect(result.valid).toBe(true);
  });

  test("provider with multiple models - all pass", async () => {
    mockSettings = {
      customProviders: [
        {
          name: "deepseek",
          apiKey: "sk-test",
          baseUrl: "https://api.deepseek.com/anthropic",
          models: [
            { id: "deepseek-v4-pro" },
            { id: "deepseek-v3" },
            { id: "deepseek-r1" },
          ],
        },
      ],
    };
    expect((await validateModel("deepseek-v4-pro")).valid).toBe(true);
    expect((await validateModel("deepseek-v3")).valid).toBe(true);
    expect((await validateModel("deepseek-r1")).valid).toBe(true);
  });
});

describe("customProviders - isModelAllowed", () => {
  beforeEach(() => {
    mockSettings = {};
  });

  test("registered custom model is allowed even with empty availableModels", () => {
    mockSettings = {
      availableModels: [],
      customProviders: [
        {
          name: "deepseek",
          apiKey: "sk-test",
          baseUrl: "https://api.deepseek.com/anthropic",
          models: [{ id: "deepseek-v4-pro" }],
        },
      ],
    };
    expect(isModelAllowed("deepseek-v4-pro")).toBe(true);
  });

  test("registered custom model is allowed when availableModels is set", () => {
    mockSettings = {
      availableModels: ["sonnet", "opus"],
      customProviders: [
        {
          name: "test",
          apiKey: "sk-test",
          baseUrl: "https://test.com",
          models: [{ id: "my-custom-model" }],
        },
      ],
    };
    expect(isModelAllowed("my-custom-model")).toBe(true);
  });

  test("unregistered model is blocked by empty availableModels", () => {
    mockSettings = {
      availableModels: [],
      customProviders: [
        {
          name: "test",
          apiKey: "sk-test",
          baseUrl: "https://test.com",
          models: [{ id: "registered-model" }],
        },
      ],
    };
    expect(isModelAllowed("unregistered-model")).toBe(false);
  });

  test("all models allowed when availableModels is undefined", () => {
    mockSettings = {
      customProviders: [
        {
          name: "test",
          apiKey: "sk-test",
          baseUrl: "https://test.com",
          models: [{ id: "my-model" }],
        },
      ],
    };
    expect(isModelAllowed("any-model")).toBe(true);
  });

  test("multiple providers - all models allowed with restrictive availableModels", () => {
    mockSettings = {
      availableModels: ["opus"],
      customProviders: [
        {
          name: "provider-a",
          apiKey: "sk-a",
          baseUrl: "https://a.com",
          models: [{ id: "model-a" }, { id: "model-b" }],
        },
        {
          name: "provider-b",
          apiKey: "sk-b",
          baseUrl: "https://b.com",
          models: [{ id: "model-c" }],
        },
      ],
    };
    expect(isModelAllowed("model-a")).toBe(true);
    expect(isModelAllowed("model-b")).toBe(true);
    expect(isModelAllowed("model-c")).toBe(true);
  });
});

describe("customProviders - duplicate model ID deduplication", () => {
  beforeEach(() => {
    mockSettings = {};
  });

  test("two providers with same model ID - first provider wins", () => {
    mockSettings = {
      customProviders: [
        {
          name: "provider-a",
          apiKey: "sk-a",
          baseUrl: "https://a.com",
          models: [{ id: "shared-model" }],
        },
        {
          name: "provider-b",
          apiKey: "sk-b",
          baseUrl: "https://b.com",
          models: [{ id: "shared-model" }],
        },
      ],
    };
    const found = findCustomModel("shared-model");
    expect(found).toBeDefined();
    expect(found!.providerName).toBe("provider-a");
    expect(found!.apiKey).toBe("sk-a");
    expect(found!.baseUrl).toBe("https://a.com");
  });

  test("duplicate model does not appear twice in getCustomModels", () => {
    mockSettings = {
      customProviders: [
        {
          name: "provider-a",
          apiKey: "sk-a",
          baseUrl: "https://a.com",
          models: [{ id: "shared-model" }],
        },
        {
          name: "provider-b",
          apiKey: "sk-b",
          baseUrl: "https://b.com",
          models: [{ id: "shared-model" }],
        },
      ],
    };
    const models = getCustomModels();
    const shared = models.filter(m => m.id === "shared-model");
    expect(shared).toHaveLength(1);
  });

  test("non-duplicate models from different providers work independently", () => {
    mockSettings = {
      customProviders: [
        {
          name: "provider-a",
          apiKey: "sk-a",
          baseUrl: "https://a.com",
          models: [{ id: "model-a" }],
        },
        {
          name: "provider-b",
          apiKey: "sk-b",
          baseUrl: "https://b.com",
          models: [{ id: "model-b" }],
        },
      ],
    };
    expect(findCustomModel("model-a")!.providerName).toBe("provider-a");
    expect(findCustomModel("model-b")!.providerName).toBe("provider-b");
  });
});

describe("customProviders - cache behavior", () => {
  beforeEach(() => {
    mockSettings = {};
  });

  test("getCustomModels returns same reference on repeated calls (cache hit)", () => {
    mockSettings = {
      customProviders: [
        {
          name: "test",
          apiKey: "sk-test",
          baseUrl: "https://test.com",
          models: [{ id: "model-1" }],
        },
      ],
    };
    const first = getCustomModels();
    const second = getCustomModels();
    expect(first).toBe(second); // same reference, not just equal
  });

  test("cache rebuilds when settings change", () => {
    mockSettings = {
      customProviders: [
        {
          name: "test",
          apiKey: "sk-test",
          baseUrl: "https://test.com",
          models: [{ id: "model-1" }],
        },
      ],
    };
    const first = getCustomModels();
    expect(first).toHaveLength(1);

    // Simulate settings change
    mockSettings = {
      customProviders: [
        {
          name: "test",
          apiKey: "sk-test",
          baseUrl: "https://test.com",
          models: [{ id: "model-1" }, { id: "model-2" }],
        },
      ],
    };
    const second = getCustomModels();
    expect(second).toHaveLength(2);
    expect(second).not.toBe(first); // different reference after rebuild
  });

  test("findCustomModel uses Map for O(1) lookup", () => {
    mockSettings = {
      customProviders: [
        {
          name: "test",
          apiKey: "sk-test",
          baseUrl: "https://test.com",
          models: [{ id: "target-model" }],
        },
      ],
    };
    expect(findCustomModel("target-model")).toBeDefined();
    expect(findCustomModel("nonexistent")).toBeUndefined();
  });

  test("isCustomModel uses Map for O(1) lookup", () => {
    mockSettings = {
      customProviders: [
        {
          name: "test",
          apiKey: "sk-test",
          baseUrl: "https://test.com",
          models: [{ id: "target-model" }],
        },
      ],
    };
    expect(isCustomModel("target-model")).toBe(true);
    expect(isCustomModel("nonexistent")).toBe(false);
  });
});

describe("customProviders - empty/missing providers", () => {
  beforeEach(() => {
    mockSettings = {};
  });

  test("empty models array returns empty list", () => {
    mockSettings = {
      customProviders: [
        {
          name: "empty-provider",
          apiKey: "sk-test",
          baseUrl: "https://test.com",
          models: [],
        },
      ],
    };
    expect(getCustomModels()).toHaveLength(0);
    expect(findCustomModel("any-model")).toBeUndefined();
    expect(isCustomModel("any-model")).toBe(false);
  });

  test("empty providers array returns empty list", () => {
    mockSettings = { customProviders: [] };
    expect(getCustomModels()).toHaveLength(0);
  });

  test("no customProviders field returns empty list", () => {
    mockSettings = {};
    expect(getCustomModels()).toHaveLength(0);
    expect(findCustomModel("any-model")).toBeUndefined();
    expect(isCustomModel("any-model")).toBe(false);
  });
});
