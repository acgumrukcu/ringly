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
  level: LevelId;
  words: Word[];
};

/** Seviyeler: CEFR (A1–C1), sınavlar (YDS, IELTS, TOEFL) ve seviye dışı ekstra setler. */
export type LevelId = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'YDS' | 'IELTS' | 'TOEFL' | 'EXTRA';
export type LevelGroup = 'cefr' | 'exam' | 'extra';

export const LEVELS: { id: LevelId; label: string; title: string; description: string; group: LevelGroup; difficulty: Difficulty }[] = [
  { id: 'A1', label: 'A1', title: 'A1 · Başlangıç', description: 'Günlük hayatın en temel kelimeleri', group: 'cefr', difficulty: 'Kolay' },
  { id: 'A2', label: 'A2', title: 'A2 · Temel', description: 'Alışveriş, sağlık, okul gibi tanıdık konular', group: 'cefr', difficulty: 'Kolay' },
  { id: 'B1', label: 'B1', title: 'B1 · Orta', description: 'Duygular, iş hayatı ve doğa üzerine konuşmak', group: 'cefr', difficulty: 'Orta' },
  { id: 'B2', label: 'B2', title: 'B2 · Orta üstü', description: 'Teknoloji, medya ve bilim konularında rahat olmak', group: 'cefr', difficulty: 'Orta' },
  { id: 'C1', label: 'C1', title: 'C1 · İleri', description: 'Akademik ve soyut dil, hukuk ve siyaset', group: 'cefr', difficulty: 'Zor' },
  { id: 'YDS', label: 'YDS', title: 'YDS / YÖKDİL', description: 'ÖSYM sınavlarında sık çıkan kelimeler', group: 'exam', difficulty: 'Zor' },
  { id: 'IELTS', label: 'IELTS', title: 'IELTS', description: 'Academic Writing ve Speaking için kelimeler', group: 'exam', difficulty: 'Zor' },
  { id: 'TOEFL', label: 'TOEFL', title: 'TOEFL iBT', description: 'Kampüs dinlemeleri ve akademik okuma metinleri', group: 'exam', difficulty: 'Zor' },
  { id: 'EXTRA', label: 'Ekstra', title: 'Ekstra', description: 'Seviye dışı eğlenceli setler', group: 'extra', difficulty: 'Orta' },
];

