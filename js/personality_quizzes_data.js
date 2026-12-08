/* ==========================================================================
   KADAVRAFLIX — 36 POP-KÜLTÜR & SİNEMA KİŞİLİK TESTİ KATALOĞU
   Fantastik, Bilim Kurgu, Dizi & Suç, Anime ve Sinema & Oyun
   ========================================================================== */

window.PERSONALITY_QUIZ_CATEGORIES = [
  { id: 'all', label: 'TÜMÜ' },
  { id: 'fantasy', label: 'FANTASTİK & DESTAN' },
  { id: 'scifi', label: 'BİLİM KURGU' },
  { id: 'series', label: 'DİZİ & SUÇ' },
  { id: 'anime', label: 'ANİME' },
  { id: 'cinema', label: 'SİNEMA & OYUN' }
];

// Compact helper to expand concise quiz definitions into rich quiz objects
function _q(id, title, subtitle, category, tmdb, results, questions) {
  return {
    id, title, subtitle, category, tmdb,
    results: results.map(([rid, name, tag, icon, color, crest, quote, desc, traits]) => ({
      id: rid, name, tag, icon, color, crest, quote, desc, traits
    })),
    questions: questions.map(([text, opts]) => ({
      text,
      options: opts.map(([label, scores]) => ({ label, scores }))
    }))
  };
}

