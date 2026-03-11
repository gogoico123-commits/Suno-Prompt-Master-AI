import { TagCategory } from './types';

export const TAG_CATEGORIES: TagCategory[] = [
  {
    id: 'genres',
    label: '🎵 音乐流派 (Genres)',
    options: [
      'Pop (流行)', 'K-Pop (韩流)', 'J-Pop (日系流行)', 'C-Pop (华语流行)', 
      'Rock (摇滚)', 'Metal (金属)', 'Punk (朋克)', 'Indie (独立音乐)',
      'Hip Hop (嘻哈)', 'Trap (陷阱说唱)', 'R&B (节奏布鲁斯)', 'Soul (灵魂乐)',
      'EDM (电子舞曲)', 'House (浩室)', 'Techno (工业电子)', 'Synthwave (合成器波)',
      'Jazz (爵士)', 'Blues (蓝调)', 'Country (乡村)', 'Folk (民谣)',
      'Classical (古典)', 'Orchestral (管弦乐)', 'Cinematic (电影配乐)',
      'Reggae (雷鬼)', 'Latin (拉丁)', 'Funk (放克)', 'Disco (迪斯科)',
      'Bossa Nova (巴萨诺瓦)', 'Ambient (环境音乐)', 'ACG (二次元/动漫)'
    ]
  },
  {
    id: 'moods',
    label: '✨ 情感氛围',
    options: [
      'Happy (快乐)', 'Uplifting (振奋)', 'Energetic (充满活力)', 'Epic (史诗)',
      'Sad (悲伤)', 'Melancholic (忧郁)', 'Heartbroken (心碎)',
      'Dark (黑暗)', 'Ominous (不祥)', 'Mysterious (神秘)',
      'Romantic (浪漫)', 'Sentimental (感伤)', 'Dreamy (梦幻)',
      'Chill (放松)', 'Relaxing (舒缓)', 'Groovy (律动)', 'Aggressive (激进)',
      'Funny (滑稽)', 'Cute (可爱)'
    ]
  },
  {
    id: 'vocals',
    label: '🎤 人声类型',
    options: [
      'Male Vocals (男声)', 'Female Vocals (女声)', 'Duet (男女对唱)', 'Choir (合唱团)',
      'Whisper (耳语)', 'Screaming (嘶吼)', 'Rapping (说唱)',
      'Robot (机器人音)', 'Autotune (电音修饰)', 'Instrumental (纯音乐)'
    ],
    singleSelect: true
  },
  {
    id: 'instruments',
    label: '🎸 特色乐器',
    options: [
      'Piano (钢琴)', 'Acoustic Guitar (木吉他)', 'Electric Guitar (电吉他)',
      'Bass (贝斯)', 'Synthesizer (合成器)', 'Violin (小提琴)', 'Cello (大提琴)',
      'Drums (鼓组)', '808 (808鼓)', 'Saxophone (萨克斯)', 'Flute (长笛)', 'Orchestra (交响乐团)',
      'Guzheng (古筝)', 'Erhu (二胡)'
    ]
  },
  {
    id: 'speeds',
    label: '⏱️ 速度',
    options: [
      'Slow (慢速)', 'Mid-Tempo (中速)', 'Fast (快速)', 'Upbeat (快节奏)',
      'Presto (急板)', 'Adagio (柔板)', 'Allegro (快板)', 'BPM 60-80', 'BPM 80-100', 'BPM 100-120', 'BPM 120-140', 'BPM 140+'
    ],
    singleSelect: true
  },
  {
    id: 'textures',
    label: '🎛️ 后期质感',
    options: [
      'Lo-fi (低保真)', 'Heavy Bass (重低音)', 'Reverb (混响)', '8D Audio (8D环绕)',
      'Acoustic (原声)', 'Studio Quality (录音室音质)', 'Live Concert (现场演唱会)',
      'Vintage (复古)', 'Distorted (失真)', 'Muffled (沉闷)', 'Clean (干净)',
      'Spatial Audio (空间音频)', 'Vinyl (黑胶质感)', 'Radio (收音机音效)'
    ]
  }
];

export const INITIAL_CONFIG = {
  genres: [],
  moods: [],
  instruments: [],
  vocals: [],
  speeds: [],
  textures: [],
  topic: '',
  customStyle: ''
};