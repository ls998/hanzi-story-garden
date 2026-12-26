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
let currentStoryIndex = -1;
let activeWord = null;
let tooltipPinned = false;
let textSize = 23;

const storyArtClasses = ["", "sunset", "rain", "market"];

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

function createSongCard(song) {
  const card = document.createElement("article");
  card.className = "song-card";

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

  content.append(kicker, title, pinyin, translation, vocabularyHeading, vocabulary, links);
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
    songGrid.replaceChildren(...data.songs.map(createSongCard));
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
  currentStoryIndex = index;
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

function renderStoryNavigation() {
  const navigation = document.querySelector("#storyNavigation");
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
