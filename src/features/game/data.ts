import type { CategoryIcon, Tone } from '@/features/dashboard/types';

export type Word = {
  /** Harf (A–Z) */
  letter: string;
  /** Kabul edilen cevaplar; ilki gösterilen yazım. */
  answers: string[];
  /** Türkçe anlam / ipucu */
  meaning: string;
};

export type CategoryDef = {
  id: string;
  name: string;
  subtitle: string;
  icon: CategoryIcon;
  tone: Tone;
  difficulty: 'Kolay' | 'Orta' | 'Zor';
  words: Word[];
};

const AZ = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

/** "cevap1/cevap2|Türkçe anlam" dizisini A–Z sırasıyla Word[]'e çevirir. */
function w(list: string[]): Word[] {
  if (list.length !== 26) throw new Error(`Kategori 26 kelime olmalı, ${list.length} var`);
  return list.map((row, i) => {
    const [a, meaning] = row.split('|');
    return { letter: AZ[i], answers: a.split('/'), meaning };
  });
}

export const CATEGORIES: CategoryDef[] = [
  {
    id: 'everyday', name: 'Günlük Kelimeler', subtitle: 'Her gün kullanılan temel kelimeler', icon: 'everyday', tone: 1, difficulty: 'Kolay',
    words: w(['answer|Cevap','breakfast|Kahvaltı','chair|Sandalye','dream|Rüya, hayal','easy|Kolay','friend|Arkadaş','garden|Bahçe','happy|Mutlu','idea|Fikir','journey|Yolculuk','key|Anahtar','library|Kütüphane','money|Para','neighbor/neighbour|Komşu','open|Açık; açmak','price|Fiyat','question|Soru','river|Nehir','strong|Güçlü','tired|Yorgun','umbrella|Şemsiye','village|Köy','weather|Hava durumu','next|Sonraki, bir sonraki','yesterday|Dün','zero|Sıfır']),
  },
  {
    id: 'food', name: 'Yiyecek & İçecek', subtitle: 'Mutfakta ve restoranda', icon: 'food', tone: 2, difficulty: 'Kolay',
    words: w(['apple|Elma','bread|Ekmek','cheese|Peynir','dessert|Tatlı (yemek sonrası)','egg|Yumurta','fish|Balık','grape|Üzüm','honey|Bal','ice cream|Dondurma','juice|Meyve suyu','kiwi|Kivi','lemon|Limon','milk|Süt','nut|Kuruyemiş, fındık türü','onion|Soğan','pepper|Biber','quince|Ayva','rice|Pirinç','salt|Tuz','tomato|Domates','sugar|Şeker','vegetable|Sebze','watermelon|Karpuz','mix|Karıştırmak','yogurt/yoghurt|Yoğurt','zucchini|Kabak']),
  },
  {
    id: 'travel', name: 'Seyahat', subtitle: 'Havalimanı, otel ve yolculuk', icon: 'travel', tone: 3, difficulty: 'Orta',
    words: w(['airport|Havalimanı','baggage|Bagaj','customs|Gümrük','departure|Kalkış, gidiş','embassy|Büyükelçilik','flight|Uçuş','guide|Rehber','hotel|Otel','island|Ada','jet lag|Saat farkı yorgunluğu','kiosk|Büfe, bilet makinesi','luggage|Bavul, valiz','map|Harita','nonstop|Aktarmasız (uçuş)','ocean|Okyanus','passport|Pasaport','queue|Sıra, kuyruk','reservation|Rezervasyon','suitcase|Bavul','ticket|Bilet','upgrade|Üst sınıfa geçiş','visa|Vize','window seat|Cam kenarı koltuk','taxi|Taksi','yacht|Yat','zone|Bölge (time ___ = saat dilimi)']),
  },
  {
    id: 'business', name: 'İş İngilizcesi', subtitle: 'Ofis, toplantı ve kariyer', icon: 'business', tone: 4, difficulty: 'Orta',
    words: w(['agenda|Toplantı gündemi','budget|Bütçe','colleague|İş arkadaşı','deadline|Son teslim tarihi','employee|Çalışan','feedback|Geri bildirim','goal|Hedef','hire|İşe almak','invoice|Fatura','job|İş','knowledge|Bilgi','leader|Lider','meeting|Toplantı','negotiate|Pazarlık etmek, müzakere etmek','offer|Teklif','promotion|Terfi','quarter|Çeyrek (3 aylık dönem)','resign|İstifa etmek','salary|Maaş','team|Ekip','update|Güncelleme','vacancy|Açık pozisyon','workload|İş yükü','expense|Gider, masraf','yield|Getiri','organize/organise|Düzenlemek, organize etmek']),
  },
  {
    id: 'genz', name: 'Gen Z Kelimeleri', subtitle: 'Sosyal medyada sıkça kullanılan argo', icon: 'genz', tone: 5, difficulty: 'Zor',
    words: w(['aura|Bir kişinin havalı enerjisi, karizması','brain rot|Fazla anlamsız içerik tüketmekten beynin erimiş gibi olması','cap|Yalan (no ___ = yalan yok, cidden)','delulu|Hayalperest, gerçeklerden kopmuş','era|Hayatında bir dönem (my gym ___)','fam|Yakın arkadaş, aile gibi gördüğün kişiler','goat|Tüm zamanların en iyisi','highkey|Açıkça, hiç saklamadan','ick|Birinden aniden soğumana neden olan şey','jelly|Kıskanç (jealous kelimesinin kısası)','karen|Sürekli şikâyet edip müdürü çağıran kişi','lowkey|Gizliden gizliye, biraz','mid|Vasat, abartıldığı kadar iyi değil','npc|Kendi fikri olmayan, robot gibi davranan kişi','opp|Rakip, karşı taraf','periodt/period|Nokta! Tartışma bitti','queen|Kendinden emin, harika kadın için övgü','rizz|Flört karizması, karşı tarafı etkileme yeteneği','slay|Döktürmek, harika görünmek','tea|Dedikodu (spill the ___)','unc|Eski kafalı, amca gibi davranan kişi','vibe|Ortamın ya da kişinin havası, enerjisi','wig|Çok etkilendim, şok oldum (peruğum uçtu)','extra|Abartılı, gereğinden fazla dramatik','yeet|Bir şeyi var gücüyle fırlatmak','zesty|Fazla enerjik, cıvıl cıvıl']),
  },
];

export const getCategory = (id: string) => CATEGORIES.find((c) => c.id === id);

export type Pace = 'relaxed' | 'normal' | 'fast';
export const PACE_SECONDS: Record<Pace, number> = { relaxed: 240, normal: 160, fast: 100 };
export const PACE_LABEL: Record<Pace, string> = { relaxed: 'Rahat', normal: 'Normal', fast: 'Hızlı' };
