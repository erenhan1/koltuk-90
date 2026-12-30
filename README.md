<p align="center">
  <a href="https://erenhan1.github.io/koltuk-90/"><img src="docs/kapak.png" alt="Koltuk '90: 1990'lar Türkiye'sinde bir başbakanlık odası, piksel çizim" width="100%"></a>
</p>

<h3 align="center"><a href="https://erenhan1.github.io/koltuk-90/">▶ Tarayıcıda oyna</a></h3>
<p align="center">Ücretsiz. Kurulum ve üyelik yok. Bilgisayarda ve telefonda, yaklaşık 10 dakika.</p>

---

Telefon çalıyor, faks kâğıt kusuyor, kapıda biri bekliyor. **Koltuk '90**, 1990'dan 2000'in sonuna kadar başbakanlık odasında geçen, gerçek zamanlı bir karar oyunu. Olaylar gerçek; kişiler ve partiler kurgusal.

<p align="center"><img src="docs/tanitim.gif" alt="Kırmızı telefon çalıyor, karar veriliyor, ertesi günün gazetesi dönerek geliyor" width="760"></p>

## Nasıl oynanır

1. **Çalan eşyaya dokun.** Altındaki çubuk bitmeden bakmazsan iş kendi yoluna gider.
2. **Karar ver.** Her karar beş göstergeyi oynatır: Ordu, Ekonomi, Halk, Medya, Ortak.
3. **Manşeti gör.** Ertesi günün gazetesi kararını yazar.
4. **Koltukta kal.** Göstergelerden biri sıfırlanırsa Meclis'te güvenoyu ararsın. Bulamazsan sekiz ay muhalefettesin.

| Makam odası | Güvenoyu |
|:--:|:--:|
| <img src="docs/oda.png" alt="Telefon, faks, kapı, televizyon ve evrakın aynı anda beklediği makam odası"> | <img src="docs/meclis.png" alt="Yarım daire Meclis salonu; ikna edilebilecek vekiller sarı yanıyor"> |
| Beş eşya, beş ayrı dert | Sarı yanan sıralardaki kararsızları ikna et |

| Ağır olaylar | Telefonda |
|:--:|:--:|
| <img src="docs/agir-olay.png" alt="17 Ağustos depremi haberi, karartılmış oda"> | <img src="docs/telefon.png" alt="Oyunun telefondaki görünümü" width="260"> |
| Oda kararır, oyun durur. Orada espri yok. | Dikey ve yatay ekranda oynanır |

## Oyunun gazetesinden

<p align="center"><img src="docs/kupurler.png" alt="Oyundaki MANŞET gazetesinden altı kupür: çanak antenler, madenci yürüyüşü, internet, 5 Nisan kararları, Gümrük Birliği ve Avrupa kupası" width="100%"></p>

<sub>MANŞET kurgusal bir gazetedir; başlıklar oyundan alınmıştır. Arkasındaki olaylar gerçektir.</sub>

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
npm test         # kurallar ve oyun süresi
npm run build    # tek dosya: dist/index.html
```

| Yer | İçerik |
|---|---|
| `src/data/events.json` | Bütün olaylar: 61 tarihli (`E`), 18 gündelik (`F`) |
| `src/engine.ts` | Oyun kuralları, ekrandan bağımsız |
| `src/scene/` | Odayı, kartları ve Meclis'i kodla çizen piksel ressamı |
| `src/main.ts`, `src/sound.ts` | Arayüz ve sesler |
| `prototype/`, `mockup/` | Oyunun ilk hâli ve onaylanan oda taslağı |
| `test/` | Kuralların ilk hâliyle aynı kaldığını ve oyun süresini ölçen testler |

### Bir olayın yapısı

```json
{
  "id": "s14", "mi": 39, "ch": "kapi",
  "t": "İnternet diye bir şey",
  "x": "Danışmanınız heyecanla içeri girdi…",
  "o": [["'Faksımız var ya' de", [0, 1, 0, -2, 0], "Başbakan: Faks bize yeter"]],
  "heavy": false, "auto": false
}
```

`mi`, Ocak 1990'dan beri geçen aydır. `ch` olayın geldiği yerdir: `tel`, `fax`, `kapi`, `tv` ya da `evrak`. Her seçenekte sırasıyla düğme metni, beş göstergeye etkisi (Ordu, Ekonomi, Halk, Medya, Ortak) ve ertesi günün manşeti bulunur.

## Katkı

Hata bildirimi ve öneri için [issue aç](https://github.com/erenhan1/koltuk-90/issues). Kod göndermek için repoyu fork'la, değişikliğini yap, `npm test` çalıştır ve pull request gönder. Üç kural var:

- Oyundaki bütün metinler Türkçe.
- Olaylar gerçek ve kaynağı gösterilebilir olmalı; kişi ve parti adı geçmez.
- Can kaybı olan olaylarda (`"heavy": true`) espri yapılmaz.

## Kaynaklar

Fotoğraflar Wikimedia Commons'tan alındı, yalnızca küçültüldü:

- **1991:** [Sınırda sığınmacı kampı](https://commons.wikimedia.org/wiki/File:Tents_fill_a_clearing_at_one_of_the_refugee_camps_established_near_Turkey%27s_border_with_Iraq_by_Kurds_who_fled_their_homes_in_northern_Iraq_to_escape_Iraqi_government_forces._Troops_-_DPLA_-_af18355394f7996fa95bce4467b221c7.jpeg), April Hatton / ABD Savunma Bakanlığı, kamu malı.
- **1995:** [New Mosque (Istanbul)](https://commons.wikimedia.org/wiki/File:New_Mosque_%28Istanbul%29_1995-10-08.jpg), Jimmy Harris, [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/).
- **1999:** [Düzce depremi](https://commons.wikimedia.org/wiki/File:Duzce_1999_earthquake_damage_Bilham_893.jpg), Roger Bilham, kamu malı.

Yazı tipleri: Jersey 15, VT323 ve IBM Plex Mono (SIL Open Font License).

## Lisans

Kod, oyun metinleri ve çizimler [MIT lisansıyla](LICENSE) paylaşılır: telif satırını ve lisans metnini koruyarak kullanabilir, değiştirebilir ve satabilirsin. Yukarıdaki fotoğraflar ve yazı tipleri kendi lisanslarına tabidir.

<sub>Ekmek fiyatı ve göstergeler oyun değeridir, resmî veri değildir.</sub>
