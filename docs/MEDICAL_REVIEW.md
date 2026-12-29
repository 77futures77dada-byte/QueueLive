# Тексты для проверки врачом

Здесь все медицинские и справочные тексты сайта на трёх языках. **Ни один врач их не проверял.** До проверки сайт закрыт от поисковиков и помечен как прототип.

Как проверять: исправьте текст прямо в таблице, в последней колонке замените «врач не проверял» на имя и дату. Меняется текст: меняйте и файл `lib/i18n/*.ts` или `lib/hospitals.ts`.

Записи «наш текст» не взяты с сайта: это подписи или призыв выбрать более срочную помощь. Признаки сокращены и пересказаны простыми словами, поэтому их важно сверить с источником. Местами текст намеренно строже источника: боль в груди, кровотечение и судороги, которые идут сейчас, всегда ведут к 112.

На что смотреть в первую очередь:

1. Красная плашка над списками больниц («Трудно дышать, боль в груди…»): те ли признаки, не слишком ли строго или мягко.
2. Не звучит ли какая-то фраза как разрешение не обращаться за помощью. Особенно страница «Может подождать до утра».
3. Полны ли списки «Звоните сразу» и «Точно поезжайте, если». Верны ли пороги 38 и 38,5 °C.
4. 16–17 лет: травма в PERH или ITK, болезнь в Lastehaigla, ITK или LTKH.
5. Возраст 15 лет в ITK: источники разошлись, на сайте «уточните по телефону».
6. Одинаков ли смысл на трёх языках. Переводы сделаны без носителя языка.

## Главная: четыре выбора

| № | Русский | Eesti | English | Источник | Дата | Врач |
|---|---|---|---|---|---|---|
| 1 | Угроза жизни. Трудно дышать, без сознания: звоните 112 | Elu on ohus. Raske hingata, teadvuseta: helista 112 | Life in danger. Hard to breathe, unconscious: call 112 | наш текст, не факт | 29.12.2026 | врач не проверял |
| 2 | Травма или сильная боль. Температура, резко стало плохо: куда ехать | Trauma või tugev valu. Palavik või hakkas järsku halb: kuhu sõita | Injury or severe pain. Fever or suddenly unwell: where to go | наш текст, не факт | 29.12.2026 | врач не проверял |
| 3 | Не уверен, что делать. Совет по телефону 1220, по-русски | Ma ei tea, mida teha. Nõu telefonil 1220, ööpäev läbi | Not sure what to do. Advice by phone 1220, in English 9–17 | наш текст, не факт | 29.12.2026 | врач не проверял |
| 4 | Может подождать до утра. Семейный врач. И кому ждать нельзя | Võib hommikuni oodata. Perearst. Ja kes oodata ei tohi | It can wait until morning. Family doctor. And who must not wait | наш текст, не факт | 29.12.2026 | врач не проверял |

## 112

| № | Русский | Eesti | English | Источник | Дата | Врач |
|---|---|---|---|---|---|---|
| 5 | Звоните 112 | Helista 112 | Call 112 | https://www.112.ee/et/juhend/hadaabinumber-112 | 29.12.2026 | врач не проверял |
| 6 | Звонок бесплатный. Работает даже без SIM-карты. | Kõne on tasuta. Töötab ka ilma SIM-kaardita. | The call is free. It works even without a SIM card. | https://www.112.ee/et/juhend/hadaabinumber-112 | 29.12.2026 | врач не проверял |
| 7 | Сомневаетесь? Всё равно звоните. Диспетчер сам оценит, что происходит. | Kahtled? Helista ikka. Olukorda hindab päästekorraldaja. | In doubt? Call anyway. The dispatcher will assess what is happening. | https://www.112.ee/et/juhend/hadaabinumber-112 | 29.12.2026 | врач не проверял |
| 8 | Звоните сразу, если есть хотя бы один признак | Helista kohe, kui on kas või üks märk | Call right away if you see even one sign | https://www.terviseamet.ee/kuhu-poorduda-tervisemure-korral | 29.12.2026 | врач не проверял |
| 9 | Не дышит, задыхается или дышит очень тяжело | Ei hinga, lämbub või hingab väga raskelt | Not breathing, choking or breathing with great difficulty | https://www.terviseamet.ee/kuhu-poorduda-tervisemure-korral | 29.12.2026 | врач не проверял |
| 10 | Потерял сознание или сознание путается | Kaotas teadvuse või on segaduses | Lost consciousness or is confused | https://www.terviseamet.ee/kuhu-poorduda-tervisemure-korral | 29.12.2026 | врач не проверял |
| 11 | Боль в груди или сжимает в груди | Valu rinnus või rinnus pigistab | Chest pain or squeezing in the chest | https://www.terviseamet.ee/kuhu-poorduda-tervisemure-korral | 29.12.2026 | врач не проверял |
| 12 | Вдруг пропала речь или тело не двигается | Kõne kadus järsku või keha ei liigu | Speech suddenly gone or the body will not move | https://www.terviseamet.ee/kuhu-poorduda-tervisemure-korral | 29.12.2026 | врач не проверял |
| 13 | Судороги идут сейчас, или после них человек не приходит в себя | Krambid kestavad praegu või inimene ei tule pärast neid teadvusele | A seizure is happening now, or the person does not come round after it | https://www.terviseamet.ee/kuhu-poorduda-tervisemure-korral | 29.12.2026 | врач не проверял |
| 14 | Кровь не остановить | Verejooks ei peatu | Bleeding will not stop | https://www.terviseamet.ee/kuhu-poorduda-tervisemure-korral | 29.12.2026 | врач не проверял |
| 15 | Аллергия: трудно дышать или глотать, отёк языка | Allergia: raske on hingata või neelata, keel on turses | Allergy: hard to breathe or swallow, swollen tongue | https://www.terviseamet.ee/kuhu-poorduda-tervisemure-korral | 29.12.2026 | врач не проверял |
| 16 | Подавился или проглотил предмет, и он не выходит | Ese on kurgus kinni või alla neelatud ega tule välja | An object is stuck in the throat or was swallowed and will not come out | https://www.terviseamet.ee/kuhu-poorduda-tervisemure-korral | 29.12.2026 | врач не проверял |
| 17 | Сильная боль в голове или животе, лекарство не помогает | Tugev valu peas või kõhus ja ravim ei aita | Severe pain in the head or belly, and medicine does not help | https://www.terviseamet.ee/kuhu-poorduda-tervisemure-korral | 29.12.2026 | врач не проверял |
| 18 | После травмы не может встать, двинуть рукой или ногой | Pärast vigastust ei saa püsti tõusta või kätt-jalga liigutada | After an injury cannot stand up or move an arm or leg | https://www.terviseamet.ee/kuhu-poorduda-tervisemure-korral | 29.12.2026 | врач не проверял |
| 19 | Ожог с большими пузырями или после ожога стало плохо | Suurte villidega põletus või on põletuse järel halb olla | A burn with large blisters, or feeling unwell after a burn | https://www.terviseamet.ee/kuhu-poorduda-tervisemure-korral | 29.12.2026 | врач не проверял |
| 20 | Отравление: сильная слабость, бледность, судороги, плохо видит | Mürgistus: suur nõrkus, kahvatus, krambid, halb nägemine | Poisoning: great weakness, pale skin, seizures, poor vision | https://www.terviseamet.ee/kuhu-poorduda-tervisemure-korral | 29.12.2026 | врач не проверял |
| 21 | Вдруг сильная слабость, почти обморок | Järsku tuli suur nõrkus, inimene peaaegu minestab | Sudden great weakness, almost fainting | https://www.terviseamet.ee/kuhu-poorduda-tervisemure-korral | 29.12.2026 | врач не проверял |
| 22 | Признака нет в списке, но вам страшно? Тоже звоните 112. | Märki pole nimekirjas, aga olukord hirmutab? Helista samuti 112. | The sign is not listed but you are scared? Call 112 too. | наш текст, не факт (более срочный вариант) | 29.12.2026 | врач не проверял |
| 23 | Что случилось | Mis juhtus | What happened | https://www.112.ee/et/juhend/hadaabinumber-112 | 29.12.2026 | врач не проверял |
| 24 | Точный адрес или место | Täpne aadress või koht | The exact address or place | https://www.112.ee/et/juhend/hadaabinumber-112 | 29.12.2026 | врач не проверял |
| 25 | Отвечайте на вопросы и не кладите трубку сами | Vasta küsimustele ja ära lõpeta kõnet ise | Answer the questions and do not hang up first | https://www.112.ee/et/juhend/hadaabinumber-112 | 29.12.2026 | врач не проверял |

