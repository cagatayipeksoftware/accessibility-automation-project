# Erişilebilirlik Test Planı

Bu doküman, Playwright + axe-core + Cucumber kullanarak [https://demoblaze.com](https://demoblaze.com) üzerinde erişilebilirlik taraması yapmak için test planner agent’a verilecek gereksinimleri tanımlar.

## WCAG Kısa Açıklama

WCAG (Web Content Accessibility Guidelines), web içeriklerinin engelli kullanıcılar dahil herkes tarafından algılanabilir, kullanılabilir, anlaşılabilir ve sağlam olmasını hedefleyen uluslararası erişilebilirlik rehberidir. Testlerde amaç, sayfanın WCAG ile uyumlu olup olmadığını otomatik tarama ile kontrol etmek ve axe-core bulgularını önceliklendirilmiş şekilde raporlamaktır.

## Amaç

Demoblaze uygulamasındaki aşağıdaki sayfalar için erişilebilirlik taraması hazırlanacaktır:

- Ana sayfa
- Ürün detay sayfası
- Sepet sayfası
- Giriş / kayıt sayfası

Tarama sonucu çıkan axe-core bulguları severity bazında sınıflandırılmalı, Cucumber raporuna ihlal listesi olarak attach edilmelidir.

## Kullanılacak Araçlar

- Playwright
- axe-core
- Cucumber

## İstenen Davranış

Test senaryoları Gherkin formatında yazılmalıdır. Her sayfa için aynı temel akış takip edilmeli, ancak sayfaya özgü gezinme adımları ayrı senaryolar veya senaryo ana hatlarıyla tanımlanmalıdır.

### Örnek Gherkin Senaryosu

```gherkin
Özellik: Erişilebilirlik taraması

	Senaryo: Ana sayfa WCAG uyumluluğu
		Given kullanıcı ana sayfayı açar
		When erişilebilirlik taraması çalıştırılır
		Then kritik seviyede ihlal bulunmaz
		And ciddi seviyedeki ihlaller raporda listelenir
```

## Kabul Kriterleri

- Her sayfa için severity bazlı sınıflandırma yapılmalı: `critical`, `serious`, `moderate`, `minor`.
- Axe-core bulguları Cucumber raporuna ihlal listesi olarak eklenmeli ve attach edilmelidir.
- En az 3 kritik veya ciddi bulgu için öncelikli düzeltme önerisi verilmelidir.
- Taranacak sayfalar açıkça belirtilmeli ve her biri için erişilebilirlik kontrolü çalıştırılmalıdır.
- Kritik seviyede ihlal bulunmaması hedeflenmelidir; varsa test çıktısında açık şekilde raporlanmalıdır.

## Raporlama Beklentisi

- Her sayfa taramasının sonunda axe-core sonuçları özetlenmelidir.
- İhlaller severity’ye göre gruplanmalıdır.
- Cucumber raporuna attach edilen içerikte en az şu bilgiler bulunmalıdır:
	- İhlalin başlığı
	- Severity seviyesi
	- Etkilenen element veya alan
	- Önerilen düzeltme

## Öncelikli Düzeltme Önerileri İçin Beklenti

Tarama sonucunda özellikle kritik ve ciddi bulgular için en az 3 adet düzeltme önerisi hazırlanmalıdır. Bu öneriler kısa, uygulanabilir ve doğrudan ilgili axe bulgusuna bağlanmış olmalıdır.

## Test Planner İçin Not

Bu çalışma bir test planı üretme görevidir. Amaç uygulamayı düzeltmek değil, erişilebilirlik taramasını doğrulayan Cucumber tabanlı senaryoları ve bunların raporlama beklentilerini tanımlamaktır.