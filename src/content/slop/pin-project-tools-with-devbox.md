---
title: 'Pin project tools with Devbox'
link: https://www.jetify.com/devbox/templates/rails
date: 2026-12-01
---

Devbox is a command-line tool that gives each project its own shell with exactly the tools that project needs, without installing them system-wide. A `devbox.json` file in the repo lists the packages, and anyone who runs `devbox shell` gets the same set.

That ends the onboarding scramble of installing the right Ruby, Node and Yarn, then finding out a teammate runs different versions. The list is plain JSON, so it gets reviewed and versioned like any other file.

Start in an existing project:

```bash
devbox init
devbox add ruby nodejs yarn watchman
devbox shell
```

Inside the shell, run the usual setup, such as `bundle install` and `yarn install`. Leaving the shell puts the machine back as it was.

A Rails app with a `Procfile` can add `hivemind` to the package list and start the web server, asset watcher and worker with one command.

Devbox handles tools, not containers. If the project needs a database in Docker, keep the `docker-compose.yml` beside it and add the Docker CLI to the package list.

Pick one repo with a setup section in its README. Write its tools into a `devbox.json`, then see whether that section shrinks to a single line.