## Для кого

| № | Русский | Eesti | English | Источник | Дата | Врач |
|---|---|---|---|---|---|---|
| 26 | Взрослому: 18 лет и старше | Täiskasvanu: 18 ja vanem | An adult: 18 and older | https://www.lastehaigla.ee/patsient-ja-pere/arsti-vastuvott/erakorraline-abi<br>https://www.regionaalhaigla.ee/patsiendile/erakorraline-abi<br>https://www.itk.ee/patsiendile/kliinikud/kirurgiakliinik/erakorralise-meditsiini-keskus<br>https://www.keskhaigla.ee/patsiendile-ja-kulastajale/erakorraline-abi | 29.12.2026 | врач не проверял |
| 27 | Ребёнку: 0–15 лет | Laps: 0–15 aastat | A child: 0–15 years | https://www.lastehaigla.ee/patsient-ja-pere/arsti-vastuvott/erakorraline-abi<br>https://www.regionaalhaigla.ee/patsiendile/erakorraline-abi<br>https://www.itk.ee/patsiendile/kliinikud/kirurgiakliinik/erakorralise-meditsiini-keskus<br>https://www.keskhaigla.ee/patsiendile-ja-kulastajale/erakorraline-abi | 29.12.2026 | врач не проверял |
| 28 | Подростку с травмой: 16–17 лет | Nooruk, trauma: 16–17 aastat | A teenager with an injury: 16–17 years | https://www.lastehaigla.ee/patsient-ja-pere/arsti-vastuvott/erakorraline-abi<br>https://www.regionaalhaigla.ee/patsiendile/erakorraline-abi<br>https://www.itk.ee/patsiendile/kliinikud/kirurgiakliinik/erakorralise-meditsiini-keskus<br>https://www.keskhaigla.ee/patsiendile-ja-kulastajale/erakorraline-abi | 29.12.2026 | врач не проверял |
| 29 | Подростку: болезнь или боль: 16–17 лет | Nooruk, haigus või valu: 16–17 aastat | A teenager: illness or pain: 16–17 years | https://www.lastehaigla.ee/patsient-ja-pere/arsti-vastuvott/erakorraline-abi<br>https://www.regionaalhaigla.ee/patsiendile/erakorraline-abi<br>https://www.itk.ee/patsiendile/kliinikud/kirurgiakliinik/erakorralise-meditsiini-keskus<br>https://www.keskhaigla.ee/patsiendile-ja-kulastajale/erakorraline-abi | 29.12.2026 | врач не проверял |
| 30 | Возможна угроза жизни? Проверьте признаки | Kas elu võib olla ohus? Vaata märke | Could it be life-threatening? Check the signs | наш текст, не факт | 29.12.2026 | врач не проверял |

## Куда ехать

