/* ================================================================== *
 * Extra word decks, alongside Murray's South African one in engine.js.
 *
 * Same brief for every deck: things a mixed room will recognise, that
 * can be described, mimed, hinted with one word AND acted with hands or
 * a face - and broadly kid-safe. No duplicates within a deck
 * (case-insensitive); the tests enforce that.
 * ================================================================== */

// Norsk kortstokk - norsk hverdag, kultur, kjendiser og steder.
export const NORSK_DECK = [
  // mat og drikke
  "Brunost", "Kvikk Lunsj", "Matpakke", "Vaffel", "Pinnekjøtt", "Ribbe", "Lutefisk", "Fårikål",
  "Kjøttkaker", "Fiskeboller", "Rømmegrøt", "Lefse", "Lompe", "Pølse i brød", "Tacofredag", "Grandiosa",
  "Smalahove", "Rakfisk", "Tørrfisk", "Klippfisk", "Kanelbolle", "Skolebolle", "Kransekake", "Krumkake",
  "Solo", "Julebrus", "Akevitt", "Kaffe på termos", "Leverpostei", "Makrell i tomat", "Kaviar på tube",
  "Ostehøvel", "Knekkebrød", "Smågodt", "Seigmenn", "Multekrem", "Riskrem", "Kokosbolle", "Polarbrød",
  // tradisjoner og hverdag
  "17. mai", "Bunad", "Russ", "Russebuss", "Dugnad", "Hyttetur", "Påskekrim", "Søndagstur",
  "Kos", "Julebord", "Sankthans", "Barnetog", "Utedo", "Peiskos", "Skiføre", "Appelsin i påskesola",
  "Vinmonopolet", "Harryhandel", "Janteloven", "Allemannsretten", "Friluftsliv", "Polkø", "Syden",
  "Bompenger", "Elsparkesykkel", "Refleksvest", "Ullundertøy", "Lusekofte", "Selbuvott", "Sparkstøtting",
  "Barnehage", "Fellesferie", "Pant", "Strømregning", "Vipps", "BankID", "Kollektivfelt", "Rundkjøring",
  "Fjelltur", "Bålpanne", "Hengekøye", "Termos", "Sitteunderlag", "Tursjokolade", "Gapahuk", "Nisse",
  // kjente folk
  "Kong Harald", "Dronning Sonja", "Erling Braut Haaland", "Martin Ødegaard", "Magnus Carlsen",
  "Karsten Warholm", "Jakob Ingebrigtsen", "Petter Northug", "Marit Bjørgen", "Therese Johaug",
  "Ole Gunnar Solskjær", "Ada Hegerberg", "Johannes Thingnes Bø", "Kygo", "Aurora", "Sigrid",
  "Alexander Rybak", "Morten Harket", "Edvard Munch", "Henrik Ibsen", "Edvard Grieg", "Roald Amundsen",
  "Thor Heyerdahl", "Fridtjof Nansen", "Jo Nesbø", "Jens Stoltenberg", "Gro Harlem Brundtland",
  "Harald Hårfagre", "Olav den hellige", "Anne-Kat. Hærland", "Harald Eia", "Ylvis", "Astrid S",
  // film, tv og eventyr
  "Kaptein Sabeltann", "Flåklypa Grand Prix", "Olsenbanden", "Skam", "Karius og Baktus",
  "Hakkebakkeskogen", "Kardemomme by", "Askeladden", "Bukkene Bruse", "Pompel og Pilt", "Fleksnes",
  "Hver gang vi møtes", "Farmen", "Kompani Lauritzen", "Nytt på nytt", "Dagsrevyen", "Mesternes mester",
  "Melodi Grand Prix", "Trolljegeren", "Knutsen og Ludvigsen", "Skrik", "Peer Gynt", "Et dukkehjem",
  // steder
  "Holmenkollen", "Preikestolen", "Trolltunga", "Nordkapp", "Lofoten", "Geirangerfjorden", "Bryggen i Bergen",
  "Vigelandsparken", "Operaen i Oslo", "Slottet", "Karl Johan", "Galdhøpiggen", "Besseggen", "Svalbard",
  "Hurtigruten", "Bergensbanen", "Flåmsbana", "Atlanterhavsveien", "Trollstigen", "Nidarosdomen",
  "Hardangervidda", "Sognefjorden", "Oslofjorden", "Tromsø", "Stavanger", "Trondheim", "Ålesund",
  "Røros", "Kristiansand Dyrepark", "Jotunheimen", "Finnmarksvidda", "Danskebåten",
  // dyr og natur
  "Elg", "Rein", "Isbjørn", "Lundefugl", "Lemen", "Jerv", "Gaupe", "Torsk", "Laks", "Sau",
  "Havørn", "Moskus", "Ulv", "Rødrev", "Flått", "Mygg", "Knott", "Nordlys", "Midnattssol", "Fjord",
  "Isbre", "Foss", "Multer", "Blåbær", "Tyttebær", "Kantarell",
  // sport og moro
  "Langrenn", "Skiskyting", "Skihopp", "Birkebeinerrennet", "Vasaloppet", "Norway Cup", "Håndball",
  "Slalåm", "Aking", "Skøyter", "Curling", "Orientering", "Kubb", "Boccia", "Fisketur", "Bading i fjorden",
  // ord og uttrykk
  "Uff da", "Helt Texas", "Koselig", "Pålegg", "Utepils", "Døgnvill", "Kjæreste", "Skjærgårdsidyll",
  "Ikke sant", "Takk for sist", "Takk for maten", "Ut på tur, aldri sur", "Født med ski på beina",
];