export type Difficulty = 'Kolay' | 'Orta' | 'Zor';
export const getLevel = (id: LevelId) => LEVELS.find((l) => l.id === id)!;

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
    id: 'everyday', name: 'Günlük Kelimeler', subtitle: 'Her gün kullanılan temel kelimeler', icon: 'everyday', tone: 1, level: 'A1',
    words: w(['answer|Cevap','breakfast|Kahvaltı','chair|Sandalye','dream|Rüya, hayal','easy|Kolay','friend|Arkadaş','garden|Bahçe','happy|Mutlu','idea|Fikir','journey|Yolculuk','key|Anahtar','library|Kütüphane','money|Para','neighbor/neighbour|Komşu','open|Açık; açmak','price|Fiyat','question|Soru','river|Nehir','strong|Güçlü','tired|Yorgun','umbrella|Şemsiye','village|Köy','weather|Hava durumu','next|Sonraki, bir sonraki','yesterday|Dün','zero|Sıfır']),
  },
  {
    id: 'food', name: 'Yiyecek & İçecek', subtitle: 'Mutfakta ve restoranda', icon: 'food', tone: 2, level: 'A1',
    words: w(['apple|Elma','bread|Ekmek','cheese|Peynir','dessert|Tatlı (yemek sonrası)','egg|Yumurta','fish|Balık','grape|Üzüm','honey|Bal','ice cream|Dondurma','juice|Meyve suyu','kiwi|Kivi','lemon|Limon','milk|Süt','nut|Kuruyemiş, fındık türü','onion|Soğan','pepper|Biber','quince|Ayva','rice|Pirinç','salt|Tuz','tomato|Domates','sugar|Şeker','vegetable|Sebze','watermelon|Karpuz','mix|Karıştırmak','yogurt/yoghurt|Yoğurt','zucchini|Kabak']),
  },
  {
    id: 'travel', name: 'Seyahat', subtitle: 'Havalimanı, otel ve yolculuk', icon: 'travel', tone: 3, level: 'A2',
    words: w(['airport|Havalimanı','baggage|Bagaj','customs|Gümrük','departure|Kalkış, gidiş','embassy|Büyükelçilik','flight|Uçuş','guide|Rehber','hotel|Otel','island|Ada','jet lag|Saat farkı yorgunluğu','kiosk|Büfe, bilet makinesi','luggage|Bavul, valiz','map|Harita','nonstop|Aktarmasız (uçuş)','ocean|Okyanus','passport|Pasaport','queue|Sıra, kuyruk','reservation|Rezervasyon','suitcase|Bavul','ticket|Bilet','upgrade|Üst sınıfa geçiş','visa|Vize','window seat|Cam kenarı koltuk','taxi|Taksi','yacht|Yat','zone|Bölge (time ___ = saat dilimi)']),
  },
  {
    id: 'business', name: 'İş İngilizcesi', subtitle: 'Ofis, toplantı ve kariyer', icon: 'business', tone: 4, level: 'B1',
    words: w(['agenda|Toplantı gündemi','budget|Bütçe','colleague|İş arkadaşı','deadline|Son teslim tarihi','employee|Çalışan','feedback|Geri bildirim','goal|Hedef','hire|İşe almak','invoice|Fatura','job|İş','knowledge|Bilgi','leader|Lider','meeting|Toplantı','negotiate|Pazarlık etmek, müzakere etmek','offer|Teklif','promotion|Terfi','quarter|Çeyrek (3 aylık dönem)','resign|İstifa etmek','salary|Maaş','team|Ekip','update|Güncelleme','vacancy|Açık pozisyon','workload|İş yükü','expense|Gider, masraf','yield|Getiri','organize/organise|Düzenlemek, organize etmek']),
  },
  {
    id: 'genz', name: 'Gen Z Kelimeleri', subtitle: 'Sosyal medyada sıkça kullanılan argo', icon: 'genz', tone: 5, level: 'EXTRA',
    words: w(['aura|Bir kişinin havalı enerjisi, karizması','brain rot|Fazla anlamsız içerik tüketmekten beynin erimiş gibi olması','cap|Yalan (no ___ = yalan yok, cidden)','delulu|Hayalperest, gerçeklerden kopmuş','era|Hayatında bir dönem (my gym ___)','fam|Yakın arkadaş, aile gibi gördüğün kişiler','goat|Tüm zamanların en iyisi','highkey|Açıkça, hiç saklamadan','ick|Birinden aniden soğumana neden olan şey','jelly|Kıskanç (jealous kelimesinin kısası)','karen|Sürekli şikâyet edip müdürü çağıran kişi','lowkey|Gizliden gizliye, biraz','mid|Vasat, abartıldığı kadar iyi değil','npc|Kendi fikri olmayan, robot gibi davranan kişi','opp|Rakip, karşı taraf','periodt/period|Nokta! Tartışma bitti','queen|Kendinden emin, harika kadın için övgü','rizz|Flört karizması, karşı tarafı etkileme yeteneği','slay|Döktürmek, harika görünmek','tea|Dedikodu (spill the ___)','unc|Eski kafalı, amca gibi davranan kişi','vibe|Ortamın ya da kişinin havası, enerjisi','wig|Çok etkilendim, şok oldum (peruğum uçtu)','extra|Abartılı, gereğinden fazla dramatik','yeet|Bir şeyi var gücüyle fırlatmak','zesty|Fazla enerjik, cıvıl cıvıl']),
  },
  {
    id: 'home', name: 'Ev & Eşyalar', subtitle: 'Odalar, mobilya ve ev eşyaları', icon: 'home', tone: 2, level: 'A1',
    words: w(['armchair|Koltuk','bed|Yatak','cup|Fincan','door|Kapı','elevator|Asansör','fork|Çatal','glass|Bardak; cam','house|Ev','iron|Ütü; demir','jar|Kavanoz','kitchen|Mutfak','lamp|Lamba','mirror|Ayna','napkin|Peçete','oven|Fırın','pillow|Yastık','quilt|Yorgan','roof|Çatı','sofa|Kanepe','table|Masa','upstairs|Üst kat; yukarıda','vase|Vazo','window|Pencere','box|Kutu','yard|Avlu, ön/arka bahçe','zipper/zip|Fermuar']),
  },
  {
    id: 'family', name: 'Aile & İnsanlar', subtitle: 'Akrabalar ve yakın çevre', icon: 'family', tone: 3, level: 'A1',
    words: w(['aunt|Teyze, hala, yenge','brother|Erkek kardeş','child|Çocuk','daughter|Kız evlat','everyone|Herkes','father|Baba','grandmother/grandma|Büyükanne, nine','husband|Koca, eş','infant|Bebek','joke|Şaka','kid|Çocuk (gündelik dil)','love|Sevgi, aşk','mother|Anne','nephew|Erkek yeğen','old|Yaşlı; eski','parents|Anne baba, ebeveynler','quiet|Sessiz','relative|Akraba','sister|Kız kardeş','twin|İkiz','uncle|Amca, dayı, enişte','visit|Ziyaret etmek','wife|Karı, eş','relax|Dinlenmek, rahatlamak','young|Genç','cozy/cosy|Sıcacık, huzurlu (ev ortamı)']),
  },
  {
    id: 'animals', name: 'Hayvanlar', subtitle: 'Evcil ve vahşi hayvanlar', icon: 'animals', tone: 4, level: 'A1',
    words: w(['ant|Karınca','bird|Kuş','cat|Kedi','dog|Köpek','elephant|Fil','frog|Kurbağa','goat|Keçi','horse|At','insect|Böcek','jellyfish|Denizanası','kangaroo|Kanguru','lion|Aslan','monkey|Maymun','nest|Kuş yuvası','owl|Baykuş','parrot|Papağan','quail|Bıldırcın','rabbit|Tavşan','sheep|Koyun','turtle|Kaplumbağa','unicorn|Tek boynuzlu at','vulture|Akbaba','wolf|Kurt','fox|Tilki','yak|Yak (uzun tüylü Asya öküzü)','zebra|Zebra']),
  },
  {
    id: 'health', name: 'Vücut & Sağlık', subtitle: 'Organlar, hastalık ve doktorda', icon: 'health', tone: 5, level: 'A2',
    words: w(['ankle|Ayak bileği','back|Sırt','cough|Öksürük; öksürmek','doctor|Doktor','elbow|Dirsek','fever|Ateş (hastalıkta)','germ|Mikrop','headache|Baş ağrısı','injury|Yaralanma','jaw|Çene','knee|Diz','lung|Akciğer','medicine|İlaç','nurse|Hemşire','operation|Ameliyat','pill|Hap','quit|Bırakmak (sigarayı ___)','rest|Dinlenmek; dinlenme','stomach|Mide','tooth|Diş','unhealthy|Sağlıksız','vitamin|Vitamin','wrist|El bileği','x-ray/xray|Röntgen','yawn|Esnemek','sneeze|Hapşırmak']),
  },
  {
    id: 'school', name: 'Okul & Eğitim', subtitle: 'Sınıf, ders ve öğrencilik', icon: 'school', tone: 1, level: 'A2',
    words: w(['alphabet|Alfabe','backpack|Sırt çantası','classroom|Sınıf (oda)','dictionary|Sözlük','exam|Sınav','fail|Başarısız olmak, kalmak','grade|Not; sınıf düzeyi','homework|Ev ödevi','improve|Geliştirmek','join|Katılmak','kindergarten|Anaokulu','lesson|Ders','mistake|Hata','notebook|Defter','online|Çevrim içi','pencil|Kurşun kalem','quiz|Kısa sınav, test','ruler|Cetvel','student|Öğrenci','teacher|Öğretmen','university|Üniversite','vocabulary|Kelime dağarcığı','write|Yazmak','exercise|Alıştırma; egzersiz','year|Yıl; sınıf (Year 7)','puzzle|Bulmaca']),
  },
  {
    id: 'shopping', name: 'Şehir & Alışveriş', subtitle: 'Dükkanlar, para ve yol tarifi', icon: 'shopping', tone: 2, level: 'A2',
    words: w(['address|Adres','bank|Banka','cash|Nakit','discount|İndirim','expensive|Pahalı','free|Ücretsiz; özgür','gift|Hediye','hospital|Hastane','inside|İçeride','jacket|Ceket','kilogram/kilo|Kilogram','left|Sol','market|Pazar, market','narrow|Dar','order|Sipariş; sipariş vermek','pharmacy|Eczane','quality|Kalite','receipt|Fiş, makbuz','sale|İndirim dönemi; satış','traffic|Trafik','underground|Metro (İngiltere)','value|Değer','wallet|Cüzdan','exchange|Değiştirmek; döviz bozdurmak','buy|Satın almak','size|Beden, boyut']),
  },
  {
    id: 'emotions', name: 'Duygular & Kişilik', subtitle: 'Hisler ve karakter özellikleri', icon: 'emotions', tone: 3, level: 'B1',
    words: w(['anxious|Endişeli','brave|Cesur','confident|Kendinden emin','disappointed|Hayal kırıklığına uğramış','embarrassed|Utanmış, mahcup','friendly|Arkadaş canlısı','generous|Cömert','honest|Dürüst','impatient|Sabırsız','jealous|Kıskanç','kind|Nazik, iyi kalpli','lonely|Yalnız (hisseden)','moody|Huysuz, ruh hali değişken','nervous|Gergin, sinirli','optimistic|İyimser','proud|Gururlu','quick-tempered/quicktempered|Çabuk sinirlenen','relieved|Rahatlamış, içi ferahlamış','selfish|Bencil','thoughtful|Düşünceli','upset|Üzgün, morali bozuk','vulnerable|Savunmasız, kırılgan','worried|Kaygılı','excited|Heyecanlı','shy|Utangaç','lazy|Tembel']),
  },
  {
    id: 'nature', name: 'Doğa & Çevre', subtitle: 'İklim, coğrafya ve çevre sorunları', icon: 'nature', tone: 4, level: 'B1',
    words: w(['air|Hava (soluduğumuz)','beach|Plaj, kumsal','climate|İklim','desert|Çöl','earthquake|Deprem','forest|Orman','greenhouse|Sera','hill|Tepe','ice|Buz','jungle|Tropikal orman','rock|Kaya','leaf|Yaprak','mountain|Dağ','nature|Doğa','ocean|Okyanus','pollution|Kirlilik','squirrel|Sincap','recycle|Geri dönüştürmek','storm|Fırtına','thunder|Gök gürültüsü','underwater|Su altı; su altında','volcano|Yanardağ','waterfall|Şelale','toxic|Zehirli','valley|Vadi','breeze|Esinti, meltem']),
  },
  {
    id: 'sports', name: 'Spor & Hobiler', subtitle: 'Maçlar, oyunlar ve boş zaman', icon: 'sports', tone: 5, level: 'B1',
    words: w(['athlete|Sporcu','bicycle|Bisiklet','coach|Antrenör','draw|Resim çizmek; berabere kalmak','equipment|Ekipman, donanım','fishing|Balık tutma','gym|Spor salonu','hiking|Doğa yürüyüşü','indoor|Kapalı alanda yapılan','jogging|Hafif tempolu koşu','knit|Örgü örmek','league|Lig','match|Maç','net|File, ağ','opponent|Rakip','painting|Resim yapma; tablo','qualify|Elemeyi geçmek, hak kazanmak','referee|Hakem','score|Skor; sayı yapmak','trophy|Kupa','umpire|Hakem (tenis, kriket)','volleyball|Voleybol','win|Kazanmak','boxing|Boks','yoga|Yoga','prize|Ödül']),
  },
  {
    id: 'tech', name: 'Teknoloji & İnternet', subtitle: 'Bilgisayar, yazılım ve sosyal medya', icon: 'tech', tone: 1, level: 'B2',
    words: w(['app/application|Uygulama','browser|Tarayıcı','cloud|Bulut (depolama)','download|İndirmek','encrypt|Şifrelemek','firewall|Güvenlik duvarı','gadget|Elektronik alet','hacker|Bilgisayar korsanı','interface|Arayüz','joystick|Oyun kolu','keyboard|Klavye','laptop|Dizüstü bilgisayar','malware|Kötü amaçlı yazılım','network|Ağ','offline|Çevrim dışı','password|Şifre, parola','query|Sorgu','router|Yönlendirici (modem)','screenshot|Ekran görüntüsü','touchscreen|Dokunmatik ekran','upload|Yüklemek (internete)','virus|Virüs','wireless|Kablosuz','export|Dışa aktarmak; ihraç etmek','cyberbullying|Siber zorbalık','zoom|Yakınlaştırmak']),
  },
  {
    id: 'society', name: 'Medya & Toplum', subtitle: 'Haberler, seçimler ve toplumsal konular', icon: 'society', tone: 2, level: 'B2',
    words: w(['advertisement/advert/ad|Reklam','broadcast|Yayın; yayınlamak','celebrity|Ünlü','debate|Tartışma, münazara','election|Seçim','fake news|Yalan haber','government|Hükümet','headline|Manşet','influence|Etki; etkilemek','journalist|Gazeteci','spokesperson|Sözcü','leak|Sızdırmak (bilgi)','media|Medya','newspaper|Gazete','opinion|Görüş, fikir','poverty|Yoksulluk','quote|Alıntı; alıntı yapmak','rights|Haklar','society|Toplum','trend|Eğilim, akım','unemployment|İşsizlik','volunteer|Gönüllü','welfare|Refah; sosyal yardım','tax|Vergi','youth|Gençlik','citizen|Vatandaş']),
  },
  {
    id: 'science', name: 'Bilim', subtitle: 'Fizik, kimya, biyoloji ve uzay', icon: 'science', tone: 3, level: 'B2',
    words: w(['atom|Atom','biology|Biyoloji','cell|Hücre','discovery|Keşif','experiment|Deney','fossil|Fosil','gravity|Yerçekimi','hypothesis|Hipotez','invention|İcat','Jupiter|Jüpiter','kinetic|Kinetik (hareketle ilgili)','laboratory/lab|Laboratuvar','molecule|Molekül','nucleus|Çekirdek','orbit|Yörünge','planet|Gezegen','quantum|Kuantum','research|Araştırma','species|Tür','theory|Teori, kuram','universe|Evren','vaccine|Aşı','wavelength|Dalga boyu','oxygen|Oksijen','hydrogen|Hidrojen','ozone|Ozon']),
  },
  {
    id: 'academic', name: 'Akademik Fiiller', subtitle: 'Makale ve sunumlarda sık geçen fiiller', icon: 'academic', tone: 4, level: 'C1',
    words: w(['acknowledge|Kabul etmek, takdir etmek','bolster|Desteklemek, güçlendirmek','contradict|Çelişmek; yalanlamak','diminish|Azalmak, azaltmak','emphasize/emphasise|Vurgulamak','facilitate|Kolaylaştırmak','generate|Üretmek, oluşturmak','hinder|Engel olmak','imply|İma etmek','justify|Gerekçelendirmek, haklı çıkarmak','kindle|Alevlendirmek (ilgi, tartışma)','leverage|Yararlanmak, avantaja çevirmek','mitigate|Hafifletmek','neglect|İhmal etmek','outline|Ana hatlarını çizmek','perceive|Algılamak','quantify|Sayısal olarak ölçmek','reinforce|Pekiştirmek','substantiate|Kanıtlarla desteklemek','trigger|Tetiklemek','undermine|Baltalamak, zayıflatmak','verify|Doğrulamak','withstand|Dayanmak, karşı koymak','exacerbate|Kötüleştirmek, şiddetlendirmek','analyze/analyse|Analiz etmek','scrutinize/scrutinise|Dikkatle incelemek']),
  },
  {
    id: 'abstract', name: 'Soyut Kavramlar', subtitle: 'Fikir, değer ve düşünce dünyası', icon: 'abstract', tone: 5, level: 'C1',
    words: w(['awareness|Farkındalık','bias|Önyargı, taraflılık','consensus|Fikir birliği','dilemma|İkilem','ethics|Etik, ahlak ilkeleri','feasibility|Uygulanabilirlik','gratitude|Minnettarlık','hierarchy|Hiyerarşi','integrity|Dürüstlük, bütünlük','justice|Adalet','knack|Beceri, yatkınlık (have a ___ for)','legacy|Miras (bırakılan iz)','motivation|Motivasyon','nuance|İnce fark, nüans','obligation|Yükümlülük','paradox|Paradoks','quest|Arayış','resilience|Dayanıklılık, toparlanma gücü','sustainability|Sürdürülebilirlik','tolerance|Hoşgörü','uncertainty|Belirsizlik','virtue|Erdem','wisdom|Bilgelik','complexity|Karmaşıklık','empathy|Empati','zeal|Şevk, gayret']),
  },
  {
    id: 'law', name: 'Hukuk & Siyaset', subtitle: 'Mahkeme, yasa ve devlet', icon: 'law', tone: 1, level: 'C1',
    words: w(['allegation|İddia','bill|Yasa tasarısı','constitution|Anayasa','democracy|Demokrasi','evidence|Kanıt, delil','fine|Para cezası','guilty|Suçlu','hearing|Duruşma','immigration|Göç (ülkeye)','jury|Jüri','kidnapping|Adam kaçırma','legislation|Mevzuat, yasama','minister|Bakan','nominee|Aday (göreve önerilen)','oath|Yemin','parliament|Parlamento, meclis','quota|Kota','referendum|Referandum','sentence|Hüküm, ceza; cümle','treaty|Antlaşma','unconstitutional|Anayasaya aykırı','verdict|Karar (jüri)','witness|Tanık','taxation|Vergilendirme','lawyer|Avukat','citizenship|Vatandaşlık']),
  },
  {
    id: 'yds-verbs', name: 'YDS Fiilleri', subtitle: 'YDS ve YÖKDİL\'de sık çıkan fiiller', icon: 'exam', tone: 2, level: 'YDS',
    words: w(['abandon|Terk etmek, vazgeçmek','boost|Artırmak, desteklemek','comprise|Oluşmak, kapsamak','deteriorate|Kötüleşmek','enhance|Geliştirmek, artırmak','foster|Teşvik etmek, beslemek','grant|Vermek, bahşetmek','hamper|Engellemek','impose|Dayatmak, uygulamak','jeopardize/jeopardise|Tehlikeye atmak','kick off/kickoff|Başlatmak','lessen|Azaltmak','maintain|Sürdürmek, korumak','nourish|Beslemek','obtain|Elde etmek','prevail|Hâkim olmak, galip gelmek','quench|Gidermek (susuzluk)','retain|Elde tutmak, korumak','sustain|Sürdürmek, devam ettirmek','tackle|Ele almak, üstesinden gelmek','utilize/utilise|Yararlanmak, kullanmak','vanish|Yok olmak, kaybolmak','widen|Genişletmek','exceed|Aşmak','yield|Ürün vermek; boyun eğmek','minimize/minimise|En aza indirmek']),
  },
  {
    id: 'yds-adj', name: 'YDS Sıfat & Zarfları', subtitle: 'Okuma sorularının anahtar kelimeleri', icon: 'exam', tone: 3, level: 'YDS',
    words: w(['abundant|Bol','beneficial|Faydalı','considerable|Kayda değer, epey','detrimental|Zararlı','eventually|Sonunda','frequently|Sıklıkla','gradually|Yavaş yavaş, kademeli olarak','hence|Bu nedenle','inevitable|Kaçınılmaz','jointly|Ortaklaşa','keen|İstekli, hevesli','likewise|Aynı şekilde','merely|Sadece, yalnızca','nevertheless|Yine de','obvious|Açık, belli','precisely|Tam olarak','quite|Oldukça','relevant|İlgili','scarce|Kıt, az bulunan','thoroughly|İyice, baştan sona','ultimately|Nihayetinde','vital|Hayati','whereas|Oysa, -iken','explicitly|Açıkça','yet|Henüz; ama','hazardous|Tehlikeli']),
  },
  {
    id: 'ielts-academic', name: 'IELTS Akademik Kelimeler', subtitle: 'Akademik kelime listesinden (AWL) seçmeler', icon: 'writing', tone: 4, level: 'IELTS',
    words: w(['approach|Yaklaşım','benefit|Fayda','concept|Kavram','data|Veri','environment|Çevre','factor|Etken','global|Küresel','highlight|Vurgulamak, öne çıkarmak','indicate|Göstermek, işaret etmek','justification|Gerekçe','key|Temel, kilit (___ point)','labour/labor|İş gücü','method|Yöntem','notion|Kavram, düşünce','outcome|Sonuç','percentage|Yüzde (oran)','qualitative|Niteliksel','region|Bölge','significant|Önemli, anlamlı','transition|Geçiş','urbanisation/urbanization|Kentleşme','variable|Değişken','widespread|Yaygın','expansion|Genişleme','survey|Anket','globalization/globalisation|Küreselleşme']),
  },
  {
    id: 'ielts-linking', name: 'IELTS Bağlaçlar & İfadeler', subtitle: 'Writing ve Speaking için bağlayıcılar', icon: 'writing', tone: 5, level: 'IELTS',
    words: w(['although|Her ne kadar, -e rağmen','besides|Ayrıca, bunun yanı sıra','consequently|Sonuç olarak','despite|-e rağmen','especially|Özellikle','furthermore|Dahası, ayrıca','generally|Genellikle','however|Ancak, fakat','instance|Örnek (for ___)','judgement/judgment|Yargı, değerlendirme','knowledgeable|Bilgili','lastly|Son olarak','moreover|Üstelik','namely|Yani, şöyle ki','overall|Genel olarak','personally|Kişisel olarak','quarter|Çeyrek (a ___ of)','regarding|Hakkında, ile ilgili','similarly|Benzer şekilde','therefore|Bu nedenle','unless|-medikçe, -mezse','viewpoint|Bakış açısı','while|-iken; oysa','example|Örnek','clearly|Açıkça','summarize/summarise|Özetlemek']),
  },
  {
    id: 'toefl-campus', name: 'TOEFL Kampüs Hayatı', subtitle: 'Dinleme bölümündeki kampüs konuşmaları', icon: 'campus', tone: 1, level: 'TOEFL',
    words: w(['assignment|Ödev','bachelor|Lisans (derece)','campus|Kampüs','dormitory/dorm|Yurt','enroll/enrol|Kaydolmak','faculty|Fakülte; öğretim üyeleri','graduate|Mezun olmak; mezun','handout|Dağıtılan ders notu','internship|Staj','journal|Bilimsel dergi','textbook|Ders kitabı','lecture|Ders anlatımı, konferans','major|Ana dal','newsletter|Bülten','orientation|Oryantasyon','professor|Profesör','qualification|Yeterlilik, nitelik','registrar|Öğrenci işleri (birimi)','semester|Dönem, yarıyıl','tuition|Okul ücreti','undergraduate|Lisans öğrencisi','venue|Mekân, etkinlik yeri','workshop|Atölye çalışması','extension|Ek süre (ödev için)','syllabus|Ders izlencesi','specialize/specialise|Uzmanlaşmak']),
  },
  {
    id: 'toefl-reading', name: 'TOEFL Okuma Metinleri', subtitle: 'Bilim ve tarih metinlerinin kelimeleri', icon: 'reading', tone: 2, level: 'TOEFL',
    words: w(['ancient|Antik, çok eski','bacteria|Bakteri','civilization/civilisation|Medeniyet','drought|Kuraklık','erosion|Erozyon, aşınma','fertile|Verimli','geology|Jeoloji','habitat|Yaşam alanı','irrigation|Sulama','jagged|Sivri, girintili çıkıntılı','kiln|Çömlek fırını','landscape|Arazi, manzara','migration|Göç','nomadic|Göçebe','organism|Organizma','predator|Yırtıcı hayvan','quartz|Kuvars','reptile|Sürüngen','sediment|Tortu','tribe|Kabile','underlying|Altta yatan, temel','vegetation|Bitki örtüsü','weathering|Aşınma (kayalarda)','extinct|Soyu tükenmiş','prey|Av (hayvan)','horizon|Ufuk']),
  },
];

export const getCategory = (id: string) => CATEGORIES.find((c) => c.id === id);

export type Pace = 'relaxed' | 'normal' | 'fast';
export const PACE_SECONDS: Record<Pace, number> = { relaxed: 240, normal: 160, fast: 100 };
export const PACE_LABEL: Record<Pace, string> = { relaxed: 'Rahat', normal: 'Normal', fast: 'Hızlı' };
