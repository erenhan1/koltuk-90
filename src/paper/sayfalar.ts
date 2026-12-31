import type { Page } from "./gazete.ts";
/** Front pages by event id, one per option. Banner and deck come from the game's own headline; `big: 1` puts its second half in the banner. */
export const PAGES: Record<string, Page[]> = {
  s2: [
    { kick: "DEVLET TEKELİ DELİNDİ", hava: "Çatıda durulacak gibi değil, yine de çıkan çok.", kupon: ["KUPON 1", "30 kupona bir tencere. Kapağı ayrıca."], cap: "Çatıda tek tartışma var: Biraz sağa mı, biraz sola mı?",
      body: ["Almanya'dan uyduyla yayın yapan ilk özel kanal evlere girdi. Hükümet izin de vermedi, yasak da koymadı; millet bunu izin saydı.", "Başkentte çanak satan dükkânların önünde kuyruk var. Ustalar randevuyu haftaya veriyor.", "Devlet kanalı yayınına her zamanki gibi devam etti. İzleyen olup olmadığı bilinmiyor."],
      side: [["Kumanda kavgası", "Tek kanala alışan evlerde yeni dert: Kumanda kimde kalacak? Babalar kararlı, çocuklar daha hızlı."], ["Ortak homurdandı", "Koalisyon ortağı 'Bize soran olmadı' dedi. Soran gerçekten olmamış."]],
      ads: [["ÇANAK KURULUR", "Kar yağarsa da geliriz."], ["SATILIK", "Çatı anteni, az kullanılmış."], ["ARANIYOR", "Çatıya çıkıp inmeyen usta."]] },
    { kick: "ÇANAK YASAK, BALKON SERBEST", hava: "Açık. Balkonlarda yer yer battaniye.", kupon: ["KUPON 1", "30 kupona bir battaniye. Çanak boyu da var."], cap: "Balkonda battaniye altında duran cisim için ev sahibi: 'Turşu.'",
      body: ["Hükümet uydudan yapılan özel yayını kanunsuz ilan etti. Ekipler çatıları tek tek dolaşacak.", "Karardan bir saat sonra başkentte çatılar boşaldı, balkonlar doldu. Battaniye satışında görülmemiş artış var.", "Kapıcılar tanıklık etmek istemiyor. Bir kapıcı 'Ben yukarı bakmam' dedi."],
      side: [["Turşu mevsimi", "Mayıs ayında balkonuna turşu kurduğunu söyleyenlerin sayısı bir günde katlandı. Zabıta da şaşkın."], ["Kanal konuştu", "Kanalın sahibi: 'Bugünü unutmayız.' Ankara'da bu cümleyi not eden oldu."]],
      ads: [["BATTANİYE", "Çift kişilik, çanaklık."], ["KİRALIK BALKON", "Güneye bakar, komşusu sessiz."], ["ARANIYOR", "Yukarı bakmayan kapıcı."]] },
  ],
  s14: [
    { kick: "BİLGİSAYARLAR KONUŞTU", hava: "Hatlarda yoğunluk. Hafta sonu düşme bekleniyor.", kupon: ["KUPON 14", "60 kupona ansiklopedi. 1. cilt: A'dan A'ya."], cap: "Heyet ekrana baktı. Yetkili: 'Birazdan gelir.'",
      body: ["Ankara'da bir üniversite kiralık hatla Amerika'ya bağlandı. Hükümet ödeneği verdi, sonra ne aldığını sordu.", "Yetkililer internetin nerede durduğunu göstermekte zorlandı. Bir bakan kasanın arkasına baktı, bulamadı.", "İlk mesaj karşıya ulaştı. Cevap da geldi ama İngilizce olduğu için tercüme bekleniyor."],
      side: [["Kapanıyor mu?", "Vatandaş merak ediyor: Akşam mesai bitince internet kapanıyor mu? Yetkili: 'Işığı söndürürüz.'"], ["Fare istemezük", "Bir dairede bilgisayarın faresi için ilaçlama talep edildi. Yazı işleme kondu."]],
      ads: [["BİLGİSAYAR KURSU", "Açma ve kapama bir arada."], ["DAKTİLO TAMİRİ", "Telaş etmeyin, buradayız."], ["ARANIYOR", "İngilizce bilen memur."]] },
    { big: 1, deck: "Başbakan'dan bilgisayarcılara: Faksımız var ya!", kick: "İNTERNETE KAPI GÖSTERİLDİ", hava: "Kâğıt yağışlı. Rulo sıkışmasına dikkat.", kupon: ["KUPON 14", "60 kupona bir rulo faks kâğıdı."], cap: "Dairenin bilgisayarı dantelin altında, dairenin faksı iş başında.",
      body: ["Üniversitenin internet ödeneği reddedildi. Başbakan 'Faksımız var ya' dedi, toplantı erken bitti.", "Karar bütün dairelere faksla bildirildi. Dairelerin yarısı kâğıt bittiği için kararı alamadı.", "Üniversite hattını kendi imkânıyla açık tutuyor. Bir hoca: 'Biz bekleriz, o beklemez.'"],
      side: [["Dantel örtüldü", "Bir bakanlıkta bilgisayarın üstüne dantel ve vazo kondu. Memurlar odanın açıldığını söylüyor."], ["Gençler şaşkın", "Öğrenciler 'Dünya konuşuyor' dedi. Makam 'Konuşsun, bize faks çeksin' diye cevapladı."]],
      ads: [["FAKS KÂĞIDI", "Toptan. Devlete vadeli."], ["DANTEL", "Ekran boyu, siparişle."], ["SATILIK", "Bilgisayar. Hiç açılmadı."]] },
  ],
  s23: [
    { kick: "TELSİZ DEĞİL, TELEFON", hava: "Kapsama alanı parçalı. Tepeler çekiyor.", kupon: ["KUPON 7", "90 kupona telefon kılıfı. Telefon sizden."], cap: "Tarihi an: Başbakan duymadı, gazeteciler de.",
      body: ["Ülkenin ilk cep telefonu şebekesi açıldı. İlk aramayı canlı yayında Başbakan yaptı.", "Konuşma kısa sürdü. 'Alo'dan sonra hat gitti, tören devam etti.", "Cihaz tuğla büyüklüğünde. Cebe girdiğini gören yok ama adı şimdilik böyle kaldı."],
      side: [["Kim aradı?", "Başbakan'ın kimi aradığı açıklanmadı. Karşı taraf 'Yanlış numara' deyip kapatmış."], ["Terziye iş çıktı", "Terziler ceplerin büyütülmesi için sipariş alıyor. Tek cep, iki kat astar."]],
      ads: [["CEP BÜYÜTÜLÜR", "Pantolon, ceket, palto."], ["JETON", "Elde kaldı, tanesine bakmam."], ["KAYIP", "Telefonum. Bulan arasın."]] },
    { big: 1, deck: "Başbakan'a göre sokakta telefonla kimse konuşmaz", kick: "CEP TELEFONUNA SOĞUK DUŞ", hava: "Kulübe önleri kalabalık, içleri buğulu.", kupon: ["KUPON 7", "90 kupona bir avuç jeton."], cap: "Vatandaş kulübede sırasını bekliyor. En öndeki 'Bir dakika' diyeli epey oldu.",
      body: ["Ülkenin ilk cep telefonu şebekesi törensiz açıldı. Başbakan tanıtım cihazını masada bıraktı.", "Şebekeciler sözü duyunca sustu. Sonra hep birlikte telefona sarıldılar.", "Kulübe kuyruğundakiler ikiye bölündü: Yarısı Başbakan'a hak verdi, yarısı fiyat sordu."],
      side: [["Bahse girdiler", "Bir kahvede bu işin tutup tutmayacağına bahis açıldı. Kaybeden, kazananı arayacak."], ["Sekreter meraklı", "Masada kalan cihaz iki kere çaldı. Makamda açmayı bilen çıkmadı."]],
      ads: [["JETON", "Bozuk para kabul edilir."], ["DEVREN", "Kulübe önü simit tezgâhı."], ["ARANIYOR", "Kısa konuşan kiracı."]] },
  ],
  s26: [
    { big: 1, deck: "5 Nisan sabahı etiketler yetişemedi", kick: "ACI REÇETE İMZALANDI", fiyat: "Fiyatı: Bakkala sorunuz", hava: "Her yerde yükseliyor.", kupon: ["KUPON 5", "Kupon sayısı 30'dan 60'a çıkmıştır."], cap: "Bakkal etiketi yazdı, sildi, yine yazdı. Sonunda tebeşire geçti.",
      body: ["Hükümet acı reçeteyi imzaladı: Zam, devalüasyon, bir de sabır. Sabrın fiyatı açıklanmadı.", "Bakkallar sabah etiketi yazdı, öğlen sildi. Akşam yazmaktan vazgeçen de var.", "Hazine 'Kasa nefes aldı' diyor. Mutfaktan henüz ses gelmedi."],
      side: [["Eski fiyat hatıra", "Bir müşteri dünkü etiketi eve götürmek istedi. Çerçeveletip salona asacakmış."], ["Piyasa duruldu", "Dolar imzadan sonra soluklandı. Döviz büfesinin önünde ilk defa oturacak yer var."]],
      ads: [["TEBEŞİR", "Beyaz. Bugünkü fiyatı sorun."], ["HESAP MAKİNESİ", "Sıfırı bol model."], ["TAKAS", "Kol saati verilir, yağ alınır."]] },
    { kick: "ACI REÇETE ERTELENDİ", fiyat: "Fiyatı: Akşama değişir", hava: "Dolar güneşli, lira kapalı.", kupon: ["KUPON 5", "30 kupona bir kumbara. İçi boş."], cap: "Tabelacı üçüncü kez merdivende. İnmesine gerek görülmedi.",
      body: ["Hazine'nin hazırladığı paket rafa kalktı. Gerekçe: Seçim yeni bitti, millet yorgun.", "Haber duyulunca döviz büfelerinin önü doldu. Tabeladaki rakam, okunana kadar değişiyor.", "Maaşını sabah alan bir memur, öğlene kadar yarısını kaybettiğini hesapladı. Hiç harcamamıştı."],
      side: [["Raf dolu", "Paketin konduğu rafta yer kalmadı. Eskilerin üstüne konduğu öğrenildi."], ["Yastık altı", "Döviz bozduran yok. Yastıklar yükseldi, boyunlar tutuldu."]],
      ads: [["YASTIK", "Geniş, bol astarlı."], ["MERDİVEN", "Tabelacıya kiralık."], ["ARANIYOR", "Borcunu lirayla isteyen dost."]] },
    { kick: "ZAMMIN ZAMMI GERİ ALINDI", deck: "Bordroyla gelen, makbuzla gitti", fiyat: "Fiyatı: Geri alınmaz", hava: "Cüzdanlarda çekilme. Akşama ayaz.", kupon: ["KUPON 5", "Dağıtılan kuponlar geri toplanıyor."], cap: "Veznede ters kuyruk: Bu kez para alan yok, veren var.",
      body: ["Hükümet seçimden önce dağıttığı zammı geri istedi. Karşılığında acı reçete biraz hafifledi.", "Memurlar bordroyu çerçeveletmişti. Çerçeveler şimdi duvardan iniyor.", "Hazine rakamdan memnun. Koalisyon ortağı ise 'O zammı biz vermiştik' diyerek kapıyı çarptı."],
      side: [["Harcandı bile", "Bir memur 'Zam buzdolabı oldu, buyursun alsınlar' dedi. Hazine buzdolabını kabul etmedi."], ["Oylar kimde?", "Bir seçmen sordu: 'Zam geri gidiyor, oy da geri geliyor mu?' Cevap için yazı bekleniyor."]],
      ads: [["ÇERÇEVE", "Bordro boyu, ikinci el."], ["BUZDOLABI", "Zamlıyken alındı."], ["ARANIYOR", "Zammını harcamamış memur."]] },
  ],
  s39: [
    { kick: "TENCERENİN SESİ DUYULDU", hava: "Akşam 21.00'e kadar açık, sonra yine açık.", kupon: ["KUPON 21", "30 kupona yeni tencere. Eskisi yamuldu."], cap: "Saat 21.01: Mahallede bütün pencereler yeniden aydınlandı.",
      body: ["Milyonlarca ev haftalardır her akşam 21.00'de ışığını söndürüyordu. Ankara sonunda 'Mesajı aldım' dedi.", "Dosyanın açılması için talimat verildi. Mahalleli temkinli: 'Açılsın, okuyalım, sonra konuşuruz.'", "Tencereler dolaba kalktı ama kapıya yakın rafa. Bir hanım: 'Elimin altında dursun' dedi."],
      side: [["Kepçe emekli", "Haftalardır çalınan kepçelerin çoğu eğrildi. Çorbayı artık sol taraftan alıyor."], ["Karargâh soğuk", "Dosyanın açılması bazı odalarda hoş karşılanmadı. Telefonlar kısa kesiliyor."]],
      ads: [["TENCERE DÜZELTİLİR", "Kapağı da olur."], ["AMPUL", "Aç kapa yapmaya dayanıklı."], ["TEŞEKKÜR", "21.00'de susan bebeğe."]] },
    { kick: "SAAT 21.00, IŞIK YOK", hava: "Akşam 21.00'de ani karanlık, yer yer tencere.", kupon: ["KUPON 21", "30 kupona bir kutu mum."], cap: "Saat 21.00: Bir pencerede ışık kaldı. Onun da düğmesi bozukmuş.",
      body: ["Işık söndürme eylemi için söylenen söz mahallede çabuk duyuldu. Ertesi akşam sönen ev sayısı ikiye katlandı.", "Balkonlara çıkan aileler tencere tava çaldı. Ses makam odasından duyuldu, pencere kapatıldı.", "Eylemi önceki akşam unutanlar da bu kez saat kurdu. Biri: 'Hatırlattığı için sağ olsun' dedi."],
      side: [["Mum kalmadı", "Bakkallarda mum bitti. Doğum günü mumu isteyene 'Kaç yaş?' diye soruluyor."], ["Ritim tuttu", "Üç apartman aynı tempoda buluştu. Dördüncü apartman hâlâ yarım vuruş geriden geliyor."]],
      ads: [["TAVA", "Sesi gür, sapı sağlam."], ["ÇALAR SAAT", "21.00'e ayarlı gelir."], ["ARANIYOR", "Tempo tutabilen komşu."]] },
  ],
  s58: [
    { kick: "AVRUPA'NIN KUPASI BİZDE", fiyat: "Fiyatı: Bugün bizden", hava: "Güneşli. Gece de güneşliydi.", kupon: ["KUPON 90+30", "Kuponsuz poster: Kupa ve biz."], cap: "Kupa Ankara'da. Taşımak için sıraya giren vekil sayısı takımdan fazla.",
      body: ["Bir Türk takımı ilk kez Avrupa kupası kazandı. Kupa penaltılarla geldi, uyku gelmedi.", "Takım Meclis'te ağırlandı. İktidar ve muhalefet yıllar sonra ilk kez aynı anda ayağa kalktı.", "Kupayla fotoğraf çektirmek isteyenlerin kuyruğu koridoru aştı. Kupa yorgun, keyfi yerinde."],
      side: [["Ses gitti", "Eczanelerde boğaz pastili tükendi. Ülke bu sabah fısıltıyla konuşuyor."], ["Ofsaytı anlattı", "Bir vekil kürsüde ofsayt kuralını anlattı. İlk kez bütün sıralar sonuna kadar dinledi."]],
      ads: [["BAYRAK", "Balkon boyu, son üç adet."], ["KORNA TAMİRİ", "Dün geceden kalanlara."], ["KAYIP", "Sol ayakkabı, meydanda."]] },
    { deck: "Silah sustu, davul konuştu", kick: "BU KEZ HAVAYA YALNIZ ŞAPKA ATILDI", fiyat: "Fiyatı: Bugün bizden", hava: "Konfeti yağışlı, sabaha doğru simit.", kupon: ["KUPON 90+30", "30 kupona bir düdük. Komşuya sorunuz."], cap: "Meydan sabaha kadar doluydu. Havaya atılanlar: Şapka, atkı, bir de terlik.",
      body: ["Bir Türk takımı ilk kez Avrupa kupası kazandı, sokaklar bayram yerine döndü.", "Hükümetin 'Silah atmayın' genelgesi mahallelere dağıtıldı. Kahvelerin camına maç programının yanına asıldı.", "Gece davul, korna ve düdükle geçti. Sabah meydanı süpürenler de aynı şarkıyı söylüyordu."],
      side: [["Davulcu bitkin", "Bir davulcu yedi düğünlük davul çaldığını söyledi. Ücretini sarılarak ödemişler."], ["Genelge çerçevede", "Bir kahveci genelgeyi çerçeveletti: 'İlk defa bir kâğıt işe yaradı.'"]],
      ads: [["DÜDÜK", "İade alınmaz."], ["BOĞAZ PASTİLİ", "Nane, limon, zafer."], ["BULUNDU", "Terlik, sağ teki, meydanda."]] },
  ],
};

