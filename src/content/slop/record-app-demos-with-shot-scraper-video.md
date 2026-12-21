---
title: 'Record a demo video of your app with shot-scraper'
date: 2026-12-19
link: https://shot-scraper.datasette.io/en/stable/video.html
---

`shot-scraper video` records a WebM video of a browser session from a YAML file instead of a script. It is a command in the shot-scraper CLI. An agent can write the format easily, so you get proof that a change works.

A storyboard can also run shell commands and Python (`sh:`, `python:`, `server:`), so read one before you run it, the same as any script.

A storyboard is a list of scenes. Each scene lists actions: click, type, wait for text, pause. The video shows what a person would see.

```yaml
output: demo.webm
url: http://localhost:3000
cursor: true
scenes:
  - name: Open settings
    do:
      - click: "a[href='/settings']"
      - wait_for: 'text=Settings'
      - pause: 1
```

Then run it:

```bash
shot-scraper video storyboard.yml --mp4
```

The `--mp4` flag also converts the result with ffmpeg. A `server:` key starts a dev server for the length of the recording, so one file covers the whole run.

To use it with an agent, tell the agent to run `shot-scraper video --help` first, because the help output explains the syntax. Then ask for a storyboard that walks through the feature it finished.

Attach the video to the pull request, so a reviewer can watch the feature work before reading the diff. Next time an agent finishes UI work, ask it for a storyboard.