| № | Русский | Eesti | English | Источник | Дата | Врач |
|---|---|---|---|---|---|---|
| 31 | **Трудно дышать, боль в груди, теряет сознание, кровь не остановить? Сильная боль в голове или животе, и лекарство не помогает? Звоните 112** | **Raske hingata, valu rinnus, teadvus kaob, verejooks ei peatu? Tugev valu peas või kõhus ja ravim ei aita? Helista 112** | **Hard to breathe, chest pain, losing consciousness, bleeding will not stop? Severe pain in the head or belly, and medicine does not help? Call 112** | https://www.terviseamet.ee/kuhu-poorduda-tervisemure-korral; боль в груди, кровотечение: строже источника | 29.12.2026 | врач не проверял |
| 32 | Куда ехать взрослому | Täiskasvanu: kuhu sõita | Adults: where to go | https://www.lastehaigla.ee/patsient-ja-pere/arsti-vastuvott/erakorraline-abi<br>https://www.regionaalhaigla.ee/patsiendile/erakorraline-abi<br>https://www.itk.ee/patsiendile/kliinikud/kirurgiakliinik/erakorralise-meditsiini-keskus<br>https://www.keskhaigla.ee/patsiendile-ja-kulastajale/erakorraline-abi | 29.12.2026 | врач не проверял |
| 33 | Детям: Tallinna Lastehaigla | Lapsele: Tallinna Lastehaigla | Children: Tallinna Lastehaigla | https://www.lastehaigla.ee/patsient-ja-pere/arsti-vastuvott/erakorraline-abi | 29.12.2026 | врач не проверял |
| 34 | Подросток с травмой: куда ехать: PERH, ITK | Nooruk, trauma: kuhu sõita: PERH, ITK | Teenager, injury: where to go: PERH, ITK | https://www.lastehaigla.ee/patsient-ja-pere/arsti-vastuvott/erakorraline-abi<br>https://www.regionaalhaigla.ee/patsiendile/erakorraline-abi<br>https://www.itk.ee/patsiendile/kliinikud/kirurgiakliinik/erakorralise-meditsiini-keskus<br>https://www.keskhaigla.ee/patsiendile-ja-kulastajale/erakorraline-abi | 29.12.2026 | врач не проверял |
| 35 | Подросток, болезнь: куда ехать: Lastehaigla, ITK, LTKH | Nooruk, haigus: kuhu sõita: Lastehaigla, ITK, LTKH | Teenager, illness: where to go: Lastehaigla, ITK, LTKH | https://www.lastehaigla.ee/patsient-ja-pere/arsti-vastuvott/erakorraline-abi<br>https://www.regionaalhaigla.ee/patsiendile/erakorraline-abi<br>https://www.itk.ee/patsiendile/kliinikud/kirurgiakliinik/erakorralise-meditsiini-keskus<br>https://www.keskhaigla.ee/patsiendile-ja-kulastajale/erakorraline-abi | 29.12.2026 | врач не проверял |
| 36 | EMO: отделение экстренной помощи. Все открыты круглосуточно. | EMO on erakorralise meditsiini osakond. Kõik on avatud ööpäev läbi. | EMO means emergency department. All are open day and night. | https://www.lastehaigla.ee/patsient-ja-pere/arsti-vastuvott/erakorraline-abi<br>https://www.regionaalhaigla.ee/patsiendile/erakorraline-abi<br>https://www.itk.ee/patsiendile/kliinikud/kirurgiakliinik/erakorralise-meditsiini-keskus<br>https://www.keskhaigla.ee/patsiendile-ja-kulastajale/erakorraline-abi | 29.12.2026 | врач не проверял |
| 37 | EMO: отделение экстренной помощи. Открыто круглосуточно. | EMO on erakorralise meditsiini osakond. Avatud ööpäev läbi. | EMO means emergency department. Open day and night. | https://www.lastehaigla.ee/patsient-ja-pere/arsti-vastuvott/erakorraline-abi | 29.12.2026 | врач не проверял |
| 38 | С травмой: Regionaalhaigla или Ida-Tallinna Keskhaigla. | Traumaga: Regionaalhaigla või Ida-Tallinna Keskhaigla. | With an injury: Regionaalhaigla or Ida-Tallinna Keskhaigla. | https://www.keskhaigla.ee/patsiendile-ja-kulastajale/uksused-ja-teenused/anestesioloogia-ja-intensiivravikliinik/erakorralise-meditsiini-keskus | 29.12.2026 | врач не проверял |
| 39 | Травма глаза или резко пропало зрение: Ida-Tallinna Keskhaigla, Ravi 18, любой возраст. | Silma vigastus või nägemine kadus järsku: Ida-Tallinna Keskhaigla, Ravi 18, igas vanuses. | Eye injury or sudden loss of sight: Ida-Tallinna Keskhaigla, Ravi 18, any age. | https://www.itk.ee/patsiendile/kliinikud/kirurgiakliinik/erakorralise-meditsiini-keskus | 29.12.2026 | врач не проверял |
| 40 | Ухо, горло, нос: Regionaalhaigla. Детям: Tallinna Lastehaigla. | Kõrv, nina, kurk: Regionaalhaigla. Lapsed: Tallinna Lastehaigla. | Ear, nose, throat: Regionaalhaigla. Children: Tallinna Lastehaigla. | https://www.lastehaigla.ee/patsient-ja-pere/arsti-vastuvott/erakorraline-abi<br>https://www.regionaalhaigla.ee/patsiendile/erakorraline-abi<br>https://www.itk.ee/patsiendile/kliinikud/kirurgiakliinik/erakorralise-meditsiini-keskus<br>https://www.keskhaigla.ee/patsiendile-ja-kulastajale/erakorraline-abi | 29.12.2026 | врач не проверял |
| 41 | Кровотечение или сильная боль при беременности: женская клиника Ida-Tallinna Keskhaigla, Ravi 18, корпус B. | Raseduse ajal veritsus või tugev valu: Ida-Tallinna Keskhaigla naistekliinik, Ravi 18, B-korpus. | Bleeding or severe pain in pregnancy: women's clinic of Ida-Tallinna Keskhaigla, Ravi 18, building B. | https://www.itk.ee/patsiendile/kliinikud/kirurgiakliinik/erakorralise-meditsiini-keskus | 29.12.2026 | врач не проверял |
| 42 | Подозрение на отравление: 16662, круглосуточно. Если человеку плохо, звоните 112. | Mürgistuse kahtlus: mürgistusinfo 16662, ööpäev läbi. Kui on halb olla, helista 112. | Possible poisoning: 16662, day and night. If the person feels unwell, call 112. | https://www.terviseamet.ee/kuhu-poorduda-tervisemure-korral | 29.12.2026 | врач не проверял |
| 43 | Точно поезжайте, если | Sõida kindlasti, kui | Definitely go if | наш текст, не факт | 29.12.2026 | врач не проверял |
| 44 | Резкая сильная боль. В груди: сразу 112. В голове или животе, и лекарство не помогает: тоже 112 | Järsku tugev valu. Rinnus: kohe 112. Peas või kõhus ja ravim ei aita: ka 112 | Sudden severe pain. In the chest: 112 right away. In the head or belly, and medicine does not help: also 112 | https://www.terviseamet.ee/kuhu-poorduda-tervisemure-korral и https://www.terviseamet.ee/sites/default/files/documents/2024-09/Terearst_vs_EMO_taiskasvanud.pdf | 29.12.2026 | врач не проверял |
| 45 | Температура выше 38,5 °C, и лекарство её не сбивает | Palavik üle 38,5 °C ja ravim seda ei alanda | Fever above 38.5 °C and medicine does not bring it down | https://www.terviseamet.ee/kuhu-poorduda-tervisemure-korral и https://www.terviseamet.ee/sites/default/files/documents/2024-09/Terearst_vs_EMO_taiskasvanud.pdf | 29.12.2026 | врач не проверял |
| 46 | Сильная слабость. Началась вдруг, почти обморок: 112 | Suur nõrkus. Tuli järsku, peaaegu minestab: 112 | Great weakness. Came suddenly, almost fainting: 112 | https://www.terviseamet.ee/kuhu-poorduda-tervisemure-korral и https://www.terviseamet.ee/sites/default/files/documents/2024-09/Terearst_vs_EMO_taiskasvanud.pdf | 29.12.2026 | врач не проверял |
| 47 | Свежая травма: сильный отёк, форма изменилась, трудно двигать. Совсем не может двигать: 112 | Värske vigastus: tugev turse, kuju on muutunud, raske liigutada. Ei saa üldse liigutada: 112 | Fresh injury: strong swelling, changed shape, hard to move. Cannot move it at all: 112 | https://www.terviseamet.ee/kuhu-poorduda-tervisemure-korral и https://www.terviseamet.ee/sites/default/files/documents/2024-09/Terearst_vs_EMO_taiskasvanud.pdf | 29.12.2026 | врач не проверял |
| 48 | Рана, ожог, перелом или укус животного. Кровь не остановить: 112 | Haav, põletus, luumurd või looma hammustus. Verejooks ei peatu: 112 | Wound, burn, broken bone or animal bite. Bleeding will not stop: 112 | https://www.terviseamet.ee/kuhu-poorduda-tervisemure-korral и https://www.terviseamet.ee/sites/default/files/documents/2024-09/Terearst_vs_EMO_taiskasvanud.pdf | 29.12.2026 | врач не проверял |
| 49 | Ребёнку меньше 3 месяцев, и температура выше 38 °C | Alla 3 kuu vanusel lapsel on palavik üle 38 °C | Baby under 3 months with a fever above 38 °C | https://www.terviseamet.ee/sites/default/files/documents/2024-09/perearst_vs_emo_laps.pdf | 29.12.2026 | врач не проверял |
| 50 | Температура выше 38,5 °C, и лекарство её не сбивает | Palavik üle 38,5 °C ja ravim seda ei alanda | Fever above 38.5 °C and medicine does not bring it down | https://www.terviseamet.ee/sites/default/files/documents/2024-09/perearst_vs_emo_laps.pdf | 29.12.2026 | врач не проверял |
| 51 | Ребёнок очень вялый или слабый | Laps on väga loid või nõrk | The child is very drowsy or weak | https://www.terviseamet.ee/sites/default/files/documents/2024-09/perearst_vs_emo_laps.pdf | 29.12.2026 | врач не проверял |
| 52 | Болит живот, и в стуле кровь | Kõhuvalu koos verise väljaheitega | Belly pain with blood in the stool | https://www.terviseamet.ee/sites/default/files/documents/2024-09/perearst_vs_emo_laps.pdf | 29.12.2026 | врач не проверял |
| 53 | Свежая травма: сильный отёк, форма изменилась, трудно двигать. Совсем не может двигать: 112 | Värske vigastus: tugev turse, kuju on muutunud, raske liigutada. Ei saa üldse liigutada: 112 | Fresh injury: strong swelling, changed shape, hard to move. Cannot move it at all: 112 | https://www.terviseamet.ee/sites/default/files/documents/2024-09/perearst_vs_emo_laps.pdf | 29.12.2026 | врач не проверял |
| 54 | Рана, ожог или укус животного. Кровь не остановить: 112 | Haav, põletus või looma hammustus. Verejooks ei peatu: 112 | Wound, burn or animal bite. Bleeding will not stop: 112 | https://www.terviseamet.ee/sites/default/files/documents/2024-09/perearst_vs_emo_laps.pdf | 29.12.2026 | врач не проверял |
| 55 | Были судороги впервые в жизни. Идут сейчас: 112 | Esimene krambihoog. Kestab praegu: 112 | First ever seizure. Happening now: 112 | https://www.terviseamet.ee/sites/default/files/documents/2024-09/perearst_vs_emo_laps.pdf | 29.12.2026 | врач не проверял |
| 56 | Это не полный список. Тревожно? Поезжайте или позвоните 1220. Становится хуже? Звоните 112. | See ei ole täielik nimekiri. Oled mures? Sõida kohale või helista 1220. Läheb halvemaks? Helista 112. | This is not a full list. Worried? Go, or call 1220. Getting worse? Call 112. | наш текст, не факт (более срочный вариант) | 29.12.2026 | врач не проверял |

