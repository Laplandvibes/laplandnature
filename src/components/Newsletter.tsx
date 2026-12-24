import UutiskirjeKortti from '../shared/uutiskirje/UutiskirjeKortti';
import { useLang } from '../i18n/useLang';
import { trackNewsletterSignup } from '../lib/analytics';
import { SUPABASE_URL, SUPABASE_ANON_KEY } from '../lib/uutiskirje';

/**
 * Verkoston yhteinen uutiskirjekortti (Vesa 23.12.2026: sama kaikilla sivustoilla, sääntö 118). Sivusto valitsee vain johdannon aiheen.
 * Otsikko, nappi, kuva, suostumus ja mitat tulevat yhteisestä osasta (lv-ops shared/uutiskirje), eikä niitä muuteta täällä.
 * Lähdetunnus `laplandnature` pysyy samana, jotta tilausluvut jatkuvat. Kortti on sivun viimeinen osio. Ei lupauksia hälytyksistä.
 */
const JOHDANTO = {
  en: 'National parks, the Northern Lights, autumn colours and wilderness wildlife. I tell you which park to head for in each season and which trails stay with you.',
  fi: 'Kansallispuistot, revontulet, ruska ja erämaan eläimet. Kerron, mihin puistoon kannattaa lähteä milloinkin ja mitkä reitit jäävät mieleen.',
  de: 'Nationalparks, Polarlichter, Herbstfarben und die Tiere der Wildnis. Ich zeige Ihnen, welcher Park sich wann lohnt und welche Wanderwege Ihnen in Erinnerung bleiben.',
  ja: '国立公園、オーロラ、紅葉、原野の動物たち。いつ、どの国立公園へ出かけるとよいか、心に残るトレイルはどれかをご案内します。',
  es: 'Parques nacionales, auroras boreales, colores de otoño y fauna salvaje. Le cuento a qué parque vale la pena ir en cada época del año y qué senderos dejan huella.',
  'pt-BR': 'Parques nacionais, aurora boreal, cores de outono e os animais selvagens. Conto qual parque vale a pena visitar em cada época e quais trilhas ficam na lembrança.',
  'zh-CN': '国家公园、极光、秋色，还有荒野中的动物。我来告诉你什么季节该去哪座公园，哪些步道会留在你的记忆里。',
  ko: '국립공원과 오로라, 가을 단풍, 황야의 야생동물. 언제 어느 공원으로 떠나면 좋은지 알려드리고, 오래 기억에 남는 트레일을 소개합니다.',
  fr: 'Parcs nationaux, aurores boréales, couleurs d\'automne du ruska et faune des étendues sauvages. Je vous indique vers quel parc partir selon la saison et quels sentiers restent en mémoire.',
  it: 'Parchi nazionali, aurora boreale, colori d\'autunno e fauna selvatica. Le indico in quale parco conviene andare in ogni periodo dell\'anno e quali sentieri non si dimenticano.',
  nl: 'Nationale parken, noorderlicht, herfstkleuren en de dieren van de wildernis. Ik vertel u welk park u in welk seizoen het best bezoekt en welke paden u bijblijven.',
  sv: 'Nationalparker, norrsken, ruska och vildmarkens djur. Jag tipsar om vilken park som är värd resan under varje årstid och vilka leder du kommer att minnas.',
};

export default function Newsletter() {
  const lang = useLang();
  return (
    <UutiskirjeKortti
      siteId="laplandnature"
      source="laplandnature"
      lang={lang}
      intro={JOHDANTO}
      supabaseUrl={SUPABASE_URL}
      supabaseAnonKey={SUPABASE_ANON_KEY}
      onSubscribed={trackNewsletterSignup}
    />
  );
}
