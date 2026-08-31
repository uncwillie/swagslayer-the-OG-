import express from "express";
import { createServer } from "http";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";

const getDirname = () => {
  try {
    return path.dirname(fileURLToPath(import.meta.url));
  } catch {
    return process.cwd();
  }
};
const __dirname = getDirname();

let aiClient: GoogleGenAI | null = null;
function getAI(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return null;
  }
  if (!aiClient) {
    aiClient = new GoogleGenAI({ apiKey });
  }
  return aiClient;
}

async function generateWithGemini(request: any, maxRetries = 3) {
  const ai = getAI();
  if (!ai) {
    throw new Error("GEMINI_API_KEY is not configured");
  }
  for (let i = 0; i < maxRetries; i++) {
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3.6-flash",
        ...request,
      });
      if (!response) {
        throw new Error("Empty response from Gemini");
      }
      return response;
    } catch (error: any) {
      const errorStr = String(error?.message || error);
      const isOverloaded = errorStr.includes("503") || errorStr.includes("high demand") || errorStr.includes("RESOURCE_EXHAUSTED");
      if (isOverloaded && i < maxRetries - 1) {
        console.log(`Gemini API busy, retrying in ${Math.pow(2, i)}s... (${i + 1}/${maxRetries})`);
        await new Promise((resolve) => setTimeout(resolve, 1000 * Math.pow(2, i)));
        continue;
      }
      throw error;
    }
  }
  throw new Error("Failed to generate content after retries");
}

