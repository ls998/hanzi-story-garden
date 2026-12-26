# Hanzi Garden

A quiet, static Chinese reading app. Hover over a word on desktop, or tap it on a phone, to see its pinyin and definition. No build step or runtime network dependencies are required.

## Add a story

Add another object to the `stories` array in [`stories.json`](./stories.json):

```json
{
  "id": "a-unique-id",
  "title": "故事标题",
  "subtitle": "The story title in English",
  "level": "Beginner",
  "minutes": 2,
  "emoji": "🌱",
  "artText": "春",
  "series": {
    "id": "spring-days",
    "title": "Spring Days",
    "part": 1,
    "total": 5
  },
  "paragraphs": [
    [
      {"text": "春天", "pinyin": "chūn tiān", "definition": "spring"},
      {"text": "来了", "pinyin": "lái le", "definition": "has arrived"},
      {"text": "。"}
    ]
  ]
}
```

- Each item in `paragraphs` is one paragraph; each item inside a paragraph is a word or punctuation.
- Words with both `pinyin` and `definition` become interactive. Punctuation can be a plain `{"text":"。"}` item.
- Keep each word (including its attached punctuation) in `text`; pinyin and definitions may be in English.
- Use a unique `id`. The shelf search matches the title, English subtitle, and level.
- To group stories into a series, add the same `series.id`, `series.title`, and `series.total` to each story, and give each its own `series.part`.

## Add a song

Add a song object to the `songs` array in [`songs.json`](./songs.json). The shelf supports title vocabulary and optional lyric lines. Only add lyric text you are authorized to publish:

```json
{
  "lyrics": [
    {"text": "歌词", "pinyin": "gēcí", "definition": "lyric"}
  ]
}
```

Lyric lines appear in a collapsible reader on the song card and use the same tap/hover tooltip as story words. If a line does not include a definition, the reader uses the built-in definition for known study songs.

## Publish on GitHub Pages

The included Actions workflow deploys the site whenever changes are pushed to `main`. In the repository, open **Settings → Pages** and select **GitHub Actions** as the build and deployment source if it is not already selected. The site will then be available at:

`https://ls998.github.io/hanzi-story-garden/`

For local development, serve this directory with any static file server. Opening `index.html` directly will not load `stories.json` because browsers block local file requests.
