const storyGrid = document.querySelector("#storyGrid");
const songGrid = document.querySelector("#songGrid");
const homeView = document.querySelector("#homeView");
const readerView = document.querySelector("#readerView");
const searchInput = document.querySelector("#storySearch");
const emptyState = document.querySelector("#emptyState");
const tooltip = document.querySelector("#wordTooltip");
const tooltipPinyin = document.querySelector("#tooltipPinyin");
const tooltipDefinition = document.querySelector("#tooltipDefinition");
const storyText = document.querySelector("#storyText");

let stories = [];
let songs = [];
let currentStoryIndex = -1;
let currentSongIndex = -1;
let readerMode = "story";
let activeWord = null;
let tooltipPinned = false;
let textSize = 23;

const storyArtClasses = ["", "sunset", "rain", "market"];
const lyricDefinitions = {
  "如果有一天": "if one day",
  "我回到从前": "I return to the past",
  "回到最原始的我": "return to my original self",
  "你是否会觉得我不错": "would you think I am good",
  "我离你遥远": "I am far away from you",
  "不能再和你相约": "can no longer meet you",
  "你是否会发觉": "would you notice",
  "我已经说再见": "I have already said goodbye",
  "当你的眼睛 眯着笑": "when your eyes narrow in a smile",
  "当你喝可乐 当你吵": "when you drink cola, when you fuss",
  "我想对你好": "I want to treat you well",
  "你从来不知道": "you never know",
  "想你 想你": "thinking of you, thinking of you",
  "也会变成嗜好": "also becomes a habit",
  "当你说今天的烦恼": "when you talk about today's troubles",
  "当你说夜深": "when you say it is late at night",
  "你睡不着": "you cannot sleep",
  "我想对你说": "I want to tell you",
  "却害怕都说错": "but I fear saying it all wrong",
  "好喜欢你 知不知道": "I really like you, do you know",
  "梦想都实现": "all dreams come true",
  "回忆都成了永远": "memories all become forever",
  "你是否还会 记得今天": "will you still remember today",
  "我们都发觉": "we both discover",
  "原来什么都可以": "it turns out anything is possible",
  "我们是否还会": "will we still",
  "停留在这里": "stay here",
  "也許空虛讓我": "perhaps emptiness makes me",
  "想得太多": "think too much",
  "也許該回到被窩": "perhaps I should return to bed",
  "夢裡會相遇": "we will meet in dreams",
  "就毫不猶豫": "then without hesitation",
  "大聲的說我要說": "say aloud what I want to say",
  "好喜欢你 知不知(道)": "I really like you, do you know",
  "lalalalala lalala": "la la la",
  "lalalalala lala lala": "la la la"
};

function createStoryCard(story, index) {
  const card = document.createElement("button");
  card.className = "story-card";
  card.type = "button";
  card.dataset.storyIndex = String(index);

  const art = document.createElement("span");
  art.className = `card-art ${storyArtClasses[index % storyArtClasses.length]}`;
  art.setAttribute("aria-hidden", "true");

  const emoji = document.createElement("span");
  emoji.className = "card-emoji";
  emoji.textContent = story.emoji;
  art.append(emoji);

  const hanzi = document.createElement("span");
  hanzi.className = "card-hanzi";
  hanzi.textContent = story.artText;
  art.append(hanzi);

  const body = document.createElement("span");
  body.className = "card-body";

  const meta = document.createElement("span");
  meta.className = "card-meta";
  const level = document.createElement("span");
  level.className = "level";
  level.textContent = story.level;
  const minutes = document.createElement("span");
  minutes.className = "minutes";
  minutes.textContent = `${story.minutes} min`;
  meta.append(level, minutes);

  const title = document.createElement("span");
  title.className = "card-title";
  title.lang = "zh-Hans";
  title.textContent = story.title;
  const subtitle = document.createElement("span");
  subtitle.className = "card-subtitle";
  subtitle.textContent = story.subtitle;

  if (story.series) {
    const seriesPart = document.createElement("span");
    seriesPart.className = "card-series-part";
    seriesPart.textContent = `Part ${story.series.part} of ${story.series.total}`;
    body.append(meta, title, subtitle, seriesPart);
  } else {
    body.append(meta, title, subtitle);
  }

  const read = document.createElement("span");
  read.className = "card-read";
  const readLabel = document.createElement("span");
  readLabel.textContent = "Read story";
  const arrow = document.createElement("span");
  arrow.setAttribute("aria-hidden", "true");
  arrow.textContent = "→";
  read.append(readLabel, arrow);

  body.append(read);
  card.append(art, body);
  return card;
}

