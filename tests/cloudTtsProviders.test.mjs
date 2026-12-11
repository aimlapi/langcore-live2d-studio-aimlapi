import assert from 'node:assert/strict';
import test from 'node:test';
import {
  CLOUD_PROVIDERS,
  cloudVoiceId,
  matchCloudProvider,
} from '../src/engine/cloudTtsProviders.ts';

const aimlapi = () => CLOUD_PROVIDERS.find((p) => p.id === 'aimlapi');

test('AI/ML API preset is listed right after OpenAI', () => {
  const ids = CLOUD_PROVIDERS.map((p) => p.id);
  assert.deepEqual(ids, ['openai', 'aimlapi', 'siliconflow', 'groq']);
  assert.equal(aimlapi().label, 'AI/ML API');
});

test('AI/ML API preset points at the exact https host', () => {
  const url = new URL(aimlapi().baseUrl);
  assert.equal(url.protocol, 'https:');
  assert.equal(url.host, 'api.aimlapi.com');
  assert.equal(url.pathname, '/v1');
});

test('AI/ML API preset is matched only for its own endpoint', () => {
  assert.equal(matchCloudProvider('https://api.aimlapi.com/v1')?.id, 'aimlapi');
  assert.equal(matchCloudProvider(' HTTPS://API.AIMLAPI.COM/v1/ ')?.id, 'aimlapi');
  for (const lookalike of [
    'http://api.aimlapi.com/v1',
    'https://api.aimlapi.com.evil.example/v1',
    'https://evil.example/api.aimlapi.com/v1',
    'https://aimlapi.com/v1',
    'https://api.aimlapi.com',
  ]) {
    assert.equal(matchCloudProvider(lookalike), null, lookalike);
  }
  // 原有预设不受影响
  assert.equal(matchCloudProvider('https://api.openai.com/v1')?.defaultModel, 'gpt-4o-mini-tts');
  assert.equal(matchCloudProvider('https://api.siliconflow.cn/v1')?.id, 'siliconflow');
  assert.equal(matchCloudProvider('https://api.groq.com/openai/v1')?.id, 'groq');
});

test('AI/ML API preset uses prefixed model ids and plain OpenAI voices', () => {
  const p = aimlapi();
  assert.ok(p.models.includes(p.defaultModel));
  for (const m of p.models) assert.match(m, /^openai\/(gpt-4o-mini-tts|tts-1|tts-1-hd)$/);
  assert.equal(new Set(p.voices.map((v) => v.name)).size, p.voices.length);
  assert.equal(p.prefixWithModel, undefined);
  assert.equal(cloudVoiceId(p, p.defaultModel, 'coral'), 'coral');
});