## 1220

| № | Русский | Eesti | English | Источник | Дата | Врач |
|---|---|---|---|---|---|---|
| 57 | Врач или медсестра скажут, что делать: ехать в EMO, ждать семейного врача или лечиться дома. | Arst või õde ütleb, mida teha: sõita EMOsse, oodata perearsti või ravida kodus. | A doctor or nurse tells you what to do: go to an emergency department, wait for your family doctor or treat it at home. | https://1220.ee/korduma-kippuvad-kusimused/ | 29.12.2026 | врач не проверял |
| 58 | По-русски, круглосуточно | Eesti keeles, ööpäev läbi | In English every day 9:00–17:00 | https://1220.ee/korduma-kippuvad-kusimused/ | 29.12.2026 | врач не проверял |
| 59 | Русский: круглосуточно | Eesti keel: ööpäev läbi | English: every day 9:00–17:00 | https://1220.ee/korduma-kippuvad-kusimused/ | 29.12.2026 | врач не проверял |
| 60 | Эстонский: круглосуточно | Vene keel: ööpäev läbi | Estonian: day and night | https://1220.ee/korduma-kippuvad-kusimused/ | 29.12.2026 | врач не проверял |
| 61 | Английский: каждый день 9–17 | Inglise keel: iga päev 9–17 | Russian: day and night | https://1220.ee/korduma-kippuvad-kusimused/ | 29.12.2026 | врач не проверял |
| 62 | Из-за границы: +372 634 6630 | Välismaalt helista: +372 634 6630 | From abroad: +372 634 6630 | https://1220.ee/helistamine/ | 29.12.2026 | врач не проверял |
| 63 | Цена как у обычного звонка. | Kõne hind on nagu tavalisel kõnel. | Costs the same as a normal call. | https://1220.ee/helistamine/ | 29.12.2026 | врач не проверял |
| 64 | Стало хуже или страшно? Не ждите, звоните 112. | Läks halvemaks või on hirm? Ära oota, helista 112. | Getting worse or scared? Do not wait, call 112. | наш текст, не факт (более срочный вариант) | 29.12.2026 | врач не проверял |
| 65 | нет текста | нет текста | No English at night. If you are worried, go to an emergency department or call 112. | https://1220.ee/korduma-kippuvad-kusimused/ | 29.12.2026 | врач не проверял |

## Семейный врач

| № | Русский | Eesti | English | Источник | Дата | Врач |
|---|---|---|---|---|---|---|
| 66 | Утром позвоните семейному врачу | Hommikul helista perearstile | Call your family doctor in the morning | https://www.terviseportaal.ee/arstiabi/tervisemure | 29.12.2026 | врач не проверял |
| 67 | Если врач не отвечает, звоните 1220. Там советуют круглосуточно, по-русски тоже. | Kui perearst ei vasta, helista 1220. Seal antakse nõu ööpäev läbi. | If your doctor does not answer, call 1220. English is spoken every day 9:00–17:00. | https://1220.ee/korduma-kippuvad-kusimused/ | 29.12.2026 | врач не проверял |
| 68 | Не можете попасть к своему врачу? В Таллинне есть дежурный семейный врач в Confido Tervisekeskus. | Oma perearsti juurde ei saa? Tallinnas on valveperearst Confido Tervisekeskuses. | Cannot get to your own doctor? Tallinn has an on-call family doctor at Confido Tervisekeskus. | https://www.keskhaigla.ee/patsiendile-ja-kulastajale/erakorraline-abi | 29.12.2026 | врач не проверял |
| 69 | Не ждите утра, если | Ära oota hommikuni, kui | Do not wait until morning if | наш текст, не факт | 29.12.2026 | врач не проверял |
| 70 | боль сильная | valu on tugev | the pain is severe | https://www.terviseamet.ee/kuhu-poorduda-tervisemure-korral, https://www.terviseamet.ee/sites/default/files/documents/2024-09/perearst_vs_emo_laps.pdf | 29.12.2026 | врач не проверял |
| 71 | температура выше 38,5 °C, и лекарство её не сбивает | palavik on üle 38,5 °C ja ravim seda ei alanda | fever is above 38.5 °C and medicine does not bring it down | https://www.terviseamet.ee/kuhu-poorduda-tervisemure-korral, https://www.terviseamet.ee/sites/default/files/documents/2024-09/perearst_vs_emo_laps.pdf | 29.12.2026 | врач не проверял |
| 72 | ребёнку меньше 3 месяцев, и температура выше 38 °C | alla 3 kuu vanusel lapsel on palavik üle 38 °C | a baby under 3 months has a fever above 38 °C | https://www.terviseamet.ee/kuhu-poorduda-tervisemure-korral, https://www.terviseamet.ee/sites/default/files/documents/2024-09/perearst_vs_emo_laps.pdf | 29.12.2026 | врач не проверял |
| 73 | место травмы сильно отекло или изменило форму | vigastatud koht on tugevalt turses või muutis kuju | the injured part is very swollen or changed shape | https://www.terviseamet.ee/kuhu-poorduda-tervisemure-korral, https://www.terviseamet.ee/sites/default/files/documents/2024-09/perearst_vs_emo_laps.pdf | 29.12.2026 | врач не проверял |
| 74 | сильная слабость | on suur nõrkus | there is great weakness | https://www.terviseamet.ee/kuhu-poorduda-tervisemure-korral, https://www.terviseamet.ee/sites/default/files/documents/2024-09/perearst_vs_emo_laps.pdf | 29.12.2026 | врач не проверял |