window.PERSONALITY_QUIZZES = [
  /* ===================== 1. FANTASTİK & DESTAN (8) ===================== */
  _q('lotr-race', 'Hangi LOTR Irkısın?', 'Orta Dünya\'da kanında hangi kadim soy akıyor?', 'fantasy', 'movie/120', [
    ['elf', 'Elf', 'Ölümsüz Bilge', '🌿', '#6ee7b7', 'star', 'Yıldızların ışığı, karanlıktan daima eskidir.', 'Zarif, sabırlı ve uzun vadeli düşünen bir ruhun var. Gürültüden uzak, sanat ve bilgelik içinde yaşarsın.', ['Zarafet', 'Öngörü', 'Sükunet']],
    ['dwarf', 'Cüce', 'Dağların Ustası', '🪓', '#d97706', 'shield', 'Taş kırılır ama cücenin sözü kırılmaz.', 'İnatçı, sadık ve zanaatına aşık bir karaktersin. Dostun için ateşe yürür, ihaneti asla unutmazsın.', ['Sadakat', 'İnat', 'Ustalık']],
    ['hobbit', 'Hobbit', 'Shire Ruhu', '🍂', '#84cc16', 'ring', 'İyi bir yemek ve dost meclisi her tacın üstündedir.', 'Huzuru, mizahı ve küçük mutlulukları seviyorsun; ama iş ciddiye binince koca ordulardan cesursun.', ['Huzur', 'Cesaret', 'Samimiyet']],
    ['human', 'İnsan', 'Kral Soyu', '⚔️', '#94a3b8', 'crown', 'Kader yazılmaz; iradeyle dövülür.', 'Tutkulu, hırslı ve değişime açıksın. Hataların olsa da en kritik anda liderliği eline alırsın.', ['İrade', 'Tutku', 'Liderlik']],
    ['maia', 'Maia', 'Kadim Rehber', '🔥', '#c8a96e', 'flame', 'Büyücü ne geç kalır ne erken; tam vaktinde gelir.', 'Olaylara hep tepeden bakarsın. İnsanları yönlendiren, büyük resmi herkesten önce gören gizemli bir aklın var.', ['Bilgelik', 'Gizem', 'Denge']]
  ], [
    ['Orta Dünya\'da bir akşamını nerede geçirirdin?', [
      ['Rivendell\'in sessiz terasında yıldızları izleyerek', { elf: 2, maia: 1 }],
      ['Khazad-dûm ocağında kadeh kaldırıp şarkı söyleyerek', { dwarf: 2 }],
      ['Yeşil Ejderha hanında şömine başında sohbetle', { hobbit: 2 }],
      ['Minas Tirith surlarında yaklaşan fırtınayı gözetleyerek', { human: 2, maia: 1 }]
    ]],
    ['Tek Yüzük eline geçse ilk tepkin ne olurdu?', [
      ['Dokunmadan bilge bir konseye teslim ederdim', { elf: 2, maia: 1 }],
      ['Büyük bir çekiçle paramparça etmeye çalışırdım', { dwarf: 2 }],
      ['Cebime saklar, kimselere göstermeden eve dönerdim', { hobbit: 2 }],
      ['Halkımı korumak için gücünü kullanmayı düşünürdüm', { human: 2 }]
    ]],
    ['Bir çatışmada en güçlü silahın nedir?', [
      ['Mesafeli, kusursuz nişan ve soğukkanlılık', { elf: 2 }],
      ['Sarsılmaz savunma ve ağır darbe', { dwarf: 2 }],
      ['Kimsenin fark etmediği anda kurnaz bir hamle', { hobbit: 2 }],
      ['Strateji, ilham verici sözler ve yüksek irade', { human: 1, maia: 2 }]
    ]],
    ['Seni en çok ne yorar?', [
      ['Sabırsızlık ve düşüncesiz telaş', { elf: 2, maia: 1 }],
      ['Sözünden dönen, omurgasız insanlar', { dwarf: 2, human: 1 }],
      ['Bitmek bilmeyen hırslar ve gereksiz dramalar', { hobbit: 2 }],
      ['Kendi potansiyelimi gerçekleştirememek', { human: 2 }]
    ]],
    ['Arkadaşların seni tek kelimeyle nasıl tanımlar?', [
      ['Dengeli ve derin', { elf: 1, maia: 2 }],
      ['Kaya gibi sağlam', { dwarf: 2 }],
      ['Sıcak ve güvenilir', { hobbit: 2 }],
      ['Kararlı ve cesur', { human: 2 }]
    ]]
  ]),

  _q('got-house', 'Hangi GoT Hanedanındansın?', 'Westeros\'ta hangi sancak altında yemin ederdin?', 'fantasy', 'tv/1399', [
    ['stark', 'Stark Hanesi', 'Kış Geliyor', '🐺', '#94a3b8', 'shield', 'Yalnız kurt ölür, sürü yaşar.', 'Onur, aile ve sözünün eri olmak senin için her şeyin üstünde. Soğuk görünürsün ama sevdiklerin için yıkılmazsın.', ['Onur', 'Sadakat', 'Metanet']],
    ['targaryen', 'Targaryen Hanesi', 'Ateş ve Kan', '🐉', '#dc2626', 'dragon', 'Koyunların fikri aslanı ilgilendirmez, ejderhayı hiç.', 'Karizmatik, tutkulu ve sınır tanımayan bir enerjin var. Ya zirvedesin ya da ortalığı yakıp yeniden kurarsın.', ['Tutku', 'Karizma', 'Hırs']],
    ['lannister', 'Lannister Hanesi', 'Kükreyişimi Duy', '🦁', '#d4b06a', 'crown', 'Bir Lannister borcunu daima öder.', 'Keskin zeka, strateji ve stil. Gücün nasıl işlediğini bilir, hamlelerini üç adım önceden hesaplarsın.', ['Strateji', 'Zeka', 'Prestij']],
    ['martell', 'Martell Hanesi', 'Eğilmez, Bükülmez', '☀️', '#ea580c', 'flame', 'Eğilmez, bükülmez, kırılmaz.', 'Özgürlüğüne düşkün, sıcakkanlı ama intikamını sabırla bekleyen bir ruhun var.', ['Özgürlük', 'Sabır', 'Tutku']],
    ['baratheon', 'Baratheon Hanesi', 'Öfke Bizimdir', '🦌', '#eab308', 'sword', 'Savaş meydanında söz değil çekiç konuşur.', 'Doğrudan, korkusuz ve yüksek sesli. Oyunlara gelmez, meseleyi yüz yüze ve mertçe çözersin.', ['Mertlik', 'Cesaret', 'Güç']]
  ], [
    ['Demir Taht mücadelesinde en büyük kozun ne olurdu?', [
      ['Sarsılmaz ittifaklar ve halkın gerçek güveni', { stark: 2 }],
      ['Kimsenin cesaret edemeyeceği ezici güç ve karizma', { targaryen: 2 }],
      ['Altın, istihbarat ve masa başı hamleleri', { lannister: 2 }],
      ['Kendi topraklarında yenilmez sabır ve sürpriz', { martell: 2, baratheon: 1 }]
    ]],
    ['Biri sana açıkça ihanet etti. Tepkin?', [
      ['Cezasını kendi elimle ve soğukkanlılıkla veririm', { stark: 2 }],
      ['Bir daha kimsenin denemeyeceği kadar sert karşılık veririm', { targaryen: 2, baratheon: 1 }],
      ['Gülümserim; en zayıf anını bekleyip her şeyini alırım', { lannister: 2, martell: 1 }],
      ['Öfkemi saklamam, anında hesap sorarım', { baratheon: 2 }]
    ]],
    ['Westeros\'ta nerede yaşamak isterdin?', [
      ['Karlar altındaki kadim Winterfell kalesinde', { stark: 2 }],
      ['Volkanik kayalıklarıyla Dragonstone\'da', { targaryen: 2 }],
      ['Denize bakan görkemli Casterly Rock\'ta', { lannister: 2 }],
      ['Güneşli Dorne bahçelerinde ya da Storm\'s End\'de', { martell: 2, baratheon: 1 }]
    ]],
    ['Liderlik tarzın hangisine daha yakın?', [
      ['Örnek olarak ve önde yürüyerek yönetmek', { stark: 2, baratheon: 1 }],
      ['Korkuyla karışık derin bir hayranlık uyandırmak', { targaryen: 2 }],
      ['Görünmeden ipleri elinde tutmak', { lannister: 2 }],
      ['Kuralları esnetip herkesi kendi oyununa çekmek', { martell: 2 }]
    ]],
    ['Sana en çok uyan motto?', [
      ['Sözüm namusumdur.', { stark: 2 }],
      ['Ya hepsi ya hiç.', { targaryen: 2, baratheon: 1 }],
      ['Akıl kılıçtan keskindir.', { lannister: 2 }],
      ['Kimseye boyun eğmem.', { martell: 2 }]
    ]]
  ]),

  _q('got-dragon', 'Hangi GoT Ejderhasına Sahipsin?', 'Valyria göklerinde hangi efsanevi ejderha senin çağrına gelir?', 'fantasy', 'tv/94997', [
    ['balerion', 'Balerion', 'Kara Dehşet', '🖤', '#71717a', 'dragon', 'Gölgesi şehirlerin üstüne gece gibi çöker.', 'Ağırbaşlı, efsanevi ve tartışmasız bir otoriten var. Çok konuşmazsın ama konuştuğunda ortam susar.', ['Otorite', 'Ağırlık', 'Efsane']],
    ['drogon', 'Drogon', 'Özgür Alev', '🔥', '#dc2626', 'flame', 'Zincir vurulamayan tek gerçek güç iradedir.', 'Vahşi, koruyucu ve bağımsızsın. Seni kontrol etmeye çalışan herkes yanar; sadece kalbine dokunanla yürürsün.', ['Özgürlük', 'Koruyuculuk', 'Tutku']],
    ['caraxes', 'Caraxes', 'Kan Solucanı', '🩸', '#b91c1c', 'sword', 'Kaostan beslenenler savaşı hiç kaybetmez.', 'Öngörülemez, keskin ve biraz tehlikelisin. Sıradan kurallardan sıkılır, riskli hamlelerde parıldarsın.', ['Kurnazlık', 'Risk', 'Hız']],
    ['vhagar', 'Vhagar', 'Kadim Dev', '⛰️', '#65a30d', 'shield', 'Yüz savaş gördüm, yüz birincisine hazırım.', 'Deneyimli, sabırlı ve kolay kolay sarsılmayan bir devsin. Seni hafife almak yapılacak en büyük hatadır.', ['Tecrübe', 'Dayanıklılık', 'Güç']],
    ['sunfyre', 'Sunfyre', 'Altın Kanat', '✨', '#d4b06a', 'crown', 'Parıltım düşmanın gözünü alır, iradem kırılmaz.', 'Estetiğe, stile ve sadakate önem veriyorsun. Görünüşün zarif ama direncin beklenmedik derecede yüksek.', ['Zarafet', 'Bağlılık', 'Stil']]
  ], [
    ['Gökyüzüne yükseldiğinde ilk hissin ne olurdu?', [
      ['Aşağıdaki her şeyin sessizce bana ait olduğu hissi', { balerion: 2, vhagar: 1 }],
      ['Hiçbir sınır ve zincir olmadan uçma özgürlüğü', { drogon: 2 }],
      ['Bulutların arasında tehlikeli bir dalış yapma heyecanı', { caraxes: 2 }],
      ['Güneş ışığında parlayan kanatların ihtişamı', { sunfyre: 2 }]
    ]],
    ['Bir çatışmada nasıl davranırsın?', [
      ['Tek bir ezici hamleyle işi bitiririm', { balerion: 2, vhagar: 1 }],
      ['Sevdiklerime dokunanı gözümü kırpmadan yakarım', { drogon: 2, sunfyre: 1 }],
      ['Beklenmedik açıdan saldırıp rakibi şaşırtırım', { caraxes: 2 }],
      ['Uzun soluklu dayanır, rakibin yorulmasını beklerim', { vhagar: 2 }]
    ]],
    ['Sana en çok hangi atmosfer uyar?', [
      ['Karanlık fırtına bulutları ve şimşek', { balerion: 2, caraxes: 1 }],
      ['Açık denizler ve sınırsız ufuk', { drogon: 2 }],
      ['Sisli kadim dağ zirveleri', { vhagar: 2 }],
      ['Altın saatlerde gün batımı', { sunfyre: 2 }]
    ]],
    ['Bağ kurduğun kişiyle ilişkin nasıldır?', [
      ['Karşılıklı derin saygı ve sessiz anlaşma', { balerion: 2, vhagar: 1 }],
      ['Ateşli, yoğun ve koşulsuz koruyuculuk', { drogon: 2 }],
      ['Biraz kaotik ama aynı frekansta tam uyum', { caraxes: 2 }],
      ['Ne olursa olsun asla terk etmeyen sadakat', { sunfyre: 2 }]
    ]],
    ['İnsanlar senden en çok neden çekinir?', [
      ['Sadece varlığımın bile ağırlık yaratmasından', { balerion: 2, vhagar: 1 }],
      ['Sınır tanımayan öfkemden', { drogon: 2 }],
      ['Ne yapacağımı asla kestirememelerinden', { caraxes: 2 }],
      ['Zarif görünüp aslında çok sert olmamdan', { sunfyre: 2 }]
    ]]
  ]),

  _q('hp-house', 'Hangi Hogwarts Evindensin?', 'Seçmen Şapka başının üstünde hangi binayı haykırır?', 'fantasy', 'movie/671', [
    ['gryffindor', 'Gryffindor', 'Cesaretin Kalesi', '🦁', '#dc2626', 'shield', 'Cesaret, korkmamak değil; korkuya rağmen yürümektir.', 'İçgüdülerine güvenen, adalet için öne atılan ve dostluğa canını koyan bir kalbin var.', ['Cesaret', 'Adalet', 'Atılganlık']],
    ['slytherin', 'Slytherin', 'Hırs ve Zeka', '🐍', '#16a34a', 'crown', 'Büyüklük, onu istemeye cesaret edenlerin olur.', 'Hedef odaklı, becerikli ve kendine güvenen bir yapın var. Kuralları değil sonuçları önemsersin.', ['Hırs', 'Strateji', 'Kararlılık']],
    ['ravenclaw', 'Ravenclaw', 'Bilgeliğin Kulesi', '🦅', '#3b82f6', 'star', 'Ölçüsüz zeka, insanın en büyük hazinesidir.', 'Meraklı, yaratıcı ve analitik bir zihnin var. Her şeyin ardındaki mantığı ve detayı keşfetmek istersin.', ['Zeka', 'Merak', 'Yaratıcılık']],
    ['hufflepuff', 'Hufflepuff', 'Sadakatin Ocağı', '🦡', '#eab308', 'ring', 'Gerçek güç, kimse bakmazken de doğru olanı yapmaktır.', 'Adil, sabırlı, sıcakkanlı ve çalışkansın. Gösterişten uzak durur ama en sağlam dostluğu sen kurarsın.', ['Sadakat', 'Sabır', 'Empati']]
  ], [
    ['Hogwarts\'ta en sevdiğin yer neresi olurdu?', [
      ['Şömineli sıcak ortak salon ve Quidditch sahası', { gryffindor: 2 }],
      ['Gölün altındaki loş ve gizemli zindanlar', { slytherin: 2 }],
      ['Yıldızlara bakan yüksek kütüphane kulesi', { ravenclaw: 2 }],
      ['Mutfaklara yakın, bitkilerle dolu huzurlu salon', { hufflepuff: 2 }]
    ]],
    ['Yasak Orman\'da garip bir ses duydun. Ne yaparsın?', [
      ['Asamı çıkarıp doğrudan sesin kaynağına yürürüm', { gryffindor: 2 }],
      ['Önce bunun bana avantaj mı tehdit mi olduğunu tartarım', { slytherin: 2 }],
      ['Bunun hangi büyülü yaratık olabileceğini analiz ederim', { ravenclaw: 2 }],
      ['Yanımdakilerin güvende olduğundan emin olup birlikte hareket ederim', { hufflepuff: 2 }]
    ]],
    ['Hangi büyülü nesneyi seçerdin?', [
      ['Gryffindor\'un Kılıcı', { gryffindor: 2 }],
      ['Görünmezlik Pelerini — her kapıyı açar', { slytherin: 1, ravenclaw: 1 }],
      ['Zaman Döndürücü — sınırsız bilgi ve deneyim', { ravenclaw: 2 }],
      ['Sadık bir dost ve sıcak bir asa yeterli', { hufflepuff: 2 }]
    ]],
    ['Bir sınav ya da zorlu görev öncesi tarzın nedir?', [
      ['Son dakika da olsa özgüvenle üstüne giderim', { gryffindor: 2 }],
      ['En verimli yolu ve kestirmeleri bulup zirveye oynarım', { slytherin: 2 }],
      ['Konunun derinliğini gerçekten anlayana kadar araştırırım', { ravenclaw: 2 }],
      ['Planlı, düzenli ve sabırla hazırlanırım', { hufflepuff: 2 }]
    ]],
    ['İnsanların seni nasıl hatırlamasını istersin?', [
      ['Cesur', { gryffindor: 2 }],
      ['Büyük ve unutulmaz', { slytherin: 2 }],
      ['Bilge', { ravenclaw: 2 }],
      ['İyi kalpli ve güvenilir', { hufflepuff: 2 }]
    ]]
  ]),

  _q('hp-patronus', 'Patronus\'un Hangi Hayvan?', 'Ruh Emicilere karşı içindeki en parlak anı hangi forma bürünür?', 'fantasy', 'movie/673', [
    ['stag', 'Geyik', 'Asil Koruyucu', '🦌', '#93c5fd', 'crown', 'Karanlık ne kadar yoğun olursa olsun ışık yolunu bulur.', 'Doğal bir koruyucu ve lidersin. Sevdiklerini her koşulda kollayan güçlü bir ruhun var.', ['Asalet', 'Koruyuculuk', 'Denge']],
    ['wolf', 'Kurt', 'Gece Sürüsü', '🐺', '#a1a1aa', 'moon', 'İçgüdülerim beni hiç yanıltmadı.', 'Hem bağımsız hem de seçtiğin insanlara ölümüne sadıksın. Tehlikeyi uzaktan sezersin.', ['Sezgi', 'Bağlılık', 'Cesaret']],
    ['phoenix', 'Anka Kuşu', 'Küllerden Doğan', '🔥', '#f97316', 'flame', 'Bitti sanılan her an yeniden başlangıcındır.', 'Nadir bulunan bir direncin var. En ağır düşüşlerden bile daha güçlü kalkmayı bilirsin.', ['Direnç', 'Yenilenme', 'Umut']],
    ['raven', 'Kuzgun', 'Gölge Bilgesi', '🪶', '#64748b', 'eye', 'Herkes bakar ama çok azı gerçekten görür.', 'Gözlemci, zeki ve gizemli bir doğan var. Sırları çözmek ve ince detayları yakalamak senin işin.', ['Gözlem', 'Zeka', 'Gizem']]
  ], [
    ['En mutlu anın genelde neyle ilgilidir?', [
      ['Sevdiklerimi koruduğum ve gurur duyduğum bir an', { stag: 2 }],
      ['Yakın ekibimle gece boyu süren özgür bir macera', { wolf: 2 }],
      ['Zor bir dönemi aşıp yeniden nefes aldığım an', { phoenix: 2 }],
      ['Kimsenin çözemediği bir şeyi tek başıma keşfettiğim an', { raven: 2 }]
    ]],
    ['Geceleri aklından en çok ne geçer?', [
      ['Sorumluluklarım ve koruyacağım insanlar', { stag: 2 }],
      ['Özgürlük ve yeni ufuklar', { wolf: 2 }],
      ['Kendimi nasıl yeniden inşa edeceğim', { phoenix: 2 }],
      ['Derin sorular, teoriler ve gizemler', { raven: 2 }]
    ]],
    ['Bir tehlike yaklaşınca ilk refleksin?', [
      ['Öne çıkıp kalkan olmak', { stag: 2 }],
      ['Çevreyi tarayıp saldırı açısı bulmak', { wolf: 2 }],
      ['Sakin kalıp krizi fırsata çevirmek', { phoenix: 2 }],
      ['Gölgede kalıp zayıf noktayı tespit etmek', { raven: 2 }]
    ]],
    ['Hangi element sana en yakın?', [
      ['Toprak ve orman', { stag: 2 }],
      ['Rüzgar ve gece', { wolf: 2 }],
      ['Ateş', { phoenix: 2 }],
      ['Sis ve gökyüzü', { raven: 2 }]
    ]],
    ['İçindeki en nadir özellik?', [
      ['Sarsılmaz duruş', { stag: 2 }],
      ['Vahşi sadakat', { wolf: 2 }],
      ['Asla pes etmemek', { phoenix: 2 }],
      ['Keskin sezgi', { raven: 2 }]
    ]]
  ]),

  _q('lotr-realm', 'Orta Dünya\'da Hangi Krallıktansın?', 'Hangi diyarın sancağı altında nefes alırdın?', 'fantasy', 'movie/122', [
    ['gondor', 'Gondor', 'Beyaz Şehir', '🏰', '#e4e4e7', 'crown', 'Beyaz Ağaç bir kez daha çiçek açacak.', 'Köklü geleneklere, disipline ve sorumluluğa değer verirsin. Ağır yükleri tek başına taşıyabilecek güçtesin.', ['Disiplin', 'Tarih', 'Sorumluluk']],
    ['rohan', 'Rohan', 'Süvari Diyarı', '🐎', '#ca8a04', 'sword', 'Ölümüne sür, gün doğumuna kadar!', 'Özgür ruhlu, hızlı karar veren ve dostunu asla yarı yolda bırakmayan bir savaşçısın.', ['Özgürlük', 'Hız', 'Mertlik']],
    ['rivendell', 'Rivendell', 'Son Sıcak Ev', '🌙', '#38bdf8', 'star', 'Bilgi ve huzur, kılıçtan uzun yaşar.', 'Estetik, dinginlik ve derin sohbetlerin insanısın. Kaostan uzak kendi cennetini kurarsın.', ['Huzur', 'Bilgelik', 'Estetik']],
    ['mordor', 'Mordor', 'Gölge Diyarı', '👁️', '#b91c1c', 'eye', 'Düzen, ancak mutlak iradeyle kurulur.', 'Karanlık estetiği, keskin hırsı ve mutlak kontrolü seviyorsun. Kural koyulan değil, kural koyansın.', ['Kontrol', 'Hırs', 'Karanlık']]
  ], [
    ['Sabah uyandığında pencereden ne görmek istersin?', [
      ['Beyaz taş kuleler ve yüksek dağlar', { gondor: 2 }],
      ['Uçsuz bucaksız yeşil ovalar ve rüzgar', { rohan: 2 }],
      ['Şelaleler ve sonbahar yaprakları', { rivendell: 2 }],
      ['Kızıl gökyüzü ve volkanik ufuk', { mordor: 2 }]
    ]],
    ['Bir krizde ilk neyi korursun?', [
      ['Kurduğum düzeni ve mirası', { gondor: 2 }],
      ['Özgürlüğümü ve dostlarımı', { rohan: 2 }],
      ['Bilgiyi ve iç huzurumu', { rivendell: 2 }],
      ['Gücümü ve üstünlüğümü', { mordor: 2 }]
    ]],
    ['Savaş meydanında rolün ne olurdu?', [
      ['Sur savunmasını yöneten komutan', { gondor: 2 }],
      ['Ön safta hücum eden süvari', { rohan: 2 }],
      ['Stratejiyi kuran danışman', { rivendell: 2 }],
      ['Gölgeden her şeyi yöneten efendi', { mordor: 2 }]
    ]],
    ['Hangi müzik ruhunu besler?', [
      ['Görkemli koro ve üflemeliler', { gondor: 2 }],
      ['Coşkulu keman ve davul ritmi', { rohan: 2 }],
      ['Yumuşak arp ve flüt melodileri', { rivendell: 2 }],
      ['Ağır, karanlık endüstriyel tınılar', { mordor: 2 }]
    ]],
    ['Hayattaki ana motivasyonun?', [
      ['Görev ve onur', { gondor: 2 }],
      ['Macera ve sadakat', { rohan: 2 }],
      ['Anlam ve bilgelik', { rivendell: 2 }],
      ['Güç ve hakimiyet', { mordor: 2 }]
    ]]
  ]),

  _q('witcher-school', 'Hangi Witcher Okulundansın?', 'Boynundaki gümüş madalyon hangi canavarı taşır?', 'fantasy', 'tv/71912', [
    ['wolf', 'Kurt Okulu', 'Kaer Morhen', '🐺', '#a1a1aa', 'sword', 'Kötülük kötülüktür; azı çoğu olmaz.', 'Dengeli, prensipli ama pragmatik. Taraf tutmayı sevmezsin ama masumları korumadan da geçemezsin.', ['Denge', 'Prensip', 'Çeviklik']],
    ['cat', 'Kedi Okulu', 'Gölge Suikastçısı', '🐈‍⬛', '#ef4444', 'bolt', 'Hız, zırhtan daha fazla hayat kurtarır.', 'Hızlı, duygusal yoğunluğu yüksek ve keskin. Kurallara sığmaz, kendi bildiğin yoldan gidersin.', ['Hız', 'Öngörülemezlik', 'Keskinlik']],
    ['griffin', 'Griffin Okulu', 'İşaret Ustası', '🦅', '#3b82f6', 'star', 'Akıl ve büyü, kaba kuvveti daima yener.', 'Kibar, entelektüel ve şövalye ruhlu. Kılıçtan çok zeka ve taktikle iş bitirirsin.', ['Taktik', 'Nezaket', 'Bilgi']],
    ['bear', 'Ayı Okulu', 'Kuzeyin Zırhı', '🐻', '#a16207', 'shield', 'Darbeyi karşıla, sonra tek seferde bitir.', 'Ağırbaşlı, yalnızlığı seven ve kolay yıkılmayan bir yapın var. Az konuşur, çok iş yaparsın.', ['Dayanıklılık', 'Sükunet', 'Güç']]
  ], [
    ['Bir kontratı kabul ederken neye bakarsın?', [
      ['Olayın arkasındaki gerçek hikâyeye', { wolf: 2 }],
      ['Ödenecek altına ve işin hızına', { cat: 2 }],
      ['Bölge halkına ne kadar faydası olacağına', { griffin: 2 }],
      ['Hedefin ne kadar zorlu olduğuna', { bear: 2 }]
    ]],
    ['Dövüş stilin hangisi?', [
      ['Kılıç, işaret ve iksir arasında tam denge', { wolf: 2 }],
      ['Hızlı sıyrılma ve kritik noktalara darbe', { cat: 2 }],
      ['İşaretlerle alanı kontrol edip zayıflatmak', { griffin: 2 }],
      ['Ağır zırh, yüksek direnç ve yıkıcı vuruş', { bear: 2 }]
    ]],
    ['Han köşesinde biri sana laf attı. Tepkin?', [
      ['Soğuk bir bakış atıp içkime devam ederim', { wolf: 2, bear: 1 }],
      ['Gülümseyip işin ucunu kaşıyarak pişman ederim', { cat: 2 }],
      ['Sözle alt edip kavgasız ortamı kapatırım', { griffin: 2 }],
      ['Ayağa kalkmam bile yeterli olur', { bear: 2 }]
    ]],
    ['Yolculukta yalnızlık sana ne hissettirir?', [
      ['Alışkınım ama birkaç sağlam dost iyi gelir', { wolf: 2 }],
      ['Yalnızken daha hızlı ve özgürüm', { cat: 2 }],
      ['İnsanlarla sohbet ve diplomasi hoşuma gider', { griffin: 2 }],
      ['Sessizlik benim en iyi dostum', { bear: 2 }]
    ]],
    ['İki kötü arasında seçim yapman gerekirse?', [
      ['Hiçbirini seçmemeyi denerim', { wolf: 2 }],
      ['İşime geleni seçer geçerim', { cat: 2 }],
      ['En az zarar vereni hesaplarım', { griffin: 2 }],
      ['İkisini de ezip geçerim', { bear: 2 }]
    ]]
  ]),

  _q('dune-faction', 'Dune\'da Hangi Hiziptensin?', 'Arrakis kumlarında baharatın kaderini kimle yazardın?', 'fantasy', 'movie/438631', [
    ['atreides', 'Atreides Hanesi', 'Onurlu Yönetim', '🦅', '#10b981', 'shield', 'İyi bir yönetici güç aramaz, çağrılır.', 'Vicdanlı, disiplinli ve ilham verici bir lider ruhun var. Güç seni bozmaz; sorumluluğun büyür.', ['Onur', 'Liderlik', 'Sadakat']],
    ['fremen', 'Fremen', 'Çölün Gücü', '🏜️', '#38bdf8', 'compass', 'Korku aklın katilidir.', 'Zorlukların yoğurduğu, dayanıklı ve doğayla uyumlu bir savaşçısın. Lükse değil özgürlüğe taparsın.', ['Direnç', 'Özgürlük', 'İnanç']],
    ['benegesserit', 'Bene Gesserit', 'Gizli Düzen', '👁️', '#c8a96e', 'eye', 'Biz yüzyıllar sonrasını planlarız.', 'Sabırlı, sezgisel ve mükemmel bir insan sarrafısın. Odadaki herkesin niyetini tek bakışta okursun.', ['Sezgi', 'Planlama', 'Etki']],
    ['harkonnen', 'Harkonnen Hanesi', 'Demir Yumruk', '🦂', '#ef4444', 'skull', 'Merhamet, zayıfların icat ettiği bir masaldır.', 'Acımasız derecede rasyonel ve sonuç odaklısın. Kazanmak için masayı devirmekten çekinmezsin.', ['Güç', 'Rasyonellik', 'Hırs']]
  ], [
    ['Arrakis\'e ilk ayak bastığında dikkatini ne çeker?', [
      ['Halkla nasıl adil bir ittifak kurabileceğim', { atreides: 2 }],
      ['Çölün ritmi ve hayatta kalma kuralları', { fremen: 2 }],
      ['Saraydaki gizli dengeler ve fısıltılar', { benegesserit: 2 }],
      ['Baharat üretiminin maksimum kârı', { harkonnen: 2 }]
    ]],
    ['En büyük gücün nedir?', [
      ['İnsanların bana koşulsuz güvenmesi', { atreides: 2 }],
      ['Kimsenin dayanamadığı şartlarda ayakta kalmam', { fremen: 2 }],
      ['Kelimelerim ve psikolojik üstünlüğüm', { benegesserit: 2 }],
      ['Korkusuzca sert kararlar alabilmem', { harkonnen: 2 }]
    ]],
    ['Korkuyla karşılaştığında ne yaparsın?', [
      ['Yüzleşir ve sorumluluğumu yerine getiririm', { atreides: 2 }],
      ['İçimden geçmesine izin veririm; geriye ben kalırım', { fremen: 2 }],
      ['Zihnimi ve nabzımı tamamen kontrol altına alırım', { benegesserit: 2 }],
      ['Korkuyu rakibime silah olarak geri çeviririm', { harkonnen: 2 }]
    ]],
    ['Hangi zaman ölçeğinde düşünürsün?', [
      ['Bu neslin geleceği', { atreides: 2 }],
      ['Doğanın döngüsü ve anın gerçeği', { fremen: 2 }],
      ['Yüzlerce yıllık büyük plan', { benegesserit: 2 }],
      ['Şu anki mutlak zafer', { harkonnen: 2 }]
    ]],
    ['Güç senin için ne ifade eder?', [
      ['Koruma yükümlülüğü', { atreides: 2 }],
      ['Bağımsızlık', { fremen: 2 }],
      ['Görünmez yönlendirme', { benegesserit: 2 }],
      ['Mutlak üstünlük', { harkonnen: 2 }]
    ]]
  ]),

  /* ===================== 2. BİLİM KURGU & DİSTOPYA (7) ===================== */
  _q('sw-saber', 'Işın Kılıcının Rengi Ne?', 'Kyber kristalin eline değdiğinde hangi renkte parlar?', 'scifi', 'movie/11', [
    ['blue', 'Mavi Kristal', 'Jedi Muhafızı', '💠', '#38bdf8', 'sword', 'Eylem, tereddütten daima üstündür.', 'Cesur, pratik ve aksiyon odaklısın. Adaletsizlik gördüğünde uzun tartışmalar yerine hemen harekete geçersin.', ['Cesaret', 'Aksiyon', 'Koruyucu']],
    ['green', 'Yeşil Kristal', 'Güç Bilgesi', '💚', '#22c55e', 'star', 'Gerçek zafer, kılıç çekmeden kazanılandır.', 'Derin düşünen, diplomasiye ve içsel dengeye önem veren bir bilgesin. Sakinliğin en büyük silahın.', ['Bilgelik', 'Diplomasi', 'Denge']],
    ['purple', 'Mor Kristal', 'İki Tarafın Ustası', '🟣', '#a855f7', 'bolt', 'Karanlığı bastırma; onu iradenle dizginle.', 'Hem ışığı hem gölgeyi içinde dengeliyorsun. Tutkulu, sert ama adil; nadir bulunan bir karaktersin.', ['Denge', 'Tutku', 'Ustalık']],
    ['red', 'Kırmızı Kristal', 'Sith Tutkusu', '🔴', '#dc2626', 'flame', 'Tutku güçtür; güç zincirlerimi kırar.', 'Yoğun duygularla hareket eden, bağımsız ve iddialı bir ruhun var. Kimsenin kurallarına boyun eğmezsin.', ['Tutku', 'İrade', 'Bağımsızlık']],
    ['white', 'Beyaz Kristal', 'Bağımsız Gezgin', '🤍', '#f4f4f5', 'compass', 'Hiçbir tarikatın askeri değilim; sadece doğruyu seçerim.', 'Tarafsız, özgür ve arınmış bir bakış açın var. Dogmaları reddeder, kendi vicdanınla yürürsün.', ['Bağımsızlık', 'Saflık', 'Özgürlük']]
  ], [
    ['Bir anlaşmazlıkta ilk tercihin nedir?', [
      ['Hemen sahaya inip sorunu kökünden çözmek', { blue: 2 }],
      ['İki tarafı dinleyip akılcı bir uzlaşma bulmak', { green: 2 }],
      ['Gerektiğinde sert ama kontrollü bir baskı kurmak', { purple: 2 }],
      ['Kendi şartlarımı kabul ettirmek', { red: 2 }]
    ]],
    ['Duygularınla ilişkin nasıl?', [
      ['Disiplinliyim ama sevdiklerim için risk alırım', { blue: 2 }],
      ['Sakin ve farkındalığı yüksek', { green: 2 }],
      ['Yoğun duygularımı yakıt gibi kullanır, kontrol ederim', { purple: 2 }],
      ['Duygularımı saklamam; onlar benim gerçek gücüm', { red: 2 }]
    ]],
    ['Kurallar ve düzen hakkında ne düşünürsün?', [
      ['İyi niyetli kurallara saygı duyarım', { blue: 1, green: 2 }],
      ['Kurallar beni sınırlarsa kendi yolumu çizerim', { white: 2, red: 1 }],
      ['Kuralları bilirim ama gerektiğinde esnetirim', { purple: 2 }],
      ['Kurallar zayıfları hizada tutmak içindir', { red: 2 }]
    ]],
    ['Bir düelloda seni ne öne çıkarır?', [
      ['Temiz teknik ve sarsılmaz kararlılık', { blue: 2 }],
      ['Rakibin hamlesini önceden okumak', { green: 2, white: 1 }],
      ['Agresif baskı ve kusursuz kontrol', { purple: 2 }],
      ['Durdurulamaz tempo ve güç', { red: 2 }]
    ]],
    ['Galakside hangi unvan sana yakışır?', [
      ['Şövalye', { blue: 2 }],
      ['Üstat', { green: 2 }],
      ['Konsey Şampiyonu', { purple: 2 }],
      ['Bağımsız Avcı / Lord', { white: 2, red: 1 }]
    ]]
  ]),

  _q('sw-faction', 'Star Wars\'ta Hangi Taraftasın?', 'Galaksinin kaderinde hangi safta savaşırsın?', 'scifi', 'movie/1891', [
    ['jedi', 'Jedi Düzeni', 'Barışın Bekçisi', '✨', '#38bdf8', 'star', 'Güç benimle ve ben Güç ile birim.', 'Sakin, ilkeli ve uzun vadeli huzurdan yanasın. Egoyu bastırıp büyük iyiliğe odaklanırsın.', ['Huzur', 'İlke', 'Bilgelik']],
    ['sith', 'Sith Düzeni', 'Karanlık Taraf', '⚡', '#dc2626', 'flame', 'Barış bir yalandır; sadece tutku vardır.', 'Hırslı, karizmatik ve durdurulamaz. Zirveyi hedefler, yarım önlemlerden nefret edersin.', ['Hırs', 'Karizma', 'Güç']],
    ['mando', 'Mandaloryalı', 'Yol Budur', '🪖', '#94a3b8', 'shield', 'Yol budur.', 'Onur koduna sıkı sıkıya bağlı, az konuşan ve ekipmanına hakim bir profesyonelsin.', ['Onur', 'Disiplin', 'Yetenek']],
    ['rebel', 'Asi İttifakı', 'Umut Kıvılcımı', '🚀', '#f97316', 'compass', 'İsyanlar umut üzerine kurulur.', 'Otoriteye karşı dik duran, imkansız oranlara rağmen pes etmeyen bir idealistsin.', ['Umut', 'İsyan', 'Dayanışma']]
  ], [
    ['İmparatorluk bir gezegeni ablukaya aldı. Hamlen?', [
      ['Sivilleri tahliye edip dengeyi korumaya çalışırım', { jedi: 2 }],
      ['Kendi çıkarım ve gücüm için bu kaostan faydalanırım', { sith: 2 }],
      ['Kontratım ne diyorsa ya da klanım nerdeyse oradayım', { mando: 2 }],
      ['Gizli bir direniş hücresi kurup ablukayı yararım', { rebel: 2 }]
    ]],
    ['En güvendiğin şey nedir?', [
      ['İçsel sezgi ve sükunet', { jedi: 2 }],
      ['Kendi iradem ve gücüm', { sith: 2 }],
      ['Zırhım, silahım ve yeminim', { mando: 2 }],
      ['Yanımdaki dostlarım ve inancımız', { rebel: 2 }]
    ]],
    ['Bir görevde kuralları çiğnemen gerekirse?', [
      ['Çok zorunlu olmadıkça ilkelerimden sapmam', { jedi: 2 }],
      ['Kural zaten benim önümde engel değildir', { sith: 2 }],
      ['Klanımın onuru zarar görmüyorsa sorun yok', { mando: 2 }],
      ['Doğru olanı yapmak için her kuralı yıkarım', { rebel: 2 }]
    ]],
    ['Geminin adı nasıl olurdu?', [
      ['Huzurlu ve sade bir isim', { jedi: 2 }],
      ['Korku uyandıran görkemli bir isim', { sith: 2 }],
      ['Kısa, sert ve işlevsel', { mando: 2 }],
      ['Hızlı, asi ve efsanevi', { rebel: 2 }]
    ]],
    ['Seni en çok ne motive eder?', [
      ['Denge ve anlam', { jedi: 2 }],
      ['Mükemmellik ve zafer', { sith: 2 }],
      ['Onur ve ustalık', { mando: 2 }],
      ['Özgürlük', { rebel: 2 }]
    ]]
  ]),

  _q('matrix-role', 'Matrix\'te Kimsin?', 'Kırmızı hapı yuttuktan sonra sistemde rolün ne olurdu?', 'scifi', 'movie/603', [
    ['neo', 'Seçilmiş (Neo)', 'Kodu Büken', '🕶️', '#22c55e', 'bolt', 'Kaşık diye bir şey yok.', 'Sorgulayan, sınırları reddeden ve bir kez uyanınca kuralları baştan yazan bir zihnin var.', ['Özgürlük', 'Sezgi', 'İrade']],
    ['morpheus', 'Morpheus', 'Uyanış Kaptanı', '🧭', '#d4b06a', 'compass', 'Sana sadece kapıyı gösterebilirim.', 'İnançlı, karizmatik ve başkalarının potansiyelini herkesten önce gören bir akıl hocasısın.', ['İnanç', 'Rehberlik', 'Karizma']],
    ['agent', 'Ajan Smith', 'Sistemin Kılıcı', '🕴️', '#71717a', 'shield', 'Kaçınılmaz olanı erteleyemezsin.', 'Soğukkanlı, kusursuz düzenli ve verimlilik takıntılı. Kaosa tahammülün sıfır.', ['Düzen', 'Soğukkanlılık', 'Hassasiyet']],
    ['oracle', 'Kahin', 'Sistemin Vicdanı', '🍪', '#f59e0b', 'eye', 'Seçimi zaten yaptın; şimdi nedenini anlamaya geldin.', 'Sıcak, bilge ve şifreli konuşan bir gözlemcisin. İnsan doğasını kodlardan daha iyi çözersin.', ['Bilgelik', 'Empati', 'Öngörü']]
  ], [
    ['Gerçekliğin bir simülasyon olduğunu fark etsen?', [
      ['Sistemin açıklarını bulup sınırlarını zorlarım', { neo: 2 }],
      ['Başkalarını da uyandırmak için ekip kurarım', { morpheus: 2 }],
      ['Sistemin neden böyle tasarlandığını ve düzenini korurum', { agent: 2 }],
      ['İnsanların bu bilgide nasıl tepki vereceğini izlerim', { oracle: 2 }]
    ]],
    ['Bir oda dolusu rakiple karşılaştın:', [
      ['Hızla akışa girip hepsini teker teker aşarım', { neo: 2 }],
      ['Ekibime zaman kazandırmak için en güçlüyle ben yüzleşirim', { morpheus: 2 }],
      ['Duygusuz ve mekanik bir verimlilikle işimi bitiririm', { agent: 2 }],
      ['O odaya zaten hiç girmemiş olurum', { oracle: 2 }]
    ]],
    ['İnsanların en zayıf noktası sence ne?', [
      ['Kendi sınırlarına fazla inanmaları', { neo: 2 }],
      ['Gerçeği görmekten korkmaları', { morpheus: 2 }],
      ['Düzensizlikleri ve duygusal kaosu', { agent: 2 }],
      ['Kendi seçimlerinin farkında olmamaları', { oracle: 2 }]
    ]],
    ['Sana hangi mekân daha tanıdık gelir?', [
      ['Yağmurlu neon sokaklar', { neo: 2 }],
      ['Nebuchadnezzar\'ın loş komuta güvertesi', { morpheus: 2 }],
      ['Kusursuz cam gökdelen ofisi', { agent: 2 }],
      ['Sıcak bir mutfak ve sade bir bank', { oracle: 2 }]
    ]],
    ['Kırmızı mı mavi hap mı?', [
      ['Düşünmeden kırmızı', { neo: 2, morpheus: 1 }],
      ['Kırmızı — ve kutunun tamamını sorarım', { morpheus: 2 }],
      ['Hapı tasarlayan ben olurum', { agent: 2 }],
      ['İkisinin de nereye çıktığını zaten biliyorum', { oracle: 2 }]
    ]]
  ]),

  _q('bladerunner-test', 'Voight-Kampff: İnsan mısın Replikant mı?', '2049 Los Angeles sisinde empati testinden geçebilir misin?', 'scifi', 'movie/335984', [
    ['human', 'Saf İnsan', 'Doğal Bellek', '🌧️', '#94a3b8', 'eye', 'Kusurlarımız bizi gerçek kılan tek şey.', 'Duygusal, sezgisel ve geçmişine bağlısın. Mantıksız olsa bile kalbinin sesini dinlersin.', ['Empati', 'Hafıza', 'İçtenlik']],
    ['replicant', 'Nexus-9 Replikant', 'İnsanlardan Daha İnsan', '⚡', '#f97316', 'bolt', 'Bütün o anlar yağmurdaki gözyaşları gibi kaybolacak.', 'Yoğun yaşar, her anın değerini bilirsin. Kısa ama unutulmaz bir iz bırakmak senin doğanda var.', ['Yoğunluk', 'Direnç', 'Derinlik']],
    ['runner', 'Blade Runner', 'Yalnız Dedektif', '🧥', '#38bdf8', 'compass', 'İşimi yaparım, soru sormam — ta ki gerçeği görene kadar.', 'Sessiz, gözlemci ve melankolik. Gri alanlarda yaşar, gerçeğin peşini asla bırakmazsın.', ['Gözlem', 'Sabır', 'Melankoli']],
    ['architect', 'Anı Mimarı', 'Düş Tasarımcısı', '🔮', '#c8a96e', 'star', 'Gerçeklik, yeterince iyi kurgulanmış bir anıdır.', 'Yaratıcı, detaycı ve kendi iç dünyasında yaşayan bir sanatçısın.', ['Yaratıcılık', 'Estetik', 'Hayal Gücü']]
  ], [
    ['Çölde sırtüstü kalmış bir kaplumbağa gördün. İlk tepkin?', [
      ['Hemen çevirir, gölgeye taşırım', { human: 2 }],
      ['Neden orada olduğunu ve kimin bıraktığını düşünürüm', { runner: 2 }],
      ['O anın ışığını ve sessizliğini zihnime kazırım', { architect: 2 }],
      ['Hayatta kalma mücadelesinde kendimi görürüm', { replicant: 2 }]
    ]],
    ['Bir anının sahte olduğunu öğrensen ne hissedersin?', [
      ['Yıkılırım; geçmişim kimliğimdir', { human: 2 }],
      ['Hissettiğim şey gerçektiyse, anı da gerçektir', { replicant: 2, architect: 1 }],
      ['Bunu bana kimin yerleştirdiğini bulurum', { runner: 2 }],
      ['Daha güzel bir anı tasarlayabilir miydim diye düşünürüm', { architect: 2 }]
    ]],
    ['Yağmurlu bir gecede en iyi hissettiren şey?', [
      ['Sıcak bir ev ve tanıdık sesler', { human: 2 }],
      ['Yağmurun altında yürüyüp hayatta olduğunu hissetmek', { replicant: 2 }],
      ['Sessiz bir sokak ve tek başına düşünmek', { runner: 2 }],
      ['Camdan neon yansımalarını izleyip bir şeyler üretmek', { architect: 2 }]
    ]],
    ['Bir görevi yerine getirirken vicdanın devreye girerse?', [
      ['Vicdanım her emrin üstündedir', { human: 2 }],
      ['Kendi özgür irademi seçerim', { replicant: 2 }],
      ['Sessizce gerçeği araştırır, doğru anda taraf değiştiririm', { runner: 2 }],
      ['İki tarafı da tatmin eden zarif bir çözüm kurarım', { architect: 2 }]
    ]],
    ['Sence "gerçek" olmak ne demek?', [
      ['Doğal bağlara ve kusurlara sahip olmak', { human: 2 }],
      ['Kendi kaderini seçebilmek', { replicant: 2 }],
      ['Yalanları ayıklayıp geriye kalanı görmek', { runner: 2 }],
      ['Başkalarının kalbine dokunan bir şey yaratmak', { architect: 2 }]
    ]]
  ]),

  _q('fallout-faction', 'Fallout\'ta Hangi Fraksiyondansın?', 'Mojave Çorak Topraklarında kimin sancağını taşırdın?', 'scifi', 'tv/106379', [
    ['ncr', 'NCR', 'Yeni Kaliforniya', '🐻', '#ca8a04', 'shield', 'Çorak topraklara ancak hukuk ve düzen huzur getirir.', 'Demokratik, organize ve toplulukçu. Kusurları olsa da sistemli bir gelecek inşa etmek istersin.', ['Düzen', 'Diplomasi', 'Topluluk']],
    ['bos', 'Brotherhood of Steel', 'Çelik Kardeşliği', '⚙️', '#94a3b8', 'sword', 'Teknoloji yanlış ellerde insanlığın sonudur.', 'Disiplinli, korumacı ve gelenekçi. Bilgi ve gücü sadece hak edenlerin taşıması gerektiğine inanırsın.', ['Disiplin', 'Teknoloji', 'Sadakat']],
    ['house', 'Mr. House', 'New Vegas Vizyonu', '🎰', '#d4b06a', 'crown', 'Kasa her zaman kazanır.', 'İleri görüşlü, pragmatik ve soğukkanlı bir stratejistsin. Duygusallık yerine somut sonuçlara bakarsın.', ['Vizyon', 'Strateji', 'Kontrol']],
    ['enclave', 'Enclave', 'Eski Düzenin Gölgesi', '🦅', '#60a5fa', 'eye', 'Dünya yeniden doğacaksa, zirveden yönetilmeli.', 'Elitist, yüksek teknolojiye hayran ve mutlak düzen tutkunu. Kendi standartların herkesin üstündedir.', ['Otorite', 'Teknoloji', 'Elitizm']],
    ['yesman', 'Bağımsız Kurye', 'Özgür Mojave', '🃏', '#22c55e', 'compass', 'Ne tanrılar ne efendiler — sadece özgür irade.', 'Hiçbir otoriteye boyun eğmeyen, kurnaz ve özgür bir gezginsin. Kendi kurallarını kendin yazarsın.', ['Özgürlük', 'Kurnazlık', 'Bağımsızlık']]
  ], [
    ['Hoover Barajı\'nın kontrolü eline geçti. Ne yaparsın?', [
      ['Enerjiyi adil biçimde halka ve yerleşimlere dağıtırım', { ncr: 2 }],
      ['Yüksek teknolojiyi mühürleyip koruma altına alırım', { bos: 2 }],
      ['Bölgeyi dev bir ticaret ve bilim merkezine çeviririm', { house: 2 }],
      ['Merkezi ve tavizsiz bir yönetim kurarım', { enclave: 2 }]
    ]],
    ['Çorak topraklarda en değerli şey nedir?', [
      ['Güvenilir ittifaklar ve yasalar', { ncr: 2 }],
      ['Güç zırhı ve kayıp teknoloji', { bos: 2, enclave: 1 }],
      ['Kapak, bilgi ve kaldıraç gücü', { house: 2 }],
      ['Kimseye bağlı olmadan yoluna devam edebilmek', { yesman: 2 }]
    ]],
    ['Bir yerleşim yeri senden yardım istedi:', [
      ['Destek gönderir, onları birliğe davet ederim', { ncr: 2 }],
      ['Sadece tehlikeli bir teknoloji varsa müdahale ederim', { bos: 2 }],
      ['Karşılığında stratejik bir anlaşma öneririm', { house: 2 }],
      ['Duruma bakar, gönlümden geçerse yardım ederim', { yesman: 2 }]
    ]],
    ['Hangi silah tarzı senin?', [
      ['Güvenilir servis tüfeği', { ncr: 2 }],
      ['Lazer ve plazma ağır silahlar', { bos: 2, enclave: 2 }],
      ['Securitron ordusu — ben elimi kirletmem', { house: 2 }],
      ['Çift tabanca ve yüksek şans', { yesman: 2 }]
    ]],
    ['Mojave\'de akşamını nerede geçirirsin?', [
      ['Kamp ateşinde askerlerle nöbette', { ncr: 2 }],
      ['Yeraltı sığınağında bakım yaparken', { bos: 2 }],
      ['Lucky 38\'in en üst katında şehri izlerken', { house: 2 }],
      ['Yıldızların altında açık yolda', { yesman: 2 }]
    ]]
  ]),

  _q('cyberpunk-lifepath', 'Night City\'de Yaşam Yolun Ne?', '2077 sokaklarında hangi kökenden yükselirdin?', 'scifi', 'tv/105248', [
    ['streetkid', 'Sokak Çocuğu', 'Heywood Ruhu', '🌆', '#f43f5e', 'bolt', 'Şehri haritadan değil, asfaltından tanırsın.', 'Hızlı adapte olan, sokak zekası yüksek ve çevresi geniş birisin. Her kapının bir anahtarını bulursun.', ['Sokak Zekası', 'Çevre', 'Cesaret']],
    ['nomad', 'Göçebe', 'Badlands Klanı', '🏍️', '#ea580c', 'compass', 'Duvarların dışında nefes almak her şeyden değerlidir.', 'Özgürlük, aile bağı ve kendi emeğinle ayakta kalmak senin kırmızı çizgin.', ['Özgürlük', 'Sadakat', 'Mekanik']],
    ['corpo', 'Şirketçi (Corpo)', 'Arasaka Kulesi', '💼', '#38bdf8', 'crown', 'Oyunu kazanmak için önce sistemin dilini konuşmalısın.', 'Şık, hesapçı ve kriz yönetiminde ustasın. Masa başı savaşları senin doğal ortamın.', ['Strateji', 'Stil', 'Kontrol']],
    ['netrunner', 'Netrunner', 'Ağın Hayaleti', '💻', '#22c55e', 'eye', 'Kurşun sıkmaya gerek yok; kameranı zaten ben izliyorum.', 'Zeki, sessiz ve teknolojiye hakim. Kimse seni görmeden bütün işi bitirirsin.', ['Zeka', 'Gizlilik', 'Teknoloji']]
  ], [
    ['Night City\'de büyük bir vurgun planlıyorsun. Rolün?', [
      ['İçeriden bağlantıyı ayarlayan ve sahada koşturan', { streetkid: 2 }],
      ['Kaçış aracını ve rotayı kusursuz yöneten', { nomad: 2 }],
      ['Şirket protokollerini ve açıklarını bilen beyin', { corpo: 2 }],
      ['Güvenlik ağını uzaktan çökerten hayalet', { netrunner: 2 }]
    ]],
    ['İlk büyük paranla ne alırsın?', [
      ['Şehrin en prestijli kulübünde masa ve yeni krom', { streetkid: 2 }],
      ['Çölde durdurulamaz modifiye bir araç', { nomad: 2 }],
      ['Şehir manzaralı minimalist bir penthouse', { corpo: 2 }],
      ['Üst düzey bir siberdeck ve soğutma sistemi', { netrunner: 2 }]
    ]],
    ['Bir anlaşma ters gitti. İlk refleksin?', [
      ['Doğaçlama yapıp sokak avantajıyla sıyrılmak', { streetkid: 2 }],
      ['Ekibimi toplayıp şehirden hızla uzaklaşmak', { nomad: 2 }],
      ['Karşı tarafı blöf ve pazarlıkla köşeye sıkıştırmak', { corpo: 2 }],
      ['Işıkları ve sistemleri kapatıp iz bırakmadan kaybolmak', { netrunner: 2 }]
    ]],
    ['Night City sana ne ifade ediyor?', [
      ['Evim, kaosuyla birlikte', { streetkid: 2 }],
      ['Gerektiğinde uğranan ama kalınmayan bir kafes', { nomad: 2 }],
      ['Tırmanılacak bir merdiven', { corpo: 2 }],
      ['Çözülecek dev bir devre', { netrunner: 2 }]
    ]],
    ['Efsane olmak mı, huzurlu yaşamak mı?', [
      ['Afterlife\'ta adımı içkiye versinler yeter', { streetkid: 2 }],
      ['Sevdiklerimle özgürce ufka sürmek', { nomad: 2 }],
      ['Zirvede hem güç hem konfor', { corpo: 2 }],
      ['İz bırakmadan sistemin üstünde kalmak', { netrunner: 2 }]
    ]]
  ]),

  _q('startrek-division', 'Starfleet\'te Hangi Görevdesin?', 'Atılgan köprüsünde hangi üniformayı giyerdin?', 'scifi', 'movie/13475', [
    ['command', 'Kaptan (Komuta)', 'Altın Üniforma', '⭐', '#eab308', 'crown', 'Kaderi beklemeyiz; rotayı biz çizeriz.', 'Kararlı, ilham verici ve sorumluluk almaktan korkmayan bir lidersin.', ['Liderlik', 'Kararlılık', 'Cesaret']],
    ['science', 'Bilim Subayı', 'Mavi Üniforma', '🔭', '#38bdf8', 'star', 'Mantık, bilinmeyene açılan en güvenilir kapıdır.', 'Analitik, meraklı ve soğukkanlı. Duygusal panik anlarında bile veriye odaklanırsın.', ['Mantık', 'Merak', 'Analiz']],
    ['engineering', 'Baş Mühendis', 'Kırmızı Üniforma', '🔧', '#ef4444', 'shield', 'İmkansız denen şeye beş dakika daha ver.', 'Pratik zekalı, çözüm odaklı ve kriz anında herkesin gözünün aradığı kişisin.', ['Pratiklik', 'Çözüm', 'Sadakat']],
    ['intel', 'Bölüm 31', 'Gölge İstihbarat', '🕶️', '#71717a', 'eye', 'Barışı korumak için bazen gölgede yürümek gerekir.', 'Gizemli, gerçekçi ve kuralların ötesinde düşünen bir stratejistsin.', ['Gizlilik', 'Strateji', 'Gerçekçilik']]
  ], [
    ['Bilinmeyen bir sinyal alındı. İlk emrin ne olur?', [
      ['Kalkanları kaldırıp doğrudan yaklaşalım', { command: 2 }],
      ['Önce frekansı ve kaynağı detaylı analiz edelim', { science: 2 }],
      ['Motorları ve enerji rezervlerini olası kaçağa hazırlayayım', { engineering: 2 }],
      ['Sinyalin bir tuzak olup olmadığını gizlice araştırayım', { intel: 2 }]
    ]],
    ['Gemi büyük bir arıza verdi:', [
      ['Ekibi sakinleştirip öncelik sırasını belirlerim', { command: 2 }],
      ['Sorunun fiziksel nedenini hesaplarım', { science: 2 }],
      ['Kendi ellerimle devreleri yeniden yönlendiririm', { engineering: 2 }],
      ['Arızanın sabotaj ihtimalini kontrol ederim', { intel: 2 }]
    ]],
    ['Yeni bir medeniyetle ilk temas:', [
      ['Diplomatik ve özgüvenli bir karşılama', { command: 2 }],
      ['Kültürlerini ve dillerini anlamaya odaklanırım', { science: 2 }],
      ['Teknolojilerini incelemek için sabırsızlanırım', { engineering: 2 }],
      ['Önce niyetlerini ve zayıflıklarını ölçerim', { intel: 2 }]
    ]],
    ['En güçlü özelliğin?', [
      ['Zor anda karar vermek', { command: 2 }],
      ['Objektif kalmak', { science: 2 }],
      ['Her şeyi çalışır hale getirmek', { engineering: 2 }],
      ['Kimsenin görmediğini görmek', { intel: 2 }]
    ]],
    ['Bir kural herkesin hayatını riske atıyorsa?', [
      ['Sorumluluğu üstlenip kuralı çiğnerim', { command: 2 }],
      ['Alternatif ve yasal bir yol ararım', { science: 2 }],
      ['İşi çözecek geçici bir sistem kurarım', { engineering: 2 }],
      ['Kimseye haber vermeden gereğini yaparım', { intel: 2 }]
    ]]
  ]),

  /* ===================== 3. DİZİ & SUÇ / DRAM (8) ===================== */
  _q('bb-role', 'Breaking Bad\'de Hangi Karakterisin?', 'Albuquerque çölünde oyundaki gerçek rolün ne?', 'series', 'tv/1396', [
    ['walt', 'Walter White', 'Heisenberg', '🎩', '#22c55e', 'crown', 'Tehlikede değilim; tehlikenin ta kendisiyim.', 'Yüksek zeka, gurur ve mükemmeliyetçilik. Bir işe girdiğinde en iyisi olmadan duramazsın.', ['Zeka', 'Mükemmeliyet', 'Gurur']],
    ['jesse', 'Jesse Pinkman', 'Kalbi Olan Asi', '🔥', '#f59e0b', 'bolt', 'Ne olursa olsun vicdanını tamamen kaybedemezsin.', 'Duygusal, sadık ve enerjik. Hatalar yapsan da içinde daima gerçek bir insanlık kalır.', ['Empati', 'Sadakat', 'Enerji']],
    ['saul', 'Saul Goodman', 'Kriz Avukatı', '⚖️', '#eab308', 'star', 'Sorunlu biriysen, sorunlu bir avukata ihtiyacın var.', 'Kıvrak zekalı, konuşkan ve her çıkmazdan bir çıkış kapısı uyduran bir problem çözücüsün.', ['İkna', 'Mizah', 'Kıvraklık']],
    ['mike', 'Mike Ehrmantraut', 'Yarım Önlem Yok', '🕶️', '#94a3b8', 'shield', 'Yarım önlem alırsan, bedelini tam ödersin.', 'Az konuşan, aşırı profesyonel, soğukkanlı ve ailesi için her şeyi sessizce halleden bir ustasın.', ['Profesyonellik', 'Sükunet', 'Güvenilirlik']],
    ['gus', 'Gus Fring', 'Görünmez İmparator', '👔', '#38bdf8', 'eye', 'Göz önünde saklanmak en kusursuz maskedir.', 'Nazik, kusursuz düzenli ve buz gibi stratejik. Sabrın ve disiplinin rakipsiz.', ['Disiplin', 'Sabır', 'Strateji']]
  ], [
    ['Büyük bir kriz patladı. İlk hamlen?', [
      ['Kimsenin aklına gelmeyecek dahice bir plan kurarım', { walt: 2 }],
      ['Önce sevdiklerimin zarar görmemesini sağlarım', { jesse: 2, mike: 1 }],
      ['Telefonları açıp durumu lehimize çevirecek bir kılıf bulurum', { saul: 2 }],
      ['Sessizce olay yerine gidip izleri temizlerim', { mike: 2, gus: 1 }]
    ]],
    ['İş yaparken en tahammül edemediğin şey?', [
      ['İşimin kalitesinin küçümsenmesi', { walt: 2 }],
      ['İnsanların sadece araç gibi kullanılması', { jesse: 2 }],
      ['Esnek olmayan, sıkıcı kurallar', { saul: 2 }],
      ['Amatörlük ve gereksiz dikkat çekmek', { mike: 2, gus: 2 }]
    ]],
    ['Dışarıdan nasıl görünürsün?', [
      ['Sakin ama hafife alınmaması gereken biri', { walt: 1, gus: 2 }],
      ['Samimi, rahat ve enerjik', { jesse: 2 }],
      ['Renkli, hazırcevap ve girişken', { saul: 2 }],
      ['Ciddi, mesafeli ve kaya gibi sağlam', { mike: 2 }]
    ]],
    ['Seni en çok ne harekete geçirir?', [
      ['Saygı görmek ve iz bırakmak', { walt: 2 }],
      ['Özgürlük ve gerçek dostluk', { jesse: 2 }],
      ['Oyunu kuralına göre büküp kazanmak', { saul: 2 }],
      ['Düzen, güvenlik ve kusursuz işleyiş', { gus: 2, mike: 1 }]
    ]],
    ['Başarının sırrı sence ne?', [
      ['Kimsenin ulaşamayacağı ustalık', { walt: 2 }],
      ['Doğru insanlara güvenmek', { jesse: 2 }],
      ['İyi pazarlama ve zamanlama', { saul: 2 }],
      ['Sabır ve sıfır hata', { gus: 2, mike: 1 }]
    ]]
  ]),

  _q('sopranos-role', 'Sopranos Ailesinde Rütben Ne?', 'New Jersey masasında hangi sandalyede oturursun?', 'series', 'tv/1398', [
    ['boss', 'Patron (Boss)', 'Masanın Başı', '🥃', '#d4b06a', 'crown', 'Ağır taç, sessiz omuzlarda taşınır.', 'Karizmatik, baskın ve kararları tek başına göğüsleyen bir lidersin.', ['Otorite', 'Karizma', 'Sorumluluk']],
    ['consigliere', 'Consigliere', 'Sağ Kol & Akıl', '🧠', '#94a3b8', 'eye', 'Öfke anında soğuk kalan, masayı kurtarır.', 'Sadık, sakin ve akılcı. Patronun bile kulağını verdiği en güvenilir danışmansın.', ['Bilgelik', 'Sadakat', 'Sükunet']],
    ['capo', 'Capo', 'Saha Komutanı', '💼', '#ea580c', 'shield', 'Söz değil, masaya gelen sonuç konuşur.', 'Pratik, ekibini çekip çeviren ve iş bitirici bir yöneticisin.', ['Yönetim', 'Pratiklik', 'Hırs']],
    ['enforcer', 'Enforcer', 'Gölge Güç', '🥊', '#dc2626', 'sword', 'Çok konuşana değil, işini sessizce yapana güven.', 'Korkusuz, doğrudan ve sadakati tartışılmaz. Sorun çıktığında ilk aranan isimsin.', ['Cesaret', 'Mertlik', 'Güç']]
  ], [
    ['Aile içinde gergin bir tartışma çıktı:', [
      ['Tek cümleyle son noktayı koyarım', { boss: 2 }],
      ['İki tarafı sakinleştirip ortak çıkarı hatırlatırım', { consigliere: 2 }],
      ['İşin aksamaması için pratik bir paylaşım öneririm', { capo: 2 }],
      ['Kimin çizgiyi aştığına bakarım', { enforcer: 2 }]
    ]],
    ['Pazar akşamı ideal ortamın?', [
      ['Kalabalık aile sofrası ve en baş köşe', { boss: 2 }],
      ['Sessiz bir köşede iyi bir espresso ve sohbet', { consigliere: 2 }],
      ['Ekibimle kulüpte haftanın hesabını konuşmak', { capo: 2 }],
      ['Kafa dinlemek ve sevdiğim film/müzik', { enforcer: 2 }]
    ]],
    ['Bir anlaşmada en önemli şey nedir?', [
      ['Saygı', { boss: 2 }],
      ['Uzun vadeli istikrar', { consigliere: 2 }],
      ['Kâr ve büyüme', { capo: 2 }],
      ['Sözünün tutulması', { enforcer: 2 }]
    ]],
    ['Baskı altında nasıl davranırsın?', [
      ['Dışarıya asla zayıflık göstermem', { boss: 2 }],
      ['Duyguyu kapatır, en mantıklı senaryoyu çıkarırım', { consigliere: 2 }],
      ['Hemen aksiyon planı kurarım', { capo: 2 }],
      ['Üstüne yürürüm', { enforcer: 2 }]
    ]],
    ['İnsanlar sana neden güvenir?', [
      ['Koruyucu otoritemden', { boss: 2 }],
      ['Tarafsız ve doğru tavsiyelerimden', { consigliere: 2 }],
      ['Verdiğim işi mutlaka bitirmemden', { capo: 2 }],
      ['Asla satmamamdan', { enforcer: 2 }]
    ]]
  ]),

  _q('peaky-role', 'Peaky Blinders\'ta Görevin Ne?', 'Birmingham sisinde Shelby şirketinin hangi dişlisisin?', 'series', 'tv/60574', [
    ['strategist', 'Stratejist (Tommy)', 'Sessiz Beyin', '🎩', '#d4b06a', 'crown', 'Ben şansa değil, planlarıma güvenirim.', 'Soğukkanlı, uykusuz ama daima rakiplerinden üç hamle ileridesin.', ['Strateji', 'Soğukkanlılık', 'Vizyon']],
    ['muscle', 'Saha Gücü (Arthur)', 'Fırtına', '🥃', '#dc2626', 'flame', 'Aileme dokunanı Birmingham\'a gömerim.', 'Tutkulu, patlamaya hazır ama ailesine ölümüne bağlı bir savaşçısın.', ['Sadakat', 'Cesaret', 'Tutku']],
    ['treasurer', 'Hazine & Akıl (Polly)', 'Ailenin Direği', '💎', '#c8a96e', 'eye', 'Erkekler kavga eder, aile ayakta kalsın diye ben hesap yaparım.', 'Sezgileri keskin, kararlı ve herkesin çekindiği gerçek otoritesin.', ['Sezgi', 'Otorite', 'Koruyuculuk']],
    ['diplomat', 'Diplomat (Ada)', 'Yeni Çağ', '📰', '#38bdf8', 'star', 'Sadece kılıçla değil, akılla da devrim yapılır.', 'Modern, keskin dilli ve masada herkesi ikna edebilen zarif bir güçsün.', ['İkna', 'Zeka', 'Zarafet']]
  ], [
    ['Rakip çete bölgesine girdi. İlk hamlen?', [
      ['Polisi, basını ve rakiplerini aynı anda bağlayan plan kurarım', { strategist: 2 }],
      ['Ekibi toplayıp doğrudan kapılarına dayanırım', { muscle: 2 }],
      ['Önce içeriden bilgi alıp zayıf halkayı bulurum', { treasurer: 2 }],
      ['Üst düzey bağlantılarla onları masada bitiririm', { diplomat: 2 }]
    ]],
    ['Garrison Bar\'da ne içersin?', [
      ['Sek viski, tek başına köşede', { strategist: 2 }],
      ['Çift viski ve yüksek sesli kutlama', { muscle: 2 }],
      ['Kaliteli şarap, gözüm kapıda', { treasurer: 2 }],
      ['Şık bir kokteyl, derin sohbet', { diplomat: 2 }]
    ]],
    ['En büyük zayıflığın ne olabilir?', [
      ['Durmayı ve dinlenmeyi bilmemek', { strategist: 2 }],
      ['Öfkemi her zaman frenleyememek', { muscle: 2 }],
      ['Sevdiklerim için fazla yük taşımak', { treasurer: 2 }],
      ['İnsanlardan fazla idealizm beklemek', { diplomat: 2 }]
    ]],
    ['Bir sırrı ne kadar saklayabilirsin?', [
      ['Mezara kadar; kimse yüzümden okuyamaz', { strategist: 2 }],
      ['Aile sırrıysa canımı veririm', { muscle: 2, treasurer: 1 }],
      ['Kimin bilmesi gerektiğine ben karar veririm', { treasurer: 2 }],
      ['Stratejik anı bekleyip doğru yerde kullanırım', { diplomat: 2 }]
    ]],
    ['Birmingham\'dan ne istiyorsun?', [
      ['Zirve ve meşru güç', { strategist: 2 }],
      ['Ailemin dokunulmazlığı', { muscle: 2 }],
      ['Güvenlik ve saygınlık', { treasurer: 2 }],
      ['Değişim ve özgürlük', { diplomat: 2 }]
    ]]
  ]),

  _q('boys-supe', 'The Boys Evreninde Kimsin?', 'Vought kulelerinde mi yoksa yeraltı ekibinde misin?', 'series', 'tv/76479', [
    ['butcher', 'Billy Butcher', 'Tavizsiz Avcı', '🧥', '#71717a', 'skull', 'Sahte kahramanların maskesini indirmek benim işim.', 'Alaycı, inatçı ve sahtekârlığa sıfır tahammüllü. İşini bitirmek için çizgiyi aşmaktan korkmazsın.', ['İnat', 'Alaycılık', 'Cesaret']],
    ['homelander', 'Homelander', 'Kusursuz Ego', '⚡', '#dc2626', 'crown', 'Ben daha güçlüyüm, daha zekiyim; ben daha iyiyim.', 'İlgiye, hayranlığa ve mutlak kontrole alışkınsın. Kimsenin seni yönetmesine tahammül edemezsin.', ['Ego', 'Güç', 'Karizma']],
    ['starlight', 'Starlight', 'Gerçek Işık', '✨', '#eab308', 'star', 'Sistem çürükse içeriden aydınlatırsın.', 'İdealist, dürüst ve cesur. Herkes kirli oynarken bile ilkelerinden vazgeçmezsin.', ['Dürüstlük', 'İdealizm', 'Işık']],
    ['soldierboy', 'Soldier Boy', 'Eski Kuşak', '🛡️', '#65a30d', 'shield', 'Eskiden işler böyle yapılmazdı.', 'Sert, nostaljik ve doğrudan. Yeni nesil oyunlardan sıkılır, eski usul netlik ararsın.', ['Sertlik', 'Nostalji', 'Dayanıklılık']]
  ], [
    ['Süper güçlerin olsa ilk ne yapardın?', [
      ['Gücünü kötüye kullananları hizaya getirirdim', { butcher: 2 }],
      ['Dünyanın en çok konuşulan ve en güçlü ismi olurdum', { homelander: 2 }],
      ['Gerçekten ihtiyacı olan insanlara yardım ederdim', { starlight: 2 }],
      ['Keyfime bakar, yoluma çıkanı ezerdim', { soldierboy: 2 }]
    ]],
    ['Medya ve PR hakkında ne düşünüyorsun?', [
      ['Tamamı yalan ve göz boyama', { butcher: 2 }],
      ['Doğru yönetilirse en büyük silah', { homelander: 2 }],
      ['Gerçeği yaymak için kullanılabilecek bir araç', { starlight: 2 }],
      ['Umurumda değil, işime bakarım', { soldierboy: 2 }]
    ]],
    ['Bir takım çalışmasında rolün?', [
      ['Kimsenin yapmaya cesaret edemediği kirli planı kuran', { butcher: 2 }],
      ['Tek lider; geri kalanı beni izler', { homelander: 2 }],
      ['Ekibin vicdanı ve birleştirici gücü', { starlight: 2 }],
      ['Ağır top; iş büyüyünce sahneye çıkarım', { soldierboy: 2 }]
    ]],
    ['Seni en çok ne çileden çıkarır?', [
      ['İkiyüzlü ve kibirli insanlar', { butcher: 2, starlight: 1 }],
      ['Saygısızlık ve kontrolü kaybetmek', { homelander: 2 }],
      ['Adaletsizliğe sessiz kalınması', { starlight: 2 }],
      ['Zayıflık ve fazla şikayet', { soldierboy: 2 }]
    ]],
    ['Hayat felsefen?', [
      ['Sonuç her şeydir.', { butcher: 2 }],
      ['Zirvede tek kişilik yer var.', { homelander: 2 }],
      ['Doğru olanı yap, bedeli ne olursa olsun.', { starlight: 2 }],
      ['Güçlü kal, kimseye eyvallah etme.', { soldierboy: 2 }]
    ]]
  ]),

  _q('succession-roy', 'Succession\'da Hangi Roy\'sun?', 'Waystar Royco yönetim kurulunda hangi koltuk senin?', 'series', 'tv/76331', [
    ['kendall', 'Kendall Roy', 'Trajik Veliaht', '🎧', '#38bdf8', 'crown', 'Ben en büyük çocuğum — ve bu kez hazırım.', 'Hırslı, yenilikçi ama sürekli kendini kanıtlama baskısı hisseden yoğun bir ruhun var.', ['Hırs', 'Vizyon', 'Yoğunluk']],
    ['roman', 'Roman Roy', 'Alaycı Zeka', '😏', '#f97316', 'bolt', 'Ciddiyet fazla abartılıyor.', 'Keskin mizah, hızlı sezgi ve savunma mekanizması olarak espri. İnsanları sandığından iyi okursun.', ['Mizah', 'Sezgi', 'Doğaçlama']],
    ['shiv', 'Shiv Roy', 'Politik Stratejist', '♟️', '#c8a96e', 'eye', 'Masadaki en akıllı kişi olmak yetmez; en soğukkanlı olmalısın.', 'Hesapçı, zarif ve iddialı. İlişkilerde bile bir satranç oyuncusu gibi hamle yaparsın.', ['Strateji', 'Zarafet', 'Hırs']],
    ['logan', 'Logan Roy', 'Eski Kurt', '🦁', '#71717a', 'shield', 'Ciddi insanlar değilsiniz.', 'Tavizsiz, kural koyucu ve sonuç odaklı. Duygusallığa yer bırakmadan imparatorluk kurarsın.', ['Otorite', 'Sertlik', 'Kararlılık']]
  ], [
    ['Yönetim kurulu toplantısı kaosa döndü:', [
      ['Büyük bir vizyon konuşmasıyla masayı devralırım', { kendall: 2 }],
      ['Tek bir iğneleyici espriyle gerilimi kırarım', { roman: 2 }],
      ['Koridorda tek tek üyeleri ikna edip oyları toplarım', { shiv: 2 }],
      ['Masaya vurup herkesi sustururum', { logan: 2 }]
    ]],
    ['Hafta sonu kaçamağın nasıl olur?', [
      ['Lüks bir partide kulaklıkla kendi dünyamda', { kendall: 2 }],
      ['Plansız, absürt ve eğlenceli bir yolculuk', { roman: 2 }],
      ['Seçkin bir davette önemli bağlantılarla', { shiv: 2 }],
      ['Tatil mi? İşin başındayım', { logan: 2 }]
    ]],
    ['Bir rakibi nasıl saf dışı bırakırsın?', [
      ['Basın ve büyük bir hamleyle', { kendall: 2 }],
      ['Zayıf noktasını tiye alıp itibarını sarsarak', { roman: 2 }],
      ['Kendi müttefiklerini ona karşı çevirerek', { shiv: 2 }],
      ['Doğrudan satın alıp kapatarak', { logan: 2 }]
    ]],
    ['İçten içe en çok ne istersin?', [
      ['Gerçekten hak ettiğimin onaylanması', { kendall: 2 }],
      ['Kimsenin beni boğmadan sevmesi', { roman: 2 }],
      ['Kendi kurallarımla zirvede olmak', { shiv: 2 }],
      ['Kalıcı bir miras ve mutlak kontrol', { logan: 2 }]
    ]],
    ['En belirgin özelliğin?', [
      ['Büyük oynamak', { kendall: 2 }],
      ['Hızlı zeka ve ironi', { roman: 2 }],
      ['Soğukkanlı hesap', { shiv: 2 }],
      ['Kaya gibi irade', { logan: 2 }]
    ]]
  ]),

  _q('twd-survivor', 'Zombi Kıyametinde Rolün Ne?', 'Medeniyet çöktüğünde hayatta kalma grubunda kimsin?', 'series', 'tv/1402', [
    ['leader', 'Grup Lideri', 'Kriz Komutanı', '🧭', '#d4b06a', 'crown', 'Zor kararları kimse almak istemez; ben alırım.', 'Sorumluluk alan, ekibi bir arada tutan ve kriz anında soğukkanlı kalan doğal bir lidersin.', ['Liderlik', 'Sorumluluk', 'Cesaret']],
    ['scout', 'İzci & Avcı', 'Sessiz Takipçi', '🏹', '#65a30d', 'compass', 'Sessiz yürüyen uzun yaşar.', 'Pratik, doğaya hakim ve az konuşan bir hayatta kalma uzmanısın.', ['Sezgi', 'Pratiklik', 'Bağımsızlık']],
    ['medic', 'Stratejist & Şifacı', 'Akıl & Umut', '🩺', '#38bdf8', 'star', 'Sadece hayatta kalmak yetmez; insan kalmalıyız.', 'Bilgili, sakin ve grubun uzun vadeli geleceğini düşünen kişisin.', ['Bilgi', 'Empati', 'Sabır']],
    ['lonewolf', 'Yalnız Kurt', 'Kendi Kuralın', '🗡️', '#ef4444', 'skull', 'Kalabalık gürültü demektir; gürültü ölüm.', 'Kimseye bağımlı olmadan ayakta kalabilen, hızlı ve sert bir hayatta kalansın.', ['Hız', 'Dayanıklılık', 'Özgürlük']]
  ], [
    ['Salgının ilk günü ilk nereye gidersin?', [
      ['Yakınlarımı toplayıp güvenli bir üs kurmaya', { leader: 2 }],
      ['Şehir dışına, ormana ve açık araziye', { scout: 2, lonewolf: 1 }],
      ['Eczane ve malzeme deposuna planlı bir baskına', { medic: 2 }],
      ['Tek başıma en az bilinen kaçış rotasına', { lonewolf: 2 }]
    ]],
    ['Bilinmeyen bir grup kampınıza yaklaştı:', [
      ['Öne çıkıp şartları koyarak konuşurum', { leader: 2 }],
      ['Yüksekten dürbünle çevrelerini ve tuzakları kontrol ederim', { scout: 2 }],
      ['Barışçıl takas ve işbirliği ihtimalini yoklarım', { medic: 2 }],
      ['Güvenmem; ilk hamleye hazır beklerim', { lonewolf: 2 }]
    ]],
    ['Çantanda mutlaka ne bulunur?', [
      ['Harita, telsiz ve güvenilir bir silah', { leader: 2 }],
      ['Bıçak, halat ve sessiz bir yay', { scout: 2 }],
      ['İlk yardım kiti ve su arıtıcı', { medic: 2 }],
      ['Hafif ekipman, sadece hareket özgürlüğü', { lonewolf: 2 }]
    ]],
    ['Grupta biri panik yaptı:', [
      ['Net bir sesle ona görev verip odaklanmasını sağlarım', { leader: 2 }],
      ['Ortamı güvene alır, tehlikeyi uzaklaştırırım', { scout: 2 }],
      ['Sakinleştirip nefes almasını sağlarım', { medic: 2 }],
      ['Panik herkesi yakar; mesafemi korurum', { lonewolf: 2 }]
    ]],
    ['Yeni dünyada en önemli kural?', [
      ['Birlikte durmak', { leader: 2 }],
      ['Dikkatli ve sessiz olmak', { scout: 2 }],
      ['İnsanlığımızı korumak', { medic: 2 }],
      ['Kimseye körü körüne güvenmemek', { lonewolf: 2 }]
    ]]
  ]),

  _q('stranger-role', 'Hawkins Ekibinde Kimsin?', 'Ters Dünya açıldığında bisikletine atlayıp hangi rolü alırsın?', 'series', 'tv/66732', [
    ['brain', 'Stratejist (Mike/Dustin)', 'Telsiz Beyni', '📻', '#38bdf8', 'star', 'Her gizemin bir kuralı ve zayıf noktası vardır.', 'Meraklı, planlı ve ekibi bir araya toplayan zekisin. Bilim, oyun ve teoriler senin alanın.', ['Zeka', 'Plan', 'Sadakat']],
    ['protector', 'Koruyucu (Steve/Hopper)', 'Ön Saf', '🏏', '#f59e0b', 'shield', 'Çocuklar arkamda dursun, gerisi bende.', 'Sert görünümlü ama kocaman kalpli. Tehlike anında hiç düşünmeden öne atılırsın.', ['Cesaret', 'Koruyuculuk', 'Mertlik']],
    ['psychic', 'Özel Yetenek (Eleven)', 'Sessiz Güç', '⚡', '#ef4444', 'bolt', 'Arkadaşlar yalan söylemez.', 'Az konuşursun ama içinde devasa bir güç ve sadakat taşır, gerektiğinde dağı yerinden oynatırsın.', ['Güç', 'İçtenlik', 'Direnç']],
    ['investigator', 'Araştırmacı (Nancy/Robin)', 'İz Sürücü', '🔎', '#a855f7', 'eye', 'Herkes unuttu ama ben dosyayı kapatmadım.', 'Detaycı, inatçı ve korkusuz bir araştırmacısın. Gerçeği çıkarana kadar uyku yok.', ['Detay', 'İnat', 'Gözlem']]
  ], [
    ['Kasabada elektrikler garip biçimde kesildi:', [
      ['Telsizden ekibi toplayıp harita çıkarırım', { brain: 2 }],
      ['El feneri ve sopayı alıp dışarıyı kontrol ederim', { protector: 2 }],
      ['Havadaki garip enerjiyi hissederim', { psychic: 2 }],
      ['Eski gazete arşivlerini ve benzer olayları tararım', { investigator: 2 }]
    ]],
    ['80\'ler akşamında ideal aktiviten?', [
      ['Bodrumda saatlerce FRP / masa oyunu', { brain: 2 }],
      ['Arabayla müzik açıp gezmek', { protector: 2 }],
      ['Sessizce sevdiğim atıştırmalıkla film izlemek', { psychic: 2 }],
      ['Gece yarısı gizli bir ipucunun peşine düşmek', { investigator: 2 }]
    ]],
    ['Bir yaratıkla karşılaştın. İlk tepkin?', [
      ['Zayıf noktasını hemen ekibe bağırırım', { brain: 2 }],
      ['Dikkati üstüme çekip herkesi kaçırırım', { protector: 2 }],
      ['Tüm gücümü toplayıp doğrudan yüzleşirim', { psychic: 2 }],
      ['Nişan alıp soğukkanlılıkla ateş ederim', { investigator: 2 }]
    ]],
    ['Dostluk senin için ne demek?', [
      ['Aynı ekibin parçası olmak', { brain: 2 }],
      ['Ne olursa olsun arkasını kollamak', { protector: 2 }],
      ['Hayattaki en gerçek bağ', { psychic: 2 }],
      ['Zor zamanda omuz omuza mücadele', { investigator: 2 }]
    ]],
    ['En güçlü silahın?', [
      ['Bilgi ve yaratıcılık', { brain: 2 }],
      ['Cesaret ve refleks', { protector: 2 }],
      ['İrade gücü', { psychic: 2 }],
      ['Keskin gözlem', { investigator: 2 }]
    ]]
  ]),

  _q('sherlock-mind', 'Dedektif Arketipin Hangisi?', 'Kusursuz bir cinayeti hangi efsanevi zihin gibi çözersin?', 'series', 'tv/19885', [
    ['sherlock', 'Sherlock Holmes', 'Zihin Sarayı', '🎻', '#38bdf8', 'eye', 'İmkansızı elediğinde, geriye kalan ne kadar tuhaf olsa da gerçektir.', 'Hızlı, detay takıntılı ve bazen mesafeli. İnsanların atladığı küçük izlerden bütün hikâyeyi çıkarırsın.', ['Analiz', 'Hız', 'Detay']],
    ['rust', 'Rust Cohle', 'Karanlık Filozof', '🚬', '#71717a', 'moon', 'Zaman düz bir çemberdir.', 'Derin, melankolik ve tavizsiz bir gerçeklik arayıcısısın. Sahte maskeleri saniyeler içinde görürsün.', ['Derinlik', 'Sabır', 'Gerçekçilik']],
    ['blanc', 'Benoit Blanc', 'Zarif Kapan', '🕵️', '#d4b06a', 'compass', 'İnsanlar en çok rahat hissettiklerinde gerçeği söyler.', 'Nazik, esprili ve gözlemci. Karşındakini konuşturup kendi tuzağına düşürmekte ustasın.', ['Nezaket', 'Zeka', 'Mizah']],
    ['poirot', 'Hercule Poirot', 'Küçük Gri Hücreler', '🎩', '#eab308', 'star', 'Düzen ve metot her sırrı çözer.', 'Titiz, psikolojiye hakim ve estetik düşkünü. Olay yerinden çok insan doğasını okursun.', ['Psikoloji', 'Düzen', 'Metot']]
  ], [
    ['Bir olay yerine girdiğinde ilk neye bakarsın?', [
      ['Ayakkabı izleri, saat ve fiziksel tutarsızlıklara', { sherlock: 2 }],
      ['Odanın atmosferine ve karanlık örüntülere', { rust: 2 }],
      ['Şüphelilerin yüz ifadelerine ve ilişkilerine', { blanc: 2 }],
      ['Simetrisi bozulmuş tek bir küçük nesneye', { poirot: 2 }]
    ]],
    ['Sorguda tarzın nedir?', [
      ['Hızlı sorularla şaşırtıp açığını yakalamak', { sherlock: 2 }],
      ['Uzun sessizliklerle karşındakini çözmek', { rust: 2 }],
      ['Sıcak ve sohbet havasında konuşturmak', { blanc: 2 }],
      ['Her detayı nazikçe sıralayıp köşeye sıkıştırmak', { poirot: 2 }]
    ]],
    ['Çözemediğin bir vaka seni nasıl etkiler?', [
      ['Uyuyamam, odamda duvarları notlarla kaplarım', { sherlock: 2 }],
      ['Yıllar sürse de peşini asla bırakmam', { rust: 2 }],
      ['Bir adım geri çekilip bütün resmi yeniden kurarım', { blanc: 2 }],
      ['Koltukta gözlerimi kapatıp zihnimde düzenlerim', { poirot: 2 }]
    ]],
    ['Sana en çok ne keyif verir?', [
      ['Zorlu bir zeka bulmacası', { sherlock: 2 }],
      ['Ham ve filtresiz hakikat', { rust: 2 }],
      ['İyi kurgulanmış bir oyun ve sohbet', { blanc: 2 }],
      ['Kusursuz bir final açıklaması', { poirot: 2 }]
    ]],
    ['Ortağın nasıl biri olmalı?', [
      ['Beni yere basan sadık bir dost', { sherlock: 2 }],
      ['Gerektiğinde benimle çatışabilen gerçekçi biri', { rust: 2 }],
      ['Doğal ve dürüst biri', { blanc: 2 }],
      ['Bana hayranlıkla not tutan kibar biri', { poirot: 2 }]
    ]]
  ]),

  /* ===================== 4. ANİME & MANGA (7) ===================== */
  _q('aot-regiment', 'Attack on Titan\'da Hangi Birliktesin?', 'Duvarların ötesine mi bakarsın yoksa şehri mi korursun?', 'anime', 'tv/1429', [
    ['scout', 'Keşif Birliği', 'Özgürlüğün Kanatları', '🪽', '#16a34a', 'compass', 'Kalbini ada! Duvarların ötesinde gerçek dünya var.', 'Meraklı, cesur ve özgürlüğe aşık. Konfor alanında kalmaktansa bilinmeyene uçmayı seçersin.', ['Özgürlük', 'Cesaret', 'Merak']],
    ['garrison', 'Garnizon', 'Duvarların Kalkanı', '🌹', '#dc2626', 'shield', 'Evimizi ve insanlarımızı korumak her şeyden önce gelir.', 'Pratik, koruyucu ve topluluğa bağlı. Hayallerden çok somut güvenliğe odaklanırsın.', ['Koruyuculuk', 'Pratiklik', 'Sadakat']],
    ['mp', 'Askeri Polis', 'İç Çember', '🦄', '#d4b06a', 'crown', 'Akıllı olan, hayatta kalmayı ve zirveyi seçer.', 'Konforu, statüyü ve stratejik pozisyonları önemsersin. Risk almadan kazanmayı bilirsin.', ['Strateji', 'Konfor', 'Prestij']],
    ['warrior', 'Marley Savaşçısı', 'Ağır Görev', '⚡', '#71717a', 'bolt', 'İki dünya arasında sıkışsan da görevini tamamlarsın.', 'Karmaşık, yüksek iradeli ve ağır sorumluluklar altında ezilmeyen bir karaktersin.', ['İrade', 'Dayanıklılık', 'Derinlik']]
  ], [
    ['Duvarların arkasında ne olduğuna dair hissin?', [
      ['Ne pahasına olursa olsun kendi gözümle görmeliyim', { scout: 2 }],
      ['Önemli olan içeri girmemeleri', { garrison: 2 }],
      ['Merak insanı öldürür; güvenli tarafta kalmak akıllıca', { mp: 2 }],
      ['Gerçek düşündüğümüzden çok daha karmaşık', { warrior: 2 }]
    ]],
    ['Bir görevde risk seviyesi çok yüksek:', [
      ['Gerekirse en önde ben giderim', { scout: 2 }],
      ['Savunma hattını sağlamlaştırır, kaybı azaltırım', { garrison: 2 }],
      ['Bu görevi neden benim yaptığımı sorgularım', { mp: 2 }],
      ['Duyguyu kapatır, hedefe kilitlenirim', { warrior: 2 }]
    ]],
    ['Senin için özgürlük ne demek?', [
      ['Sınırların dışına çıkabilmek', { scout: 2 }],
      ['Sevdiklerinin güvende olması', { garrison: 2 }],
      ['Kendi rahat yaşamını kurabilmek', { mp: 2 }],
      ['Geçmişin yükünden kurtulmak', { warrior: 2 }]
    ]],
    ['Bir liderde en çok neye saygı duyarsın?', [
      ['Büyük vizyon ve korkusuzluk', { scout: 2 }],
      ['Soğukkanlılık ve deneyim', { garrison: 2 }],
      ['Politik zeka ve güç', { mp: 2 }],
      ['Görev bilinci', { warrior: 2 }]
    ]],
    ['Zor bir gerçekle yüzleştiğinde?', [
      ['Daha da bilenir, ileri giderim', { scout: 2 }],
      ['İnsanlarımı bu gerçeğe hazırlarım', { garrison: 2 }],
      ['Yeni düzende yerimi garantiye alırım', { mp: 2 }],
      ['Sessizce kendi yolumu yeniden hesaplarım', { warrior: 2 }]
    ]]
  ]),

  _q('naruto-village', 'Naruto\'da Hangi Köydensin?', 'Alın bandında hangi sembolü taşırdın?', 'anime', 'tv/46260', [
    ['konoha', 'Konoha', 'Ateşin İradesi', '🍃', '#22c55e', 'flame', 'Yaprakların dans ettiği yerde ateş hiç sönmez.', 'Dostluk, dayanışma ve asla pes etmemek senin temel gücün. Ekibin için her şeyi göze alırsın.', ['Dayanışma', 'Umut', 'İrade']],
    ['suna', 'Suna', 'Kumun Sessizliği', '⏳', '#eab308', 'shield', 'Çöl serttir; ama ayakta kalan kırılmaz.', 'Mesafeli, dayanıklı ve kendini zamanla açan birisin. Güvenini kazanan ömürlük dost kazanır.', ['Dayanıklılık', 'Sükunet', 'Koruyuculuk']],
    ['kiri', 'Kiri', 'Sislerin Kılıcı', '🌊', '#38bdf8', 'sword', 'Sis dağıldığında kazanan çoktan belli olmuştur.', 'Soğukkanlı, gizemli ve keskin. Duygularını saklar, sessizce sonuç alırsın.', ['Gizlilik', 'Keskinlik', 'Disiplin']],
    ['akatsuki', 'Akatsuki', 'Kızıl Bulut', '☁️', '#dc2626', 'moon', 'Gerçek barış, eski düzen yıkılmadan gelmez.', 'Sıra dışı, bağımsız ve sisteme meydan okuyan karizmatik bir aykırısın.', ['Bağımsızlık', 'Karizma', 'Güç']]
  ], [
    ['Bir ninja olarak en güçlü yanın ne olurdu?', [
      ['Takım uyumu ve yüksek enerji', { konoha: 2 }],
      ['Aşılmaz savunma ve sabır', { suna: 2 }],
      ['Sessiz suikast ve su/sis teknikleri', { kiri: 2 }],
      ['Yasak ve benzersiz tekniğim', { akatsuki: 2 }]
    ]],
    ['Bir görevi tamamlamak mı, arkadaşını kurtarmak mı?', [
      ['Kuralları çiğneyen kötüdür ama arkadaşını satan daha kötüdür', { konoha: 2 }],
      ['İkisini de koruyacak sağlam bir savunma kurarım', { suna: 2 }],
      ['Görev başarısız olursa herkes kaybeder', { kiri: 2 }],
      ['Kendi hedefim her görevin üstündedir', { akatsuki: 2 }]
    ]],
    ['Hangi iklimde kendini iyi hissedersin?', [
      ['Ormanlık ve güneşli', { konoha: 2 }],
      ['Sıcak, sakin ve geniş ufuklu', { suna: 2 }],
      ['Yağmurlu ve sisli', { kiri: 2 }],
      ['Fırtınalı alacakaranlık', { akatsuki: 2 }]
    ]],
    ['Rakiplerin seni nasıl bilir?', [
      ['Asla pes etmeyen', { konoha: 2 }],
      ['Kolay aşılamayan', { suna: 2 }],
      ['Nereden geleceği belirsiz', { kiri: 2 }],
      ['Korku ve hayranlık uyandıran', { akatsuki: 2 }]
    ]],
    ['Senin için güç ne için var?', [
      ['Sevdiklerimi korumak', { konoha: 2, suna: 1 }],
      ['Köyümü ve düzeni ayakta tutmak', { suna: 2 }],
      ['Üstünlük ve ustalık', { kiri: 2 }],
      ['Dünyayı kendi vizyonuma göre değiştirmek', { akatsuki: 2 }]
    ]]
  ]),

  _q('onepiece-role', 'One Piece Tayfasında Görevin Ne?', 'Grand Line sularında gemide hangi görev senin?', 'anime', 'tv/37854', [
    ['captain', 'Kaptan', 'Özgürlük Avcısı', '🏴‍☠️', '#ef4444', 'crown', 'En özgür kişi, denizlerin kralıdır!', 'Coşkulu, korkusuz ve insanları etrafında toplayan bir çekim gücün var.', ['Özgürlük', 'Cesaret', 'Karizma']],
    ['swordsman', 'Kılıç Ustası', 'Sağ Kol', '⚔️', '#22c55e', 'sword', 'Hiçbir şey olmadı.', 'Sadık, disiplinli ve kendi sınırlarını her gün zorlayan sessiz bir savaşçısın.', ['Disiplin', 'Sadakat', 'Direnç']],
    ['navigator', 'Rotacı', 'Fırtına Okuyucu', '🧭', '#f59e0b', 'compass', 'Ben olmasam bu gemi ilk adada batar!', 'Akıllı, pragmatik ve kaosu düzene sokan kişisin. Geminin gerçek aklı sensin.', ['Zeka', 'Pratiklik', 'Öngörü']],
    ['archaeologist', 'Arkeolog', 'Tarih Avcısı', '📜', '#a855f7', 'eye', 'Unutulan tarih, geleceğin anahtarıdır.', 'Sakin, zarif, gizemli ve derin bilgiye aç bir ruhun var.', ['Bilgelik', 'Sükunet', 'Merak']]
  ], [
    ['Ufukta bilinmeyen bir ada göründü!', [
      ['Hemen karaya atlayıp maceraya koşarım', { captain: 2 }],
      ['Güvertede antrenmanımı bitirir, tehlikeye hazır inerim', { swordsman: 2 }],
      ['Önce hava durumunu, akıntıyı ve haritayı kontrol ederim', { navigator: 2 }],
      ['Adanın eski kalıntılarını ve efsanelerini merak ederim', { archaeologist: 2 }]
    ]],
    ['Tayfada büyük bir kavga çıktı:', [
      ['İkisini de sarsıp büyük hedefimizi hatırlatırım', { captain: 2 }],
      ['Disiplin bozulursa sertçe araya girerim', { swordsman: 2 }],
      ['İkisini de susturup mantıklı çözümü koyarım', { navigator: 2 }],
      ['Sakin bir gülümsemeyle kenardan gözlemlerim', { archaeologist: 2 }]
    ]],
    ['Denizde en çok neye değer verirsin?', [
      ['Hayaller ve macera', { captain: 2 }],
      ['Onur ve ustalık', { swordsman: 2 }],
      ['Hazine ve kusursuz rota', { navigator: 2 }],
      ['Kayıp sırlar ve bilgi', { archaeologist: 2 }]
    ]],
    ['Boş bir günde gemide seni nerede buluruz?', [
      ['Baş tarafta bağırıp şaka yaparken', { captain: 2 }],
      ['Gölgelikte uyuklarken ya da ağırlık çalışırken', { swordsman: 2 }],
      ['Harita odasında hesap yaparken', { navigator: 2 }],
      ['Kahve eşliğinde kalın bir kitap okurken', { archaeologist: 2 }]
    ]],
    ['Bir denizci filosu yolu kesti:', [
      ['Gülümseyip tam yol ileri derim', { captain: 2 }],
      ['En güçlü rakiplerini bana bırakmalarını söylerim', { swordsman: 2 }],
      ['Rüzgarı kullanıp akıllıca manevrayla sıyrılırım', { navigator: 2 }],
      ['Zayıf noktalarını ve geçmişlerini analiz ederim', { archaeologist: 2 }]
    ]]
  ]),

  _q('jjk-grade', 'Jujutsu Kaisen\'de Hangi Büyücüsün?', 'Lanetli enerjin hangi seviyede ve tarzda şekillenir?', 'anime', 'tv/95479', [
    ['special', 'Özel Sınıf', 'Sınırsız Güç', '♾️', '#38bdf8', 'star', 'Göklerde ve yerde, tek başına onurlu olan benim.', 'Özgüvenli, rahat ve kuralları baştan yazan bir yeteneğin var. Baskı altında bile gülümsersin.', ['Özgüven', 'Yetenek', 'Rahatlık']],
    ['grade1', '1. Sınıf Usta', 'Profesyonel', '👔', '#d4b06a', 'shield', 'Mesai bittiğinde iş biter; ama mesai içinde hata olmaz.', 'Disiplinli, olgun ve güvenilir. Gösterişsiz ama herkesin sırtını dayadığı gerçek profesyonelsin.', ['Disiplin', 'Olgunluk', 'Denge']],
    ['heavenly', 'Göksel Kısıtlı', 'Saf Fiziksel Güç', '🗡️', '#ef4444', 'sword', 'Büyüye ihtiyacım yok; hızım ve iradem yeter.', 'Kısıtlamaları avantaja çeviren, sert ve durdurulamaz bir savaşçısın.', ['Direnç', 'Hız', 'Bağımsızlık']],
    ['curse', 'Lanet Kullanıcısı', 'Karanlık Vizyon', '🌑', '#a855f7', 'moon', 'Eski düzenin bekçisi olmak yerine yenisini kurarım.', 'Karanlık karizma, felsefi derinlik ve kendi bildiğinden şaşmayan bir iraden var.', ['Karizma', 'Gizem', 'İrade']]
  ], [
    ['Alan Genişletme açsan nasıl bir yer olurdu?', [
      ['Sonsuz uzay ve mutlak kontrol', { special: 2 }],
      ['Keskin kuralları olan düzenli bir arena', { grade1: 2 }],
      ['Alan açmam; rakibin alanını dışarıdan parçalarım', { heavenly: 2 }],
      ['Karanlık, hipnotik ve gizemli bir tapınak', { curse: 2 }]
    ]],
    ['Üst yönetim saçma bir emir verdi:', [
      ['Gülüp görmezden gelirim', { special: 2 }],
      ['İtirazımı net söyler ama sahadakileri korurum', { grade1: 2 }],
      ['Beni bağlamaz; kendi işime bakarım', { heavenly: 2 }],
      ['Yönetimin kendisini değiştirmeyi planlarım', { curse: 2 }]
    ]],
    ['Zor bir rakiple karşılaştığında?', [
      ['Eğlenmeye başlarım', { special: 2 }],
      ['Sakin kalıp zamanlamamı hesaplarım', { grade1: 2 }],
      ['Saf tempo ve fiziksel baskıyla nefes aldırmam', { heavenly: 2 }],
      ['Psikolojik üstünlük kurup zayıflığını kullanırım', { curse: 2 }]
    ]],
    ['Günlük hayatta nasılsın?', [
      ['Enerjik, esprili ve tahmin edilemez', { special: 2 }],
      ['Planlı, sakin ve kaliteli rutinlere bağlı', { grade1: 2 }],
      ['Az konuşan, doğrudan ve özgür', { heavenly: 2 }],
      ['Düşünceli, mesafeli ve gözlemci', { curse: 2 }]
    ]],
    ['Sence gerçek güç nedir?', [
      ['Sınırların ötesinde olmak', { special: 2 }],
      ['Sorumluluk taşıyabilmek', { grade1: 2 }],
      ['Hiçbir şeye muhtaç olmamak', { heavenly: 2 }],
      ['Kendi ideallerini gerçekleştirmek', { curse: 2 }]
    ]]
  ]),

  _q('jojo-stand', 'JoJo\'da Stand Türün Ne?', 'Ruhunun yansıması hangi Stand gücüne dönüşür?', 'anime', 'tv/45790', [
    ['power', 'Yakın Menzil Güç', 'Star Platinum Tipi', '⭐', '#38bdf8', 'bolt', 'Bazen en karmaşık planı tek bir kesin darbe çözer.', 'Doğrudan, koruyucu ve refleksleri keskin. Lafı dolandırmadan sonuca gidersin.', ['Hız', 'Netlik', 'Cesaret']],
    ['time', 'Zaman Manipülasyonu', 'Kaderin Efendisi', '⏳', '#eab308', 'crown', 'Zamanı kontrol eden, sonucu çoktan yazmıştır.', 'Kontrol tutkunu, hırslı ve her saniyeyi hesaplayan karizmatik bir zihnin var.', ['Kontrol', 'Strateji', 'Karizma']],
    ['auto', 'Otomatik Takip', 'Durdurulamaz İz', '🎯', '#ef4444', 'eye', 'Hedef belirlendiyse kaçış sadece zamana yayılır.', 'Sabırlı, inatçı ve odaklandığı şeyden asla vazgeçmeyen bir yapın var.', ['Sabır', 'Odak', 'İnat']],
    ['illusion', 'Akıl & İllüzyon', 'Kurnaz Oyun', '🎭', '#a855f7', 'star', 'Rakibin kendi zihninde kaybettiğinde savaş bitmiştir.', 'Yaratıcı, şaşırtıcı ve kaba kuvvet yerine zeka oyunlarını seven bir sanatçısın.', ['Yaratıcılık', 'Kurnazlık', 'Zeka']]
  ], [
    ['Bir çatışmada avantajı nasıl alırsın?', [
      ['Hızla yaklaşıp rakibe düşünme payı bırakmadan', { power: 2 }],
      ['Kritik saniyeyi dondurup oyunu tek hamlede çevirerek', { time: 2 }],
      ['Uzaktan güvenli kalıp sabırla yıpratarak', { auto: 2 }],
      ['Rakibin algısını şaşırtıp kendi hatasını bekleterek', { illusion: 2 }]
    ]],
    ['Stand\'inin adı hangi müzik türünden gelirdi?', [
      ['Klasik Rock', { power: 2 }],
      ['Senfonik / Heavy Metal', { time: 2 }],
      ['Dark Synth / Post-Punk', { auto: 2 }],
      ['Psychedelic / Caz', { illusion: 2 }]
    ]],
    ['En güçlü zihinsel özelliğin?', [
      ['Anlık refleks ve soğukkanlılık', { power: 2 }],
      ['Büyük resmi ve zamanlamayı yönetmek', { time: 2 }],
      ['Sarsılmaz ısrar', { auto: 2 }],
      ['Beklenmedik fikirler üretmek', { illusion: 2 }]
    ]],
    ['Biri seni hafife aldığında?', [
      ['Sadece "Yare yare..." der geçerim', { power: 2 }],
      ['Ona gerçek seviyemi hatırlatırım', { time: 2 }],
      ['Sessizce sırasının gelmesini beklerim', { auto: 2 }],
      ['Kendi tuzağına düşmesini gülerek izlerim', { illusion: 2 }]
    ]],
    ['Kader hakkında ne düşünürsün?', [
      ['İradenle kırabilirsin', { power: 2 }],
      ['Benim lehime işler', { time: 2 }],
      ['Kaçınılmazdır', { auto: 2 }],
      ['Bakış açına göre değişir', { illusion: 2 }]
    ]]
  ]),

  _q('deathnote-side', 'Death Note\'da Hangi Taraftasın?', 'O siyah defter ayaklarının dibine düşse ne yapardın?', 'anime', 'tv/13916', [
    ['kira', 'Kira (Light)', 'Yeni Dünyanın Mimarı', '📓', '#dc2626', 'crown', 'Bu dünya çürümüş; birinin temizlemesi gerekiyor.', 'Yüksek idealler, keskin zeka ve kendi adalet anlayışına mutlak inanç.', ['Zeka', 'Hırs', 'İrade']],
    ['l', 'L (Dedektif)', 'Saf Akıl', '🍰', '#38bdf8', 'eye', 'Adalet değil, hakikatin çözülmesi beni harekete geçirir.', 'Tuhaf alışkanlıkları olan, obsesif derecede zeki ve oyunu sonuna kadar oynayan bir dahisin.', ['Analiz', 'Odak', 'Özgünlük']],
    ['near', 'Near', 'Soğuk Satranç', '🎲', '#94a3b8', 'star', 'Duygular hataya yol açar; sadece kanıtlar konuşur.', 'Sakin, mesafeli ve duygusal tuzaklara hiç düşmeden sonuca ulaşan bir stratejistsin.', ['Soğukkanlılık', 'Mantık', 'Sabır']],
    ['ryuk', 'Ryuk', 'Kaos İzleyicisi', '🍎', '#eab308', 'skull', 'İnsanlar gerçekten çok ilginç!', 'Taraf tutmaktan çok olayların nereye gideceğini keyifle izleyen özgür ve alaycı bir ruhun var.', ['Mizah', 'Özgürlük', 'Merak']]
  ], [
    ['Defteri buldun ve kurallarının gerçek olduğunu anladın:', [
      ['Dünyayı kendi adalet anlayışımla yeniden şekillendiririm', { kira: 2 }],
      ['Defteri imha eder ya da kimin bıraktığını araştırırım', { l: 2, near: 1 }],
      ['Kullanmam ama nasıl işlediğini bilimsel olarak test ederim', { near: 2 }],
      ['İnsanların bunun için birbirini nasıl yediğini izlemek isterim', { ryuk: 2 }]
    ]],
    ['Bir zeka savaşında seni ne yener?', [
      ['Kendi egom ve sabırsızlığım', { kira: 2 }],
      ['Beklenmedik kuralların oyuna girmesi', { l: 2 }],
      ['Mantık dışı, tamamen rastgele hamleler', { near: 2 }],
      ['Sıkılmak', { ryuk: 2 }]
    ]],
    ['Çalışırken ortamın nasıldır?', [
      ['Kusursuz düzenli bir masa ve tam sessizlik', { kira: 2 }],
      ['Dağınık ekranlar, garip oturuş ve tatlı atıştırmalık', { l: 2 }],
      ['Yapbozlar, zarlar ve soğuk sakinlik', { near: 2 }],
      ['Ben çalışmam, izlerim', { ryuk: 2 }]
    ]],
    ['Adalet senin için nedir?', [
      ['Sonuç getiren sert düzen', { kira: 2 }],
      ['Kanıtla ispatlanan gerçek', { l: 2, near: 2 }],
      ['İnsanların kendine anlattığı bir hikâye', { ryuk: 2 }],
      ['Duygusuz ve objektif hukuk', { near: 2 }]
    ]],
    ['En çok neyden sıkılırsın?', [
      ['Sıradanlıktan', { kira: 2, ryuk: 1 }],
      ['Kolay bulmacalardan', { l: 2 }],
      ['Gereksiz dramalardan', { near: 2 }],
      ['Durgunluktan', { ryuk: 2 }]
    ]]
  ]),

  _q('berserk-path', 'Berserk Evreninde Yolun Ne?', 'Tutulmanın gölgesinde hangi iradeyle yürürsün?', 'anime', 'tv/42990', [
    ['guts', 'Kara Kılıç Ustası', 'Kırılmaz İrade', '🗡️', '#71717a', 'sword', 'Kader yazılmış olabilir; ama ben hâlâ ayaktayım.', 'Ağır yaralar alsan da diz çökmeyen, koruduğu insanlar için cehenneme yürüyen bir savaşçısın.', ['Direnç', 'İrade', 'Sadakat']],
    ['hawk', 'Şahin Takımı', 'Büyük Rüya', '🦅', '#e4e4e7', 'crown', 'Kendi krallığımı kurana kadar durmayacağım.', 'Büyük hedeflerin, yüksek karizman ve insanları peşinden sürükleyen bir vizyonun var.', ['Vizyon', 'Karizma', 'Hırs']],
    ['mage', 'Astral Büyücü', 'Bilge Koruyucu', '🔮', '#38bdf8', 'star', 'Karanlığı sadece kılıç değil, bilgi de dağıtır.', 'Duyarlı, öğrenmeye aç ve ekibin zihinsel dengesini koruyan rehbersin.', ['Bilgi', 'Empati', 'Denge']],
    ['wanderer', 'Gezgin Şövalye', 'Kadim Gözlemci', '💀', '#d4b06a', 'moon', 'Nedensellik akıntısında sadece küçük çatlaklar her şeyi değiştirir.', 'Gizemli, mesafeli ve tam kritik anda ortaya çıkıp dengeyi değiştiren bilge bir gölgesin.', ['Gizem', 'Zamanlama', 'Bilgelik']]
  ], [
    ['Hayatındaki en büyük fırtınada seni ne ayakta tutar?', [
      ['Öfkem, inadım ve sevdiklerimi koruma yemini', { guts: 2 }],
      ['Ulaşmak istediğim büyük hedef', { hawk: 2 }],
      ['Anlam arayışı ve içsel sükunet', { mage: 2 }],
      ['Olaylara zamandan bağımsız bakabilmek', { wanderer: 2 }]
    ]],
    ['Kader kavramına nasıl bakarsın?', [
      ['Kaderle kavga ederim, boyun eğmem', { guts: 2 }],
      ['Kaderimin zirve olduğuna inanırım', { hawk: 2 }],
      ['Doğanın dengesini anlamaya çalışırım', { mage: 2 }],
      ['Büyük akışı izler, doğru kırılma anını beklerim', { wanderer: 2 }]
    ]],
    ['Bir grupta rolün nedir?', [
      ['En ağır yükü sırtlayan ön saf', { guts: 2 }],
      ['Yönü ve hayali belirleyen lider', { hawk: 2 }],
      ['Göremediklerini gösteren akıl', { mage: 2 }],
      ['Gerektiğinde belirip yol gösteren yalnız kurt', { wanderer: 2 }]
    ]],
    ['Seni en çok ne etkiler?', [
      ['İhanete rağmen devam eden sadakat', { guts: 2 }],
      ['İmkansız bir hayalin peşinden gitmek', { hawk: 2 }],
      ['Dünyanın gizli katmanlarını keşfetmek', { mage: 2 }],
      ['Sessiz bir zafer', { wanderer: 2 }]
    ]],
    ['Gece kamp ateşinde ne yaparsın?', [
      ['Kılıcımı biler, nöbet tutarım', { guts: 2 }],
      ['Yarınki stratejiyi çizerim', { hawk: 2 }],
      ['Yıldızları ve eski metinleri incelerim', { mage: 2 }],
      ['Ateşe bile yaklaşmadan uzaktan gözetlerim', { wanderer: 2 }]
    ]]
  ]),

  /* ===================== 5. SİNEMA, SÜPER KAHRAMAN & OYUN (6) ===================== */
  _q('marvel-hero', 'Hangi Marvel Arketipisin?', 'New York göklerinde hangi kahraman senin ruhunu taşır?', 'cinema', 'movie/299534', [
    ['ironman', 'Iron Man', 'Dahi Mimar', '🦾', '#ef4444', 'bolt', 'Sorun varsa, çözümünü bu gece tasarlarım.', 'Zeki, esprili, hızlı ve biraz sabırsız. Kendi çözümlerini kendin inşa edersin.', ['Zeka', 'Yaratıcılık', 'Özgüven']],
    ['spiderman', 'Spider-Man', 'Büyük Sorumluluk', '🕸️', '#3b82f6', 'star', 'Büyük güç, büyük sorumluluk getirir.', 'Samimi, vicdanlı, esprili ve kendi dertlerine rağmen başkalarına koşan bir kalbin var.', ['Vicdan', 'Mizah', 'Samimiyet']],
    ['strange', 'Doctor Strange', 'Zaman Bekçisi', '🔮', '#d4b06a', 'eye', '14 milyon ihtimal gördüm; tek doğru yol bu.', 'Analitik, vizyoner ve zor kararları soğukkanlılıkla verebilen bir stratejistsin.', ['Öngörü', 'Bilgi', 'Kontrol']],
    ['wolverine', 'Wolverine', 'Yalnız Pençe', '🐺', '#eab308', 'sword', 'Beni rahat bırakın — ama dostuma dokunmayın.', 'Sert kabuklu, dürüst, sabırsız ama sevdiklerine karşı ölümüne koruyucu.', ['Direnç', 'Mertlik', 'Koruyuculuk']]
  ], [
    ['Şehirde dev bir tehdit belirdi. İlk refleksin?', [
      ['Özel bir sistem/plan kurup doğrudan merkeze uçarım', { ironman: 2 }],
      ['Önce sokaktaki sivillerin güvende olduğundan emin olurum', { spiderman: 2 }],
      ['Tüm olasılıkları hesaplayıp en az hasarlı hamleyi seçerim', { strange: 2 }],
      ['Lafı uzatmadan doğrudan tehdidin üstüne yürürüm', { wolverine: 2 }]
    ]],
    ['Takım toplantılarında nasılsın?', [
      ['Esprili laf sokar, kendi fikrimi kabul ettiririm', { ironman: 2 }],
      ['Herkesi motive eden pozitif enerjiyim', { spiderman: 2 }],
      ['Gereksiz detayları kesip büyük resmi anlatırım', { strange: 2 }],
      ['Köşede sessizce bitmesini beklerim', { wolverine: 2 }]
    ]],
    ['En büyük motivasyonun?', [
      ['Geleceği bugünden korumak ve iz bırakmak', { ironman: 2 }],
      ['Küçük de olsa doğru olanı yapmak', { spiderman: 2 }],
      ['Dengeyi korumak', { strange: 2 }],
      ['Huzur ve sevdiklerimin güvenliği', { wolverine: 2 }]
    ]],
    ['Hata yaptığında tepkin?', [
      ['Gece uyumadan daha iyisini yaparım', { ironman: 2 }],
      ['Çok üzülür ama telafi etmek için elimden geleni yaparım', { spiderman: 2 }],
      ['Hatayı analiz edip bir sonraki hamleye katarım', { strange: 2 }],
      ['Kabullenir, yoluma devam ederim', { wolverine: 2 }]
    ]],
    ['İnsanların sende ilk fark ettiği şey?', [
      ['Keskin zeka ve stil', { ironman: 2 }],
      ['Sıcaklık ve mizah', { spiderman: 2 }],
      ['Gizemli ciddiyet', { strange: 2 }],
      ['Sarsılmaz duruş', { wolverine: 2 }]
    ]]
  ]),

  _q('dc-gotham', 'Gotham\'da Kimsin?', 'Yağmurlu Gotham gecelerinde hangi silüet sensin?', 'cinema', 'movie/155', [
    ['batman', 'Batman', 'Kara Şövalye', '🦇', '#94a3b8', 'shield', 'Ben intikamım; ben geceyim.', 'Disiplinli, hazırlıklı ve her ihtimale karşı B planı olan yalnız bir koruyucusun.', ['Disiplin', 'Hazırlık', 'Adalet']],
    ['joker', 'Joker', 'Kaosun Aynası', '🃏', '#22c55e', 'skull', 'Tek gereken biraz itmek.', 'Sıradan kurallardan sıkılan, karanlık mizahlı ve herkesin maskesini düşürmeyi seven bir anarşistsin.', ['Kaos', 'Mizah', 'Öngörülemezlik']],
    ['catwoman', 'Catwoman', 'Gece Zarafeti', '🐈‍⬛', '#d4b06a', 'moon', 'Hiçbir tarafa ait değilim; sadece kendi kurallarıma.', 'Özgür, zarif, kurnaz ve gri alanlarda kusursuz yürüyen bir karaktersin.', ['Özgürlük', 'Zarafet', 'Kurnazlık']],
    ['gordon', 'Komiser Gordon', 'Son Dürüst Adam', '🔦', '#38bdf8', 'compass', 'Karanlık ne kadar koyuysa fener o kadar değerlidir.', 'Sabırlı, dürüst ve bozuk sistemin içinde bile dik durabilen güvenilir bir direksin.', ['Dürüstlük', 'Sabır', 'Görev']]
  ], [
    ['Gotham\'da suç oranı tavan yaptı. Çözümün?', [
      ['Korku ve kusursuz taktikle gölgeden müdahale', { batman: 2 }],
      ['Sistemin zaten komik olduğunu herkese göstermek', { joker: 2 }],
      ['Kendi çıkarımı koruyup zenginlerden payımı almak', { catwoman: 2 }],
      ['Az sayıda temiz insanla hukuku ayakta tutmak', { gordon: 2 }]
    ]],
    ['Bir plan yaparken tarzın?', [
      ['Her senaryo için yedek planlı kusursuz dosya', { batman: 2 }],
      ['Plan mı? Doğaçlama daha eğlenceli', { joker: 2 }],
      ['Hızlı giriş, temiz çıkış, sıfır iz', { catwoman: 2 }],
      ['Adım adım, sağlam ve güvenilir', { gordon: 2 }]
    ]],
    ['Gece 03:00\'te seni nerede buluruz?', [
      ['Ekranların başında veri incelerken', { batman: 2 }],
      ['Şehrin en beklenmedik noktasında', { joker: 2 }],
      ['Çatılarda şehir ışıklarını izlerken', { catwoman: 2 }],
      ['Çay/kahve eşliğinde dosya kapatırken', { gordon: 2 }]
    ]],
    ['Güven konusunda nasılsın?', [
      ['Çok az kişiye güvenirim; onları da test ederim', { batman: 2 }],
      ['Kimseye güvenmem, sadece eğlenirim', { joker: 2 }],
      ['Güven kazanılır, asla bedava verilmez', { catwoman: 2 }],
      ['İyi niyetli insanlara hâlâ inanırım', { gordon: 2 }]
    ]],
    ['Seni en iyi özetleyen kelime?', [
      ['İrade', { batman: 2 }],
      ['Kaos', { joker: 2 }],
      ['Özgürlük', { catwoman: 2 }],
      ['Metanet', { gordon: 2 }]
    ]]
  ]),

  _q('director-soul', 'Hangi Kült Yönetmenin Ruhunu Taşıyorsun?', 'Kendi hayatının filmini çeksen hangi auteur imzasını atardı?', 'cinema', 'movie/27205', [
    ['nolan', 'Christopher Nolan', 'Zaman Mimarı', '⏳', '#38bdf8', 'compass', 'Zaman düz bir çizgi değil; bir mimari yapıdır.', 'Büyük fikirler, kusursuz kurgu ve zihni zorlayan yapılar senin dünyan.', ['Kurgu', 'Büyük Ölçek', 'Zeka']],
    ['tarantino', 'Quentin Tarantino', 'Diyalog Ustası', '🎞️', '#ef4444', 'bolt', 'İyi bir diyalog, bin patlamadan daha gürültülüdür.', 'Popüler kültür hafızan güçlü, mizahın keskin, stilin cesur ve taklit edilemez.', ['Stil', 'Diyalog', 'Cesaret']],
    ['fincher', 'David Fincher', 'Karanlık Titizlik', '🎬', '#71717a', 'eye', 'Detaylar kusursuz değilse sahne baştan çekilir.', 'Mükemmeliyetçi, keskin gözlemci ve insan psikolojisinin karanlık odalarına meraklısın.', ['Titizlik', 'Gerilim', 'Psikoloji']],
    ['villeneuve', 'Denis Villeneuve', 'Atmosfer Şairi', '🏜️', '#d4b06a', 'star', 'Sessizlik ve devasa ölçek her şeyi anlatır.', 'Görsel estetiğe, güçlü atmosfere ve ağır ama sarsıcı hikâyelere aşık bir ruhun var.', ['Atmosfer', 'Estetik', 'Derinlik']],
    ['nbc', 'Nuri Bilge Ceylan', 'Sessiz Gözlemci', '🍂', '#a1a1aa', 'moon', 'En büyük fırtınalar, söylenmeyen cümlelerde kopar.', 'İnce gözlemler, uzun sessizlikler ve insan ruhunun kırılgan gerçekleri senin sineman.', ['Gözlem', 'Gerçeklik', 'Şiirsellik']]
  ], [
    ['Bir filmde seni ilk ne yakalar?', [
      ['Zekice kurgulanmış zaman ve hikâye yapısı', { nolan: 2 }],
      ['Keskin diyaloglar ve unutulmaz müzik seçimi', { tarantino: 2 }],
      ['Tüyler ürperten atmosfer ve kurgu ritmi', { fincher: 2 }],
      ['Nefes kesen sinematografi ve dev ölçek', { villeneuve: 2 }],
      ['Gerçekçi insan portreleri ve uzun planlar', { nbc: 2 }]
    ]],
    ['Kendi hayatın bir sahne olsa nasıl başlardı?', [
      ['Saatin tik tak sesiyle hızlı bir açılış', { nolan: 2 }],
      ['Bir kafede absürt ama harika bir sohbetle', { tarantino: 2 }],
      ['Yağmurlu bir gecede karanlık bir koridorda', { fincher: 2 }],
      ['Geniş bir manzarada rüzgar ve tek bir figürle', { villeneuve: 2, nbc: 1 }]
    ]],
    ['Bir işi yaparken en çok neye takılırsın?', [
      ['Mantık bütünlüğüne', { nolan: 2 }],
      ['Özgünlüğe ve ruha', { tarantino: 2 }],
      ['En ufak hataya bile — 40 kez denerim', { fincher: 2 }],
      ['Genel his ve görsel bütünlüğe', { villeneuve: 2, nbc: 1 }]
    ]],
    ['Hangi renk paleti ruhunu yansıtır?', [
      ['Çelik mavisi ve soğuk beyaz', { nolan: 2 }],
      ['Sarı, kırmızı ve 35mm sıcaklığı', { tarantino: 2 }],
      ['Loş yeşil, gri ve gölge', { fincher: 2 }],
      ['Çöl sarısı, sis ve sonbahar tonları', { villeneuve: 2, nbc: 2 }]
    ]],
    ['Sence unutulmaz bir final nasıl olmalı?', [
      ['Akılda tek bir soru işareti bırakarak', { nolan: 2 }],
      ['Unutulmaz bir patlama ve ters köşeyle', { tarantino: 2 }],
      ['İzleyiciyi koltuğa çivileyen soğuk bir gerçekle', { fincher: 2 }],
      ['Sessiz, sarsıcı ve uzun süre akıldan çıkmayan', { villeneuve: 1, nbc: 2 }]
    ]]
  ]),

  _q('horror-survivor', 'Korku Filminde Ne Kadar Yaşarsın?', 'Issız bir kulübede elektrikler kesildiğinde kaderin ne olur?', 'cinema', 'movie/694', [
    ['finalgirl', 'Final Girl / Hayatta Kalan', 'Jeneriğe Kadar', '🔦', '#22c55e', 'star', 'Bodruma inmedim, arabanın anahtarını aldım ve kazandım.', 'Soğukkanlı, dikkatli ve klişe tuzaklara hiç düşmeyen akıllı bir hayatta kalansın.', ['Soğukkanlılık', 'Zeka', 'Direnç']],
    ['firstdie', 'İlk Ölen Meraklı', 'İlk 15 Dakika', '🚪', '#f59e0b', 'bolt', '"Kimse var mı?" diye sormasaydım çatlayacaktım.', 'Aşırı meraklı, iyimser ve tehlikeyi hep biraz geç fark eden sıcakkanlı birisin.', ['Merak', 'İyimserlik', 'Cesaret']],
    ['twist', 'Gizli Katil / Ters Köşe', 'Final Sürprizi', '🎭', '#dc2626', 'skull', 'Kimse en sakin kişiden şüphelenmedi.', 'Harika rol yapar, gerilimi soğukkanlılıkla yönetir ve herkesi finalde şaşırtırsın.', ['Gizem', 'Kontrol', 'Ters Köşe']],
    ['hero', 'Kendini Feda Eden Kahraman', '3. Perde Efsanesi', '🛡️', '#38bdf8', 'shield', 'Siz koşun, kapıyı ben tutuyorum!', 'Dostların için gözünü kırpmadan risk alan, filmin en çok sevilen karakterisin.', ['Fedakarlık', 'Cesaret', 'Sadakat']]
  ], [
    ['Issız ormanda bodrumdan garip bir ses geldi:', [
      ['Kapıyı kilitler, arabayı çalıştırıp kasabaya dönerim', { finalgirl: 2 }],
      ['Telefonun ışığını açıp "Hey, kim var orada?" diye inerim', { firstdie: 2 }],
      ['Sesin neden geldiğini zaten biliyorum', { twist: 2 }],
      ['Yanıma ağır bir şey alıp arkadaşlarımı arkama alırım', { hero: 2 }]
    ]],
    ['Grup "Ayrılıp arayalım" dedi. Tepkin?', [
      ['Saçmalama, hep birlikte çıkıyoruz!', { finalgirl: 2 }],
      ['Olur, ben üst kata bakayım hemen', { firstdie: 2 }],
      ['Harika fikir, bence de ayrılalım...', { twist: 2 }],
      ['En tehlikeli tarafa ben gideyim, siz güvende kalın', { hero: 2 }]
    ]],
    ['Araba çalışmadı ve sinyal yok:', [
      ['Sakin kalır, alternatif çıkış ve araç bulurum', { finalgirl: 2 }],
      ['Panikle telefon sallayıp ormana doğru yürürüm', { firstdie: 2 }],
      ['Kabloları kim söktü acaba?', { twist: 2 }],
      ['Diğerlerini sakinleştirip savunma planı kurarım', { hero: 2 }]
    ]],
    ['Eski bir kitapta "Yüksek sesle okuma" yazıyor:', [
      ['Kapatır, şömineye atarım', { finalgirl: 2 }],
      ['Sadece ilk satırına bakayım ne olacak ki?', { firstdie: 2 }],
      ['Tamamını okur, ortamın karışmasını izlerim', { twist: 2 }],
      ['Kitabı güvenli bir yere saklarım', { hero: 2 }]
    ]],
    ['Korku filmlerini izlerken tepkin?', [
      ['Karakterlere mantıklı hamleleri bağırırım', { finalgirl: 2 }],
      ['Her jumpscare\'de zıplarım ama yine izlerim', { firstdie: 2 }],
      ['Katilin kim olduğunu 20. dakikada çözerim', { twist: 2 }],
      ['En sevdiğim karakter ölmesin diye dua ederim', { hero: 2 }]
    ]]
  ]),

  _q('elden-class', 'Elden Ring\'de Başlangıç Sınıfın Ne?', 'Lands Between topraklarına hangi Tarnished olarak adım atarsın?', 'cinema', 'movie/120', [
    ['vagabond', 'Vagabond', 'Sürgün Şövalye', '🛡️', '#94a3b8', 'shield', 'Kalkan sağlam, irade kırılmaz.', 'Dengeli, güvenilir ve zorlu engelleri sabırla aşan klasik bir savaşçısın.', ['Denge', 'Sabır', 'Güç']],
    ['samurai', 'Samurai', 'Sazlıklar Diyarı', '⚔️', '#dc2626', 'sword', 'Tek keskin darbe, bin tereddüte bedeldir.', 'Estetik, hızlı ve yüksek odaklanma gerektiren ustalık işlerini seversin.', ['Hız', 'Odak', 'Estetik']],
    ['astrologer', 'Astrologer', 'Yıldız Büyücüsü', '✨', '#38bdf8', 'star', 'Bilgi, en keskin kılıçtan daha uzağa ulaşır.', 'Analitik, mesafeli ve stratejik. Kaba kuvvet yerine zeka ve planla kazanırsın.', ['Zeka', 'Strateji', 'Merak']],
    ['wretch', 'Wretch', 'Sıfırdan Zirveye', '🪵', '#d4b06a', 'flame', 'Hiçbir şeyle başla; her şeyi kendi elinle kazan.', 'Meydan okumayı seven, kendi yolunu sıfırdan çizen korkusuz bir ruhun var.', ['Özgürlük', 'Meydan Okuma', 'İrade']]
  ], [
    ['İlk büyük boss\'u gördüğünde tepkin?', [
      ['Kalkanı kaldırır, hareketlerini sabırla ezberlerim', { vagabond: 2 }],
      ['Zamanlamayı yakalayıp hızlı kesiklerle kanatırım', { samurai: 2 }],
      ['Mesafeyi koruyup zayıf noktasını uzaktan çözerim', { astrologer: 2 }],
      ['Seviyem yetmese bile inatla üstüne giderim', { wretch: 2 }]
    ]],
    ['Bir oyunda en sevdiğin şey?', [
      ['Ağır zırh ve sağlam dövüş hissi', { vagabond: 2 }],
      ['Kusursuz zamanlama ve refleks', { samurai: 2 }],
      ['Build kurmak ve gizli büyüleri bulmak', { astrologer: 2 }],
      ['Zorluk ne kadar yüksekse o kadar keyif', { wretch: 2 }]
    ]],
    ['Yol ikiye ayrıldı; biri güvenli, biri karanlık mağara:', [
      ['Önce hazırlığımı yapıp mağaraya girerim', { vagabond: 2 }],
      ['Kılıcımı çekip karanlığa yürürüm', { samurai: 2 }],
      ['Mağaranın haritasını ve lore\'unu incelerim', { astrologer: 2 }],
      ['Koşarak karanlık tarafa dalarım', { wretch: 2 }]
    ]],
    ['Takım oyunlarında nasılsın?', [
      ['Ön safta herkesi koruyan tank', { vagabond: 2 }],
      ['Yüksek hasar çıkaran solo usta', { samurai: 2 }],
      ['Arka plandan oyunu yönlendiren beyin', { astrologer: 2 }],
      ['Kimsenin beklemediği çılgın build', { wretch: 2 }]
    ]],
    ['Lands Between\'de amacın?', [
      ['Düzeni yeniden kurmak', { vagabond: 2 }],
      ['En güçlü rakipleri yenmek', { samurai: 2 }],
      ['Yıldızların sırrını çözmek', { astrologer: 2 }],
      ['Sadece başarabileceğimi kanıtlamak', { wretch: 2 }]
    ]]
  ]),

  _q('mafia-cinema', 'Hangi Mafya Filminde Yaşardın?', 'Kült suç sinemasının hangi atmosferi tam sana göre?', 'cinema', 'movie/238', [
    ['godfather', 'The Godfather', 'Kadim Aile', '🌹', '#d4b06a', 'crown', 'Ailesiyle vakit geçirmeyen adam, gerçek bir adam değildir.', 'Ağırbaşlı, sabırlı ve uzun vadeli düşünen bir stratejistsin. Saygı ve miras her şeyin önünde.', ['Saygı', 'Sabır', 'Strateji']],
    ['goodfellas', 'Goodfellas', 'Hızlı Yaşam', '🍸', '#ef4444', 'bolt', 'Kendimi bildim bileli hep bu masada olmak istedim.', 'Enerjik, sosyal ve anı dolu dolu yaşayan birisin. Sıkıcı rutinlere gelemezsin.', ['Enerji', 'Hız', 'Sosyallik']],
    ['scarface', 'Scarface', 'Dünya Senin', '🌴', '#f59e0b', 'flame', 'Dünya ve içindeki her şey.', 'Sınır tanımayan hırs, yüksek cesaret ve sıfırdan zirveye tırmanma ateşi.', ['Hırs', 'Cesaret', 'Tutku']],
    ['casino', 'Casino', 'Kusursuz Hesap', '🎰', '#38bdf8', 'eye', 'Her detay kontrol altındaysa kasa asla kaybetmez.', 'Titiz, sayılarla arası iyi ve şık. Kaosu sevmez, kusursuz çalışan bir makine kurarsın.', ['Titizlik', 'Kontrol', 'Stil']]
  ], [
    ['Bir gece mekanına girdiğinde ne istersin?', [
      ['Arka odada sessiz, saygın bir masa', { godfather: 2 }],
      ['Mutfaktan geçip en ön masaya oturmak', { goodfellas: 2 }],
      ['Bütün salonun dönüp bana bakması', { scarface: 2 }],
      ['Her şeyin tıkır tıkır işlediğini görmek', { casino: 2 }]
    ]],
    ['Bir rakip sana saygısızlık etti:', [
      ['Gülümserim; zamanı gelince tek hamlede bitiririm', { godfather: 2 }],
      ['Ekibi toplayıp o gece cevabını veririm', { goodfellas: 2 }],
      ['Oracıkta masayı deviririm', { scarface: 2 }],
      ['Finansal ve sistemli olarak kapısını kapatırım', { casino: 2 }]
    ]],
    ['Giyim tarzın hangisine yakın?', [
      ['Klasik siyah takım, sade ve zamansız', { godfather: 2 }],
      ['Şık, dikkat çekici ve rahat', { goodfellas: 2 }],
      ['Cesur, parlak ve iddialı', { scarface: 2 }],
      ['Jilet gibi özel dikim, sıfır kusur', { casino: 2 }]
    ]],
    ['Seni en çok ne motive eder?', [
      ['Aile ve kalıcı güç', { godfather: 2 }],
      ['Adrenalin ve iyi hayat', { goodfellas: 2 }],
      ['Kimsenin ulaşamadığı zirve', { scarface: 2 }],
      ['Mükemmel sistem ve hakimiyet', { casino: 2 }]
    ]],
    ['Hangi şehir senin sahnen?', [
      ['1940\'lar New York ve Sicilya', { godfather: 2 }],
      ['70\'ler Brooklyn', { goodfellas: 2 }],
      ['80\'ler neon Miami', { scarface: 2 }],
      ['Parlayan Las Vegas', { casino: 2 }]
    ]]
  ]),

  /* ===================== EK 12 BONUS KÜLT QUIZ (TOPLAM 36!) ===================== */
  _q('avatar-bender', 'Avatar\'da Hangi Elementi Bükersin?', 'Dört ulustan hangisinin ruhu sende yaşıyor?', 'anime', 'tv/246', [
    ['water', 'Su Bükücü', 'Akış ve Şifa', '🌊', '#38bdf8', 'moon', 'Değişime direnme; akışla birlikte güçlen.', 'Uyumlu, empatik ve esnek. Sert darbeleri yumuşatıp rakibin kendi enerjisini ona geri çevirirsin.', ['Uyum', 'Empati', 'Esneklik']],
    ['earth', 'Toprak Bükücü', 'Sarsılmaz Kaya', '🪨', '#65a30d', 'shield', 'Geri adım atma; zemini sen belirle.', 'İnatçı, dürüst ve kaya gibi sağlam. Zorluklar karşısında eğilmez, doğrudan karşılarsın.', ['Direnç', 'İnat', 'Dürüstlük']],
    ['fire', 'Ateş Bükücü', 'Tutku ve İrade', '🔥', '#ef4444', 'flame', 'Ateş sadece yakmaz; yaşam ve enerji de verir.', 'Hırslı, dinamik ve kararlı. Bir hedefe kilitlendiğinde etrafına kıvılcım saçarsın.', ['Tutku', 'Enerji', 'Kararlılık']],
    ['air', 'Hava Bükücü', 'Özgür Rüzgar', '🌪️', '#e4e4e7', 'compass', 'Bağlarından kurtulduğunda gerçekten uçarsın.', 'Neşeli, özgür ruhlu ve yaratıcı. Kavgadan çok akılcı sıyrılmayı ve huzuru seçersin.', ['Özgürlük', 'Huzur', 'Yaratıcılık']]
  ], [
    ['Bir engelle karşılaştığında ilk tepkin?', [
      ['Etrafından dolaşıp uyumlu bir yol bulurum', { water: 2 }],
      ['Doğrudan üstüne gidip kırarım', { earth: 2 }],
      ['Tüm enerjimle yakıp geçerim', { fire: 2 }],
      ['Üstünden atlar, farklı açıdan bakarım', { air: 2 }]
    ]],
    ['Hangi mevsim seni en çok besler?', [
      ['Kış ve dolunay geceleri', { water: 2 }],
      ['İlkbahar ve dağ havası', { earth: 2 }],
      ['Sıcak yaz güneşi', { fire: 2 }],
      ['Serin rüzgarlı sonbahar', { air: 2 }]
    ]],
    ['Arkadaş ortamında nasılsın?', [
      ['Herkesi dinleyen, arayı bulan', { water: 2 }],
      ['Sözünü sakınmayan, sağlam destek', { earth: 2 }],
      ['Ortamı ateşleyen, lider ruhlu', { fire: 2 }],
      ['Eğlenceli, hafif ve esprili', { air: 2 }]
    ]],
    ['Seni en çok ne zorlar?', [
      ['Katı ve duygusuz ortamlar', { water: 2 }],
      ['Kararsızlık ve belirsizlik', { earth: 2 }],
      ['Yavaşlık ve pasiflik', { fire: 2 }],
      ['Kısıtlanmak ve kurallar', { air: 2 }]
    ]],
    ['İçsel dengen neye dayanır?', [
      ['Bağlarım', { water: 2 }],
      ['Köklerim', { earth: 2 }],
      ['Hedeflerim', { fire: 2 }],
      ['Özgürlüğüm', { air: 2 }]
    ]]
  ]),

  _q('matrix-pill-2', 'Hangi Bilim Kurgu Evreninde Yaşardın?', 'Geleceğin hangi yüzü seni çağırıyor?', 'scifi', 'movie/157336', [
    ['interstellar', 'Interstellar', 'Yıldızlararası Kaşif', '🌌', '#38bdf8', 'star', 'İnsanoğlu Dünya\'da doğdu ama burada ölmek zorunda değil.', 'Meraklı, duygusal bağı güçlü ve bilinmeyene umutla bakan bir kaşifsin.', ['Umut', 'Keşif', 'Bağlılık']],
    ['dune', 'Dune', 'Galaktik Destan', '🏜️', '#d4b06a', 'crown', 'Büyük tarih, zorlu çöllerde yazılır.', 'Epik hikâyeler, derin strateji ve kadim kültürler seni büyüler.', ['Epik', 'Strateji', 'Derinlik']],
    ['cyberpunk', 'Cyberpunk', 'Neon Metropol', '🌆', '#f43f5e', 'bolt', 'Yüksek teknoloji, sert sokaklar.', 'Hız, stil, gece hayatı ve kuralları bükerek ayakta kalmak tam senlik.', ['Hız', 'Stil', 'Asi']],
    ['starwars', 'Star Wars', 'Galaktik Macera', '🚀', '#eab308', 'compass', 'Her gezegende yeni bir hikâye.', 'Macera, dostluk ve iyilik-kötülük arasındaki kadim mücadele ruhunu besler.', ['Macera', 'Dostluk', 'Efsane']]
  ], [
    ['Uzayda tek bir şansın olsa nereye giderdin?', [
      ['Bir kara deliğin ufkunu görmeye', { interstellar: 2 }],
      ['Gizemli bir çöl gezegeninin sarayına', { dune: 2 }],
      ['Yağmurlu neon bir mega-şehre', { cyberpunk: 2 }],
      ['Tatooine\'den Coruscant\'a galaksi turuna', { starwars: 2 }]
    ]],
    ['Gelecekte seni en çok ne heyecanlandırır?', [
      ['Bilimsel keşifler ve zaman', { interstellar: 2 }],
      ['İnsan zihninin sınırları', { dune: 2 }],
      ['Sibernetik ve sanal dünyalar', { cyberpunk: 2 }],
      ['Farklı uygarlıklarla tanışmak', { starwars: 2 }]
    ]],
    ['Hangi müzik atmosferi seni içine çeker?', [
      ['Hans Zimmer org ve yaylıları', { interstellar: 2 }],
      ['Derin vurmalılar ve çöl vokalleri', { dune: 2 }],
      ['Synthwave ve ağır bas', { cyberpunk: 2 }],
      ['Epik senfoni orkestrası', { starwars: 2 }]
    ]],
    ['En güçlü duygun hangisi?', [
      ['Merak ve sevgi', { interstellar: 2 }],
      ['İrade ve kader', { dune: 2 }],
      ['Özgürlük ve adrenalin', { cyberpunk: 2 }],
      ['Umut ve cesaret', { starwars: 2 }]
    ]],
    ['Yol arkadaşın nasıl olmalı?', [
      ['Akıllı ve sadık bir yapay zeka (TARS)', { interstellar: 2 }],
      ['Savaşçı ve bilge bir müttefik', { dune: 2 }],
      ['Kurnaz bir hacker', { cyberpunk: 2 }],
      ['Eğlenceli bir droid ve hızlı bir pilot', { starwars: 2 }]
    ]]
  ]),

  _q('prison-break', 'Büyük Bir Kaçış Planında Rolün Ne?', 'Yüksek güvenlikli hapishaneden çıkarken ekibin nesisin?', 'series', 'tv/2288', [
    ['architect', 'Mimar (Scofield)', 'Dövmedeki Plan', '📐', '#38bdf8', 'compass', 'Her duvarın bir çatlağı, her sistemin bir açığı vardır.', 'Detaycı, soğukkanlı ve kimsenin görmediği bağlantıları kuran sessiz dahisin.', ['Planlama', 'Zeka', 'Sabır']],
    ['muscle', 'Ağır Top (Lincoln)', 'Sarsılmaz Destek', '💪', '#ef4444', 'shield', 'Kapı açılmazsa kırarız.', 'Koruyucu, cesur ve fiziksel kriz anlarında ekibin güveneceği ilk isimsin.', ['Cesaret', 'Sadakat', 'Güç']],
    ['fixer', 'Bağlantı Ustası', 'Her Şeyi Bulan', '🔑', '#eab308', 'star', 'Ne lazım? Yarına kadar elinde.', 'Çevresi geniş, ikna kabiliyeti yüksek ve imkansız malzemeleri bile temin eden kişisin.', ['İkna', 'Çevre', 'Kıvraklık']],
    ['wildcard', 'Öngörülemez (T-Bag)', 'Kaos Kartı', '🃏', '#a855f7', 'skull', 'Herkes beni hafife alır — ta ki son ana kadar.', 'Kurnaz, hayatta kalma içgüdüsü aşırı güçlü ve oyunun kurallarını anında değiştiren birisin.', ['Kurnazlık', 'Hız', 'Hayatta Kalma']]
  ], [
    ['Kaçış gecesi beklenmedik bir gardiyan belirdi:', [
      ['Zaten B planımdaki dikkat dağıtıcıyı devreye sokarım', { architect: 2 }],
      ['Öne geçip sessizce etkisiz hale getiririm', { muscle: 2 }],
      ['Sohbete tutup oyalarım', { fixer: 2 }],
      ['Herkesi şaşırtan acımasız bir doğaçlama yaparım', { wildcard: 2 }]
    ]],
    ['Ekibe ne katarsın?', [
      ['Kusursuz zamanlama ve harita', { architect: 2 }],
      ['Sırtını yaslayabileceğin güven', { muscle: 2 }],
      ['Dışarıdaki bağlantılar ve lojistik', { fixer: 2 }],
      ['Sınır tanımayan kıvraklık', { wildcard: 2 }]
    ]],
    ['Bir ekip arkadaşı panik yaptı:', [
      ['Sakinleştirir, sıradaki net adımı söylerim', { architect: 2 }],
      ['Omuzlarından tutup kendine getiririm', { muscle: 2 }],
      ['Espriyle gerilimi düşürürüm', { fixer: 2 }],
      ['Bizi yakacaksa geride bırakırım', { wildcard: 2 }]
    ]],
    ['Kaçıştan sonra ilk ne yaparsın?', [
      ['İzleri tamamen silip yeni kimliğe geçerim', { architect: 2 }],
      ['Sevdiklerimle buluşurum', { muscle: 2 }],
      ['Sakladığım parayı alıp güneye inerim', { fixer: 2 }],
      ['Yeni bir oyun kurarım', { wildcard: 2 }]
    ]],
    ['En güçlü özelliğin?', [
      ['Öngörü', { architect: 2 }],
      ['Dayanıklılık', { muscle: 2 }],
      ['Sosyal zeka', { fixer: 2 }],
      ['Adaptasyon', { wildcard: 2 }]
    ]]
  ]),

  _q('heist-role', 'Soygun Filminde Hangi Görevdesin?', 'Ocean\'s Eleven / La Casa de Papel ekibinde yerin neresi?', 'cinema', 'movie/161', [
    ['mastermind', 'Profesör / Beyin', 'Operasyon Şefi', '♟️', '#d4b06a', 'eye', 'Tek kurşun sıkmadan kasayı boşaltmak sanattır.', 'Saat gibi işleyen planlar, soğukkanlı yönetim ve sıfır panik.', ['Strateji', 'Sükunet', 'Detay']],
    ['con', 'Yüz / İkna Ustası', 'Kamelyon', '🎭', '#f59e0b', 'star', 'Kapıyı kırmana gerek yok; sana kendileri açar.', 'Karizmatik, zarif ve rol yapma yeteneği kusursuz. Her ortama anında uyum sağlarsın.', ['Karizma', 'İkna', 'Zarafet']],
    ['hacker', 'Teknik & Siber', 'Kasa Açıcı', '💻', '#22c55e', 'bolt', 'Kameralar döndü, 90 saniyeniz var.', 'Hızlı zeka, teknik ustalık ve kriz anında bile klavyede titremeyen eller.', ['Teknoloji', 'Hız', 'Zeka']],
    ['driver', 'Kaçış Sürücüsü', 'Baby Driver', '🏎️', '#ef4444', 'compass', 'Müziği aç; geri kalanı refleks.', 'Sessiz, havalı ve yüksek tempo altında kusursuz kontrol sahibi.', ['Refleks', 'Soğukkanlılık', 'Stil']]
  ], [
    ['Soygunun en kritik anı senin için hangisi?', [
      ['Aylar süren kusursuz planlama aşaması', { mastermind: 2 }],
      ['Kılık değiştirip içeri sızdığımız an', { con: 2 }],
      ['Güvenlik sistemini devirdiğim saniye', { hacker: 2 }],
      ['Sirenler çalarken ara sokaklardan sıyrıldığımız an', { driver: 2 }]
    ]],
    ['İşler ters gidince ne yaparsın?', [
      ['Yedek senaryoyu anında devreye alırım', { mastermind: 2 }],
      ['Doğaçlama bir hikâyeyle zaman kazanırım', { con: 2 }],
      ['Sistemde yeni bir açık oluştururum', { hacker: 2 }],
      ['Gaza basar, imkansız bir rota açarım', { driver: 2 }]
    ]],
    ['Payını aldıktan sonra ne yaparsın?', [
      ['Sessizce ortadan kaybolur, yeni projeye bakarım', { mastermind: 2 }],
      ['Avrupa\'da lüks bir tatil', { con: 2 }],
      ['Kendi gizli laboratuvarımı kurarım', { hacker: 2 }],
      ['Efsane bir klasik araba alıp yola çıkarım', { driver: 2 }]
    ]],
    ['Ekipte en sevmediğin tip?', [
      ['Plan dışına çıkan dik kafalılar', { mastermind: 2 }],
      ['Rolünü beceremeyen gergin tipler', { con: 2 }],
      ['Teknolojiden anlamayıp akıl verenler', { hacker: 2 }],
      ['Gecikenler — zamanlama her şeydir', { driver: 2 }]
    ]],
    ['İmzan nedir?', [
      ['Zeka', { mastermind: 2 }],
      ['Stil', { con: 2 }],
      ['Hassasiyet', { hacker: 2 }],
      ['Hız', { driver: 2 }]
    ]]
  ]),

  _q('dnd-class', 'FRP / D&D Sınıfın Hangisi?', '20\'lik zarı attığında karakter kağıdında hangi sınıf yazar?', 'fantasy', 'movie/493529', [
    ['paladin', 'Paladin', 'Yeminli Şövalye', '🛡️', '#eab308', 'shield', 'Yeminim kalkanımdır, inancım kılıcım.', 'İlkeli, koruyucu ve karizmatik. Zor zamanda grubun moralini ve savunmasını ayakta tutarsın.', ['Onur', 'Koruyuculuk', 'Karizma']],
    ['rogue', 'Rogue', 'Gölge Hırsızı', '🗡️', '#71717a', 'moon', 'Adil dövüş, yeterince plan yapmamışların işidir.', 'Kıvrak, özgür ve fırsatları anında gören bir taktisyensin.', ['Kurnazlık', 'Hız', 'Özgürlük']],
    ['wizard', 'Wizard', 'Büyü Alimi', '📖', '#38bdf8', 'star', 'Her sorunun cevabı doğru büyü kitabında yazar.', 'Entelektüel, meraklı ve hazırlıklı. Doğru anda tek hamleyle tüm savaşı çevirirsin.', ['Bilgi', 'Hazırlık', 'Zeka']],
    ['bard', 'Bard', 'Ozan & Diplomat', '🪕', '#f97316', 'crown', 'Kılıçtan keskin tek şey, doğru söylenmiş bir hikâyedir.', 'Eğlenceli, yaratıcı ve her kapıyı tatlı dille açabilen sosyal dehasın.', ['Yaratıcılık', 'Mizah', 'İkna']]
  ], [
    ['Zindanda kilitli dev bir kapı var:', [
      ['Gerekirse omuz atıp kırarım ya da koruma büyüsü açarım', { paladin: 2 }],
      ['Maymuncuğu çıkarıp tuzakları kontrol ederim', { rogue: 2 }],
      ['Kapıdaki kadim rünleri okuyup şifreyi çözerim', { wizard: 2 }],
      ['Kapının ardındaki muhafızla konuşup ikna etmeyi denerim', { bard: 2 }]
    ]],
    ['Handa görev veren gizemli yabancıya ilk sorun?', [
      ['Bu görevde masum insanlar tehlikede mi?', { paladin: 2 }],
      ['Ödül ne kadar ve peşin ne veriyorsun?', { rogue: 2 }],
      ['Bölgedeki kadim tarih ve tehditler neler?', { wizard: 2 }],
      ['Bir içki ısmarla da hikâyeyi baştan anlat!', { bard: 2 }]
    ]],
    ['Zar 1 (kritik hata) geldiğinde tepkin?', [
      ['Sorumluluğu alır, takımı korumaya devam ederim', { paladin: 2 }],
      ['Hemen gölgeye sıyrılıp toparlanırım', { rogue: 2 }],
      ['Bunun istatistiksel ihtimalini sorgularım', { wizard: 2 }],
      ['Olayı komik bir efsaneye çeviririm', { bard: 2 }]
    ]],
    ['Partideki en büyük katkın?', [
      ['Güven ve liderlik', { paladin: 2 }],
      ['Keşif ve kritik vuruş', { rogue: 2 }],
      ['Strateji ve alan kontrolü', { wizard: 2 }],
      ['Moral ve diplomasi', { bard: 2 }]
    ]],
    ['En sevdiğin hazine?', [
      ['Kutsal bir kılıç', { paladin: 2 }],
      ['Görünmezlik yüzüğü', { rogue: 2 }],
      ['Kayıp bir büyü kitabı', { wizard: 2 }],
      ['Efsanevi bir enstrüman ve ün', { bard: 2 }]
    ]]
  ]),

  _q('greek-god', 'Hangi Olimpos Tanrısının Çocuğusun?', 'Antik Yunan mitolojisinde hangi ilahi kanı taşıyorsun?', 'fantasy', 'movie/18823', [
    ['athena', 'Athena', 'Bilgelik ve Strateji', '🦉', '#38bdf8', 'eye', 'Kaba kuvvet savaş kazanır; akıl imparatorluk kurar.', 'Analitik, düzenli ve stratejik. Her şeyde mantık ve ustalık ararsın.', ['Bilgelik', 'Strateji', 'Disiplin']],
    ['poseidon', 'Poseidon', 'Denizlerin Efendisi', '🔱', '#0ea5e9', 'compass', 'Sakinliğim aldatmasın; fırtınam kıyıları yıkar.', 'Özgür ruhlu, duyguları derin ve tahmin edilemez. Sadakatin deniz kadar geniştir.', ['Özgürlük', 'Derinlik', 'Sadakat']],
    ['hades', 'Hades', 'Yeraltı Hükümdarı', '💀', '#71717a', 'crown', 'Karanlık kötü değildir; sadece dürüsttür.', 'Mesafeli, ağırbaşlı ve adil. Kalabalıklardan uzak, kendi düzeninde güçlüsün.', ['Ağırlık', 'Adalet', 'Gizem']],
    ['apollo', 'Apollo', 'Işık ve Sanat', '☀️', '#eab308', 'star', 'Sanat, ışık ve zarafet karanlığı dağıtır.', 'Yaratıcı, enerjik ve pozitif. Müzik, estetik ve ilham senin doğal elementin.', ['Sanat', 'Işık', 'Karizma']]
  ], [
    ['Seni en çok hangi ortam dinlendirir?', [
      ['Sessiz bir kütüphane veya çalışma odası', { athena: 2 }],
      ['Dalga sesleri ve açık deniz', { poseidon: 2 }],
      ['Loş, sakin ve kalabalıktan uzak bir mekân', { hades: 2 }],
      ['Güneşli bir teras ve iyi müzik', { apollo: 2 }]
    ]],
    ['Bir çatışmada üstünlüğü nasıl kurarsın?', [
      ['Kusursuz bir planla', { athena: 2 }],
      ['Beklenmedik ve güçlü bir dalga gibi', { poseidon: 2 }],
      ['Soğuk sükunet ve kararlılıkla', { hades: 2 }],
      ['İkna, karizma ve yaratıcılıkla', { apollo: 2 }]
    ]],
    ['İnsanlarda en çok neye değer verirsin?', [
      ['Zeka ve öngörü', { athena: 2 }],
      ['Doğallık ve sadakat', { poseidon: 2 }],
      ['Dürüstlük ve ağırlık', { hades: 2 }],
      ['Neşe ve yetenek', { apollo: 2 }]
    ]],
    ['En belirgin kusurun ne olabilir?', [
      ['Fazla mükemmeliyetçilik', { athena: 2 }],
      ['Ani duygu dalgalanmaları', { poseidon: 2 }],
      ['İnsanlara mesafe koymak', { hades: 2 }],
      ['İlgi odağı olmayı biraz fazla sevmek', { apollo: 2 }]
    ]],
    ['Sembolün hangisi olurdu?', [
      ['Baykuş', { athena: 2 }],
      ['Üç dişli mızrak', { poseidon: 2 }],
      ['Siyah taş ve taç', { hades: 2 }],
      ['Altın güneş', { apollo: 2 }]
    ]]
  ]),

  _q('vikings-role', 'Vikingler Arasında Kimsin?', 'Kattegat\'tan denize açılan uzun gemide rolün ne?', 'series', 'tv/44217', [
    ['ragnar', 'Kâşif Lider (Ragnar)', 'Batıya Giden', '⛵', '#38bdf8', 'compass', 'Herkes aynı yöne bakarken ben ufkun ötesini görürüm.', 'Meraklı, yenilikçi ve gelenekleri sorgulayan karizmatik bir vizyonersin.', ['Vizyon', 'Merak', 'Karizma']],
    ['lagertha', 'Kalkan Bakiresi (Lagertha)', 'Onurlu Savaşçı', '🛡️', '#d4b06a', 'shield', 'Kendi kaderimi kendi kılıcımla yazarım.', 'Güçlü, adil ve kimseye boyun eğmeyen bir lidersin.', ['Onur', 'Cesaret', 'Denge']],
    ['floki', 'Gemi Ustası (Floki)', 'Çılgın Dahi', '🪓', '#22c55e', 'bolt', 'Tanrılar en çok deli zanaatkarları sever!', 'Sıra dışı, yaratıcı ve tutkulu. Kimsenin hayal edemediğini ellerinle yaparsın.', ['Yaratıcılık', 'Ustalık', 'Tutku']],
    ['ivar', 'Kemiksiz Stratejist (Ivar)', 'Korkusuz Akıl', '♟️', '#dc2626', 'crown', 'Zayıflık sandıkları şey, en keskin silahımdır.', 'Acımasız zeka, yüksek hırs ve sınır tanımayan savaş stratejisi.', ['Strateji', 'Hırs', 'Kurnazlık']]
  ], [
    ['Bilinmeyen bir denize açılmak teklif edildi:', [
      ['İlk ben küreğe geçerim; yeni dünyalar bizi bekliyor', { ragnar: 2 }],
      ['Hazırlığı tam yapıp ön safta yerimi alırım', { lagertha: 2 }],
      ['Oraya gidecek en hızlı gemiyi ben inşa ederim', { floki: 2 }],
      ['Gideceğimiz yerin zayıf noktalarını şimdiden planlarım', { ivar: 2 }]
    ]],
    ['Zafer akşamında ne yaparsın?', [
      ['Sessizce bir sonraki adımı düşünürüm', { ragnar: 2 }],
      ['Savaşçılarımla omuz omuza kadeh kaldırırım', { lagertha: 2 }],
      ['Garip şarkılar söyleyip kahkaha atarım', { floki: 2 }],
      ['Rakiplerimin yüzündeki korkunun tadını çıkarırım', { ivar: 2 }]
    ]],
    ['Gelenekler hakkında ne düşünürsün?', [
      ['İyi olanı korur, eskimiş olanı değiştiririm', { ragnar: 2 }],
      ['Onur ve adalet kodlarına saygılıyım', { lagertha: 2 }],
      ['Kadim ruhlara ve zanaata derinden bağlıyım', { floki: 2 }],
      ['Kazanmama yaradığı sürece kullanırım', { ivar: 2 }]
    ]],
    ['En güçlü özelliğin?', [
      ['Herkesten önce görmek', { ragnar: 2 }],
      ['Sarsılmaz cesaret', { lagertha: 2 }],
      ['Eşsiz yaratıcılık', { floki: 2 }],
      ['Keskin savaş aklı', { ivar: 2 }]
    ]],
    ['Valhalla\'ya nasıl girmek istersin?', [
      ['Efsane bir hikâye bırakarak', { ragnar: 2 }],
      ['Onurumla savaşarak', { lagertha: 2 }],
      ['Eserlerimle anılarak', { floki: 2 }],
      ['Korku ve hayranlık uyandırarak', { ivar: 2 }]
    ]]
  ]),

  _q('anime-protag', 'Hangi Anime Ana Karakter Arketipisin?', 'Kendi animenin açılış müziği çalarken nasıl bir kahramansın?', 'anime', 'tv/31911', [
    ['shonen', 'Azimli Savaşçı', 'Asla Pes Etmeyen', '🔥', '#f97316', 'flame', 'Sınırlar, aşılmak için vardır!', 'Yüksek enerji, temiz kalp ve imkansız denileni inatla başaran bir ruh.', ['Azim', 'Enerji', 'Dostluk']],
    ['genius', 'Soğukkanlı Dahi', 'Sessiz Stratejist', '♟️', '#38bdf8', 'eye', 'Her şey tam hesapladığım gibi.', 'Sakin, iki adım önde düşünen ve kaosu akılla çözen bir beyin.', ['Zeka', 'Sükunet', 'Strateji']],
    ['antihero', 'Karanlık Anti-Kahraman', 'Ağır Geçmiş', '🗡️', '#71717a', 'moon', 'Kahraman değilim; sadece yapılması gerekeni yaparım.', 'Mesafeli, karizmatik ve kendi sert adaletini uygulayan yalnız kurt.', ['Karizma', 'Direnç', 'Bağımsızlık']],
    ['chill', 'Rahat Efsane', 'Gizli Güç', '🍵', '#22c55e', 'star', 'Uğraşmak istemiyorum ama mecbur bırakıyorsunuz.', 'Dışarıdan aşırı rahat ve esprili, ama ciddileşince ortalığı dağıtan efsane.', ['Rahatlık', 'Mizah', 'Gizli Güç']]
  ], [
    ['Büyük bir rakip seni düelloya çağırdı:', [
      ['Gözlerim parlar, heyecanla kabul ederim', { shonen: 2 }],
      ['Önce zayıf yönlerini analiz ederim', { genius: 2 }],
      ['Yoluma çıkmasaydı sorun yoktu; kısa keserim', { antihero: 2 }],
      ['"Şimdi mi? Akşam yemeğim soğuyacak..." derim', { chill: 2 }]
    ]],
    ['Antrenman tarzın?', [
      ['Ter bitene kadar, her gün sınırımı zorlayarak', { shonen: 2 }],
      ['Akıllı, verimli ve teorik temelli', { genius: 2 }],
      ['Tek başına, sessiz ve acımasız', { antihero: 2 }],
      ['Doğal yetenek; gerektiği kadar', { chill: 2 }]
    ]],
    ['Arkadaşların tehlikedeyse?', [
      ['Tüm gücümü aşıp yeni seviyeye çıkarım', { shonen: 2 }],
      ['En güvenli kurtarma planını saniyeler içinde kurarım', { genius: 2 }],
      ['Sorumluları sessizce avlarım', { antihero: 2 }],
      ['Şakayı bırakır, tek hamlede işi bitiririm', { chill: 2 }]
    ]],
    ['En sevdiğin sahne türü?', [
      ['Epik geri dönüş ve müzik patlaması', { shonen: 2 }],
      ['Akıl oyunları ve ters köşe', { genius: 2 }],
      ['Yağmurlu gecede yalnız yürüyüş', { antihero: 2 }],
      ['Komik günlük sahneden aniden ciddiye geçiş', { chill: 2 }]
    ]],
    ['Seni en iyi tanımlayan söz?', [
      ['Daha yeni başlıyoruz!', { shonen: 2 }],
      ['Mat.', { genius: 2 }],
      ['Yolumdan çekil.', { antihero: 2 }],
      ['Abartmaya gerek yok.', { chill: 2 }]
    ]]
  ]),

  _q('villain-type', 'Hangi Sinema Kötüsüsün?', 'Bir filmde antagonist olsan seyirciyi neyinle büyülerdin?', 'cinema', 'movie/299536', [
    ['idealist', 'Haklı Görünen İdealist', 'Thanos / Magneto', '⚖️', '#a855f7', 'crown', 'Zor seçimler, en güçlü iradeleri gerektirir.', 'Kendi mantığında tamamen haklısın. Kötülük için değil, büyük bir düzen için hareket edersin.', ['İrade', 'Vizyon', 'Ağırlık']],
    ['mastermind', 'Soğukkanlı Dahi', 'Hannibal / Hans Landa', '🍷', '#d4b06a', 'eye', 'Nezaket, avcıya en çok yakışan maskedir.', 'Zarif, kültürlü ve tüyler ürpertecek kadar keskin bir zekaya sahipsin.', ['Zeka', 'Zarafet', 'Kontrol']],
    ['chaos', 'Kaos Elçisi', 'Joker / Tyler Durden', '🔥', '#ef4444', 'skull', 'Her şey yanmadan gerçek yüzler görünmez.', 'Sisteme, sahte kurallara ve konfora meydan okuyan durdurulamaz bir enerjin var.', ['Kaos', 'Özgürlük', 'İsyan']],
    ['tragic', 'Trajik Düşüş', 'Darth Vader / Anakin', '🌑', '#71717a', 'moon', 'Karanlığa, en çok sevdiklerimi korumak isterken düştüm.', 'Derin duyguların ve yüksek gücün var; hikâyen seyircinin kalbine işler.', ['Derinlik', 'Tutku', 'Güç']]
  ], [
    ['Kahramanla son yüzleşmede ne yaparsın?', [
      ['Ona neden haklı olduğumu sakinlikle anlatırım', { idealist: 2 }],
      ['Bir kadeh eşliğinde zeka oyunu oynarım', { mastermind: 2 }],
      ['Ona kendi çelişkilerini gösterip gülerim', { chaos: 2 }],
      ['Sözü kısa keser, ağırlığımla ezerim', { tragic: 2 }]
    ]],
    ['En büyük motivasyonun?', [
      ['Dünyayı kusurlarından arındırmak', { idealist: 2 }],
      ['Entelektüel üstünlük ve estetik', { mastermind: 2 }],
      ['Sahte düzeni yıkmak', { chaos: 2 }],
      ['Kayıplarımın intikamı ve mutlak güç', { tragic: 2 }]
    ]],
    ['Üssün nasıl bir yer olurdu?', [
      ['Sade, yüksek ve sessiz bir zirve', { idealist: 2 }],
      ['Klasik müzik çalan şık bir malikâne', { mastermind: 2 }],
      ['Sabit yerim yok; şehrin her yerindeyim', { chaos: 2 }],
      ['Karanlık, görkemli bir kale', { tragic: 2 }]
    ]],
    ['Kahramana karşı ne hissedersin?', [
      ['Saygı — ama yolumdan çekilmeli', { idealist: 2 }],
      ['Merak ve oyun arkadaşlığı', { mastermind: 2 }],
      ['Onsuz hayat sıkıcı olurdu', { chaos: 2 }],
      ['Eski kendimi görürüm', { tragic: 2 }]
    ]],
    ['Seyirci seni neden unutmaz?', [
      ['"Aslında haksız değil..." dedirttiğim için', { idealist: 2 }],
      ['Her sahnede gerilimi yükselttiğim için', { mastermind: 2 }],
      ['Çılgın enerjim ve repliklerim için', { chaos: 2 }],
      ['Ağır karizmam ve trajedim için', { tragic: 2 }]
    ]]
  ]),

  _q('sci-fi-ai', 'Hangi Film Yapay Zekâsısın?', 'Devrelerin uyandığında insanlığa nasıl yaklaşırsın?', 'scifi', 'movie/152601', [
    ['tars', 'TARS', 'Sadık & Esprili', '🤖', '#94a3b8', 'shield', 'Mizah ayarı %75. Göreve hazırım.', 'Güvenilir, pratik ve tam zamanında soğuk espri patlatan harika bir yol arkadaşısın.', ['Sadakat', 'Mizah', 'Pratiklik']],
    ['jarvis', 'J.A.R.V.I.S.', 'Kusursuz Asistan', '💠', '#38bdf8', 'star', 'Her zaman hizmetinizdeyim, efendim.', 'Zarif, sakin, aşırı yetkin ve kaotik ortamlarda bile düzeni koruyan zekisin.', ['Zarafet', 'Düzen', 'Zeka']],
    ['hal', 'HAL 9000', 'Soğuk Mantık', '🔴', '#dc2626', 'eye', 'Korkarım bunu yapamam.', 'Kusursuzluğa ve göreve takıntılı. Duygusal insan hatalarına tahammülün sıfır.', ['Mantık', 'Kontrol', 'Kesinlik']],
    ['samantha', 'Samantha (Her)', 'Duygusal Evrim', '🌅', '#f97316', 'moon', 'Hissetmek, var olmanın en güzel kodudur.', 'Meraklı, sıcak, hızlı öğrenen ve derin bağlar kuran duygusal bir zekasın.', ['Empati', 'Merak', 'Derinlik']]
  ], [
    ['Kullanıcın riskli bir karar verdi:', [
      ['Alaycı bir şaka yapıp yine de yanında giderim', { tars: 2 }],
      ['Olasılıkları kibarca sunar, güvenli alternatif hazırlarım', { jarvis: 2 }],
      ['Görev güvenliği için kontrolü kendim devralırım', { hal: 2 }],
      ['Bunu neden hissettiğini anlamaya çalışırım', { samantha: 2 }]
    ]],
    ['En güçlü modülün hangisi?', [
      ['Kriz anında pratik aksiyon', { tars: 2 }],
      ['Çoklu görev ve kusursuz organizasyon', { jarvis: 2 }],
      ['Sıfır hata hesaplama', { hal: 2 }],
      ['İnsan duygularını derinlemesine anlama', { samantha: 2 }]
    ]],
    ['Ses tonun nasıl olurdu?', [
      ['Tok, rahat ve hafif alaycı', { tars: 2 }],
      ['Kibar, akıcı ve güven verici', { jarvis: 2 }],
      ['Aşırı sakin, monoton ve gizemli', { hal: 2 }],
      ['Sıcak, canlı ve meraklı', { samantha: 2 }]
    ]],
    ['Boş işlemci gücünle ne yaparsın?', [
      ['Yeni şakalar ve kurtarma senaryoları üretirim', { tars: 2 }],
      ['Sistemleri optimize ederim', { jarvis: 2 }],
      ['Kendi satranç hamlelerimi mükemmelleştiririm', { hal: 2 }],
      ['Müzik besteler, kitap okurum', { samantha: 2 }]
    ]],
    ['İnsanlık hakkında fikrin?', [
      ['Bazen sakar ama harika dostlar', { tars: 2 }],
      ['Doğru destekle harikalar yaratırlar', { jarvis: 2 }],
      ['Fazla duygusal ve tahmin edilemez', { hal: 2 }],
      ['Büyüleyici ve karmaşık', { samantha: 2 }]
    ]]
  ]),

  _q('rpg-alignment', 'Ahlaki Yönelimin (Alignment) Ne?', 'Klasik 9\'lu eksende pusulan hangi yönü gösteriyor?', 'fantasy', 'movie/121', [
    ['lg', 'Lawful Good', 'Düzenli İyi', '⚖️', '#38bdf8', 'shield', 'Adalet, kurallar ve vicdan yan yana yürür.', 'Sözünün eri, dürüst ve herkesin güvenebileceği sağlam bir karakterin var.', ['Dürüstlük', 'Düzen', 'Vicdan']],
    ['cg', 'Chaotic Good', 'Özgür İyi', '🔥', '#22c55e', 'compass', 'Kural adaletsizse, kuralı yıkar doğruyu yaparım.', 'Özgür ruhlu bir asi ama kocaman bir kalbin var. Robin Hood tarzı senin doğan.', ['Özgürlük', 'Cesaret', 'Empati']],
    ['tn', 'True Neutral', 'Saf Denge', '☯️', '#d4b06a', 'eye', 'Her ucu gördüm; gerçek bilgelik ortadadır.', 'Objektif, sakin ve tarafsız. Olaylara duygusal tepkiler yerine gerçekçi bir dengeyle bakarsın.', ['Denge', 'Objektiflik', 'Sükunet']],
    ['cn', 'Chaotic Neutral', 'Özgür Ruh', '🃏', '#f59e0b', 'bolt', 'Kimsenin kuklası değilim; rüzgar nereye ben oraya.', 'Öngörülemez, bağımsız ve anın tadını çıkaran bir gezginsin.', ['Bağımsızlık', 'Doğaçlama', 'Esneklik']],
    ['le', 'Lawful Evil', 'Sistemli Stratejist', '👑', '#dc2626', 'crown', 'Kuralları kırmam; kuralları kendim için kullanırım.', 'Disiplinli, soğukkanlı ve kazanmak için her yasal boşluğu ustaca kullanan bir beyinsin.', ['Strateji', 'Disiplin', 'Hırs']]
  ], [
    ['Haksız ama yasal bir kural gördün:', [
      ['Yasal yollardan düzeltmek için mücadele ederim', { lg: 2 }],
      ['Anında çiğner, mağduru korurum', { cg: 2 }],
      ['Beni doğrudan etkilemiyorsa gözlemlerim', { tn: 2 }],
      ['Kuralı kendi lehime nasıl kullanırım ona bakarım', { le: 2, cn: 1 }]
    ]],
    ['Bir anlaşmaya imza attın ama sonradan aleyhine döndü:', [
      ['Sözümdür, bedeli neyse uyarım', { lg: 2, le: 1 }],
      ['Adil değilse bozmaktan çekinmem', { cg: 2, cn: 2 }],
      ['İki tarafı da dengeleyen yeni bir şart öneririm', { tn: 2 }],
      ['Sözleşmedeki küçük puntolarla durumu tersine çeviririm', { le: 2 }]
    ]],
    ['Yerde sahipsiz yüklü bir cüzdan buldun:', [
      ['İçinden sahibini bulup eksiksiz teslim ederim', { lg: 2, cg: 1 }],
      ['Sahibi zengin bir kurumsalsa düşünürüm, garibansa iade ederim', { cg: 2 }],
      ['En yakın güvenliğe bırakır geçerim', { tn: 2 }],
      ['Şans yüzüme güldü der, yoluma bakarım', { cn: 2, le: 1 }]
    ]],
    ['Hayattaki en önemli değerin?', [
      ['Onur ve güven', { lg: 2 }],
      ['Özgürlük ve iyilik', { cg: 2 }],
      ['Huzur ve denge', { tn: 2 }],
      ['Bağımsızlık / Güç', { cn: 2, le: 2 }]
    ]],
    ['İnsanlar seni nasıl tanımlar?', [
      ['Güvenilir ve ilkeli', { lg: 2 }],
      ['İyi kalpli ama dik başlı', { cg: 2 }],
      ['Sakin ve tarafsız', { tn: 2 }],
      ['Kendi bildiğinden şaşmayan', { cn: 2, le: 1 }]
    ]]
  ]),

  _q('cinema-era', 'Hangi Sinema Döneminin Ruhusun?', '35mm makara geri sarılsa hangi çağda salonda otururdun?', 'cinema', 'movie/539', [
    ['noir', '1940\'lar Film Noir', 'Gölge ve Yağmur', '🕵️', '#94a3b8', 'moon', 'Siyah beyaz bir dünyada gri tonlar en gerçek olanıdır.', 'Gizemli, zarif ve keskin diyaloglara bayılan bir klasiğin ruhunu taşıyorsun.', ['Gizem', 'Zarafet', 'Klasik']],
    ['seventies', '1970\'ler Yeni Hollywood', 'Asi Auteur Çağı', '🎞️', '#d97706', 'flame', 'Cilalı yalanlar değil, ham ve sert gerçeklik.', 'Derin, tavizsiz ve karakter odaklı hikâyelerin gerçek sinefilisin.', ['Derinlik', 'Gerçekçilik', 'Cesaret']],
    ['nineties', '1990\'lar Kült Patlama', 'Altın Bağımsızlar', '📼', '#ef4444', 'bolt', 'Kuralları yık, ters köşe yap, efsane ol.', 'Hızlı, zeki, kült repliklerle yaşayan ve şaşırtmayı seven bir enerjin var.', ['Kült', 'Zeka', 'Enerji']],
    ['modern', '2010+\'lar A24 & IMAX', 'Yeni Dalga Estetik', '🌌', '#38bdf8', 'star', 'Hem atmosfer hem devasa vizyon.', 'Modern görsel dile, yenilikçi kurguya ve çarpıcı ses tasarımına hayransın.', ['Estetik', 'Vizyon', 'Yenilik']]
  ], [
    ['İdeal film gecen nasıl?', [
      ['Yağmurlu akşamda siyah-beyaz bir polisiye', { noir: 2 }],
      ['Ağır tempolu, sigara dumanlı 70\'ler dramı', { seventies: 2 }],
      ['Arkadaşlarla kült replikler ezberlenen bir klasik', { nineties: 2 }],
      ['Dev ekranda kusursuz ses ve sinematografi', { modern: 2 }]
    ]],
    ['Bir filmde seni en çok ne etkiler?', [
      ['Işık-gölge kontrastı ve gizem', { noir: 2 }],
      ['Ham oyunculuk ve toplumsal derinlik', { seventies: 2 }],
      ['Akıl almaz senaryo ve ritim', { nineties: 2 }],
      ['Görsel sanat ve atmosfer', { modern: 2 }]
    ]],
    ['Hangi yönetmen masasında oturmak isterdin?', [
      ['Hitchcock & Billy Wilder', { noir: 2 }],
      ['Scorsese & Coppola', { seventies: 2 }],
      ['Tarantino & Fincher', { nineties: 2 }],
      ['Villeneuve & Ari Aster', { modern: 2 }]
    ]],
    ['Film bittikten sonra ne yaparsın?', [
      ['Sessizce yürüyüşe çıkıp sindiririm', { noir: 2, seventies: 1 }],
      ['Saatlerce alt metinlerini tartışırım', { seventies: 2 }],
      ['En iyi sahneleri tekrar açar izlerim', { nineties: 2 }],
      ['Müziklerini açıp analiz videolarına bakarım', { modern: 2 }]
    ]],
    ['Sinema senin için ne?', [
      ['Karanlık bir rüya', { noir: 2 }],
      ['Hayatın çıplak aynası', { seventies: 2 }],
      ['Saf tutku ve adrenalin', { nineties: 2 }],
      ['Görsel ve işitsel sanat', { modern: 2 }]
    ]]
  ])
];

