/**
 * 真实验证：用 GitHub Copilot 真实凭证调用 claude-opus-4-7 模型。
 * 比较修复前 (authToken=null) 和修复后 (authToken=apiKey) 的 HTTP 响应。
 */
import Anthropic from '@anthropic-ai/sdk'

const COPILOT = {
  apiKey: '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',
  baseUrl: 'https://api.githubcopilot.com',
  model: 'claude-opus-4-7',
}

type Result = { ok: boolean; status?: number; message: string }

async function testCall(authToken: string | null): Promise<Result> {
  const client = new Anthropic({
    apiKey: COPILOT.apiKey,
    authToken: authToken as string | undefined,
    baseURL: COPILOT.baseUrl,
    maxRetries: 0,
    timeout: 60_000,
  })

  try {
    const msg = await client.beta.messages.create({
      model: COPILOT.model,
      max_tokens: 10,
      messages: [{ role: 'user', content: 'say hi' }],
      stream: false,
    })
    const text = (msg.content[0] as any)?.text ?? JSON.stringify(msg.content)
    return { ok: true, message: text.slice(0, 200) }
  } catch (e: any) {
    return {
      ok: false,
      status: e.status ?? 0,
      message: e.message?.slice(0, 300) || String(e).slice(0, 300),
    }
  }
}

async function main() {
  console.log('══════════════════════════════════════════════════════════')
  console.log(`Provider:  GitHub Copilot`)
  console.log(`Model:     ${COPILOT.model}`)
  console.log(`Endpoint:  ${COPILOT.baseUrl}`)
  console.log('══════════════════════════════════════════════════════════\n')

  console.log('1. 修复前 (authToken = null)')
  console.log('   headers: x-api-key ✅ | Authorization ❌')
  const before = await testCall(null)
  console.log(`   → HTTP ${before.status} ${before.ok ? '✅' : '❌'}: ${before.message}`)

  console.log('')

  console.log('2. 修复后 (authToken = apiKey)')
  console.log('   headers: x-api-key ✅ | Authorization ✅')
  const after = await testCall(COPILOT.apiKey)
  console.log(`   → HTTP ${after.status} ${after.ok ? '✅' : '❌'}: ${after.message}`)

  console.log('')
  console.log('══════════════════════════════════════════════════════════')
  if (!before.ok && before.message.includes('missing required Authorization header') && after.ok) {
    console.log('✅ 问题确认修复！')
    console.log('   修复前: 400 bad request: missing required Authorization header')
    console.log('   修复后: 200 OK')
  } else if (!before.ok && after.ok) {
    console.log('✅ 修复成功（修复前失败，修复后成功）')
  } else if (before.ok && after.ok) {
    console.log('⚠️  修复前后都成功 - 可能当前 Copilot 也接受 x-api-key 了')
  } else {
    console.log(`❌ 状态异常 - 需要进一步诊断`)
    console.log(`   修复前: ${before.status} ${before.message}`)
    console.log(`   修复后: ${after.status} ${after.message}`)
  }
  console.log('══════════════════════════════════════════════════════════')
}

main().catch(e => console.error('Fatal:', e))
