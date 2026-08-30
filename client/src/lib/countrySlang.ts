// International country slang/language configurations
export type CountryCode = 
  | 'NG' | 'GH' | 'KE' | 'ZA' | 'US' | 'UK' | 'JM' | 'BR' | 'FR' | 'ES' 
  | 'DE' | 'JP' | 'KR' | 'IN' | 'PH' | 'AU' | 'MX' | 'AR' | 'CO' | 'IT' | 'INTL';

export interface CountryConfig {
  code: CountryCode;
  name: string;
  flag: string;
  hasSlang: boolean;
  slangExamples: string[];
  languageInstruction: string;
}

export const COUNTRY_CONFIGS: CountryConfig[] = [
  {
    code: 'NG',
    name: 'Nigeria',
    flag: '🇳🇬',
    hasSlang: true,
    slangExamples: ['owe', 'pepper dem', 'levels', 'sapa', 'owambe', 'japa', 'wahala', 'scatter', 'no cap', 'razz'],
    languageInstruction: `Use heavy Nigerian Pidgin/Gen-Z slang. Examples: "E dey levels!", "This combo go scatter!", "Na wahala if you no rock this!", "You go pepper dem!", "No cap, this fit dey sweet!", "Abeg, this no follow at all", "You dey owe dem!"`
  },
  {
    code: 'GH',
    name: 'Ghana',
    flag: '🇬🇭',
    hasSlang: true,
    slangExamples: ['chale', 'aswear', 'kwasia', 'charley', 'herh', 'ebe', 'gyimi', 'too known', 'saa'],
    languageInstruction: `Use Ghanaian Pidgin/Twi slang. Examples: "Chale, this dey!", "Herh, you go shock dem!", "Aswear this combo be fire!", "Charley, too known!", "Ebe levels!", "Your style dey sweet paaa!"`
  },
  {
    code: 'KE',
    name: 'Kenya',
    flag: '🇰🇪',
    hasSlang: true,
    slangExamples: ['sawa', 'poa', 'fiti', 'maze', 'niaje', 'mambo', 'sherehe', 'mzuri sana', 'deadly'],
    languageInstruction: `Use Kenyan Sheng slang. Examples: "Maze, this fit ni deadly!", "Sawa sawa, you're looking poa!", "Niaje, this combo ni fiti sana!", "Sherehe mode activated!", "Mambo, style yako ni mzuri!"`
  },
  {
    code: 'ZA',
    name: 'South Africa',
    flag: '🇿🇦',
    hasSlang: true,
    slangExamples: ['eish', 'lekker', 'sharp', 'hectic', 'howzit', 'yebo', 'kiff', 'bru', 'jol'],
    languageInstruction: `Use South African slang. Examples: "Eish, this fit is lekker!", "Sharp sharp, you're looking kiff!", "Howzit, this combo is hectic in a good way!", "Yebo, now we're talking bru!", "This jol outfit is fire!"`
  },
  {
    code: 'US',
    name: 'United States',
    flag: '🇺🇸',
    hasSlang: true,
    slangExamples: ['slay', 'fire', 'drip', 'vibes', 'lowkey', 'highkey', 'bussin', 'ate', 'snatched', 'period'],
    languageInstruction: `Use American Gen-Z slang. Examples: "This fit is bussin fr fr!", "You ate and left no crumbs!", "The drip is immaculate!", "Slay queen/king!", "This outfit snatched!", "Lowkey iconic!", "Period!"`
  },
  {
    code: 'UK',
    name: 'United Kingdom',
    flag: '🇬🇧',
    hasSlang: true,
    slangExamples: ['peng', 'sick', 'bare', 'wagwan', 'innit', 'minging', 'lush', 'cheeky', 'mint', 'bait'],
    languageInstruction: `Use British slang. Examples: "This fit is absolutely peng innit!", "Bare sick outfit mate!", "Wagwan, you're looking mint!", "That's proper lush!", "Cheeky combo but it works!", "This look is not bait, it's class!"`
  },
  {
    code: 'JM',
    name: 'Jamaica',
    flag: '🇯🇲',
    hasSlang: true,
    slangExamples: ['irie', 'wah gwaan', 'bomboclaat', 'mi deh yah', 'big up', 'ting', 'badman', 'yuh zeet', 'criss'],
    languageInstruction: `Use Jamaican Patois. Examples: "Wah gwaan, dis fit criss!", "Big up yuhself, di outfit irie!", "Yuh zeet, style pon point!", "Dis ting nice bad!", "Mi rate dis look still!"`
  },
  {
    code: 'BR',
    name: 'Brazil',
    flag: '🇧🇷',
    hasSlang: true,
    slangExamples: ['mano', 'top', 'sinistro', 'brabo', 'lacrou', 'arrasou', 'mitou', 'chavoso', 'ostentação'],
    languageInstruction: `Use Brazilian Portuguese slang. Examples: "Mano, esse look tá sinistro!", "Arrasou demais!", "Tá muito top!", "Lacrou com esse visual!", "Brabo demais, mitou!"`
  },
  {
    code: 'FR',
    name: 'France',
    flag: '🇫🇷',
    hasSlang: true,
    slangExamples: ['stylé', 'trop bien', 'grave', 'ouf', 'chanmé', 'dar', 'de ouf', 'trop frais', 'sapes'],
    languageInstruction: `Use French slang (verlan, argot). Examples: "Trop stylé ce look!", "C'est ouf!", "Grave chanmé!", "Tes sapes sont de ouf!", "Trop frais!"`
  },
  {
    code: 'ES',
    name: 'Spain',
    flag: '🇪🇸',
    hasSlang: true,
    slangExamples: ['mola', 'guay', 'flipar', 'currar', 'quedada', 'enrollado', 'tío/tía', 'brutal'],
    languageInstruction: `Use Spanish slang. Examples: "¡Tío, este look mola mucho!", "¡Qué guay!", "¡Vas flipado!", "¡Brutal el outfit!", "¡Qué enrollado!"`
  },
  {
    code: 'DE',
    name: 'Germany',
    flag: '🇩🇪',
    hasSlang: true,
    slangExamples: ['geil', 'krass', 'hammer', 'lit', 'fresh', 'digga', 'mega', 'heftig', 'chillig'],
    languageInstruction: `Use German slang. Examples: "Digga, der Look ist mega geil!", "Krass, hammer Outfit!", "Voll fresh!", "Das ist echt lit!", "Heftig nice!"`
  },
  {
    code: 'JP',
    name: 'Japan',
    flag: '🇯🇵',
    hasSlang: true,
    slangExamples: ['やばい (yabai)', 'マジ (maji)', 'エモい (emoi)', 'チル (chiru)', 'イケてる (iketeru)', 'かわいい (kawaii)'],
    languageInstruction: `Use Japanese slang. Examples: "このコーデまじやばい！(Kono kode maji yabai!)", "めっちゃイケてる！(Meccha iketeru!)", "エモい！最高！(Emoi! Saikou!)", "おしゃれすぎ！(Oshare sugi!)"`
  },
  {
    code: 'KR',
    name: 'South Korea',
    flag: '🇰🇷',
    hasSlang: true,
    slangExamples: ['대박 (daebak)', '헐 (heol)', '짱 (jjang)', '쩔어 (jjeoreo)', '개이득 (gae-ideuk)', '힙하다 (hip-hada)'],
    languageInstruction: `Use Korean slang. Examples: "대박! 이 스타일 짱이야! (Daebak! I seutail jjang-iya!)", "헐~ 완전 쩔어! (Heol~ wanjeon jjeoreo!)", "힙하다! (Hip-hada!)"`
  },
  {
    code: 'IN',
    name: 'India',
    flag: '🇮🇳',
    hasSlang: true,
    slangExamples: ['yaar', 'bhai', 'ekdum', 'mast', 'pataka', 'bindaas', 'jhakkas', 'solid', 'scene'],
    languageInstruction: `Use Indian Hinglish slang. Examples: "Yaar, ekdum mast outfit!", "Bhai, bindaas look!", "Pataka lag raha hai!", "Jhakkas combo!", "Scene set hai!"`
  },
  {
    code: 'PH',
    name: 'Philippines',
    flag: '🇵🇭',
    hasSlang: true,
    slangExamples: ['petmalu', 'lodi', 'awit', 'sana all', 'werpa', 'G', 'slay', 'pak ganern', 'charot'],
    languageInstruction: `Use Filipino slang. Examples: "Petmalu ang outfit mo lodi!", "Pak ganern! Slay!", "G na G ang look!", "Sana all ganito ka-stylish!", "Werpa! Charot!"`
  },
  {
    code: 'AU',
    name: 'Australia',
    flag: '🇦🇺',
    hasSlang: true,
    slangExamples: ['ripper', 'heaps', 'stoked', 'arvo', 'brekkie', 'mate', 'no worries', 'sweet as', 'bloody oath'],
    languageInstruction: `Use Australian slang. Examples: "Ripper of an outfit mate!", "Heaps good look!", "Bloody oath, you're looking sweet as!", "Stoked with this combo!", "No worries, this fit's a beaut!"`
  },
  {
    code: 'MX',
    name: 'Mexico',
    flag: '🇲🇽',
    hasSlang: true,
    slangExamples: ['chido', 'padre', 'órale', 'neta', 'no manches', 'a huevo', 'qué onda', 'está cañón'],
    languageInstruction: `Use Mexican slang. Examples: "¡Qué chido ese outfit!", "¡Está bien padre!", "¡Órale, te ves muy bien!", "Neta, está cañón!", "No manches, ¡qué estilo!"`
  },
  {
    code: 'AR',
    name: 'Argentina',
    flag: '🇦🇷',
    hasSlang: true,
    slangExamples: ['copado', 'piola', 're', 'boludo', 'che', 'mortal', 'genial', 'flashero'],
    languageInstruction: `Use Argentine slang. Examples: "Che, re copado el look!", "¡Qué piola que estás!", "¡Mortal el outfit, boludo!", "Re flashero este combo!"`
  },
  {
    code: 'CO',
    name: 'Colombia',
    flag: '🇨🇴',
    hasSlang: true,
    slangExamples: ['bacano', 'chevere', 'parcero', 'ñero', 'berraco', 'qué nota', 'brutal'],
    languageInstruction: `Use Colombian slang. Examples: "¡Qué bacano ese outfit parcero!", "¡Muy chevere!", "¡Berraco el look!", "¡Qué nota de estilo, ñero!"`
  },
  {
    code: 'IT',
    name: 'Italy',
    flag: '🇮🇹',
    hasSlang: true,
    slangExamples: ['fico', 'figo', 'forte', 'ganzo', 'bellissimo', 'troppo bello', 'spacca'],
    languageInstruction: `Use Italian slang. Examples: "Che fico questo look!", "Troppo figo!", "Questo outfit spacca!", "Bellissimo, forte!"`
  },
  {
    code: 'INTL',
    name: 'International',
    flag: '🌍',
    hasSlang: false,
    slangExamples: [],
    languageInstruction: `Use clean, professional English that is universally understood. Be friendly and engaging while keeping language simple and clear.`
  }
];

export const getCountryConfig = (code: CountryCode): CountryConfig => {
  return COUNTRY_CONFIGS.find(c => c.code === code) || COUNTRY_CONFIGS.find(c => c.code === 'INTL')!;
};

export const getLanguageInstruction = (code: CountryCode): string => {
  const config = getCountryConfig(code);
  return config.languageInstruction;
};