## На всех страницах больниц

| № | Русский | Eesti | English | Источник | Дата | Врач |
|---|---|---|---|---|---|---|
| 75 | Порядок приёма определяет тяжесть состояния. | Vastuvõtu järjekorra määrab seisundi raskus. | The order depends on how serious the condition is. | https://www.terviseamet.ee/kuhu-poorduda-tervisemure-korral | 29.12.2026 | врач не проверял |
| 76 | Стало хуже, пока ждёте? Сразу скажите персоналу. | Läks oodates halvemaks? Ütle kohe personalile. | Feeling worse while waiting? Tell the staff right away. | наш текст, не факт (более срочный вариант) | 29.12.2026 | врач не проверял |

## Tallinna Lastehaigla

| № | Русский | Eesti | English | Источник | Дата | Врач |
|---|---|---|---|---|---|---|
| 77 | Телефон 697 7146, 697 7194 | Телефон 697 7146, 697 7194 | Телефон 697 7146, 697 7194 | https://www.lastehaigla.ee/patsient-ja-pere/arsti-vastuvott/erakorraline-abi | 29.12.2026 | врач не проверял |
| 78 | Tervise 28, A, Tallinn | Tervise 28, A, Tallinn | Tervise 28, A, Tallinn | https://www.lastehaigla.ee/patsient-ja-pere/arsti-vastuvott/erakorraline-abi | 29.12.2026 | врач не проверял |
| 79 | Детям: болезни до 18 лет, травмы 0–15 лет | Lastele: haigused kuni 18 aastani, trauma 0–15 | Children: illness until 18 years, injuries 0–15 | https://www.lastehaigla.ee/patsient-ja-pere/arsti-vastuvott/erakorraline-abi | 29.12.2026 | врач не проверял |
| 80 | Болезни: с рождения до 18 лет | Haigused: sünnist kuni 18. eluaastani | Illness: from birth until 18 years | https://www.lastehaigla.ee/patsient-ja-pere/arsti-vastuvott/erakorraline-abi | 29.12.2026 | врач не проверял |
| 81 | Травмы: 0–15 лет | Trauma: 0–15 aastat | Injuries: 0–15 years | https://www.lastehaigla.ee/patsient-ja-pere/arsti-vastuvott/erakorraline-abi | 29.12.2026 | врач не проверял |
| 82 | Травма глаза: Ida-Tallinna Keskhaigla, Ravi 18 | Silma vigastus: Ida-Tallinna Keskhaigla, Ravi 18 | Eye injury: Ida-Tallinna Keskhaigla, Ravi 18 | https://www.lastehaigla.ee/patsient-ja-pere/arsti-vastuvott/erakorraline-abi | 29.12.2026 | врач не проверял |
| 83 | Травма в 16–17 лет: Regionaalhaigla или Ida-Tallinna Keskhaigla | Trauma 16–17-aastasel: Regionaalhaigla või Ida-Tallinna Keskhaigla | Injury at 16–17: Regionaalhaigla or Ida-Tallinna Keskhaigla | https://www.lastehaigla.ee/patsient-ja-pere/arsti-vastuvott/erakorraline-abi | 29.12.2026 | врач не проверял |
| 84 | Больница не публикует время ожидания | Haigla ei avalda ooteaega | The hospital does not publish waiting times | https://www.terviseamet.ee/kuhu-poorduda-tervisemure-korral | 29.12.2026 | врач не проверял |
| 85 | Больница не публикует время ожидания. Спросите по телефону 697 7146. По данным Terviseamet, в EMO ждут в среднем больше 4 часов. | Haigla ei avalda ooteaega. Küsi telefonil 697 7146. Terviseameti järgi oodatakse EMOdes keskmiselt üle 4 tunni. | The hospital does not publish waiting times. Ask on 697 7146. According to Terviseamet, people wait over 4 hours on average in EMOs. | https://www.terviseamet.ee/kuhu-poorduda-tervisemure-korral | 29.12.2026 | врач не проверял |
| 86 | Корпус A, левая дверь перед зданием. Чтобы открыть, нажмите кнопку у двери. | A-korpus, maja ees vasakpoolne uks. Ukse avamiseks vajuta ukse kõrval klahvi. | Building A, the left door at the front. Press the button by the door to open it. | https://www.lastehaigla.ee/patsient-ja-pere/arsti-vastuvott/erakorraline-abi | 29.12.2026 | врач не проверял |
| 87 | Документ ребёнка | Lapse isikut tõendav dokument | The child's identity document | https://www.lastehaigla.ee/patsient-ja-pere/arsti-vastuvott/erakorraline-abi | 29.12.2026 | врач не проверял |
| 88 | Возьмите маску у входа. Дошкольнику маска не нужна. | Võta sissepääsu juures mask. Koolieelikul ei ole maski vaja. | Take a mask at the entrance. Children below school age do not need one. | https://www.lastehaigla.ee/patsient-ja-pere/arsti-vastuvott/erakorraline-abi | 29.12.2026 | врач не проверял |
| 89 | Возьмите номер в автомате и следите за экраном. | Võta automaadist number ja jälgi ekraani. | Take a number from the machine and watch the screen. | https://www.lastehaigla.ee/patsient-ja-pere/arsti-vastuvott/erakorraline-abi | 29.12.2026 | врач не проверял |
| 90 | Медсестра спросит, что случилось, и решит, как срочно нужен врач. | Triaažiõde küsib, mis juhtus, ja otsustab, kui kiiresti on arsti vaja. | A triage nurse asks what happened and decides how soon you need a doctor. | https://www.lastehaigla.ee/patsient-ja-pere/arsti-vastuvott/erakorraline-abi | 29.12.2026 | врач не проверял |
| 91 | Врач осмотрит ребёнка. Потом домой или в палату. | Arst vaatab lapse üle. Siis kas koju või haiglasse. | A doctor examines the child. Then home or a hospital bed. | https://www.lastehaigla.ee/patsient-ja-pere/arsti-vastuvott/erakorraline-abi | 29.12.2026 | врач не проверял |
| 92 | 0,5 € за каждые 20 минут. У травмпункта 3 места: 4 часа бесплатно, если ввести номер машины внутри. | 0,5 € iga 20 minuti eest. Traumapunkti ees on 3 kohta: 4 tundi tasuta, kui sisestad auto numbri fuajees. | 0.50 € per 20 minutes. 3 places by the trauma desk: 4 hours free if you enter the car number inside. | https://www.lastehaigla.ee/patsient-ja-pere/kohale-tulemine/parkimine | 29.12.2026 | врач не проверял |
| 93 | Остановка Lastehaigla: автобусы 61, 67. | Peatus Lastehaigla: bussid 61, 67. | Stop Lastehaigla: buses 61, 67. | https://www.lastehaigla.ee/patsient-ja-pere/kohale-tulemine/asukoht-ja-uhistransport | 29.12.2026 | врач не проверял |