const COUNTRY_SLANG_MAP: Record<string, { prompt: string; mockRating: any; mockChat: (msg: string, hasImg: boolean) => string }> = {
  NG: {
    prompt: `Use heavy authentic Nigerian Pidgin and Gen-Z street slang naturally throughout your response. Words/phrases to use: "e dey levels", "pepper dem", "scatter everywhere", "no cap", "na wahala if you no rock this", "drip dey enter body", "owe dem", "clean die", "sapa-proof", "fine boy/babe", "pure steeze", "composed". Example vibe: "Omo, this combo go scatter event well well! No cap, your drip dey enter body!"`,
    mockRating: {
      rating: 9.1,
      feedback: "Omo! This fit dey pepper dem well well, no cap! Pure steeze and composure!",
      vibe: "Lagos Street Royalty",
      ratingExplanation: "The palette synergy and proportions dey enter body completely. Na heavy levels!",
      suggestions: [
        "Add a subtle silver cuban link chain to make the drip enter properly",
        "Rock this with clean retro chunky kicks to scatter the party",
      ],
    },
    mockChat: (msg, hasImg) =>
      hasImg
        ? `Omo, I don inspect this picture! The steeze dey high! That silhouette balance is clean die. If you rock this with bold accessories and crisp kicks, you go pepper dem everywhere you step!`
        : `Omo, on "${msg}": No cap, simplicity with high steeze na the formula! Pair clean boxy cuts with bold footwear and you go scatter everywhere without stress!`,
  },
  GH: {
    prompt: `Use authentic Ghanaian Pidgin and Twi street slang. Words/phrases to use: "chale", "aswear", "charley", "ebe levels", "too known", "dey sweet paaa", "herh you go shock dem", "drip be fire", "bad man style". Example vibe: "Chale, this fit dey be! Aswear you go shock dem!"`,
    mockRating: {
      rating: 8.9,
      feedback: "Chale! This combo be fire aswear! You dey shock dem with this drip!",
      vibe: "Accra Contemporary Wave",
      ratingExplanation: "Ebe pure levels! The silhouette balance dey sweet paaa.",
      suggestions: [
        "Charley, throw on a sleek vintage watch for that extra touch",
        "Pair with fresh neutral sneakers to keep the look sharp",
      ],
    },
    mockChat: (msg, hasImg) =>
      hasImg
        ? `Chale, this picture is too sweet paaa! The cut and coordination be pure fire. Aswear if you step out like this, you go shock everyone!`
        : `Chale, regarding "${msg}": Aswear you need to keep the tone balanced! Clean proportions plus confident footwear and you go be too known in a good way!`,
  },
  KE: {
    prompt: `Use authentic Kenyan Sheng slang. Words/phrases to use: "maze", "niaje", "fiti sana", "deadly", "sawa sawa", "poa", "sherehe mode", "mzuri sana", "form ni gani", "luku ni moto". Example vibe: "Maze, this luku ni moto sana! Sherehe ready!"`,
    mockRating: {
      rating: 8.8,
      feedback: "Maze, luku ni moto sana! This fit ni deadly, sherehe mode fully activated!",
      vibe: "Nairobi Urban Heat",
      ratingExplanation: "Style yako ni fiti sana. Color matching ni top tier!",
      suggestions: [
        "Ongeza clean shades or a minimalist cap to elevate the vibe",
        "Rock this na chunky retro sneakers for maximum impact",
      ],
    },
    mockChat: (msg, hasImg) =>
      hasImg
        ? `Niaje! Maze this image luku ni moto sana! The styling ni fiti and ready for whatever form. Just add a subtle accessory and you're sorted!`
        : `Niaje! Kuhusu "${msg}": Maze keep it relaxed and effortless. Quality fabrics and clean proportions make the luku always stand out!`,
  },
  ZA: {
    prompt: `Use authentic South African slang. Words/phrases to use: "eish", "lekker", "sharp sharp", "hectic", "howzit", "yebo", "kiff", "bru", "jol fit", "dankie", "slay queen/king". Example vibe: "Eish, this fit is lekker bru! Jol ready!"`,
    mockRating: {
      rating: 8.9,
      feedback: "Eish, this fit is absolutely lekker bru! Sharp sharp street drip!",
      vibe: "Jozi Street Culture",
      ratingExplanation: "Howzit! This combo is hectic in the best possible way. Super kiff synergy!",
      suggestions: [
        "Throw on a sleek jacket or overshirt for breezy evenings",
        "Complete the jol fit with fresh court sneakers",
      ],
    },
    mockChat: (msg, hasImg) =>
      hasImg
        ? `Howzit bru! Eish, this photo looks super lekker! Clean lines, wicked aesthetic. Perfect fit for the jol!`
        : `Howzit! On "${msg}": Eish, keep it sharp sharp! Match textured layers with classic neutral bottoms and you're good to go bru!`,
  },
  US: {
    prompt: `Use American Gen-Z and contemporary streetwear slang. Words/phrases to use: "slay", "the drip is immaculate", "bussin fr fr", "ate and left no crumbs", "snatched", "lowkey fire", "highkey iconic", "valid fit", "no misses", "clean silhouette". Example vibe: "You lowkey ate this up fr fr! Drip is immaculate!"`,
    mockRating: {
      rating: 9.2,
      feedback: "You lowkey ate and left no crumbs! This fit is bussin fr fr!",
      vibe: "SoHo Elevated Streetwear",
      ratingExplanation: "Immaculate drip with pristine proportion balance. Highkey iconic!",
      suggestions: [
        "Add a subtle silver chain or minimal jewelry to take it over the top",
        "Pair with clean retro low-tops or statement chunky boots",
      ],
    },
    mockChat: (msg, hasImg) =>
      hasImg
        ? `Obsessed with this image! You lowkey ate with this silhouette. The proportions are valid and the aesthetic is giving effortless high-fashion street energy!`
        : `Styling tip for "${msg}": The golden rule right now is boxy tops + relaxed drape bottoms. Keep the color palette cohesive and let one hero piece pop!`,
  },
  UK: {
    prompt: `Use authentic British streetwear and UK drill/roadman slang. Words/phrases to use: "bare peng", "sick fit mate", "wagwan", "innit", "proper mint", "lush", "certified class", "not bait, pure heat", "garmz", "cold fit". Example vibe: "This fit is bare peng innit! Proper sick garmz mate!"`,
    mockRating: {
      rating: 9.0,
      feedback: "Bare sick fit mate! Absolutely peng innit, certified class!",
      vibe: "London Street Heat",
      ratingExplanation: "Wagwan! The cut and drape on these garmz are proper mint. Pure heat, not bait at all!",
      suggestions: [
        "Throw on a sleek cross-body bag or beanie to ice out the look",
        "Rock with cold terrace trainers or clean Air Max for that London edge",
      ],
    },
    mockChat: (msg, hasImg) =>
      hasImg
        ? `Wagwan! Just clocked this picture — bare sick garmz mate! The fit is proper cold and the palette works effortlessly innit!`
        : `Wagwan! On "${msg}": Keep your garmz layered and cohesive mate. Clean track jacket or boxy hoodie over tailored bottoms is proper mint!`,
  },
  JM: {
    prompt: `Use authentic Jamaican Patois slang. Words/phrases to use: "wah gwaan", "dis fit criss", "irie", "big up yuhself", "style pon point", "yuh zeet", "dis ting nice bad", "badman swag", "clean like whistle". Example vibe: "Wah gwaan, dis fit criss bad! Style pon point yuh zeet!"`,
    mockRating: {
      rating: 9.1,
      feedback: "Wah gwaan! Dis fit criss bad! Clean like a whistle, style pon point!",
      vibe: "Kingston Dancehall Elegance",
      ratingExplanation: "Big up yuhself! Di whole ensemble irie and di swag level high bad!",
      suggestions: [
        "Add a gold chain or statement shades to lock in di badman swag",
        "Step out with fresh clean kicks to complement di vibe",
      ],
    },
    mockChat: (msg, hasImg) =>
      hasImg
        ? `Wah gwaan! Dis picture criss bad! Clean like a whistle and di style irie. Big up yuhself, yuh zeet!`
        : `Wah gwaan! About "${msg}": Keep di swag effortless and bold. Bright accent colors with clean neutral base always nice bad!`,
  },
  BR: {
    prompt: `Use authentic Brazilian Portuguese streetwear slang. Words/phrases to use: "mano", "top", "sinistro", "brabo", "lacrou", "arrasou", "chavoso", "mitou", "drip pesado". Example vibe: "Mano, esse look tá sinistro! Arrasou demais!"`,
    mockRating: {
      rating: 9.0,
      feedback: "Mano! Esse look tá sinistro demais! Arrasou no drip, chavoso total!",
      vibe: "São Paulo Urban Street",
      ratingExplanation: "Brabo demais, mitou nas proporções! Visual moderno e impecável.",
      suggestions: [
        "Adiciona um acessório prateado minimalista pra fechar o visual",
        "Combina com tênis cano baixo estiloso pra dar aquele destaque",
      ],
    },
    mockChat: (msg, hasImg) =>
      hasImg
        ? `Mano! Que foto sensacional! Esse look tá brabo demais, super chavoso e bem equilibrado. Arrasou!`
        : `Fala mano! Sobre "${msg}": Aposta em peças oversized com caimento fluido e tênis de presença. Drip pesado sem esforço!`,
  },
  FR: {
    prompt: `Use authentic French streetwear slang (verlan/argot). Words/phrases to use: "trop stylé", "grave chanmé", "c'est ouf", "tes sapes sont de ouf", "trop frais", "la classe", "dégaine". Example vibe: "Trop stylé ce look! Grave chanmé la dégaine!"`,
    mockRating: {
      rating: 9.0,
      feedback: "Trop stylé ce look ! Grave chanmé, tes sapes sont vraiment de ouf !",
      vibe: "Parisian Street Minimalist",
      ratingExplanation: "Une dégaine impeccable avec des proportions très justes. C'est frais et moderne !",
      suggestions: [
        "Ajoute une belle veste texturée ou un manteau fluide pour rehausser la silhouette",
        "Opte pour des baskets sobres et élégantes pour compléter la tenue",
      ],
    },
    mockChat: (msg, hasImg) =>
      hasImg
        ? `Trop frais ! J'ai regardé ta photo : la dégaine est grave chanmé ! Super équilibre des couleurs et coupe impeccable.`
        : `Salut ! Pour "${msg}" : L'astuce parisienne, c'est l'élégance décontractée — de belles matières simples et une pièce forte pour faire la différence !`,
  },
  ES: {
    prompt: `Use authentic Spanish streetwear slang. Words/phrases to use: "tío/tía", "mola mucho", "qué guay", "vas flipado", "brutal el outfit", "qué estilazo", "un pasote". Example vibe: "¡Tío, este look mola demasiado! ¡Brutal el outfit!"`,
    mockRating: {
      rating: 8.9,
      feedback: "¡Tío, qué estilazo! Este outfit mola un montón, ¡vas brutal!",
      vibe: "Madrid Urban Wave",
      ratingExplanation: "La combinación de prendas es un auténtico pasote. ¡Súper acertado!",
      suggestions: [
        "Añade una cadena fina o gafas de sol oscuras para redondear el rollazo",
        "Combínalo con zapatillas retro para potenciar el estilo de calle",
      ],
    },
    mockChat: (msg, hasImg) =>
      hasImg
        ? `¡Qué guay! He analizado tu foto y el outfit está brutal, tío. Proporciones impecables y un rollazo increíble.`
        : `¡Hola! Sobre "${msg}": La clave es no complicarse — tonos neutros bien contrastados y unas zapas que llamen la atención. ¡Mola mucho!`,
  },
  DE: {
    prompt: `Use authentic German youth and streetwear slang. Words/phrases to use: "digga", "mega geil", "krass", "hammer outfit", "voll fresh", "heftig nice", "fit sitzt perfekt". Example vibe: "Digga, der Look ist hammer! Voll fresh!"`,
    mockRating: {
      rating: 8.9,
      feedback: "Digga, hammer Outfit! Voll fresh und mega geil abgestimmt!",
      vibe: "Berlin Underground Wave",
      ratingExplanation: "Krasses Zusammenspiel von Schnitt und Farben. Heftig nice!",
      suggestions: [
        "Setz auf minimalistische Silber-Accessoires für das perfekte Finish",
        "Mit cleanen Retro-Sneakern bringst du den Look auf das nächste Level",
      ],
    },
    mockChat: (msg, hasImg) =>
      hasImg
        ? `Digga, hab das Bild gecheckt: Der Fit ist mega krass! Silhouette sitzt top und die Farbabstimmung ist heftig nice.`
        : `Moin! Zu "${msg}": Halt es clean und oversized, Digga. Qualität vor Quantität — dann sieht jedes Outfit hammer aus!`,
  },
  JP: {
    prompt: `Use authentic Japanese youth and Harajuku fashion slang. Words/phrases to use: "まじやばい (maji yabai)", "めっちゃイケてる (meccha iketeru)", "エモい (emoi)", "チル (chiru)", "おしゃれすぎ (oshare sugi)", "神コーデ (kami kode)". Example vibe: "このコーデまじやばい！めっちゃイケてる！"`,
    mockRating: {
      rating: 9.3,
      feedback: "このコーデまじやばい！めっちゃイケてる神コーデです！✨",
      vibe: "Tokyo Harajuku Elevated",
      ratingExplanation: "シルエットのバランスがおしゃれすぎ！エモい雰囲気が最高に出てます。",
      suggestions: [
        "アクセントにシルバーアクセやミニマルなバッグをプラスするとさらに完璧！",
        "足元はボリューム感のあるスニーカーでバランスを取るのがおすすめ！",
      ],
    },
    mockChat: (msg, hasImg) =>
      hasImg
        ? `写真チェックしました！まじでイケてます！シルエットの抜け感が絶妙で、めっちゃおしゃれすぎ！`
        : `「${msg}」について：今っぽさを出すなら、ゆるめのサイジングと落ち着いたトーンの組み合わせがまじでイケてます！`,
  },
  KR: {
    prompt: `Use authentic Korean youth and K-fashion slang. Words/phrases to use: "대박 (daebak)", "완전 힙하다 (wanjeon hip-hada)", "짱 (jjang)", "완전 쩔어 (wanjeon jjeoreo)", "스타일 미쳤다 (style michyeotda)", "꾸안꾸 (kku-an-kku - effortless chic)". Example vibe: "대박! 이 스타일 완전 힙하다! 꾸안꾸 감성 미쳤다!"`,
    mockRating: {
      rating: 9.2,
      feedback: "대박! 이 스타일 완전 힙하고 쩔어요! 꾸안꾸 감성 제대로!",
      vibe: "Seoul Hongdae Street Vibe",
      ratingExplanation: "핏이랑 비율이 미쳤어요! 내추럴하면서도 세련된 스트릿 무드입니다.",
      suggestions: [
        "심플한 실버 체인이나 볼캡을 매치하면 더 힙해져요!",
        "와이드 팬츠에 청키한 스니커즈로 실루엣을 살려보세요.",
      ],
    },
    mockChat: (msg, hasImg) =>
      hasImg
        ? `사진 확인 완료! 대박, 완전 힙해요! 꾸안꾸 느낌으로 비율도 예쁘고 스타일 짱입니다!`
        : `「${msg}」에 대한 팁: 자연스러운 오버핏 실루엣에 포인트 컬러 한 가지만 더해주면 완전 힙한 룩이 완성됩니다!`,
  },
  IN: {
    prompt: `Use authentic Indian Hinglish and street slang. Words/phrases to use: "yaar", "bhai", "ekdum mast", "bindaas", "pataka", "jhakkas", "scene set hai", "solid drip", "kadak". Example vibe: "Yaar, ekdum mast outfit! Bhai, solid drip, scene set hai!"`,
    mockRating: {
      rating: 9.0,
      feedback: "Yaar! Ekdum mast outfit! Solid drip hai bhai, scene poora set!",
      vibe: "Mumbai Contemporary Street",
      ratingExplanation: "Bhai, look ekdum bindaas aur pataka hai! Proportions top notch hain.",
      suggestions: [
        "Ek subtle silver chain ya cool shades add karo for that extra kadak swag",
        "Clean kicks ke saath rock karo to complete the scene",
      ],
    },
    mockChat: (msg, hasImg) =>
      hasImg
        ? `Bhai photo dekhi! Ekdum mast drip hai yaar! Silhouette aur color contrast ekdum kadak lag raha hai.`
        : `Yaar, regarding "${msg}": Comfort plus sharp cuts is the real game! Clean oversized fit and statement footwear, bas scene set ho gaya!`,
  },
  PH: {
    prompt: `Use authentic Filipino street slang. Words/phrases to use: "petmalu", "lodi", "pak ganern", "slay", "sana all", "werpa", "G na G", "astig", "lupet". Example vibe: "Petmalu ang outfit mo lodi! Pak ganern! Slay!"`,
    mockRating: {
      rating: 9.1,
      feedback: "Petmalu ang outfit mo lodi! Pak ganern! Slay sobra ang pormahan!",
      vibe: "Manila Streetwear Wave",
      ratingExplanation: "Sobrang astig ng combination! G na G ang silhouette at color blocking.",
      suggestions: [
        "Magdagdag ng minimalist shades or clean cap para mas lumupet pa",
        "Partner with fresh chunky sneakers para solid ang dating",
      ],
    },
    mockChat: (msg, hasImg) =>
      hasImg
        ? `Lodi! Nakita ko yung pic — sobrang petmalu ng pormahan! Astig ng proportions at vibes!`
        : `Uy lodi! About "${msg}": Relaxed fit na may tamang layering ang secret formula. Sana all ganyan ka-stylish!`,
  },
  AU: {
    prompt: `Use authentic Australian slang. Words/phrases to use: "ripper of an outfit mate", "heaps good", "sweet as", "bloody oath", "stoked", "beaut fit", "fair dinkum", "no worries". Example vibe: "Ripper of an outfit mate! Heaps good, sweet as!"`,
    mockRating: {
      rating: 8.9,
      feedback: "Ripper of an outfit mate! Heaps good drip, looking sweet as!",
      vibe: "Melbourne Coastal Streetwear",
      ratingExplanation: "Bloody oath! The silhouette balance is fair dinkum top tier.",
      suggestions: [
        "Chuck on some classic sunnies for that effortless Aussie cool",
        "Pair with clean low-profile runners to keep it looking mint",
      ],
    },
    mockChat: (msg, hasImg) =>
      hasImg
        ? `G'day mate! Just had a squiz at your pic — absolute ripper of an outfit! Heaps good balance, looking sweet as!`
        : `G'day mate! On "${msg}": Keep it effortless and breathable. Quality basics with one standout jacket or kicks is fair dinkum the way to go!`,
  },
  MX: {
    prompt: `Use authentic Mexican street slang. Words/phrases to use: "qué chido", "está bien padre", "órale", "neta", "no manches", "qué estilo", "está con madre", "rifado". Example vibe: "¡Qué chido ese outfit! ¡Está bien padre, rifadísimo!"`,
    mockRating: {
      rating: 9.0,
      feedback: "¡Qué chido ese outfit! Neta te quedó bien padre, ¡rifadísimo!",
      vibe: "CDMX Urban Street",
      ratingExplanation: "¡No manches, qué estilazo! La combinación de siluetas está con madre.",
      suggestions: [
        "Agrégale unos lentes oscuros o cadenita discreta para rematar el look",
        "Con unos sneakers retro limpios queda al tiro",
      ],
    },
    mockChat: (msg, hasImg) =>
      hasImg
        ? `¡Órale! Ya chequé la foto y neta qué chido outfit. La combinación está bien padre y traes todo el estilo rifado.`
        : `¡Qué onda! Sobre "${msg}": La clave es combinar prendas cómodas con silueta holgada y buen calzado. ¡Se ve bien chido!`,
  },
  AR: {
    prompt: `Use authentic Argentine street slang. Words/phrases to use: "che", "re copado", "piola", "mortal", "boludo", "re flashero", "tremendo estilo", "facha". Example vibe: "¡Che, re copado el look! ¡Mortal el outfit, tremenda facha!"`,
    mockRating: {
      rating: 8.9,
      feedback: "¡Che, re copado el look! Mortal el outfit, ¡tremenda facha!",
      vibe: "Buenos Aires Street Flow",
      ratingExplanation: "¡Qué piola que estás! El corte de las prendas pega zarpado.",
      suggestions: [
        "Sumale unas gafas de sol copadas o una cadena para cerrar el estilo",
        "Unas zapas urbanas clásicas le van a quedar de diez",
      ],
    },
    mockChat: (msg, hasImg) =>
      hasImg
        ? `¡Che, tremenda foto! El outfit está re copado y tenés una facha mortal. Muy piola la combinación de prendas!`
        : `¡Hola che! Con respecto a "${msg}": Menos es más — una buena prenda protagonista con básicos de corte holgado y tenés alta facha asegurada.`,
  },
  CO: {
    prompt: `Use authentic Colombian street slang. Words/phrases to use: "qué bacano", "muy chevere", "parcero", "ñero", "berraco", "qué nota de estilo", "pinta chimba", "elegante". Example vibe: "¡Qué bacano ese outfit parcero! ¡Qué pinta tan chimba!"`,
    mockRating: {
      rating: 9.0,
      feedback: "¡Qué bacano ese outfit parcero! ¡Qué pinta tan chimba y elegante!",
      vibe: "Medellín Urban Flow",
      ratingExplanation: "¡Qué nota de estilo! El balance de siluetas quedó berraco.",
      suggestions: [
        "Póngale unas gafas oscuras o accesorio discreto pa' rematar la pinta",
        "Unos tenis urbanos bien limpios le dan el toque final",
      ],
    },
    mockChat: (msg, hasImg) =>
      hasImg
        ? `¡Qué hubo parcero! Qué foto tan bacana, esa pinta está bien chimba y con un flow muy elegante!`
        : `¡Hola parcero! Sobre "${msg}": La clave es tener prendas frescas, buen corte y calzado impecable. ¡Queda una nota!`,
  },
  IT: {
    prompt: `Use authentic Italian streetwear slang. Words/phrases to use: "che fico", "troppo figo", "questo outfit spacca", "forte", "bellissimo", "stile assurdo". Example vibe: "Che fico questo look! Questo outfit spacca davvero!"`,
    mockRating: {
      rating: 9.0,
      feedback: "Che fico questo look! Questo outfit spacca davvero, troppo figo!",
      vibe: "Milan Streetwear Elegance",
      ratingExplanation: "Stile assurdo con proporzioni impeccabili. Pulito e d'impatto!",
      suggestions: [
        "Aggiungi un accessorio minimale come un anello in argento o occhiali scuri",
        "Abbina con sneakers dal design iconico per valorizzare il fit",
      ],
    },
    mockChat: (msg, hasImg) =>
      hasImg
        ? `Ciao! Ho visto la foto: outfit pazzesco, spacca di brutto! Palette colori e vestibilità sono troppo fighe.`
        : `Ciao! Riguardo a "${msg}": L'eleganza streetwear italiana si basa su capi essenziali di qualità con un fit rilassato e calzature impeccabili!`,
  },
  INTL: {
    prompt: `Use modern, stylish, encouraging streetwear English. Polished, trendsetting, clear, and universally understood. Words: "immaculate fit", "clean lines", "elevated street aesthetic", "on-point silhouette", "effortless drip".`,
    mockRating: {
      rating: 9.0,
      feedback: "Immaculate fit with elevated streetwear presence! Clean, modern, and perfectly balanced.",
      vibe: "International High-Street Contemporary",
      ratingExplanation: "The palette harmony, proportions, and silhouette coordination work seamlessly together.",
      suggestions: [
        "Add a minimalist silver accessory or statement eyewear to elevate the finish",
        "Pair with clean architectural sneakers or leather footwear for maximum impact",
      ],
    },
    mockChat: (msg, hasImg) =>
      hasImg
        ? `Inspected your photo! The fit looks exceptionally clean. Proportions and color layering hit the sweet spot of contemporary elevated streetwear.`
        : `Style tip on "${msg}": Balance your proportions with relaxed silhouettes and crisp footwear. Let one hero item stand out while keeping accessories cohesive!`,
  },
};