/** After the 1991 election decision the 5 April card returns with other headlines; these lines belong to them. */
const ALT: Record<string, Partial<Page>> = {
  "Seçimde verdi, 5 Nisan'da faiziyle aldı": {},
  "Eski zamların faturası büyüdü, dolar tavanı deldi": { big: 1, deck: "Eski zamların faturası büyüdü" },
  "5 Nisan sabahı: Zam var, kasa ayakta": { big: 1, deck: "5 Nisan sabahı korkulandan sakin geçti" },
  "Acı reçete taksite bağlandı": { kick: "PEŞİNATSIZ FEDAKÂRLIK", deck: "Dar gelirliye kolaylık: Aynı ilaç, küçük kaşık", fiyat: "Fiyatı: 6 taksitle", hava: "Aylara yayılan serinlik.", kupon: ["KUPON 5", "30 kupona taksit defteri. Defter peşin."], cap: "Veznede uzun kuyruk. Duvardaki takvim şimdiden dolu.",
    body: ["Hükümet acı reçeteyi aylara yaydı. Dar gelirli korunacak, geri kalan sırasını bekleyecek.", "Eczacılar benzetmeyi beğendi: 'Aç karnına değil, tok karnına. Tabii tok olan varsa.'", "Koalisyon ortağı takvimi görünce sustu. Son taksit seçim yılına denk geliyormuş."],
    side: [["Defter tuttu", "Bakkallar hükümeti tebrik etti: 'Veresiye defterini biz yıllardır böyle tutuyoruz.'"], ["Kefil aranıyor", "Taksit için kefil isteyen memur, karşısında Hazine müsteşarını buldu. O da kefil arıyormuş."]],
    ads: [["TAKVİM", "Yaprağı bol, neşesi az."], ["KEFİL OLUNUR", "Çay karşılığı."], ["ARANIYOR", "Son taksiti gören."]] },
};
/** The page for a decision, with banner and deck cut from the game's headline at its first comma or colon; null keeps the small front page. */
export function pageFor(id: string, option: number, head: string) {
  let p = PAGES[id]?.[option]; if (!p) return null;
  if (ALT[head]) { p = { ...p, ...ALT[head] }; if (!ALT[head].deck) delete p.deck; if (!ALT[head].big) delete p.big; }
  const cut = head.split(/[,:] (.+)/); return { ...p, banner: p.big ? cut[1] : cut[0], deck: p.deck ?? cut[1] ?? "", scene: option + (head.includes("taksit") ? 1 : 0) };
}