## Põhja-Eesti Regionaalhaigla

| № | Русский | Eesti | English | Источник | Дата | Врач |
|---|---|---|---|---|---|---|
| 94 | Телефон 617 1400 | Телефон 617 1400 | Телефон 617 1400 | https://www.regionaalhaigla.ee/patsiendile/erakorraline-abi | 29.12.2026 | врач не проверял |
| 95 | J. Sütiste tee 19, X, Tallinn | J. Sütiste tee 19, X, Tallinn | J. Sütiste tee 19, X, Tallinn | https://www.regionaalhaigla.ee/patsiendile/erakorraline-abi | 29.12.2026 | врач не проверял |
| 96 | Взрослым: с 18 лет, с травмой с 16 | Täiskasvanutele: alates 18 aastast, trauma alates 16 | Adults: from 18 years, injuries from 16 | https://www.regionaalhaigla.ee/patsiendile/erakorraline-abi | 29.12.2026 | врач не проверял |
| 97 | Болезни и отравления: с 18 лет | Haigus ja mürgistus: alates 18 aastast | Illness and poisoning: from 18 years | https://www.regionaalhaigla.ee/patsiendile/erakorraline-abi | 29.12.2026 | врач не проверял |
| 98 | Травмы и хирургия: с 16 лет | Trauma ja kirurgia: alates 16 aastast | Injuries and surgery: from 16 years | https://www.regionaalhaigla.ee/patsiendile/erakorraline-abi | 29.12.2026 | врач не проверял |
| 99 | Глазной врач: он в Ida-Tallinna Keskhaigla | Silmaarst: mine Ida-Tallinna Keskhaiglasse | Eye doctor: go to Ida-Tallinna Keskhaigla | https://www.regionaalhaigla.ee/patsiendile/erakorraline-abi | 29.12.2026 | врач не проверял |
| 100 | Детский врач: он в Tallinna Lastehaigla | Lastearst: mine Tallinna Lastehaiglasse | Children's doctor: go to Tallinna Lastehaigla | https://www.regionaalhaigla.ee/patsiendile/erakorraline-abi | 29.12.2026 | врач не проверял |
| 101 | 3–6 часов | 3–6 tundi | 3–6 hours | https://www.regionaalhaigla.ee/patsiendile/erakorraline-abi | 29.12.2026 | врач не проверял |
| 102 | Обычно 3–6 часов, если жизни ничего не угрожает. Так пишет больница. | Tavaliselt 3–6 tundi, kui elu ei ole ohus. Nii kirjutab haigla. | Usually 3–6 hours if life is not in danger, according to the hospital. | https://www.regionaalhaigla.ee/patsiendile/erakorraline-abi | 29.12.2026 | врач не проверял |
| 103 | Корпус X. Вход со стороны детской больницы (Lastehaigla), а не через главный вход. | X-korpus. Sissepääs on Lastehaigla poolt, mitte haigla peauksest. | Building X. Enter from the children's hospital (Lastehaigla) side, not the main door. | https://www.regionaalhaigla.ee/patsiendile/erakorraline-abi | 29.12.2026 | врач не проверял |
| 104 | Документ, удостоверяющий личность | Isikut tõendav dokument | An identity document | https://www.regionaalhaigla.ee/patsiendile/erakorraline-abi | 29.12.2026 | врач не проверял |
| 105 | 20 € за визит (некоторым дешевле или бесплатно) | 20 € visiiditasu (osale inimestest on see väiksem või tasuta) | 20 € visit fee (lower or free for some people) | https://www.regionaalhaigla.ee/patsiendile/erakorraline-abi | 29.12.2026 | врач не проверял |
| 106 | Возьмите номер в автомате и покажите документ в регистратуре. | Võta automaadist number ja näita registratuuris dokumenti. | Take a number from the machine and show your document at reception. | https://www.regionaalhaigla.ee/patsiendile/erakorraline-abi | 29.12.2026 | врач не проверял |
| 107 | Медсестра спросит, что случилось, и решит, как срочно нужен врач. | Triaažiõde küsib, mis juhtus, ja otsustab, kui kiiresti on arsti vaja. | A triage nurse asks what happened and decides how soon you need a doctor. | https://www.regionaalhaigla.ee/patsiendile/erakorraline-abi | 29.12.2026 | врач не проверял |
| 108 | Врач осмотрит, если нужно, сделают анализы. Потом домой или в палату. | Arst vaatab üle, vajadusel tehakse uuringud. Siis kas koju või haiglasse. | A doctor examines you and orders tests if needed. Then home or a hospital bed. | https://www.regionaalhaigla.ee/patsiendile/erakorraline-abi | 29.12.2026 | врач не проверял |
| 109 | У EMO 20 минут бесплатно с парковочными часами, потом 1 € за каждые 20 минут. | EMO ees 20 minutit tasuta parkimiskellaga, siis 1 € iga 20 minuti eest. | 20 minutes free by the EMO with a parking clock, then 1 € per 20 minutes. | https://www.regionaalhaigla.ee/kontaktid-ja-asukoht/asume/mustamae-meditsiinilinnak | 29.12.2026 | врач не проверял |
| 110 | Остановки Tervise и Lastehaigla: автобусы 61, 67. | Peatused Tervise ja Lastehaigla: bussid 61, 67. | Stops Tervise and Lastehaigla: buses 61, 67. | https://www.regionaalhaigla.ee/kontaktid-ja-asukoht/asume/mustamae-meditsiinilinnak | 29.12.2026 | врач не проверял |

