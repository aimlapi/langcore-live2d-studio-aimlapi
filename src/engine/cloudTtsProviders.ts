/**
 * 云端 TTS 服务商预设（OpenAI 兼容 `/audio/speech`）
 *
 * 从 `SpeechPanel.tsx` 拆出，便于 `node --test` 直接导入校验。
 */

export interface CloudVoicePreset {
  name: string;
  /** 仅中文界面展示的音色描述 */
  labelZh?: string;
}

export interface CloudProvider {
  id: string;
  label: string;
  baseUrl: string;
  models: string[];
  defaultModel: string;
  /** 音色 id 是否需要加模型名前缀（硅基流动要求 `模型名:音色名`） */
  prefixWithModel?: boolean;
  englishOnly?: boolean;
  voices: CloudVoicePreset[];
}

/** 常见 OpenAI 兼容 TTS 服务商及其内置音色（2026-12 核对官方文档） */
export const CLOUD_PROVIDERS: CloudProvider[] = [
  {
    id: 'openai',
    label: 'OpenAI',
    baseUrl: 'https://api.openai.com/v1',
    models: ['gpt-4o-mini-tts', 'tts-1', 'tts-1-hd'],
    defaultModel: 'gpt-4o-mini-tts',
    voices: [
      { name: 'alloy' },
      { name: 'ash' },
      { name: 'ballad' },
      { name: 'coral' },
      { name: 'echo' },
      { name: 'fable' },
      { name: 'onyx' },
      { name: 'nova' },
      { name: 'sage' },
      { name: 'shimmer' },
      { name: 'verse' },
      { name: 'marin' },
      { name: 'cedar' },
    ],
  },
  {
    // AI/ML API：OpenAI 兼容网关，模型 id 带厂商前缀（见 GET /v1/models 中 type=internal/text-to-speech）
    id: 'aimlapi',
    label: 'AI/ML API',
    baseUrl: 'https://api.aimlapi.com/v1',
    models: ['openai/gpt-4o-mini-tts', 'openai/tts-1', 'openai/tts-1-hd'],
    defaultModel: 'openai/gpt-4o-mini-tts',
    voices: [
      { name: 'alloy' },
      { name: 'ash' },
      { name: 'ballad' },
      { name: 'coral' },
      { name: 'echo' },
      { name: 'fable' },
      { name: 'onyx' },
      { name: 'nova' },
      { name: 'sage' },
      { name: 'shimmer' },
      { name: 'verse' },
    ],
  },
  {
    id: 'siliconflow',
    label: '硅基流动',
    baseUrl: 'https://api.siliconflow.cn/v1',
    models: ['FunAudioLLM/CosyVoice2-0.5B', 'fnlp/MOSS-TTSD-v0.5'],
    defaultModel: 'FunAudioLLM/CosyVoice2-0.5B',
    prefixWithModel: true,
    voices: [
      { name: 'anna', labelZh: '沉稳女声' },
      { name: 'bella', labelZh: '激情女声' },
      { name: 'claire', labelZh: '温柔女声' },
      { name: 'diana', labelZh: '欢快女声' },
      { name: 'alex', labelZh: '沉稳男声' },
      { name: 'benjamin', labelZh: '低沉男声' },
      { name: 'charles', labelZh: '磁性男声' },
      { name: 'david', labelZh: '欢快男声' },
    ],
  },
  {
    id: 'groq',
    label: 'Groq',
    baseUrl: 'https://api.groq.com/openai/v1',
    models: ['playai-tts', 'playai-tts-arabic'],
    defaultModel: 'playai-tts',
    englishOnly: true,
    voices: [
      'Aaliyah', 'Adelaide', 'Angelo', 'Arista', 'Atlas', 'Basil', 'Briggs', 'Calum',
      'Celeste', 'Cheyenne', 'Chip', 'Cillian', 'Deedee', 'Eleanor', 'Fritz', 'Gail',
      'George', 'Graham', 'Hera', 'Jade', 'James', 'Jason', 'Judy', 'Mamaw',
      'Mason', 'Mikail', 'Mitch', 'Nia', 'Nyx', 'Olivia', 'Orion', 'Phoebe',
      'Quinn', 'Remy', 'Thunder', 'Zoe',
    ].map((name) => ({ name: `${name}-PlayAI` })),
  },
];

const normalizeBaseUrl = (url: string): string => url.trim().replace(/\/+$/, '').toLowerCase();

export function matchCloudProvider(baseUrl: string): CloudProvider | null {
  const normalized = normalizeBaseUrl(baseUrl);
  if (!normalized) return null;
  return CLOUD_PROVIDERS.find((p) => normalizeBaseUrl(p.baseUrl) === normalized) ?? null;
}

export function cloudVoiceId(provider: CloudProvider, model: string, name: string): string {
  return provider.prefixWithModel ? `${model.trim() || provider.defaultModel}:${name}` : name;
}