// Classic deck - an international mix that needs no local knowledge.
export const CLASSIC_DECK = [
  // people
  "Albert Einstein", "Cleopatra", "Shakespeare", "Mozart", "Beethoven", "Leonardo da Vinci", "Picasso",
  "Frida Kahlo", "Napoleon", "Marie Curie", "Charles Darwin", "Isaac Newton", "Neil Armstrong",
  "Queen Elizabeth", "Princess Diana", "Barack Obama", "Nelson Mandela", "Gandhi", "Elvis Presley",
  "Michael Jackson", "Madonna", "Beyoncé", "Taylor Swift", "Ed Sheeran", "Adele", "Elton John",
  "Freddie Mercury", "Bob Marley", "David Bowie", "Lady Gaga", "Rihanna", "The Beatles", "ABBA",
  "Usain Bolt", "Serena Williams", "Roger Federer", "Lionel Messi", "Cristiano Ronaldo", "Michael Jordan",
  "Muhammad Ali", "Simone Biles", "Tiger Woods", "Charlie Chaplin", "Marilyn Monroe", "Audrey Hepburn",
  "Tom Hanks", "Meryl Streep", "Oprah Winfrey", "David Attenborough", "Greta Thunberg", "Steve Jobs",
  "Bill Gates", "Walt Disney", "Mr Bean", "Gordon Ramsay", "Jackie Chan", "Dolly Parton",
  // characters
  "Harry Potter", "Sherlock Holmes", "James Bond", "Darth Vader", "Yoda", "Batman", "Spider-Man",
  "Superman", "Wonder Woman", "Mickey Mouse", "Donald Duck", "Winnie the Pooh", "Pikachu", "Super Mario",
  "Shrek", "Elsa", "Simba", "Cinderella", "Peter Pan", "Robin Hood", "Dracula", "Frankenstein",
  "Gandalf", "Gollum", "Indiana Jones", "Homer Simpson", "SpongeBob", "Pippi Longstocking", "Tarzan",
  "Santa Claus", "The Tooth Fairy", "The Grinch", "King Kong", "Godzilla", "Zorro", "Pinocchio",
  // places
  "Eiffel Tower", "Great Wall of China", "Pyramids of Giza", "Statue of Liberty", "Taj Mahal", "Big Ben",
  "Colosseum", "Leaning Tower of Pisa", "Mount Everest", "Sahara Desert", "Amazon rainforest",
  "Niagara Falls", "Grand Canyon", "Stonehenge", "Machu Picchu", "North Pole", "Hollywood", "Las Vegas",
  "Venice", "Tokyo", "New York", "Paris", "London", "Rome", "Sydney Opera House", "Antarctica",
  "The Moon", "Mars", "Atlantis", "Disneyland", "Times Square", "Loch Ness",
  // animals
  "Kangaroo", "Penguin", "Giraffe", "Octopus", "Flamingo", "Sloth", "Chameleon", "Peacock", "Hedgehog",
  "Dolphin", "Shark", "Jellyfish", "Koala", "Panda", "Gorilla", "Camel", "Owl", "Woodpecker", "Beaver",
  "Skunk", "Porcupine", "Seahorse", "Lobster", "Mosquito", "Butterfly", "Snail", "T-Rex", "Unicorn",
  "Dragon", "Mermaid",
  // things
  "Umbrella", "Vacuum cleaner", "Toaster", "Microwave", "Washing machine", "Lawnmower", "Chainsaw",
  "Trampoline", "Skateboard", "Unicycle", "Hot air balloon", "Submarine", "Helicopter", "Roller coaster",
  "Escalator", "Elevator", "Selfie stick", "Headphones", "Remote control", "Alarm clock", "Stapler",
  "Yo-yo", "Rubik's cube", "Lego", "Hula hoop", "Boomerang", "Parachute", "Telescope", "Microscope",
  "Fire extinguisher", "Wheelbarrow", "Hammock", "Lighthouse", "Windmill", "Scarecrow", "Snow globe",
  "Disco ball", "Piñata", "Treasure chest", "Crystal ball", "Magic wand", "Time machine",
  // food
  "Spaghetti", "Sushi", "Pizza", "Popcorn", "Candy floss", "Pancakes", "Hot dog", "Taco", "Croissant",
  "Fondue", "Chopsticks", "Chewing gum", "Ice cream cone", "Birthday cake", "Champagne", "Espresso",
  "Chili pepper", "Pineapple", "Coconut", "Watermelon",
  // activities
  "Yoga", "Karaoke", "Bowling", "Surfing", "Skydiving", "Bungee jumping", "Fencing", "Sumo wrestling",
  "Synchronised swimming", "Figure skating", "Tightrope walking", "Juggling", "Fishing", "Knitting",
  "Gardening", "Ironing", "Parallel parking", "Changing a nappy", "Brushing your teeth", "Taking a selfie",
  "Hitchhiking", "Sleepwalking", "Moonwalk", "Air guitar", "Tug of war", "Limbo", "Hide and seek",
  "Musical chairs", "Pillow fight", "Snowball fight", "Sandcastle", "Camping", "Job interview",
  "First date", "Wedding", "Marathon", "Traffic jam", "Monday morning",
  // jobs
  "Astronaut", "Lifeguard", "Dentist", "Magician", "Clown", "Pirate", "Ninja", "Cowboy", "Knight",
  "Detective", "Firefighter", "Ballerina", "Conductor", "Referee", "Lion tamer", "Mime artist",
  "Flight attendant", "Weather presenter", "Zookeeper", "Beekeeper", "Opera singer", "DJ",
  // ideas & sayings
  "Déjà vu", "Hiccups", "Sunburn", "Jet lag", "Brain freeze", "Goosebumps", "Stage fright", "Butterflies in your stomach",
  "Black hole", "Gravity", "Rainbow", "Thunderstorm", "Earthquake", "Solar eclipse", "Midlife crisis",
  "Wi-Fi", "Autocorrect", "Low battery", "Spam", "Password",
];