function renderStoryCards(query = "") {
  const normalizedQuery = query.trim().toLocaleLowerCase();
  const matchingStories = stories
    .map((story, index) => ({ story, index }))
    .filter(({ story }) => `${story.title} ${story.subtitle} ${story.level} ${story.series?.title ?? ""}`.toLocaleLowerCase().includes(normalizedQuery));

  const groups = new Map();
  for (const entry of matchingStories) {
    const groupId = entry.story.series?.id ?? "standalone";
    if (!groups.has(groupId)) groups.set(groupId, []);
    groups.get(groupId).push(entry);
  }

  const sections = [];
  for (const [groupId, entries] of groups) {
    const section = document.createElement("section");
    section.className = "story-group";

    const heading = document.createElement("div");
    heading.className = "story-group-heading";
    const label = document.createElement("p");
    label.className = "eyebrow";
    label.textContent = groupId === "standalone" ? "From the story shelf" : `${entries[0].story.series.total}-part series`;
    const title = document.createElement("h3");
    title.textContent = groupId === "standalone" ? "Little reads" : entries[0].story.series.title;
    heading.append(label, title);

    const grid = document.createElement("div");
    grid.className = "story-grid";
    grid.append(...entries.map(({ story, index }) => createStoryCard(story, index)));
    section.append(heading, grid);
    sections.push(section);
  }

  storyGrid.replaceChildren(...sections);
  emptyState.hidden = matchingStories.length > 0;
}

function createSongCard(song, index) {
  const card = document.createElement("article");
  card.className = "song-card";
  card.dataset.songIndex = String(index);

  const cover = document.createElement("div");
  cover.className = "song-cover";
  cover.setAttribute("aria-hidden", "true");
  const note = document.createElement("span");
  note.className = "song-note";
  note.textContent = "♫";
  const coverCharacter = document.createElement("span");
  coverCharacter.className = "song-cover-character";
  coverCharacter.textContent = song.title;
  cover.append(note, coverCharacter);

  const content = document.createElement("div");
  content.className = "song-content";
  const kicker = document.createElement("p");
  kicker.className = "eyebrow";
  kicker.textContent = "Song study";
  const title = document.createElement("h3");
  title.className = "song-title";
  title.lang = "zh-Hans";
  title.textContent = song.title;
  const pinyin = document.createElement("p");
  pinyin.className = "song-pinyin";
  pinyin.textContent = song.titlePinyin;
  const translation = document.createElement("p");
  translation.className = "song-translation";
  translation.textContent = `“${song.titleTranslation}” · ${song.artist}`;

  const vocabularyHeading = document.createElement("p");
  vocabularyHeading.className = "vocabulary-heading";
  vocabularyHeading.textContent = "Title vocabulary";
  const vocabulary = document.createElement("div");
  vocabulary.className = "song-vocabulary";
  for (const word of song.vocabulary) {
    const item = document.createElement("div");
    item.className = "vocabulary-item";
    const hanzi = document.createElement("span");
    hanzi.className = "vocabulary-hanzi";
    hanzi.lang = "zh-Hans";
    hanzi.textContent = word.text;
    const wordPinyin = document.createElement("span");
    wordPinyin.className = "vocabulary-pinyin";
    wordPinyin.textContent = word.pinyin;
    const definition = document.createElement("span");
    definition.className = "vocabulary-definition";
    definition.textContent = word.definition;
    item.append(hanzi, wordPinyin, definition);
    vocabulary.append(item);
  }

  const links = document.createElement("div");
  links.className = "song-links";
  for (const [label, url] of [["Listen on YouTube", song.youtubeUrl], ["Find on Spotify", song.spotifyUrl]]) {
    const link = document.createElement("a");
    link.href = url;
    link.target = "_blank";
    link.rel = "noreferrer";
    link.textContent = label;
    links.append(link);
  }

  const read = document.createElement("button");
  read.className = "song-read";
  read.type = "button";
  read.textContent = "Read lyrics →";

  content.append(kicker, title, pinyin, translation, vocabularyHeading, vocabulary, read, links);
  card.append(cover, content);
  return card;
}

