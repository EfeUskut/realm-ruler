# Realm Ruler — Proje Devir Belgesi

> Bu belge, "Realm Ruler" adlı 2D tarayıcı oyununun geliştirme sürecini özetler.
> Yeni bir Claude oturumunda bağlamı hızlıca kurmak için hazırlanmıştır.
> Beraberinde `realm-ruler.js` dosyası (oyunun güncel tam kodu) paylaşılmalıdır.

---

## 1. Nasıl çalışıyoruz (ÖNEMLİ — önce bunu oku)

- **Dil:** Türkçe konuşuyoruz.
- **Kod bilgim yok.** Kodu ben yazmıyorum, okumuyorum, birleştirmiyorum.
- **Bu yüzden: her değişiklikte bana kodun TAMAMINI baştan ver.** "Şu fonksiyonu şuraya ekle" tarzı parçalı talimat verme — ben Sandbox'taki her şeyi silip senin verdiğin tam kodu yapıştırıyorum. Bu, yapıştırma hatası riskini sıfırlıyor.
- **Karar verme şekli:** Adımları birlikte kararlaştırıyoruz. Kod yazmadan önce ne yapacağını anlat, onaylayınca yaz.
- **Geliştirme sırası:** Her sistemi görsel + işlevsellik birlikte (dikey dilim) yapıyoruz. Önce tüm görselleri yapıp sonra işlevsellik eklemiyoruz.

---

## 2. Teknik kurulum

| Konu | Durum |
|---|---|
| Motor | Phaser 4 (CDN üzerinden, npm/bundler yok) |
| Ortam | Phaser Sandbox (phaser.io/sandbox) — tek JS paneli |
| Kod organizasyonu | Tek dosya, `// === BÖLÜM ADI ===` yorum başlıklarıyla ayrılmış |
| Görseller | Dış görsel dosyası YOK — her şey Phaser Graphics ile (dikdörtgen, daire, üçgen) prosedürel çiziliyor |
| Ölçekleme | `Phaser.Scale.FIT` + `CENTER_BOTH`, 960x640 iç çözünürlük |
| Bilgisayar | MacBook (Safari kullanıyorum, tarayıcı konsolu benim için sorunlu — oyun içi Test Paneli kullanıyoruz) |

---

## 3. Oyun tasarımı

### Temel döngü
Oyuncu bir köyü "gün" bazlı yönetir. Her gün: binalar üretim yapar, nüfus yemek tüketir, politikalar mutluluğu etkiler, gün sayacı artar. 30 gün sonunda kazanma/kaybetme.

### Harita
- 20x15 tile grid (tile boyutu 64px)
- Fareyle sürükleyerek gezinme (drag-to-pan) + tekerlekle zoom (0.5x – 1.4x)
- İki kamera sistemi: dünya kamerası (pan/zoom) + HUD kamerası (sabit)
- Köy sınırı **doğal öğelerle** çevrili: üç kenarda dağ silsilesi (karlı zirveler), alt kenarda nehir. Kırmızı çizgi vb. yapay sınır YOK.