## Ida-Tallinna Keskhaigla

| № | Русский | Eesti | English | Источник | Дата | Врач |
|---|---|---|---|---|---|---|
| 111 | Телефон 620 7040 | Телефон 620 7040 | Телефон 620 7040 | https://www.itk.ee/patsiendile/kliinikud/kirurgiakliinik/erakorralise-meditsiini-keskus | 29.12.2026 | врач не проверял |
| 112 | Ravi 18, C, Tallinn | Ravi 18, C, Tallinn | Ravi 18, C, Tallinn | https://www.itk.ee/patsiendile/kliinikud/kirurgiakliinik/erakorralise-meditsiini-keskus | 29.12.2026 | врач не проверял |
| 113 | С 16 лет. Травма глаза: любой возраст | Alates 16 aastast. Silma vigastus igas vanuses | From 16 years. Eye injury at any age | https://www.itk.ee/patsiendile/kliinikud/kirurgiakliinik/erakorralise-meditsiini-keskus | 29.12.2026 | врач не проверял |
| 114 | Болезни и травмы: с 16 лет. Если пациенту 15, уточните по телефону. | Haigus ja trauma: alates 16 aastast. 15-aastasega küsi enne telefonil. | Illness and injuries: from 16 years. For a 15-year-old, ask by phone first. | https://www.itk.ee/patsiendile/kliinikud/kirurgiakliinik/erakorralise-meditsiini-keskus | 29.12.2026 | врач не проверял |
| 115 | Травмы глаз: любой возраст | Silma vigastus: igas vanuses | Eye injuries: any age | https://www.itk.ee/patsiendile/kliinikud/kirurgiakliinik/erakorralise-meditsiini-keskus | 29.12.2026 | врач не проверял |
| 116 | Беременность и женские болезни: любой возраст, корпус B | Rasedus ja naistehaigused: igas vanuses, B-korpus | Pregnancy and women's health: any age, building B | https://www.itk.ee/patsiendile/kliinikud/kirurgiakliinik/erakorralise-meditsiini-keskus | 29.12.2026 | врач не проверял |
| 117 | Детский врач: он в Tallinna Lastehaigla | Lastearst: Tallinna Lastehaigla | Children's doctor: Tallinna Lastehaigla | https://www.itk.ee/patsiendile/kliinikud/kirurgiakliinik/erakorralise-meditsiini-keskus | 29.12.2026 | врач не проверял |
| 118 | Глазной врач ночью: тогда помогает медсестра. Врач Пн–Пт 8–19, Сб–Вс 9–19. | Silmaarst öösel: siis aitab silmaosakonna õde. Arst E–R 8–19, L–P 9–19. | Eye doctor at night: a nurse helps then. Doctor Mon–Fri 8–19, Sat–Sun 9–19. | https://www.itk.ee/patsiendile/kliinikud/kirurgiakliinik/erakorralise-meditsiini-keskus | 29.12.2026 | врач не проверял |
| 119 | до 6 часов | kuni 6 tundi | up to 6 hours | https://www.itk.ee/patsiendile/kliinikud/kirurgiakliinik/erakorralise-meditsiini-keskus | 29.12.2026 | врач не проверял |
| 120 | Обычно до 6 часов, если состояние стабильное и жизни ничего не угрожает. Так пишет больница. | Tavaliselt kuni 6 tundi, kui seisund on stabiilne ja elu ei ole ohus. Nii kirjutab haigla. | Usually up to 6 hours if the condition is stable and life is not in danger, according to the hospital. | https://www.itk.ee/patsiendile/kliinikud/kirurgiakliinik/erakorralise-meditsiini-keskus | 29.12.2026 | врач не проверял |
| 121 | Корпус C. При беременности: корпус B, 1 этаж. | C-korpus. Rasedad: B-korpus, 1. korrus. | Building C. In pregnancy: building B, 1st floor. | https://www.itk.ee/patsiendile/kliinikud/kirurgiakliinik/erakorralise-meditsiini-keskus | 29.12.2026 | врач не проверял |
| 122 | Документ, удостоверяющий личность | Isikut tõendav dokument | An identity document | https://www.itk.ee/patsiendile/kliinikud/kirurgiakliinik/erakorralise-meditsiini-keskus | 29.12.2026 | врач не проверял |
| 123 | 20 € за визит (некоторым дешевле или бесплатно) | 20 € visiiditasu (osale inimestest on see väiksem või tasuta) | 20 € visit fee (lower or free for some people) | https://www.itk.ee/patsiendile/kliinikud/kirurgiakliinik/erakorralise-meditsiini-keskus | 29.12.2026 | врач не проверял |
| 124 | Подойдите в регистратуру и покажите документ. Скажите, если вы беременны или есть аллергия. | Mine registratuuri ja näita dokumenti. Ütle, kui oled rase või sul on allergia. | Go to reception and show your document. Say if you are pregnant or have an allergy. | https://www.itk.ee/patsiendile/kliinikud/kirurgiakliinik/erakorralise-meditsiini-keskus | 29.12.2026 | врач не проверял |
| 125 | Медсестра спросит, что случилось, и решит, как срочно нужен врач. | Triaažiõde küsib, mis juhtus, ja otsustab, kui kiiresti on arsti vaja. | A triage nurse asks what happened and decides how soon you need a doctor. | https://www.itk.ee/patsiendile/kliinikud/kirurgiakliinik/erakorralise-meditsiini-keskus | 29.12.2026 | врач не проверял |
| 126 | Врач осмотрит, если нужно, сделают анализы. Потом домой или в палату. | Arst vaatab üle, vajadusel tehakse uuringud. Siis kas koju või haiglasse. | A doctor examines you and orders tests if needed. Then home or a hospital bed. | https://www.itk.ee/patsiendile/kliinikud/kirurgiakliinik/erakorralise-meditsiini-keskus | 29.12.2026 | врач не проверял |
| 127 | Пациенту EMO до 12 часов бесплатно. Назовите номер машины в регистратуре. | EMO patsiendile kuni 12 tundi tasuta. Registreeri auto registratuuris. | Free for EMO patients up to 12 hours. Register the car at reception. | https://www.itk.ee/kontakt/meie-asukoht-ja-parkimine/ravi-uksus | 29.12.2026 | врач не проверял |
| 128 | Остановки Keskhaigla, Hotell Olümpia и Veerenni. | Peatused Keskhaigla, Hotell Olümpia ja Veerenni. | Stops Keskhaigla, Hotell Olümpia and Veerenni. | https://www.itk.ee/kontakt/meie-asukoht-ja-parkimine/ravi-uksus | 29.12.2026 | врач не проверял |

## Lääne-Tallinna Keskhaigla

