import type { Lang } from '../i18n/useLang'

/**
 * Yläkuvan talviversion alt-teksti (Hero 25.12.2026, kohta 13). Lyhyt, kuvan sisällön kertova teksti
 * kaikilla 12 kielellä. Kesä- ja syyskuvan kuvaus on edelleen sivun omassa hero.alt-kentässä.
 */
const ALTIT: Record<'nationalParks' | 'wildlife' | 'hiking', Record<Lang, string>> = {
  nationalParks: {
    fi: 'Luminen tunturimaisema ja kota Urho Kekkosen kansallispuistossa Saariselällä',
    en: 'Snowy fell landscape and a hut in Urho Kekkonen National Park in Saariselkä',
    de: 'Verschneite Fjelllandschaft und Hütte im Urho-Kekkonen-Nationalpark in Saariselkä',
    ja: 'サーリセルカのウルホ・ケッコネン国立公園、雪の山地と小屋',
    es: 'Paisaje nevado de fell y una cabaña en el parque nacional Urho Kekkonen, Saariselkä',
    'pt-BR': 'Paisagem nevada de fell e uma cabana no Parque Nacional Urho Kekkonen, Saariselkä',
    'zh-CN': '萨利色尔卡乌尔霍·凯科宁国家公园的雪地荒原与木屋',
    ko: '사리셀카 우르호 케코넨 국립공원의 눈 덮인 황무지와 오두막',
    fr: 'Paysage enneigé de fjell et cabane dans le parc national Urho Kekkonen, Saariselkä',
    it: 'Paesaggio innevato di fell e una capanna nel parco nazionale Urho Kekkonen, Saariselkä',
    nl: 'Besneeuwd fjell-landschap en een hut in het Urho Kekkonen Nationaal Park, Saariselkä',
    sv: 'Snöklätt fjälllandskap och en stuga i Urho Kekkonen nationalpark i Saariselkä',
  },
  wildlife: {
    fi: 'Poroja lumisella jäällä Torneträskillä Abiskon alueella Ruotsin Lapissa',
    en: 'Reindeer on a snowy lake at Torneträsk in the Abisko area, Swedish Lapland',
    de: 'Rentiere auf einem verschneiten See am Torneträsk bei Abisko, schwedisch Lappland',
    ja: 'スウェーデン領ラップランド、アビスコ周辺トルネ湖の雪の上のトナカイ',
    es: 'Renos sobre un lago nevado en Torneträsk, zona de Abisko, Laponia sueca',
    'pt-BR': 'Renas sobre um lago nevado em Torneträsk, região de Abisko, Lapônia sueca',
    'zh-CN': '瑞典拉普兰阿比斯库地区托尔讷湖雪面上的驯鹿',
    ko: '스웨덴 라플란드 아비스코 지역 토르네트레스크의 눈 덮인 호수 위 순록',
    fr: "Rennes sur un lac enneigé au Torneträsk, région d'Abisko, Laponie suédoise",
    it: 'Renee su un lago innevato a Torneträsk, zona di Abisko, Lapponia svedese',
    nl: 'Rendieren op een bevroren meer bij Torneträsk in de buurt van Abisko, Zweeds Lapland',
    sv: 'Rensar på en snötäckt sjö vid Torneträsk i Abisko-området, svenska Lappland',
  },
  hiking: {
    fi: 'Talvinen polku lumisessa metsässä Kiilopäällä',
    en: 'Winter trail through a snowy forest in Kiilopää',
    de: 'Winterlicher Pfad durch einen verschneiten Wald in Kiilopää',
    ja: 'キロプーアの雪の森を通る冬の小道',
    es: 'Sendero invernal por un bosque nevado en Kiilopää',
    'pt-BR': 'Trilha de inverno por uma floresta nevada em Kiilopää',
    'zh-CN': '基洛普阿雪林中的冬季小径',
    ko: '킬로패의 눈 덮인 숲을 지나는 겨울 산책로',
    fr: 'Sentier hivernal dans une forêt enneigée à Kiilopää',
    it: 'Sentiero invernale in una foresta innevata a Kiilopää',
    nl: 'Winters pad door een besneeuwd bos in Kiilopää',
    sv: 'Vinterstig genom en snötäckt skog i Kiilopää',
  },
}

export const talviAlt = (sivu: keyof typeof ALTIT, lang: Lang): string => ALTIT[sivu][lang] ?? ALTIT[sivu].en