### Kaynaklar (başlangıç değerleri)
- Altın: 100
- Yemek: 50
- Nüfus: 5 / Kapasite 10
- Mutluluk: 70 (0–100, HUD'da renkli bar + yüzde yazısı)
- Gün: 1
- Savunma: 0

### Gün süresi
- Orijinal spesifikasyon 10-15 saniye diyordu, **3 dakikaya çıkardık** (`tickDurationMs: 180000`)
- HUD'da saat formatında geri sayım + üst barın altında ilerleme çubuğu
- **Şu an test için 10 saniyeye düşürülmüş durumda** — bitince 180000'e geri alınmalı

### Binalar
| Bina | Maliyet | Etki |
|---|---|---|
| Çiftlik | 30 Altın | +4 Yemek/gün |
| Ev | 40 Altın | +5 Nüfus kapasitesi (anında) |
| Pazar | 50 Altın | +`floor(nüfus/3)` Altın/gün (min 1) |
| Kışla | 60 Altın | +5 Savunma (anında) |

Boş tile'a tıklayınca inşa menüsü açılır. Dolu tile'a tıklayınca açılmaz.

### Politikalar (Yönetim paneli)
Değişiklikler **bir sonraki gün** devreye girer. Aktif seçenek turuncu, bekleyen seçenek sarı çerçeveyle gösterilir.

| Kategori | Seçenekler |
|---|---|
| Vergi Oranı | Düşük (etkisiz) / Orta (+3 Altın, -2 Mutluluk) / Yüksek (+7 Altın, -5 Mutluluk) |
| Tayın | Normal (standart) / Kısıtlı (%30 az tüketim, -4 Mutluluk) |
| Sınır | Açık (+2 nüfus büyüme, eşik 40 mutluluk, -3 Savunma, -1 Mutluluk) / Kapalı (+1 büyüme, eşik 60, +3 Savunma, +1 Mutluluk) |

### İsyan
- Mutluluk 3 gün üst üste 20'nin altında kalırsa → İsyan: nüfusun %30'u, altının %50'si gider
- İkinci isyan → Yenilgi

### Rastgele eventler
Her 3-5 günde bir modal açılır, gün sayacı durur, 2 seçenek sunulur:
1. **Haydut Baskını** — Altın öde (-25) VEYA savunmaya güven (Savunma ≥10 ise +2 Mutluluk, değilse -1 Nüfus -8 Mutluluk)
2. **Bereketli Hasat** — +15 Altın VEYA +15 Yemek
3. **Veba Salgını** — Karantina (-20 Altın) VEYA doğal bağışıklık (Mutluluk ≥60 ise kayıpsız, değilse nüfusun %20'si)
4. **Gezgin Tüccar** — Yatırım (-30 Altın, +3 kalıcı kapasite) VEYA geç

### Kazanma / Kaybetme
- **Zafer:** Gün 30'a ulaşmak. Nüfus ≥50 VE Altın ≥500 ise "hedeflere ulaşıldı" mesajı, değilse "ayakta kaldın" mesajı.
- **Yenilgi:** Nüfus 0 / iki isyan / altın -50'nin altına düşerse
- Game Over sahnesi: sonuç, sebep, istatistikler (gün, nüfus, altın, mutluluk) + "Tekrar Oyna" → durumu sıfırlayıp Ana Menü'ye döner

### Zorluk hedefi
**Orta.** Oyun ne çok kolay kazanılsın ne de kaçınılmaz şekilde kaybedilsin — oyuncu ne yapacağını düşünmek zorunda kalsın.

---

## 4. Mevcut sahneler

1. **BootScene** — motoru başlatır, Ana Menü'ye geçer
2. **MainMenuScene** — başlık, "Oyuna Başla", "Nasıl Oynanır?" overlay
3. **MainGameScene** — grid, HUD, inşa menüsü, yönetim paneli, event modal, test paneli
4. **GameOverScene** — zafer/yenilgi, istatistikler, tekrar oyna

---

## 5. Test Paneli (geçici)

Safari'de tarayıcı konsolu benim için sorun çıkardığı için, oyun ekranının sağ alt köşesine 3 test butonu eklendi:
- **Günü Bitir** — bir günü anında ilerletir
- **Mutluluk -30** — isyan testi için
- **Gün 29'a Atla** — zafer testi için

Oyun tamamlandığında bu panel kaldırılacak.

---

## 6. Tamamlanan / bekleyen işler

### Tamamlandı
- [x] Sahne yapısı (4 sahne)
- [x] 20x15 grid + pan/zoom + doğal sınır (dağ/nehir)
- [x] HUD (ikonlu kaynak çubuğu, mutluluk barı + yüzde)
- [x] Gün/tick döngüsü + zamanlayıcı + ilerleme çubuğu
- [x] Bina sistemi (4 bina, yerleştirme, üretim)
- [x] Politika sistemi (3 kategori, ertelemeli uygulama)
- [x] Rastgele event sistemi (4 event)
- [x] Kazanma/kaybetme + Game Over sahnesi
- [x] Temel tween'ler (bina pop-in, uçan yazılar, HUD titreşimi)
- [x] Zenginleştirilmiş arazi dokusu ve detaylı bina ikonları

### Bekleyen
- [ ] **Denge (balance) geçişi** — mevcut sayısal değerlerden memnun değilim, birlikte gözden geçireceğiz
- [ ] **Baskın savaş animasyonu** — haydut baskını olduğunda: sınırın dışından elinde kılıçlarla koşan düşman askerleri, sınırda beliren savunma askerlerimiz, çarpışma ve ölen birim için küçük bir ölüm animasyonu. **Henüz yapılmadı.**
- [ ] **Görsel kalite yükseltmesi** — genel olarak daha detaylı/gerçekçi görünüm isteniyor
- [ ] Gün süresini test modundan (10 sn) normale (3 dk) döndürmek
- [ ] Test panelini kaldırmak
- [ ] Uçtan uca son test

---

## 7. ŞU ANKİ AKTİF GÖREV: Sprite Agent Entegrasyonu

### Görev tanımı (git task)
> Make the `sprite-identifier-agent` able to pull sprites directly into the Phaser session for the 'Realm Ruler' game. Use it within the game workflow and adjust its behavior as needed to match our requirements.

### Agent hakkında bilinenler
- **Repo:** `sprite_Identifier_Agent` (GitHub, public, ahmetkaban tarafından yapıldı — ekip arkadaşım)
- **Ne yapıyor:** Kenney.nl'in ücretsiz **CC0** 2D sprite paketlerini otomatik kataloglayıp indiren bir **CLI agent**. Dosya adlarından ve yollardan anlamlı etiketler çıkarıp indeksliyor, doğal dildeki oyun promptlarına en uygun paketleri puanlayarak sıralıyor. İsteğe bağlı olarak önizleme görselli PDF raporu üretebiliyor.
- **Teknoloji:** Node.js / TypeScript (package.json, tsconfig.json mevcut)
- **Klasörler:** `data/`, `src/`, `reports/`, `node_modules/` (node_modules repoya commit edilmiş — sorun çıkarsa silip `npm install` yapılmalı)
- **Lisans durumu:** CC0 = kamu malı, ticari kullanım dahil serbest. Telif sorunu yok.

### Henüz incelenmedi
README.md, package.json ve `src/` içeriği. Entegrasyon adımları için bunların görülmesi gerekiyor.

### Çıkarılan mimari plan (onaylanmadı, taslak)
İki yaklaşım var:

**Yöntem 1 — Build-time:** Agent ayrı çalıştırılır, sprite'ları `assets/` klasörüne indirir, Phaser `preload()` içinde normal şekilde yüklenir. Basit ve sağlam.

**Yöntem 2 — Runtime (görev tanımının istediği bu gibi görünüyor):** Oyun çalışırken agent'a istek atılır, gelen sprite anında yüklenir:
```javascript
this.load.image('farm', spriteUrl);
this.load.once('complete', () => { /* kullanıma hazır */ });
this.load.start();
```
**Kritik detay:** Dış kaynaktan doğrudan görsel çekmek CORS hatası verir. Çözüm: agent'ı yerelde küçük bir HTTP sunucusu olarak çalıştırmak — agent görseli kendi tarafında indirip `localhost` üzerinden servis eder, böylece CORS sorunu kalkar. Görevdeki "davranışını gereksinimlerimize göre ayarla" kısmı muhtemelen bunu kastediyor.

### Bunun bir sonucu: Sandbox'tan çıkmak gerekiyor
Phaser Sandbox'ta dosya sistemi yok, npm paketi kurulamıyor, script çalıştırılamıyor. Sprite dosyalarını koyacak bir `assets/` klasörü olmalı. Yani yerel bir kuruluma (klasör + VS Code + local server) geçmek zorunlu.

---

## 8. Not

Bu proje, AI oyun üretim sektörüne girme planımın bir parçası. Oyunun kendisi kadar, sürecin nasıl işlediği de benim için önemli.