function getCountrySlangConfig(countryCode: string) {
  const code = (countryCode || "NG").toUpperCase();
  return COUNTRY_SLANG_MAP[code] || COUNTRY_SLANG_MAP.INTL;
}

function getMockRatingResponse(countryCode: string) {
  return getCountrySlangConfig(countryCode).mockRating;
}

function getMockChatResponse(countryCode: string, msg?: string, hasImg: boolean = false) {
  return getCountrySlangConfig(countryCode).mockChat(msg || "style advice", hasImg);
}

async function startServer() {
  const app = express();
  const server = createServer(app);

  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ extended: true, limit: "50mb" }));

  // API Routes
  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", geminiConfigured: !!process.env.GEMINI_API_KEY });
  });

  // Chat API
  app.post("/api/gemini/chat", async (req, res) => {
    try {
      const { message, countryCode = "NG", image, mimeType, wardrobeContext, weatherContext, preferenceContext } = req.body;
      const slangConfig = getCountrySlangConfig(countryCode);

      if (!process.env.GEMINI_API_KEY) {
        return res.json({
          text: getMockChatResponse(countryCode, message, !!image),
        });
      }

      const systemPrompt = `You are Fashion Buddy, the world-class street fashion stylist, AI drip advisor, and personal hype buddy for SwagSlayer.
Your personality is stylish, enthusiastic, honest, and culturally in tune.

CRITICAL INSTRUCTION - COUNTRY SLANG & DIALECT (${countryCode}):
${slangConfig.prompt}

${wardrobeContext ? `The user's current wardrobe items: ${JSON.stringify(wardrobeContext)}. You can suggest outfits combining these items.` : ''}
${weatherContext ? `Current Weather context: ${JSON.stringify(weatherContext)}.` : ''}
${preferenceContext ? `User preferences: ${JSON.stringify(preferenceContext)}.` : ''}

You must naturally weave the chosen country's slang, idioms, tone, and street fashion expressions into your response.

${image ? `The user also attached an image of an outfit/item. Carefully inspect the picture (colors, silhouettes, fit, garments, footwear, accessories, textures) and provide sharp, culturally authentic, and practical styling advice specifically referencing what you see in the photo.` : ''}

Respond directly to the user in a helpful, high-energy fashion styling format. Keep it concise (2-4 punchy paragraphs or bullet points).`;

      let contents: any[] = [];
      if (image && mimeType) {
        const base64Data = image.replace(/^data:image\/\w+;base64,/, "");
        contents = [
          systemPrompt,
          `User query: ${message || "Please check out this outfit and give me style advice in my country's slang!"}`,
          {
            inlineData: {
              data: base64Data,
              mimeType: mimeType,
            },
          },
        ];
      } else {
        contents = [
          systemPrompt,
          `User query: ${message}`,
        ];
      }

      const response = await generateWithGemini({
        contents,
      });
      res.json({ text: response.text || getMockChatResponse(countryCode, message, !!image) });
    } catch (error: any) {
      console.error("Gemini Chat Error:", error);
      res.json({
        text: getMockChatResponse(req.body?.countryCode || "NG", req.body?.message, !!req.body?.image),
      });
    }
  });

  // Rate Outfit API
  app.post("/api/gemini/rate-outfit", async (req, res) => {
    try {
      const { image, mimeType, countryCode = "NG" } = req.body;

      if (!image || !mimeType) {
        return res.status(400).json({ error: "Missing image or mimeType" });
      }

      const slangConfig = getCountrySlangConfig(countryCode);

      if (!process.env.GEMINI_API_KEY) {
        return res.json(getMockRatingResponse(countryCode));
      }

      const base64Data = image.replace(/^data:image\/\w+;base64,/, "");
      const prompt = `You are an expert fashion stylist and a brutally honest but fun streetwear critic for SwagSlayer.
Analyze the outfit in this image.

CRITICAL INSTRUCTION - COUNTRY SLANG & DIALECT (${countryCode}):
${slangConfig.prompt}

Make sure ALL feedback, vibe, ratingExplanation, and suggestions heavily reflect the chosen country's slang and cultural fashion attitude.

Provide a JSON response with the following structure exactly (do NOT wrap it in markdown code blocks, just raw JSON):
{
  "rating": 8.8,
  "feedback": "A punchy, fun, short verdict about the outfit using the chosen country's authentic slang.",
  "vibe": "Specific aesthetic/vibe (e.g. 'Lagos Street Royalty', 'Y2K Cyberpunk', 'Roadman Chic')",
  "ratingExplanation": "A 1-2 sentence explanation of why you gave this rating in the country's slang.",
  "suggestions": [
    "Suggestion 1 to improve the fit with slang",
    "Suggestion 2 with slang"
  ]
}`;

      const response = await generateWithGemini({
        contents: [
          prompt,
          {
            inlineData: {
              data: base64Data,
              mimeType: mimeType,
            },
          },
        ],
        config: {
          responseMimeType: "application/json",
        },
      });

      const resultText = response.text || "{}";
      let parsedResult: any = {};
      try {
        const cleaned = resultText.replace(/```json/g, "").replace(/```/g, "").trim();
        const jsonMatch = cleaned.match(/\{[\s\S]*\}/);
        parsedResult = JSON.parse(jsonMatch ? jsonMatch[0] : cleaned);
      } catch (parseErr) {
        console.warn("Could not parse JSON directly from Gemini text:", resultText, parseErr);
        parsedResult = getMockRatingResponse(countryCode);
      }

      res.json(parsedResult);
    } catch (error: any) {
      console.error("Gemini API Rating Error:", error);
      res.json(getMockRatingResponse(req.body?.countryCode || "NG"));
    }
  });


  const invokeGeminiJSON = async (prompt: string, mockData: any) => {
    if (!process.env.GEMINI_API_KEY) return mockData;
    try {
      const response = await generateWithGemini({
        contents: [prompt],
        config: { responseMimeType: "application/json" }
      });
      const text = response.text || "{}";
      const cleaned = text.replace(/\x60\x60\x60json/g, "").replace(/\x60\x60\x60/g, "").trim();
      const match = cleaned.match(/\{[\s\S]*\}|\[[\s\S]*\]/);
      return JSON.parse(match ? match[0] : cleaned);
    } catch (e) {
      console.error("Gemini JSON error:", e);
      return mockData;
    }
  };

  // Universal Function Handler for Edge Function mocks & Gemini-powered intelligence
  const handleFunctionInvoke = async (functionName: string, body: any, res: express.Response) => {
    try {
      if (functionName === "analyze-wardrobe") {
        const { analysisType, wardrobeItems, countryCode = "NG" } = body;
        const slangConfig = getCountrySlangConfig(countryCode);
        
        if (analysisType === "smart_matches") {
          const mock = [
            {
              name: "Urban Explorer Outfit",
              item_ids: Array.isArray(wardrobeItems) ? wardrobeItems.slice(0, 2).map((i: any) => i.id) : [],
              match_score: 94,
              explanation: "Top and bottom complement each other with strong color harmony and modern street proportions.",
              occasion: "Casual Street / Night Out",
            }
          ];
          const prompt = `You are a streetwear stylist. Create smart matches from these wardrobe items: ${JSON.stringify(wardrobeItems)}. 
Return a JSON array of outfits. Format: [{"name":"Name","item_ids":["id1","id2"],"match_score":95,"explanation":"Slang explanation","occasion":"Occasion"}]`;
          return res.json(await invokeGeminiJSON(prompt, mock));
        }

        const mock = {
          category: "Topwear",
          colors: ["#1F2937", "#111827"],
          style: "Streetwear",
          material: "Cotton",
          pattern: "Solid",
          wear_condition: "good",
          description: "Contemporary fashion piece with clean cut and premium finish.",
        };
        const prompt = `Analyze this clothing item data and return JSON describing it: {"category":"...","colors":["#HEX"],"style":"...","material":"...","pattern":"...","wear_condition":"...","description":"..."}`;
        return res.json(await invokeGeminiJSON(prompt, mock));
      }

      
      if (functionName === "visualize-outfit") {
        const { prompt } = body;
        // Mock a realistic streetwear fashion placeholder since Gemini 2.5 Flash does not do image generation directly
        // In a real production environment, you would use Imagen 3 or a similar text-to-image API.
        const mockUrls = [
          "https://images.unsplash.com/photo-1523398002811-999aa8d9512e?w=800&q=80",
          "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=800&q=80",
          "https://images.unsplash.com/photo-1552374196-1ab2a1c593e8?w=800&q=80",
          "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=800&q=80"
        ];
        return res.json({ success: true, image_url: mockUrls[Math.floor(Math.random() * mockUrls.length)] });
      }

      if (functionName === "generate-outfit") {
        const { vibe, event, customDescription, city = "Lagos", countryCode = "NG", wardrobeItems = [], realWeather } = body;
        const slangConfig = getCountrySlangConfig(countryCode);
        
        let weatherContext = `Weather in ${city} is partly cloudy, 26C.`;
        let mockWeather = { temp: 26, description: "Partly Cloudy", humidity: 65, feels_like: 28, city };
        
        if (realWeather) {
          weatherContext = `Weather in ${city} is currently ${realWeather.temp}°C (${realWeather.description}), feels like ${realWeather.feels_like}°C.`;
          mockWeather = { temp: realWeather.temp, description: realWeather.description, humidity: 60, feels_like: realWeather.feels_like, city };
        }
        
        const mock = {
          canFulfill: true,
          weather: mockWeather,
          outfits: [
            {
              name: `${vibe || "Fresh"} ${event || "Vibe"} Fit`,
              items: ["Essential Top", "Relaxed Fit Bottoms", "Signature Footwear"],
              tips: "Roll the cuffs slightly and pair with minimal silver accessories to elevate the look.",
              weather_note: "Lightweight layering keeps you comfortable in mild weather.",
              vibe_score: 95,
              image_url: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=800&q=80",
              is_placeholder: wardrobeItems.length === 0
            }
          ],
          internet_outfit: {
            outfit_name: "Curated Statement Look",
            description: "A trend-forward ensemble curated to match your vibe.",
            styling_tips: "Keep accessories monochromatic for an effortless high-fashion aesthetic.",
            shopping_items: [
              {
                item_type: "Oversized Denim Jacket",
                description: "Vintage wash heavyweight denim with dropped shoulders",
                why: "Adds structural volume and timeless street presence",
                search_query: "vintage oversized denim jacket",
                links: [{ name: "Explore Styles", url: "https://www.google.com/search?q=oversized+denim+jacket" }],
              },
            ],
          },
        };
        const prompt = `You are an expert streetwear stylist for SwagSlayer.
CRITICAL INSTRUCTION - COUNTRY SLANG & DIALECT (${countryCode}):
${slangConfig.prompt}

User's wardrobe items: ${JSON.stringify(wardrobeItems)}
Instruction: If the user's wardrobe has items, generate an outfit ONLY using their wardrobe items and set "is_placeholder": false. 
If their wardrobe is empty, generate a cool placeholder outfit and set "is_placeholder": true. 

Generate an outfit recommendation based on: Vibe: "${vibe}", Event: "${event}", Description: "${customDescription}". ${weatherContext}
Provide JSON exactly like this:
{
  "canFulfill": true,
  "weather": ${JSON.stringify(mockWeather)},
  "outfits": [
    { 
      "name": "Outfit Name", 
      "items": ["Item 1", "Item 2"], 
      "tips": "Styling tip in slang", 
      "weather_note": "Weather tip in slang", 
      "vibe_score": 95, 
      "image_url": "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=800&q=80",
      "is_placeholder": ${wardrobeItems.length === 0}
    }
  ],
  "internet_outfit": {
    "outfit_name": "Name", "description": "Desc in slang", "styling_tips": "Tips",
    "shopping_items": [
      { "item_type": "Jacket", "description": "Desc", "why": "Why in slang", "search_query": "search query", "links": [{"name":"Search","url":"url"}] }
    ]
  }
}`;
        return res.json(await invokeGeminiJSON(prompt, mock));
      }

      if (functionName === "wardrobe-intelligence") {
        const mock = {
          wardrobe_score: 92,
          wardrobe_trend_percentage: 86,
          wardrobe_vibe: { name: "Modern Street Minimalist", description: "Elevated streetwear staples." },
          wardrobe_stats: { versatility: 88, color_balance: 91, trend_alignment: 87, total_outfit_combinations: 18 },
          top_outfit_combinations: [],
          total_outfits_generated: 12,
        };
        const prompt = `Analyze wardrobe stats. Return JSON with wardrobe_score, wardrobe_trend_percentage, wardrobe_vibe {name, description}, wardrobe_stats {versatility, color_balance, trend_alignment, total_outfit_combinations}`;
        return res.json(await invokeGeminiJSON(prompt, mock));
      }

      if (functionName === "trend-analysis") {
        const { style, city, countryCode = "NG", imageData } = body;
        const slangConfig = getCountrySlangConfig(countryCode);
        const mock = {
          overallTrendiness: 84,
          overallFeedback: `This look is reading on-trend for ${style || "everyday"} in ${city || "the city"}—strong silhouette, a few pieces doing the heavy lifting.`,
          outfitParts: [
            { name: "Jacket", score: 91, feedback: "Oversized outerwear is the loudest trend signal on this fit." },
            { name: "Pants", score: 86, feedback: "Relaxed drape matches current proportion trends." },
            { name: "Footwear", score: 78, feedback: "Chunky sole is working; a cleaner runner would push it higher." },
            { name: "Accessories", score: 62, feedback: "Keep it minimal—one metal piece would lock the look." }
          ],
          shopPlaces: [
            { name: "SSENSE", area: city || "Global", priceRange: "$$–$$$", why: `Curated ${style || "streetwear"} drops that match this city right now.`, link: "https://www.ssense.com" },
            { name: "END.", area: city || "Global", priceRange: "$$", why: "Reliable for trending sneakers and outerwear.", link: "https://www.endclothing.com" },
            { name: "Farfetch", area: city || "Global", priceRange: "$$$", why: "Designer versions of the pieces scoring highest on this fit.", link: "https://www.farfetch.com" }
          ],
          trendingNow: [
            { name: "Oversized outerwear", imageKeyword: "oversized streetwear jacket" },
            { name: "Wide-leg silhouettes", imageKeyword: "wide leg baggy trousers" },
            { name: "Retro sneakers", imageKeyword: "chunky retro sneakers" },
            { name: "Techwear accessories", imageKeyword: "techwear crossbody bag" }
          ]
        };
        const prompt = `You are a streetwear trend analyst.
CRITICAL INSTRUCTION - COUNTRY SLANG & DIALECT (${countryCode}):
${slangConfig.prompt}
Analyze the latest ${style || "everyday streetwear"} trends in ${city || "Global Hubs"}.
${imageData ? 'The user uploaded an outfit image. Score the overall trendiness of THIS outfit, then score each visible garment/part (jacket, pants, shoes, accessories, etc.).' : 'No outfit photo. Score a strong modern example of this style in this city, still using outfit parts.'}
Also recommend 3–5 real places (stores or sites) where someone in ${city} can buy trendy ${style} pieces. Prefer shops that actually serve that city.
Provide JSON exactly like this:
{
  "overallTrendiness": 84,
  "overallFeedback": "One or two sentences in slang about how trendy the whole outfit is",
  "outfitParts": [
    { "name": "Jacket", "score": 91, "feedback": "Why this part is/isn't trendy" },
    { "name": "Pants", "score": 86, "feedback": "Why this part is/isn't trendy" },
    { "name": "Footwear", "score": 78, "feedback": "Why this part is/isn't trendy" },
    { "name": "Accessories", "score": 62, "feedback": "Why this part is/isn't trendy" }
  ],
  "shopPlaces": [
    { "name": "Store name", "area": "${city}", "priceRange": "$$", "why": "Why it fits this city and ${style}", "link": "https://..." }
  ],
  "trendingNow": [
    { "name": "Trend name 1", "imageKeyword": "search keyword for image 1" },
    { "name": "Trend name 2", "imageKeyword": "search keyword for image 2" },
    { "name": "Trend name 3", "imageKeyword": "search keyword for image 3" },
    { "name": "Trend name 4", "imageKeyword": "search keyword for image 4" }
  ]
}`;
        return res.json(await invokeGeminiJSON(prompt, mock));
      }

      if (functionName === "trend-news") {
        const { city = "Lagos", countryCode = "NG", slangMode = true } = body;
        const slangConfig = getCountrySlangConfig(countryCode);
        const mock = {
          stories: [
            {
              category: "runway",
              title: "The return of relaxed tailoring",
              description: "Soft silhouettes, unstructured shapes, and elevated ease—tailoring dials it down without losing impact.",
              imageUrl: "https://images.unsplash.com/photo-1617137968427-85924c800a43?w=1200&q=80",
              icon: "chart"
            },
            {
              category: "culture",
              title: "Why utility layers are everywhere",
              description: "Functional details meet street-ready form. Utility isn't a trend—it's the new standard.",
              imageUrl: "https://images.unsplash.com/photo-1552374196-1ab2a1c593e8?w=1200&q=80",
              icon: "jacket"
            },
            {
              category: "drops",
              title: "Quiet luxury sneakers hit the street",
              description: "Muted runners and tonal leather are replacing loud collabs as the daily flex.",
              imageUrl: "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=1200&q=80",
              icon: "chart"
            },
            {
              category: "pricing",
              title: "Where to cop elevated basics this week",
              description: "Mid-tier labels are cutting prices on heavyweight tees and wide trousers without watering down the cut.",
              imageUrl: "https://images.unsplash.com/photo-1520975954732-57dd22299614?w=1200&q=80",
              icon: "jacket"
            }
          ],
          trends: [],
          brandNews: []
        };
        const prompt = `You are a fashion journalist.
CRITICAL INSTRUCTION - COUNTRY SLANG & DIALECT (${countryCode}):
${slangConfig.prompt}
Write 4–6 editorial trend stories relevant to ${city}. Categories must be one of: drops, runway, pricing, culture, general.
Return JSON:
{
  "stories": [
    { "category": "runway", "title": "Short editorial title", "description": "1–2 sentence lede", "imageUrl": "https://images.unsplash.com/...", "icon": "chart" }
  ]
}
Use real Unsplash fashion photo URLs. Mix categories. ${slangMode ? "Write ledes in slang." : "Write ledes in clean editorial English."}`;
        return res.json(await invokeGeminiJSON(prompt, mock));
      }

      if (functionName === "generate-outfit-reminders") {
        const mock = {
          suggestions: [
            {
              name: "Statement Event Fit",
              items: ["Tailored Overshirt", "Pleated Trousers", "Derby Shoes"],
              score: 93,
              reason: "Respects the event etiquette while maintaining sharp personal style.",
              visualDesc: "A crisp, sleek silhouette with elevated texture.",
            },
          ],
        };
        const prompt = `Suggest a calendar event outfit. Return JSON: {"suggestions": [{"name": "Fit Name", "items": ["Item1", "Item2"], "score": 90, "reason": "Reasoning", "visualDesc": "Description"}]}`;
        return res.json(await invokeGeminiJSON(prompt, mock));
      }

      if (functionName === "store-snap") {
        const { image, mimeType, countryCode = "NG", wardrobeItems = [] } = body;
        const slangConfig = getCountrySlangConfig(countryCode);
        const mock = {
          fits: true,
          score: 85,
          title: "Cop It! 🔥",
          reason: "This piece perfectly complements your wardrobe. It matches with several items.",
          matches: ["Black Cargo Pants", "Oversized Graphic Tee"],
          conflicts: []
        };
        const prompt = `You are an expert streetwear stylist and wardrobe analyst for SwagSlayer.
CRITICAL INSTRUCTION - COUNTRY SLANG & DIALECT (${countryCode}):
${slangConfig.prompt}

User's current wardrobe items: ${JSON.stringify(wardrobeItems)}

The user has uploaded a photo of a clothing item they are considering buying. 
Analyze the item in the image and compare it to their existing wardrobe.
Does it fit their style? Does it clash with their current colors or silhouettes?

Provide a JSON response exactly like this:
{
  "fits": true,
  "score": 85,
  "title": "Short slang verdict (e.g., Cop It! 🔥)",
  "reason": "A 1-3 sentence explanation in the chosen slang of why they should or shouldn't buy it.",
  "matches": ["Name of wardrobe item 1 it matches with", "Name of wardrobe item 2"],
  "conflicts": ["Name of wardrobe item 1 it clashes with (if any)"]
}`;
        if (!process.env.GEMINI_API_KEY) return res.json(mock);
        
        try {
          const base64Data = image.replace(/^data:image\/\w+;base64,/, "");
          const response = await generateWithGemini({
            contents: [
              prompt,
              {
                inlineData: {
                  data: base64Data,
                  mimeType: mimeType,
                },
              },
            ],
            config: {
              responseMimeType: "application/json",
            },
          });
          const resultText = response.text || "{}";
          let parsedResult: any = {};
          try {
            const cleaned = resultText.replace(/```json/g, "").replace(/```/g, "").trim();
            const jsonMatch = cleaned.match(/\{[\s\S]*\}/);
            parsedResult = JSON.parse(jsonMatch ? jsonMatch[0] : cleaned);
          } catch (parseErr) {
            console.warn("Could not parse JSON directly from Gemini text:", resultText, parseErr);
            parsedResult = mock;
          }
          return res.json(parsedResult);
        } catch (error: any) {
          console.error("Gemini Store Snap Error:", error);
          return res.json(mock);
        }
      }

      // Default fallback
      return res.json({ success: true, data: {} });
    } catch (err: any) {
      console.error(`Error in function ${functionName}:`, err);
      return res.status(500).json({ error: err.message || "Internal function error" });
    }
  };

  // Route support for Supabase Edge Function calls
  app.all(["/functions/v1/:functionName", "/api/functions/:functionName"], (req, res) => {
    const { functionName } = req.params;
    const body = req.body || {};
    handleFunctionInvoke(functionName, body, res);
  });

  // Serve static files / Vite middleware
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const staticPath = path.resolve(__dirname, "public");
    app.use(express.static(staticPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(staticPath, "index.html"));
    });
  }

  const port = process.env.PORT || 3000;

  server.listen(port as number, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${port}/`);
  });
}

startServer().catch(console.error);
