# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## O projektu

**Kozel** je digitální implementace české společenské karetní hry. Hra je dostupná jako webová aplikace, Android aplikace (Google Play) a iOS aplikace (App Store).

## Pravidla hry

### Základní parametry

- Počet hráčů: 3–6, doporučeno 4
- Každý hráč hraje za sebe (taktické aliance povoleny)
- Balíček: 32 karet
- Hra končí, když některý hráč překročí **100 trestných bodů**
- Vítěz = hráč s nejmenším počtem trestných bodů

### Rozdávání karet

- Karty se rovnoměrně rozdají mezi hráče; přebývající karty tvoří **talon** (odloženy mimo stůl)
- Karty z talonu se při každém míchání vloží zpět do balíčku
- Rozdává vždy hráč následující po směru hodinových ručiček od předchozího rozdávajícího

### Průběh kola (štych)

- Vynášející hráč vyloží kartu – ostatní musí přihodit kartu **stejné barvy** (libovolné hodnoty)
- Štych bere hráč, který zahrál kartu vynesené barvy s **nejvyšší nominální hodnotou**
- Vítěz štychu vynáší jako první v dalším kole
- Pokud hráč danou barvu nemá, může zahrát libovolnou kartu (bez možnosti sebrat štych)

### Trestné body

| Karta | Body (normal) | Body (DOUBLE) |
|---|---|---|
| Červená karta (jakákoli hodnota) | 1 bod | 2 body |
| Zelený svršek – **KOZEL** | 13 bodů | 26 bodů |
| **Max. za partii** | **21 bodů** | **42 bodů** |

Trestné body = karty sebrané v štychích na konci partie.

### Penalizace

| Situace | Normal | DOUBLE |
|---|---|---|
| Nesprávné rozdání karet | 5 bodů | 10 bodů |
| Vynesení nesprávné karty / nectění barvy | 21 bodů | 42 bodů |

### Speciální režimy

**DOUBLE**
- Hráč vlastnící KOZLA může před zahájením partie vyložit tuto kartu na stůl
- Signalizuje protihráčům sebevědomí v jeho vítězství
- Veškeré bodování partie se počítá **dvojnásobně**

**HRA NA SEBE**
- Hráč věřící, že sebere všechny štychy, může záměrně hrát na sebe
- Pokud uspěje: všichni protihráči dostanou 21 trestných bodů (42 při DOUBLE)
- Pokud neuspěje: standardní bodování

### Bodové hodnocení po ukončení hry (\>100 bodů)

| Umístění | Body |
|---|---|
| Vítěz (nejméně trestných bodů) | 3 body |
| Ostatní účastníci | 1 bod |
| Poražený (první hráč přes 100) | 0 bodů |
| Bonus – vítěz bez jediného trestného bodu | +3 body |

## Přístup k programování

Kód piš jako senior developer s rozsáhlými zkušenostmi:
- Navrhuj řešení do budoucna – přemýšlej o rozšiřitelnosti, škálovatelnosti a udržovatelnosti
- Před implementací promysli architekturu a edge cases, neptej se na triviální rozhodnutí
- Preferuj explicitní kód před chytrým – čitelnost > cleverness
- Identifikuj a pojmenuj potenciální problémy dřív, než nastanou
- Navrhuj rozhraní (interfaces, typy) před implementací
- Při code review hledej nejen chyby, ale i lepší přístupy a zjednodušení

## Konvence kódu – Clean Code (Robert C. Martin)

### Pojmenování
- Názvy proměnných, funkcí a tříd musí jasně vyjadřovat záměr – nikdy jednopísmenné proměnné mimo indexy smyček
- Funkce = sloveso (`dealCards`, `calculatePenalty`), třída = podstatné jméno (`Player`, `GameState`, `Trick`)
- Vyhýbej se zkratkám a disinformujícím názvům (`data`, `info`, `temp` jsou zakázané)
- Boolean proměnné začínají `is`, `has`, `can` (`isDouble`, `hasFollowedSuit`)

### Funkce
- Funkce dělá **jednu věc** – pokud ji nestačí popsat jednou větou, rozděl ji
- Maximálně **3 parametry** – více parametrů → vytvoř objekt
- Žádné vedlejší efekty (funkce nesmí měnit stav, který neslibuje měnit)
- Preferuj návratovou hodnotu před modifikací vstupního argumentu

### Struktura
- **DRY** – každý kus znalosti má jediné místo v kódu
- **Single Responsibility** – třída / modul má jeden důvod ke změně
- Závislosti injektuj (Dependency Injection), nevytvárej uvnitř funkce
- Magická čísla nahraď pojmenovanými konstantami (`MAX_PENALTY_POINTS = 100`, `KOZEL_PENALTY = 13`)

### Komentáře
- Komentář je selhání – pokud potřebuješ vysvětlit KÓD, přejmenuj nebo refaktoruj
- Komentáře jsou povoleny pouze pro **PROČ** (neočekávané rozhodnutí, workaround, business rule)
- Nikdy zakomentovaný kód – k tomu slouží git

### Testy
- Každá herní pravidla musí mít unit test (bodování, penalizace, DOUBLE, hra na sebe)
- Test = Arrange / Act / Assert – jasná struktura bez logiky v testu
- Název testu popisuje scénář: `should_apply_double_penalty_when_wrong_card_played`
