import type { FestivalId } from "./festivals";

// Kerala Tourism's event calendar and festival guides informed these original narrations.
// https://www.keralatourism.org/festivalcalendar/
// https://www.keralatourism.org/onam/history/mahabali-legend
// https://www.keralatourism.org/onam/onam-rituals/ona-pookkalam
// https://www.keralatourism.org/vishu/
// https://www.utsav.gov.in/public/view-event/pongal-festival-every-year-1
// https://www.keralatourism.org/event/pooram/
// https://www.keralatourism.org/event/feasts/
// https://www.keralatourism.org/event/manarcad-perunnal/66/
// https://www.keralatourism.org/destination/edathua-church-alappuzha/67/
// https://www.keralatourism.org/responsible-tourism/attuvela-mahotsavam/21
// https://www.keralatourism.org/padayani/festival-detail/othera-padayani/1
// https://www.keralatourism.org/kerala-article/2023/ezhara-ponnana-ettumanoor-temple/1271
// https://www.keralatourism.org/islam-in-kerala/pilgrim-centres/kanjiramattom-mosque
// https://www.keralatourism.org/event/kuttikol-thampuratti-theyyam/51/
// https://www.keralatourism.org/event/nenmara-vallangi-vela/14/
// https://www.keralatourism.org/event/puthuppally-perunnal/89/
// https://www.keralatourism.org/event/thirunakkara-arattu/17/
// https://www.keralatourism.org/event/feast-st-marys-church-athirampuzha/87/
// https://www.keralatourism.org/event/ayilyam-festival-vettikode/33/
// https://www.keralatourism.org/campaigns/kerala365/neelamperoor-padayani-alappuzha
export const stories = {
    "new-year": ["A new year begins as the clock strikes twelve.", "Colours fill the sky as friends exchange wishes."],
    thiruvathira: ["Thiruvathira recalls the wedding of Shiva and Parvati.", "Women clap and dance in time around a brass lamp."],
    makaravilakku: ["Makaravilakku draws pilgrims to Sabarimala to worship Lord Ayyappa.", "At dusk they watch for a light across the hills."],
    pongal: ["Pongal gives thanks to the Sun for a good harvest.", "Let the milk and new rice boil over and bring us good fortune!"],
    "republic-day": ["Republic Day marks the day India's Constitution took effect.", "The tricolour unfurls as the parade begins in Delhi."],
    shivaratri: ["Maha Shivaratri is a sacred night dedicated to Lord Shiva.", "Devotees keep vigil with prayers and offerings until dawn."],
    "attukal-pongala": ["Attukal Pongala is an offering to the goddess of Attukal.", "Women cook sweet rice with jaggery over rows of hearths."],
    ramadan: ["Ramadan is a month of fasting, prayer and charity.", "At sunset, families gather to break their fast."],
    holi: ["Holi welcomes spring with a joyful burst of colour.", "Friends dust each other's cheeks with bright handfuls of powder."],
    eid: ["Eid al-Fitr begins as the Ramadan fast ends.", "After giving to those in need, worshippers gather for prayers."],
    "palm-sunday": ["Palm Sunday recalls the welcome Jesus received in Jerusalem.", "Worshippers carry palm leaves in procession through their parishes."],
    "good-friday": ["On Good Friday, Christians remember the crucifixion of Jesus.", "Quiet prayers follow his journey to the cross."],
    easter: ["Easter celebrates the resurrection of Jesus Christ.", "In Kerala, families gather for worship and a festive meal."],
    vishu: ["At Vishu, we seek Krishna’s blessing for a good year.", "Our first sight is Krishna, golden konna blossoms and fruit."],
    "thrissur-pooram": ["Thiruvambady and Paramekkavu face each other at Thrissur Pooram.", "See the colourful parasols open in turn atop the elephants?"],
    "may-day": ["May Day honours workers’ struggles for their rights.", "Workers march together under union flags across Kerala."],
    "st-george": ["Edathua Perunnal celebrates Saint George beside the Pamba River.", "Pilgrims carry the saint's statue in a colourful procession."],
    bakrid: ["Eid al-Adha remembers the faith of Prophet Ibrahim.", "Families share meat with relatives, neighbours and people in need."],
    pentecost: ["Pentecost recalls the Holy Spirit descending upon the disciples.", "The flames above them represent that sacred moment."],
    champakkulam: ["Champakkulam’s boat race recalls a journey with Krishna’s image.", "Today the rowers dip their oars in unison on the Pamba."],
    "nehru-trophy": ["The Nehru Trophy brings rival boat clubs to Punnamada Lake.", "Rowers follow a single beat as their snake boats race."],
    milad: ["Milad-un-Nabi commemorates the birth of the Prophet Muhammad.", "Many communities gather to sing praises and share food."],
    "independence-day": ["Independence Day marks India's freedom from British rule.", "The national flag rises over Delhi's Red Fort."],
    chingam: ["Chingam begins a new year in the Malayalam calendar.", "Kerala honours its farmers on the first day."],
    janmashtami: ["We celebrate Krishna’s birthday on Ashtami Rohini.", "Children dress as little Krishnas with flutes and peacock feathers."],
    onam: ["Legend says our King Maveli returns to visit us at Onam.", "We lay flower carpets in the courtyard to welcome him."],
    aranmula: ["This boat race is an offering to Parthasarathy at Aranmula.", "Sacred boats glide down the Pamba to the rhythm of boat songs."],
    ettunombu: ["Manarcad Perunnal celebrates the birth of the Virgin Mary.", "Pilgrims observe eight days of fasting and prayer."],
    "ganesh-chaturthi": ["Vinayaka Chaturthi celebrates the birth of Lord Ganesha.", "Devotees offer sweet dumplings and pray for obstacles to clear."],
    navaratri: ["Navaratri honours the goddess over nine nights.", "In Kerala, children place their books before Saraswati."],
    "gandhi-jayanti": ["Gandhi Jayanti marks the birthday of Mahatma Gandhi.", "People gather in prayer to remember his commitment to nonviolence."],
    vijayadashami: ["Vijayadashami is a day to begin learning.", "Teachers guide little fingers through their first letters in rice."],
    diwali: ["Diwali celebrates the victory of light over darkness.", "Families light rows of little clay lamps outside their homes."],
    "kerala-piravi": ["Kerala Piravi marks the formation of Kerala state.", "Students celebrate Malayalam through poems, songs and stories."],
    mandala: ["The Mandala season brings pilgrims to Lord Ayyappa's shrine.", "Many spend forty-one days preparing for the journey to Sabarimala."],
    karthika: ["Thrikkarthika is Kerala's festival of lamps in Vrischikam.", "At dusk, families line their courtyards with flickering oil lamps."],
    kodikuthu: ["Kanjiramattom Kodikuthu honours the Sufi saint Sheikh Fariduddin.", "Worshippers carry pots decorated with sandalwood paste to his shrine."],
    adoor: ["Adoor Gajamela is an elephant festival at Krishna's temple.", "Rows of elephants wear gleaming ornaments across their foreheads."],
    arthunkal: ["Arthunkal Perunnal honours Saint Sebastian on Kerala's coast.", "A procession carries his statue to the beach and back."],
    literature: ["The Kerala Literature Festival brings readers and writers together.", "On Kozhikode Beach, authors discuss their books beside the sea."],
    thaipooyam: ["On Thaipooyam, devotees fulfil vows to Lord Murugan.", "Dancers balance colourful arches called kavadis on their shoulders."],
    athirampuzha: ["Athirampuzha Perunnal celebrates the feast of Saint Sebastian.", "Look closely at his statue, unusually shown without arrows."],
    ponnana: ["Ezhara Ponnana means seven and a half gilded elephants.", "At Ettumanoor, seven large figures stand beside a smaller one."],
    aanayottam: ["Guruvayur Aanayottam opens the annual festival at Krishna's temple.", "A conch sounds, and elephants race towards the temple."],
    pariyanampetta: ["Pariyanampetta Pooram honours the goddess Bhagavathy in Palakkad.", "Artists draw her image on the floor as singers perform."],
    chinakkathoor: ["Shadow puppets take the stage at night at Chinakkathoor Pooram.", "Their shadows tell the story of the Ramayana by lamplight."],
    machattu: ["Machattu Mamangam brings offerings to the goddess Bhagavathy.", "Villagers carry giant decorated horses through the streets."],
    theyyam: ["At Kuttikkol, Theyyam performers take the form of deities.", "In tall headdresses, they hear people’s troubles and bless them."],
    uthralikkavu: ["Uthralikkavu Pooram honours Kali near Wadakkanchery.", "See the bright parasols and white fans sway above the elephants?"],
    bharani: ["Chettikulangara Bharani honours Bhadrakali with gifts from villages.", "Neighbours build towering chariots and draw them towards the temple."],
    arattupuzha: ["Arattupuzha Pooram welcomes deities from neighbouring temples.", "Processions converge beneath the stars to the beat of drums."],
    chamayavilakku: ["Chamayavilakku is an offering of light to the goddess.", "Men dress in women's clothing and carry glowing lamps."],
    thirunakkara: ["Thirunakkara Arattu closes ten days of worship in Kottayam.", "Priests give the sacred image of Shiva a ritual bath."],
    nenmara: ["Nenmara Vallangi Vela brings two villages together in friendly rivalry.", "Each village leads a procession to the goddess's temple."],
    malayattoor: ["Malayattoor Perunnal honours Saint Thomas with a hill pilgrimage.", "Pilgrims carry wooden crosses up the rocky path."],
    othera: ["Othera Padayani honours the goddess through masked performances.", "Drums announce the arrival of a towering painted figure."],
    attuvela: ["Attuvela Mahotsavam celebrates a legendary meeting of two goddesses.", "Boats carry glowing temple replicas along the river."],
    kadammanitta: ["Kadammanitta Padayani is a ritual dance for the goddess.", "Dancers wear painted masks made from areca palm sheaths."],
    puthupally: ["Puthupally Perunnal honours Saint George with a community feast.", "Families bring firewood to the church for the cooking fires."],
    vavu: ["On Karkidaka Vavu, we remember our ancestors.", "At the riverbank, we offer rice and sesame seeds."],
    pulikali: ["Pulikali brings the tiger dance to Thrissur during Onam.", "Dancers paint stripes across their bodies and prowl to drums."],
    ayilyam: ["Vettikode Ayilyam honours Nagaraja, king of the serpents.", "The festival closes with an evening offering called Sarpabali."],
    neelamperoor: ["Neelamperoor Padayani honours the goddess with handmade offerings.", "Families decorate giant swans with colourful flowers and leaves."],
    parumala: ["Parumala Perunnal remembers the life of Saint Gregorios.", "Pilgrims walk to his tomb to offer prayers."],
    kalpathi: ["Kalpathi Ratholsavam brings temple deities into the neighbourhood.", "Devotees pull wooden chariots through the narrow streets of Kalpathi."],
} as const satisfies Record<Exclude<FestivalId, "christmas">, readonly [string, string]>;