async function loadSongs() {
  const songEmptyState = document.querySelector("#songEmptyState");
  try {
    const response = await fetch("./songs.json");
    if (!response.ok) throw new Error(`Could not load songs.json (${response.status})`);
    const data = await response.json();
    if (!Array.isArray(data.songs)) throw new Error("songs.json must contain a songs array.");
    songs = data.songs;
    songGrid.replaceChildren(...songs.map(createSongCard));
    songEmptyState.hidden = data.songs.length > 0;
  } catch (error) {
    songGrid.replaceChildren();
    songEmptyState.hidden = false;
    console.error(error);
  }
}

function closeTooltip() {
  tooltip.hidden = true;
  activeWord = null;
  tooltipPinned = false;
}

function positionTooltip(word) {
  const rect = word.getBoundingClientRect();
  const tooltipRect = tooltip.getBoundingClientRect();
  const margin = 14;
  const left = Math.max(margin, Math.min(rect.left + rect.width / 2 - tooltipRect.width / 2, window.innerWidth - tooltipRect.width - margin));
  const below = rect.bottom + 8;
  const top = below + tooltipRect.height <= window.innerHeight - margin
    ? below
    : Math.max(margin, rect.top - tooltipRect.height - 8);

  tooltip.style.left = `${left}px`;
  tooltip.style.top = `${top}px`;
}

function showTooltip(word, pinned = false) {
  const { pinyin, definition } = word.dataset;
  if (!pinyin || !definition) return;

  activeWord = word;
  tooltipPinned = pinned;
  tooltipPinyin.textContent = pinyin;
  tooltipDefinition.textContent = definition;
  tooltip.hidden = false;
  positionTooltip(word);
}

function createParagraph(segments) {
  const paragraph = document.createElement("p");
  for (const segment of segments) {
    if (!segment.pinyin || !segment.definition) {
      paragraph.append(document.createTextNode(segment.text));
      continue;
    }

    const word = document.createElement("button");
    word.className = "story-word";
    word.type = "button";
    word.textContent = segment.text;
    word.dataset.pinyin = segment.pinyin;
    word.dataset.definition = segment.definition;
    word.setAttribute("aria-label", `${segment.text}, ${segment.pinyin}: ${segment.definition}`);
    paragraph.append(word);
  }
  return paragraph;
}

