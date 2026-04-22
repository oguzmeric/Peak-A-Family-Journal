export type Lullaby = {
  id: string;
  title: string;
  description: string;
  duration: string; // "2:34"
  emoji: string;
  gradient: [string, string];
  audio: any | null; // require('...') when available; null = coming soon
};

export const lullabies: Lullaby[] = [
  {
    id: 'dandini',
    title: 'Dandini Dandini Dastana',
    description: 'Klasik Anadolu ninnisi',
    duration: '2:40',
    emoji: '🌙',
    gradient: ['#6366F1', '#4338CA'],
    audio: null,
  },
  {
    id: 'uyusun',
    title: 'Uyusun da Büyüsün',
    description: 'En sevilen ninnilerden',
    duration: '2:10',
    emoji: '⭐',
    gradient: ['#8B5CF6', '#6D28D9'],
    audio: null,
  },
  {
    id: 'aman',
    title: 'Aman Aman Bebeğim',
    description: 'Anneden yavruya',
    duration: '3:00',
    emoji: '🌸',
    gradient: ['#EC4899', '#BE185D'],
    audio: null,
  },
  {
    id: 'e-nenni',
    title: 'E E E Nenni',
    description: 'Geleneksel Türk ninnisi',
    duration: '1:50',
    emoji: '🐻',
    gradient: ['#F59E0B', '#B45309'],
    audio: null,
  },
  {
    id: 'uyu-yavrum',
    title: 'Uyu Yavrum Uyu',
    description: 'Huzur dolu bir ninni',
    duration: '2:25',
    emoji: '☁️',
    gradient: ['#3B82F6', '#1E40AF'],
    audio: null,
  },
  {
    id: 'nenni-bebek',
    title: 'Nenni Bebek Nenni',
    description: 'Halk ninnisi',
    duration: '2:00',
    emoji: '🎵',
    gradient: ['#10B981', '#047857'],
    audio: null,
  },
  {
    id: 'yat-yavrum',
    title: 'Yat Yavrum Yat',
    description: 'Sakinleştirici melodi',
    duration: '2:15',
    emoji: '🌛',
    gradient: ['#6366F1', '#312E81'],
    audio: null,
  },
  {
    id: 'ali-elma',
    title: 'Ali Eline Bir Elma',
    description: 'Çocukluk ninnisi',
    duration: '1:45',
    emoji: '🍎',
    gradient: ['#EF4444', '#991B1B'],
    audio: null,
  },
  {
    id: 'fadime',
    title: 'Fadime Ninni',
    description: 'Anadolu halk ninnisi',
    duration: '2:30',
    emoji: '🌷',
    gradient: ['#F472B6', '#9D174D'],
    audio: null,
  },
  {
    id: 'ay-dede',
    title: 'Ay Dede Gel Gel',
    description: 'Aya seslenen bir ninni',
    duration: '2:05',
    emoji: '🌕',
    gradient: ['#F59E0B', '#78350F'],
    audio: null,
  },
];
