<p align="center">
  <a href="https://erenhan1.github.io/koltuk-90/"><img src="docs/kapak.jpg" alt="Koltuk '90: 1990'lar Türkiye'sinde bir başbakanlık odası. Telefon çalıyor, kapıda biri bekliyor, televizyonda son dakika haberi var" width="100%"></a>
</p>

<h3 align="center"><a href="https://erenhan1.github.io/koltuk-90/">▶ Tarayıcıda oyna</a></h3>
<p align="center">Ücretsiz, üyelik yok. Bilgisayarda ve telefonda, bir oyun yaklaşık 20 dakika.</p>

---

Telefon çalıyor, faks kâğıt kusuyor, kapıda biri bekliyor. **Koltuk '90**, 1990'dan 2000'in sonuna kadar başbakanlık odasında geçen, gerçek zamanlı bir karar oyunu. Olaylar gerçek; kişiler ve partiler kurgusal.

<p align="center"><img src="docs/tanitim.gif" alt="Kapı çalıyor, ilk cep telefonu için karar veriliyor, ertesi günün gazetesi açılıyor" width="640"></p>

## Nasıl oynanır

1. **Çalan eşyaya dokun.** Altındaki çubuk bitmeden bakmazsan iş kendi yoluna gider.
2. **Karar ver.** Her karar beş göstergeyi oynatır: Ordu, Ekonomi, Halk, Medya, Ortak.
3. **Manşeti gör.** Ertesi günün gazetesi kararını yazar.
4. **Koltukta kal.** Göstergelerden biri sıfırlanırsa Meclis'te güvenoyu ararsın. Bulamazsan sekiz ay muhalefettesin.

| Kararlar resimli | Ankara unutmaz |
|:--:|:--:|
| <img src="docs/karar.jpg" alt="Cep telefonu olayı: iki seçenek, her birinin yanında kendi resmi"> | <img src="docs/zincir.jpg" alt="5 Nisan kararları: kart, 1991'de verilen zamları hatırlatıyor"> |
| Her olayın ve her seçeneğin kendi resmi var | 1991'de dağıttığın zam 1994'te karşına çıkar |

| Güvenoyu | Ağır olaylar |
|:--:|:--:|
| <img src="docs/meclis.jpg" alt="Yarım daire Meclis salonu; ikna edilebilecek vekiller sarı yanıyor"> | <img src="docs/agir-olay.jpg" alt="17 Ağustos depremi haberi, karartılmış oda, siyah beyaz resimler"> |
| Sarı yanan sıralardaki kararsızları ikna et | Oda kararır, oyun durur. Orada espri yok. |

## Neler var

- **126 gerçek olay.** 61'i ülkenin gündemi, 65'i daha küçük haberler. Küçüklerin yaklaşık yarısı çıkar, her oyun farklı olur. Aralara 18 kurgusal gündelik iş karışır.
- **Geri dönen kararlar.** Bazı olaylar yıllar sonra eski kararını hatırlar; metin, seçenekler ve sonuç buna göre değişir.
- **Kaldığın yerden devam.** Oyun kapansa da kayıt tarayıcında durur.
- **Telefona kurulur.** Ana ekrana ekleyip internetsiz oynayabilirsin.
- **Dönemin sesleri.** Çanlı telefon, faks, kapı, tüplü televizyon. İstersen kapatırsın.

<p align="center"><img src="docs/telefon.jpg" alt="Oyunun telefondaki görünümü: İnternet diye bir şey" width="300"></p>

## Oyunun gazetesinden

<p align="center"><img src="docs/kupurler.jpg" alt="Oyundaki MANŞET gazetesinden üç sayfa: Faks bize yeter, Başbakan cepten aradı, Her şeye zam" width="100%"></p>

<sub>MANŞET kurgusal bir gazetedir; sayfalar oyundan alınmıştır. Arkasındaki olaylar gerçektir.</sub>

## Gerçek 90'lar

| 1991 | 1995 | 1999 |
|:--:|:--:|:--:|
| <img src="docs/fotograf/1991-siginmacilar.jpg" alt="Türkiye-Irak sınırı yakınında sığınmacı çadırları, Nisan 1991"> | <img src="docs/fotograf/1995-eminonu.jpg" alt="Yeni Cami, Eminönü, Ekim 1995"> | <img src="docs/fotograf/1999-duzce.jpg" alt="Düzce depreminden sonra arama kurtarma ekipleri, Kasım 1999"> |
| Irak sınırında sığınmacı kampı | Eminönü, İstanbul | Düzce depremi, arama kurtarma |