function navigateToStory(index) {
  if (index < 0 || index >= stories.length) return;
  const story = stories[index];
  readerMode = "story";
  currentStoryIndex = index;
  currentSongIndex = -1;
  closeTooltip();

  const seriesMeta = story.series ? ` · PART ${story.series.part} OF ${story.series.total}` : "";
  document.querySelector("#readerMeta").textContent = `${story.level} · ${story.minutes} MIN READ${seriesMeta}`;
  const title = document.querySelector("#readerTitle");
  title.textContent = story.title;
  title.lang = "zh-Hans";
  document.querySelector("#readerSubtitle").textContent = story.subtitle;
  storyText.replaceChildren(...story.paragraphs.map(createParagraph));
  renderStoryNavigation();
  homeView.hidden = true;
  readerView.hidden = false;
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function navigateToSong(index) {
  if (index < 0 || index >= songs.length) return;
  const song = songs[index];
  readerMode = "song";
  currentSongIndex = index;
  currentStoryIndex = -1;
  closeTooltip();

  document.querySelector("#readerMeta").textContent = `SONG STUDY · ${song.artist.toUpperCase()}`;
  const title = document.querySelector("#readerTitle");
  title.textContent = song.title;
  title.lang = "zh-Hans";
  document.querySelector("#readerSubtitle").textContent = `${song.titlePinyin} · “${song.titleTranslation}”`;
  storyText.replaceChildren(...song.lyrics.map((line) => createParagraph([
    { ...line, definition: line.definition ?? lyricDefinitions[line.text] }
  ])));
  document.querySelector("#storyNavigation").replaceChildren();
  homeView.hidden = true;
  readerView.hidden = false;
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function renderStoryNavigation() {
  const navigation = document.querySelector("#storyNavigation");
  if (readerMode !== "story") {
    navigation.replaceChildren();
    return;
  }
  const previous = document.createElement("button");
  previous.type = "button";
  previous.disabled = currentStoryIndex === 0;
  previous.innerHTML = '<span aria-hidden="true">←</span> Previous story';
  previous.addEventListener("click", () => navigateToStory(currentStoryIndex - 1));

  const next = document.createElement("button");
  next.type = "button";
  next.disabled = currentStoryIndex === stories.length - 1;
  next.innerHTML = 'Next story <span aria-hidden="true">→</span>';
  next.addEventListener("click", () => navigateToStory(currentStoryIndex + 1));

  navigation.replaceChildren(previous, next);
}

storyGrid.addEventListener("click", (event) => {
  const card = event.target.closest("[data-story-index]");
  if (card) navigateToStory(Number(card.dataset.storyIndex));
});

songGrid.addEventListener("click", (event) => {
  if (event.target.closest("a")) return;
  const card = event.target.closest("[data-song-index]");
  if (card) navigateToSong(Number(card.dataset.songIndex));
});

searchInput.addEventListener("input", () => renderStoryCards(searchInput.value));

document.querySelector("#backButton").addEventListener("click", () => {
  closeTooltip();
  readerView.hidden = true;
  homeView.hidden = false;
  window.scrollTo({ top: 0, behavior: "smooth" });
});

document.querySelector("#textSizeButton").addEventListener("click", (event) => {
  textSize = textSize >= 29 ? 21 : textSize + 2;
  storyText.style.fontSize = `${textSize}px`;
  event.currentTarget.setAttribute("aria-label", `Text size ${textSize}px`);
});

storyText.addEventListener("pointerover", (event) => {
  if (event.pointerType !== "mouse") return;
  const word = event.target.closest(".story-word");
  if (word) showTooltip(word);
});

storyText.addEventListener("pointerout", (event) => {
  if (event.pointerType !== "mouse" || tooltipPinned) return;
  const word = event.target.closest(".story-word");
  if (word && !word.contains(event.relatedTarget)) closeTooltip();
});

storyText.addEventListener("focusin", (event) => {
  const word = event.target.closest(".story-word");
  if (word) showTooltip(word);
});

storyText.addEventListener("click", (event) => {
  const word = event.target.closest(".story-word");
  if (word) showTooltip(word, true);
});

document.addEventListener("click", (event) => {
  if (!event.target.closest(".story-word") && !event.target.closest("#wordTooltip")) closeTooltip();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeTooltip();
});

window.addEventListener("resize", () => {
  if (activeWord && !tooltip.hidden) positionTooltip(activeWord);
});

async function loadStories() {
  try {
    const response = await fetch("./stories.json");
    if (!response.ok) throw new Error(`Could not load stories.json (${response.status})`);
    const data = await response.json();
    if (!Array.isArray(data.stories) || data.stories.length === 0) throw new Error("stories.json must contain a non-empty stories array.");
    stories = data.stories;
    renderStoryCards();
  } catch (error) {
    storyGrid.replaceChildren();
    emptyState.hidden = false;
    emptyState.textContent = "The story shelf could not be loaded. Please refresh the page or check stories.json.";
    console.error(error);
  }
}

loadStories();
loadSongs();