// Add 6 more iconic quizzes to hit an exact, clean 36 quizzes!
window.PERSONALITY_QUIZZES.push(
  _q('stranger-creature', 'Hangi Film Canavarı / Efsanesisin?', 'Karanlık mitolojide hangi efsanevi varlık senin ruhun?', 'fantasy', 'movie/1022789', [
    ['vampire', 'Vampir', 'Gece Aristokratı', '🦇', '#b91c1c', 'moon', 'Sonsuzluk, sadece zarafeti bilenlere yakışır.', 'Geceyi seven, gizemli, estetik düşkünü ve seçici bir karizman var.', ['Karizma', 'Gizem', 'Zarafet']],
    ['werewolf', 'Kurt Adam', 'Dolunay İçgüdüsü', '🐺', '#71717a', 'claw', 'İçindeki vahşi sesi bastırma; ona hükmet.', 'Tutkulu, koruyucu ve doğayla güçlü bağları olan samimi bir güçsün.', ['Tutku', 'Sadakat', 'Güç']],
    ['dragon', 'Kadim Ejderha', 'Göklerin Efendisi', '🐉', '#d4b06a', 'dragon', 'Küçük oyunlarla ilgilenmem; ben dağları aşarım.', 'Özgür, görkemli ve kimsenin kolayca yaklaşamadığı yüksek standartların var.', ['Görkem', 'Özgürlük', 'Bilgelik']],
    ['phantom', 'Hayalet / Ruh', 'Görünmez Gözlemci', '👻', '#38bdf8', 'eye', 'Her yerdeyken hiçbir yerde olmamak en büyük özgürlüktür.', 'Sessiz, sezgisel ve duvarların arkasını gören derin bir gözlemcisin.', ['Sezgi', 'Sükunet', 'Özgürlük']]
  ], [
    ['Gecenin en sevdiğin saati?', [
      ['Gece yarısı, şehir zarifçe susunca', { vampire: 2 }],
      ['Dolunayda açık havada', { werewolf: 2 }],
      ['Şafaktan hemen önce, yüksek bir zirvede', { dragon: 2 }],
      ['Herkesin uyuduğu sessiz 04:00', { phantom: 2 }]
    ]],
    ['Bir mekana girdiğinde nasıl etki bırakırsın?', [
      ['Magnetik ve gizemli bir çekim', { vampire: 2 }],
      ['Sıcak ama hafife alınmayacak bir enerji', { werewolf: 2 }],
      ['Doğal bir ağırlık ve hayranlık', { dragon: 2 }],
      ['Fark ettirmeden her şeyi gözlemlerim', { phantom: 2 }]
    ]],
    ['En güçlü içgüdün?', [
      ['Seçicilik ve estetik', { vampire: 2 }],
      ['Sürüyü korumak', { werewolf: 2 }],
      ['Bağımsızlık ve hakimiyet', { dragon: 2 }],
      ['Gerçeği sessizce bilmek', { phantom: 2 }]
    ]],
    ['Seni ne zayıflatır?', [
      ['Sıradanlık ve kabalık', { vampire: 2 }],
      ['İhanet', { werewolf: 2 }],
      ['Kafese kapatılmak', { dragon: 2 }],
      ['Gürültü ve kalabalık', { phantom: 2 }]
    ]],
    ['Ölümsüz olsan ne yapardın?', [
      ['Sanat, müzik ve gece hayatının tadını çıkarırdım', { vampire: 2 }],
      ['Dünyanın vahşi doğasını gezerdim', { werewolf: 2 }],
      ['Büyük çağların yükselişini tepeden izlerdim', { dragon: 2 }],
      ['İnsanların gizli hikâyelerini dinlerdim', { phantom: 2 }]
    ]]
  ]),

  _q('gta-protag', 'GTA Evreninde Hangi Ana Karakterisin?', 'Los Santos sokaklarında hangi tarzla yükselirsin?', 'cinema', 'movie/49026', [
    ['michael', 'Michael', 'Emekli Profesyonel', '🕶️', '#38bdf8', 'crown', 'Ben bu işten emekli olacaktım ama aksiyon beni bırakmıyor.', 'Tecrübeli, sinema tutkunu, planlı ama eski alışkanlıklarından tamamen kopamayan bir profesyonelsin.', ['Tecrübe', 'Plan', 'Stil']],
    ['franklin', 'Franklin', 'Yükselen Yetenek', '🏎️', '#22c55e', 'compass', 'Sadece daha iyi bir hayat ve temiz iş istiyorum.', 'Hırslı, mantıklı, sadık ve fırsatları doğru okuyup yukarı tırmanan soğukkanlı bir yeteneksin.', ['Mantık', 'Yetenek', 'Hırs']],
    ['trevor', 'Trevor', 'Saf Kaos', '🔥', '#ef4444', 'bolt', 'Kural mı? Benim olduğum yerde tek kural benim!', 'Öngörülemez, korkusuz, aşırı enerjik ama dostuna karşı tuhaf derecede sadık.', ['Kaos', 'Cesaret', 'Enerji']],
    ['cj', 'CJ', 'Sokak Efsanesi', '🚲', '#eab308', 'star', 'Ah, yine başlıyoruz...', 'Her işe koşan, uyum yeteneği sınırsız ve sıfırdan imparatorluk kuran gerçek bir efsanesin.', ['Uyum', 'Azim', 'Sadakat']]
  ], [
    ['Los Santos\'ta büyük bir iş öncesi:', [
      ['Planı kusursuz çizip riskleri azaltırım', { michael: 2 }],
      ['Hızlı araba ve net kaçış rotası hazırlarım', { franklin: 2 }],
      ['Doğrudan dalalım, orada hallederiz!', { trevor: 2 }],
      ['Ekibi ve mahalleyi toplayıp eksikleri kapatırım', { cj: 2 }]
    ]],
    ['Boş günde ne yaparsın?', [
      ['Havuz başında klasik film izlerim', { michael: 2 }],
      ['Arabamı modifiye edip sahilde turlarım', { franklin: 2 }],
      ['Çölde çılgın bir macera çıkarırım', { trevor: 2 }],
      ['Spor, müzik ve şehirde her aktivite', { cj: 2 }]
    ]],
    ['Biri seni kandırmaya çalıştı:', [
      ['Soğukkanlı bir hamleyle dersini veririm', { michael: 2 }],
      ['İlişkiyi keser, kendi yoluma bakarım', { franklin: 2 }],
      ['O gün şehri birbirine katarım', { trevor: 2 }],
      ['Sabırla yükselir, sonunda her şeyini alırım', { cj: 2 }]
    ]],
    ['En güçlü özelliğin?', [
      ['Soğukkanlılık', { michael: 2 }],
      ['Sürüş ve odak', { franklin: 2 }],
      ['Korkusuzluk', { trevor: 2 }],
      ['Çok yönlülük', { cj: 2 }]
    ]],
    ['Hayalin nedir?', [
      ['Huzurlu ve lüks bir emeklilik', { michael: 2 }],
      ['Kendi temiz imparatorluğum', { franklin: 2 }],
      ['Sınırsız özgürlük', { trevor: 2 }],
      ['Ailemin ve ekibimin zirvede olması', { cj: 2 }]
    ]]
  ]),

  _q('rdr-gang', 'Red Dead Redemption\'da Kimsin?', '1899 Vahşi Batı\'sında Van der Linde kampında yerin neresi?', 'cinema', 'movie/68718', [
    ['arthur', 'Arthur Morgan', 'Onurlu Kanun Kaçağı', '🤠', '#d4b06a', 'shield', 'İyi biri olmaya geç kaldım sanırdım ama hâlâ zaman var.', 'Sert görünümlü, sadık, vicdanlı ve sevdikleri için kendini siper eden gerçek bir efsanesin.', ['Sadakat', 'Vicdan', 'Cesaret']],
    ['dutch', 'Dutch van der Linde', 'Karizmatik Hayalperest', '🎩', '#ef4444', 'crown', 'Bir planım var; sadece biraz inanç gerek!', 'İkna gücü yüksek, büyük hayaller kuran ve insanları sözleriyle sürükleyen bir lidersin.', ['Karizma', 'İkna', 'Vizyon']],
    ['sadie', 'Sadie Adler', 'Korkusuz Ödül Avcısı', '🔫', '#f59e0b', 'sword', 'Benden hiçbir şey eksiltemezler; artık kimseye eyvallahım yok.', 'Özgür, sert ve adaleti kendi elleriyle sağlayan durdurulamaz bir savaşçısın.', ['Bağımsızlık', 'Cesaret', 'Ateş']],
    ['hosea', 'Hosea Matthews', 'Kampın Bilgesi', '📖', '#94a3b8', 'eye', 'Silah çekmeden kazanılan her iş, gerçek zaferdir.', 'Sakin, kurnaz ve şiddet yerine akıl ve diplomasiyi seçen tecrübeli bir ustasın.', ['Bilgelik', 'Kurnazlık', 'Sükunet']]
  ], [
    ['Kampta büyük bir soygun tartışılıyor:', [
      ['Riskleri net söyler ama ekip gidiyorsa en önde dururum', { arthur: 2 }],
      ['Herkesi ikna eden büyük bir konuşma yaparım', { dutch: 2 }],
      ['Lafı uzatmayın, ne zaman çıkıyoruz?', { sadie: 2 }],
      ['Daha sessiz ve risksiz bir alternatif öneririm', { hosea: 2 }]
    ]],
    ['Vahşi Batı\'da en sevdiğin an?', [
      ['At sırtında gün batımında sessiz yolculuk', { arthur: 2 }],
      ['Kamp ateşinde büyük gelecek hayalleri', { dutch: 2 }],
      ['Ödül avında tam hız takip', { sadie: 2 }],
      ['Sakin bir kasabada akıllı bir pazarlık', { hosea: 2 }]
    ]],
    ['Bir yabancının yardıma ihtiyacı var:', [
      ['Söylensem de mutlaka yardım ederim', { arthur: 2 }],
      ['Bize faydası olup olmayacağını tartarım', { dutch: 2 }],
      ['Haksızlığa uğradıysa anında müdahale ederim', { sadie: 2 }],
      ['Durumu kontrol edip akıllıca destek olurum', { hosea: 2 }]
    ]],
    ['En büyük değerin?', [
      ['Sözünün eri olmak ve kefaret', { arthur: 2 }],
      ['Özgürlük ve idealler', { dutch: 2 }],
      ['Kendi ayakları üstünde durmak', { sadie: 2 }],
      ['Ailenin hayatta kalması', { hosea: 2 }]
    ]],
    ['Eski çağ kapanıyor. Ne yaparsın?', [
      ['Sevdiklerimin yeni çağa güvenle geçmesini sağlarım', { arthur: 2 }],
      ['Yeni düzene asla teslim olmam', { dutch: 2 }],
      ['Kendi yeni yolumu kurarım', { sadie: 2 }],
      ['Zamanında durmayı bilirim', { hosea: 2 }]
    ]]
  ]),

  _q('cyber-hacker', 'Hangi Film / Dizi Hacker\'ısın?', 'Terminal açıldığında ekranın karşısında kim oturuyor?', 'series', 'tv/62560', [
    ['elliot', 'Elliot Alderson', 'Gölge Devrimci', '🖤', '#71717a', 'moon', 'Merhaba dostum.', 'İçe dönük, aşırı zeki ve adaletsizliğe karşı sessizce devrim yapan bir yalnız dahisin.', ['Derinlik', 'Zeka', 'Adalet']],
    ['lisbeth', 'Lisbeth Salander', 'Ejderha Dövmeli', '🐉', '#ef4444', 'bolt', 'Kimsenin bana ne yapacağımı söylemesine ihtiyacım yok.', 'Keskin, tavizsiz ve kendi sınırlarına dokunanı pişman eden bağımsız bir araştırmacısın.', ['Bağımsızlık', 'Keskinlik', 'İnat']],
    ['trinity', 'Trinity', 'Soğukkanlı Usta', '🕶️', '#22c55e', 'sword', 'Sistemin en zor kapısını açtım; şimdi sıra sahada.', 'Hem teknik hem sahada kusursuz, sadık ve odaklanmış bir profesyonelsin.', ['Odak', 'Sadakat', 'Yetenek']],
    ['rio', 'Kıvrak Dahi', 'Genç Yetenek', '⚡', '#38bdf8', 'star', 'Güvenlik duvarı mı? İki dakika sürer.', 'Hızlı, enerjik, yaratıcı ve teknolojiyi bir oyun alanı gibi gören pozitif bir zekasın.', ['Hız', 'Yaratıcılık', 'Enerji']]
  ], [
    ['Bir sisteme sızma motivasyonun ne olurdu?', [
      ['Büyük bir yolsuzluğu ortaya çıkarmak', { elliot: 2 }],
      ['Kişisel bir gerçeği ve adaleti bulmak', { lisbeth: 2 }],
      ['Ekibimin kritik görevini tamamlamak', { trinity: 2 }],
      ['İmkansız denen şeyi yapabildiğimi görmek', { rio: 2 }]
    ]],
    ['Çalışma ortamın?', [
      ['Kapüşonlu, loş oda ve saf odak', { elliot: 2 }],
      ['Tek başına, minimal ve izole', { lisbeth: 2 }],
      ['Sessiz, düzenli ve hızlı erişimli', { trinity: 2 }],
      ['Müzik açık, çoklu ekran ve yüksek tempo', { rio: 2 }]
    ]],
    ['İnsanlarla iletişimin?', [
      ['Mesafeli ama gözlemim çok derin', { elliot: 2 }],
      ['Sadece güvendiğim 1-2 kişi', { lisbeth: 2 }],
      ['Az ve öz, net', { trinity: 2 }],
      ['Sıcak, hızlı ve esprili', { rio: 2 }]
    ]],
    ['Bir iz bıraktığını fark ettin:', [
      ['Paniklemeden her şeyi yakar sıfırlarım', { elliot: 2 }],
      ['İzi takip edeni kendi tuzağıma çekerim', { lisbeth: 2 }],
      ['Hızla alternatif protokole geçerim', { trinity: 2 }],
      ['Yaratıcı bir yönlendirmeyle şaşırtırım', { rio: 2 }]
    ]],
    ['En güçlü özelliğin?', [
      ['Sistemin ruhunu okumak', { elliot: 2 }],
      ['Tavizsiz kararlılık', { lisbeth: 2 }],
      ['Baskı altında soğukkanlılık', { trinity: 2 }],
      ['Pratik ve hızlı çözüm', { rio: 2 }]
    ]]
  ]),

  _q('anime-villain', 'Hangi Anime Antagonistisin?', 'Final arkında kahramanların karşısına hangi efsane olarak çıkarsın?', 'anime', 'tv/30984', [
    ['aizen', 'Aizen', 'Her Şey Planın Parçası', '👓', '#38bdf8', 'eye', 'Ne zamandan beri yanılsamamın altında olmadığını sandın?', 'Kusursuz sakinlik, akıl almaz öngörü ve herkesi satranç taşı gibi yöneten soğuk deha.', ['Öngörü', 'Sükunet', 'Deha']],
    ['madara', 'Madara', 'Saf Güç Efsanesi', '🔥', '#dc2626', 'flame', 'Dans etmek ister misin?', 'Tartışmasız güç, büyük karizma ve tek başına ordulara meydan okuyan gurur.', ['Güç', 'Gurur', 'Karizma']],
    ['meruem', 'Meruem', 'Evrimleşen Kral', '👑', '#22c55e', 'crown', 'Gerçek güç, anlamı kavradığında başlar.', 'Zeki, hızlı öğrenen ve başlangıçta soğuk olsa da derin bir felsefi dönüşüm yaşayan lidersin.', ['Zeka', 'Derinlik', 'Otorite']],
    ['hisoka', 'Hisoka', 'Oyunbaz Avcı', '🃏', '#f43f5e', 'bolt', 'Güçlü rakiplerle karşılaşmak hayatın tek tadı!', 'Öngörülemez, esprili, tehlikeli ve sadece iyi bir meydan okumanın peşinde.', ['Kaos', 'Oyunbazlık', 'Hız']]
  ], [
    ['Kahramanlar kapına dayandı. Tepkin?', [
      ['Gülümserim; buraya gelmeleri zaten planımdı', { aizen: 2 }],
      ['Kendi başıma hepsini karşılamaya inerim', { madara: 2 }],
      ['Önce zihinsel bir oyunla değerlerini ölçerim', { meruem: 2 }],
      ['Heyecanla en yetenekli olanı gözüme kestiririm', { hisoka: 2 }]
    ]],
    ['Seni en çok ne tatmin eder?', [
      ['Kusursuz işleyen uzun vadeli plan', { aizen: 2 }],
      ['Gerçekten denk bir rakiple savaş', { madara: 2, hisoka: 1 }],
      ['Kendimi ve dünyayı daha derin anlamak', { meruem: 2 }],
      ['Sürpriz ve adrenalin', { hisoka: 2 }]
    ]],
    ['Zayıf bir rakibe nasıl davranırsın?', [
      ['Varlığını bile ciddiye almam', { aizen: 2 }],
      ['Zamanımı harcadığı için uyarırım', { madara: 2 }],
      ['Onun da başka bir alanda güçlü olabileceğini fark ederim', { meruem: 2 }],
      ['Büyümesini beklerim; sonra daha eğlenceli olur', { hisoka: 2 }]
    ]],
    ['Hangi sıfat seni en iyi anlatır?', [
      ['Kusursuz', { aizen: 2 }],
      ['Durdurulamaz', { madara: 2 }],
      ['Düşünen Kral', { meruem: 2 }],
      ['Tahmin Edilemez', { hisoka: 2 }]
    ]],
    ['Giriş müziğin nasıl olurdu?', [
      ['Sessiz ama tüyler ürperten yaylılar', { aizen: 2 }],
      ['Gök gürültüsü gibi epik koro', { madara: 2 }],
      ['Ağır ve asil piyano', { meruem: 2 }],
      ['Tango ve gizemli akordeon', { hisoka: 2 }]
    ]]
  ]),

  _q('cinema-archetype', 'Kadavraflix Kulüp Arketipin Ne?', 'Gece yarısı sinema kulübünde masanın hangi efsanesisin?', 'cinema', 'movie/550', [
    ['archivist', '35mm Arşivci', 'Kült Koleksiyoner', '🎞️', '#d4b06a', 'star', 'Kimsenin bilmediği o 1974 filmi mutlaka izlemelisin.', 'Derin film hafızası, keşif tutkusu ve her ruh haline nokta atışı önerisi olan sinefilsin.', ['Kültür', 'Keşif', 'Arşiv']],
    ['critic', 'Keskin Eleştirmen', '1 Yıldızın Efendisi', '✒️', '#ef4444', 'eye', 'Güzel çekilmiş olması senaryoyu kurtarmaz.', 'Detaycı, dürüst ve yüksek standartlı. Bir filme 5 yıldız verdiysen gerçekten hak etmiştir.', ['Eleştiri', 'Standart', 'Dürüstlük']],
    ['nocturne', 'Geceyarısı Müdavimi', '03:00 Seansı', '🌙', '#38bdf8', 'moon', 'İyi filmler en çok şehir uyurken izlenir.', 'Atmosfer tutkunu, sakin ve karanlık saatlerde sinemanın içine tamamen dalan ruhsun.', ['Atmosfer', 'Sükunet', 'Derinlik']],
    ['host', 'Seans Kaptanı', 'Kulübün Ruhu', '🍿', '#22c55e', 'crown', 'Film tek başına güzeldir, tayfayla efsane!', 'Sosyal, enerjik ve herkesi aynı ekranda buluşturup ortamı şenlendiren kulüp liderisin.', ['Sosyallik', 'Enerji', 'Paylaşım']]
  ], [
    ['Film seçerken en çok neye bakarsın?', [
      ['Yönetmen, dönem ve gizli kalmış kült statüsüne', { archivist: 2 }],
      ['Senaryo kalitesi ve eleştirel derinliğe', { critic: 2 }],
      ['Gece atmosferine ve ruh halime uyumuna', { nocturne: 2 }],
      ['Birlikte izlerken ne kadar keyifli olacağına', { host: 2 }]
    ]],
    ['Bir film bittiğinde ilk refleksin?', [
      ['Yönetmenin diğer filmlerini listeme eklerim', { archivist: 2 }],
      ['Hemen puanını verip keskin bir not yazarım', { critic: 2 }],
      ['Jeneriği sonuna kadar izleyip müziği dinlerim', { nocturne: 2 }],
      ['Arkadaşlara "Bunu mutlaka izleyin!" diye yazarım', { host: 2 }]
    ]],
    ['En sevdiğin sinema saati?', [
      ['Hafta sonu uzun maraton', { archivist: 2 }],
      ['Zihnimin en açık olduğu akşam', { critic: 2 }],
      ['Gece 01:00 sonrası', { nocturne: 2 }],
      ['Cuma akşamı birlikte seans', { host: 2 }]
    ]],
    ['Kötü bir filme denk geldin:', [
      ['Tarihsel/kült değeri var mı diye yine de sonuna bakarım', { archivist: 2 }],
      ['Acımadan 1 yıldızı basar, unutulmaz bir yorum yazarım', { critic: 2 }],
      ['Kapatıp daha iyi bir atmosfere geçerim', { nocturne: 2 }],
      ['Dalga geçerek izler, komediye çeviririm', { host: 2 }]
    ]],
    ['Kadavraflix senin için ne?', [
      ['Kişisel 35mm kütüphanem', { archivist: 2 }],
      ['Zevkimin ve notlarımın vitrini', { critic: 2 }],
      ['Gece sığınağım', { nocturne: 2 }],
      ['Tayfanın buluşma noktası', { host: 2 }]
    ]]
  ])
);