O günlerin gerçek sayfaları telifli olduğu için burada yer almıyor. Kendi arşivlerinden bakabilirsin: [Milliyet Gazete Arşivi](https://gazetearsivi.milliyet.com.tr/) · [Cumhuriyet e-gazete](https://egazete.cumhuriyet.com.tr/)

## Geliştirmek için

Node.js 22.18 veya üstü gerekir.

```bash
git clone https://github.com/erenhan1/koltuk-90.git
cd koltuk-90
npm install
npm run dev      # http://localhost:5190
npm test         # kurallar, denge, kayıt, sesler, resimler
npm run build    # dist/ klasörüne yayına hazır oyun
```

| Yer | İçerik |
|---|---|
| `src/data/events.json` | 61 büyük olay (`E`) ve 18 gündelik iş (`F`) |
| `src/data/extras.json` | 65 küçük olay; her oyunda yaklaşık yarısı çıkar |
| `src/data/chains.json` | Yıllar sonra geri dönen kararlar: hatırlatma metinleri ve değişen seçenekler |
| `src/engine.ts` | Oyun kuralları, ekrandan bağımsız |
| `src/scene/`, `src/art/` | Oda, Meclis ve kart resimleri |
| `src/paper/` | MANŞET gazetesi. Sayfalara bakmak için: `/gazete.html` |
| `src/audio/`, `src/sound.ts` | Kodla üretilen sesler. Dinlemek için: `/ofis-sesleri.html` |
| `src/save.ts`, `src/install.ts`, `pwa/` | Kayıt, telefona kurma, internetsiz oyun |
| `public/olay/` | Olay (`s14.webp`) ve seçenek (`s14-0.webp`) resimleri |
| `prototype/`, `mockup/` | Oyunun ilk hâli ve onaylanan oda taslağı |
| `test/` | Kuralları, dengeyi, süreyi, kaydı, sesleri ve resimleri denetleyen testler |

### Bir olayın yapısı

```json
{
  "id": "s14", "mi": 39, "ch": "kapi",
  "t": "İnternet diye bir şey",
  "x": "Danışmanınız heyecanla içeri girdi…",
  "o": [
    ["Ödenek ver", [0, -3, 2, 4, -1], "Devlet internete girdi, ne olduğunu soran çok"],
    ["'Faksımız var ya' de", [1, 2, 1, -3, 0], "Başbakan: Faks bize yeter"]
  ],
  "heavy": false, "auto": false
}
```

`mi`, Ocak 1990'dan beri geçen aydır. `ch` olayın geldiği yerdir: `tel`, `fax`, `kapi`, `tv` ya da `evrak`. Her seçenekte sırasıyla düğme metni, beş göstergeye etkisi (Ordu, Ekonomi, Halk, Medya, Ortak) ve ertesi günün manşeti bulunur.

## Katkı

Hata bildirimi ve öneri için [issue aç](https://github.com/erenhan1/koltuk-90/issues). Kod göndermek için repoyu fork'la, değişikliğini yap, `npm test` çalıştır ve pull request gönder. Üç kural var:

- Oyundaki bütün metinler Türkçe.
- Olaylar gerçek ve kaynağı gösterilebilir olmalı; kişi ve parti adı geçmez.
- Can kaybı olan olaylarda (`"heavy": true`) espri yapılmaz.

Yeni bir olay eklersen resimleri de gerekir: olay için 640×224, her seçenek için 240×180 piksel WebP.

## Kaynaklar

Fotoğraflar Wikimedia Commons'tan alındı, yalnızca küçültüldü:

- **1991:** [Sınırda sığınmacı kampı](https://commons.wikimedia.org/wiki/File:Tents_fill_a_clearing_at_one_of_the_refugee_camps_established_near_Turkey%27s_border_with_Iraq_by_Kurds_who_fled_their_homes_in_northern_Iraq_to_escape_Iraqi_government_forces._Troops_-_DPLA_-_af18355394f7996fa95bce4467b221c7.jpeg), April Hatton / ABD Savunma Bakanlığı, kamu malı.
- **1995:** [New Mosque (Istanbul)](https://commons.wikimedia.org/wiki/File:New_Mosque_%28Istanbul%29_1995-10-08.jpg), Jimmy Harris, [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/).
- **1999:** [Düzce depremi](https://commons.wikimedia.org/wiki/File:Duzce_1999_earthquake_damage_Bilham_893.jpg), Roger Bilham, kamu malı.

Yazı tipleri: Jersey 15, VT323 ve IBM Plex Mono (SIL Open Font License).

## Lisans

Kod ve oyun metinleri [MIT lisansıyla](LICENSE) paylaşılır: telif satırını ve lisans metnini koruyarak kullanabilir, değiştirebilir ve satabilirsin. Yukarıdaki fotoğraflar ve yazı tipleri kendi lisanslarına tabidir. Boyalı resimler (`src/art/`, `public/` ve `docs/` içindeki ekran görüntüleri) MIT lisansına dahil değildir; oyunun dışında kullanmak için izin iste.

<sub>Ekmek fiyatı ve göstergeler oyun değeridir, resmî veri değildir.</sub>