| № | Русский | Eesti | English | Источник | Дата | Врач |
|---|---|---|---|---|---|---|
| 129 | Телефон 650 7233, 556 15724 | Телефон 650 7233, 556 15724 | Телефон 650 7233, 556 15724 | https://www.keskhaigla.ee/patsiendile-ja-kulastajale/erakorraline-abi | 29.12.2026 | врач не проверял |
| 130 | Paldiski mnt 68, C, Tallinn | Paldiski mnt 68, C, Tallinn | Paldiski mnt 68, C, Tallinn | https://www.keskhaigla.ee/patsiendile-ja-kulastajale/erakorraline-abi | 29.12.2026 | врач не проверял |
| 131 | С 15 лет. Травматолога здесь нет | Alates 15 aastast. Traumatoloogi siin ei ole | From 15 years. No trauma doctor here | https://www.keskhaigla.ee/patsiendile-ja-kulastajale/erakorraline-abi | 29.12.2026 | врач не проверял |
| 132 | С 15 лет | Alates 15 aastast | From 15 years | https://www.keskhaigla.ee/patsiendile-ja-kulastajale/erakorraline-abi | 29.12.2026 | врач не проверял |
| 133 | Детский врач: он в Tallinna Lastehaigla | Lastearst: Tallinna Lastehaigla | Children's doctor: Tallinna Lastehaigla | https://www.keskhaigla.ee/patsiendile-ja-kulastajale/erakorraline-abi | 29.12.2026 | врач не проверял |
| 134 | Травматолог: он в Regionaalhaigla и Ida-Tallinna Keskhaigla | Traumatoloog: Regionaalhaigla või Ida-Tallinna Keskhaigla | Trauma doctor: Regionaalhaigla or Ida-Tallinna Keskhaigla | https://www.keskhaigla.ee/patsiendile-ja-kulastajale/erakorraline-abi | 29.12.2026 | врач не проверял |
| 135 | Глазной врач: он в Ida-Tallinna Keskhaigla | Silmaarst: Ida-Tallinna Keskhaigla | Eye doctor: Ida-Tallinna Keskhaigla | https://www.keskhaigla.ee/patsiendile-ja-kulastajale/erakorraline-abi | 29.12.2026 | врач не проверял |
| 136 | Врач уха, горла, носа: он в Regionaalhaigla | Kõrva-nina-kurguarst: Regionaalhaigla | Ear, nose and throat doctor: Regionaalhaigla | https://www.keskhaigla.ee/patsiendile-ja-kulastajale/erakorraline-abi | 29.12.2026 | врач не проверял |
| 137 | больше 4 часов | üle 4 tunni | over 4 hours | https://www.keskhaigla.ee/patsiendile-ja-kulastajale/uksused-ja-teenused/anestesioloogia-ja-intensiivravikliinik/erakorralise-meditsiini-keskus | 29.12.2026 | врач не проверял |
| 138 | В EMO в среднем больше 4 часов, если приехать самому, не на скорой. Своего срока больница не публикует. | EMOdes keskmiselt üle 4 tunni, kui tuled ise, mitte kiirabiga. Oma täpset aega haigla ei avalda. | Over 4 hours on average in EMOs if you come by yourself, not by ambulance. The hospital does not publish its own figure. | https://www.keskhaigla.ee/patsiendile-ja-kulastajale/uksused-ja-teenused/anestesioloogia-ja-intensiivravikliinik/erakorralise-meditsiini-keskus | 29.12.2026 | врач не проверял |
| 139 | Корпус C, с правой стороны здания. | C-korpus, hoone paremalt küljelt. | Building C, on the right side of the hospital. | https://www.keskhaigla.ee/patsiendile-ja-kulastajale/erakorraline-abi | 29.12.2026 | врач не проверял |
| 140 | Документ, удостоверяющий личность | Isikut tõendav dokument | An identity document | https://www.keskhaigla.ee/patsiendile-ja-kulastajale/erakorraline-abi | 29.12.2026 | врач не проверял |
| 141 | Список лекарств, которые принимаете каждый день | Nimekiri ravimitest, mida iga päev võtad | A list of medicines you take every day | https://www.keskhaigla.ee/patsiendile-ja-kulastajale/erakorraline-abi | 29.12.2026 | врач не проверял |
| 142 | 20 € за визит (некоторым дешевле или бесплатно) | 20 € visiiditasu (osale inimestest on see väiksem või tasuta) | 20 € visit fee (lower or free for some people) | https://www.keskhaigla.ee/patsiendile-ja-kulastajale/erakorraline-abi | 29.12.2026 | врач не проверял |
| 143 | Подойдите в регистратуру EMO и покажите документ. | Mine EMO registratuuri ja näita dokumenti. | Go to EMO reception and show your document. | https://www.keskhaigla.ee/patsiendile-ja-kulastajale/erakorraline-abi | 29.12.2026 | врач не проверял |
| 144 | Дальше порядок на сайте больницы не описан. Спросите в регистратуре. | Edasist korda haigla leht ei kirjelda. Küsi registratuurist. | The hospital website does not describe the next steps. Ask at reception. | https://www.keskhaigla.ee/patsiendile-ja-kulastajale/erakorraline-abi | 29.12.2026 | врач не проверял |
| 145 | Пациенту EMO до 8 часов бесплатно. Назовите номер машины в регистратуре EMO. | EMO patsiendile kuni 8 tundi tasuta. Registreeri auto EMO registratuuris. | Free for EMO visitors up to 8 hours. Register the car at EMO reception. | https://www.keskhaigla.ee/kontakt/asukohad | 29.12.2026 | врач не проверял |
| 146 | Остановку для EMO больница не называет. У соседнего дома 68a остановка Humala. Рядом перестраивают перекрёсток Hipodroomi: дорога может быть дольше. | Haigla lehel ei ole EMO peatust nimetatud. Naabermaja 68a juures on peatus Humala. Lähedal ehitatakse Hipodroomi ristmikku: arvesta pikema sõiduga. | The hospital does not name a stop for the EMO. The stop at the neighbouring building 68a is Humala. The nearby Hipodroomi junction is being rebuilt: allow more time. | https://www.keskhaigla.ee/patsiendile-ja-kulastajale/uksused-ja-teenused/anestesioloogia-ja-intensiivravikliinik/erakorralise-meditsiini-keskus | 29.12.2026 | врач не проверял |

## Ожидание по отметкам

| № | Русский | Eesti | English | Источник | Дата | Врач |
|---|---|---|---|---|---|---|
| 147 | до 1 часа | alla 1 tunni | under 1 hour | отметки людей и персонала | 29.12.2026 | врач не проверял |
| 148 | 1–3 часа | 1–3 tundi | 1–3 hours | отметки людей и персонала | 29.12.2026 | врач не проверял |
| 149 | больше 3 часов | üle 3 tunni | over 3 hours | отметки людей и персонала | 29.12.2026 | врач не проверял |
| 150 | 3–5 часов | 3–5 tundi | 3–5 hours | отметки людей и персонала | 29.12.2026 | врач не проверял |
| 151 | больше 5 часов | üle 5 tunni | over 5 hours | отметки людей и персонала | 29.12.2026 | врач не проверял |
