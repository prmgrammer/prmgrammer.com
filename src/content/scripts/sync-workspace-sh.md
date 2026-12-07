---
name: sync-workspace.sh
summary: "Pull a workspace and put every submodule back on main, ready to work."
date: 2026-12-07
draft: true
---

Submodules check out a detached HEAD: a specific commit, not a branch. That's what the parent repo records, but it's not where you want to be when you start editing. This pulls the workspace, then puts each submodule back on `main` and brings it up to date.

```bash title="sync-workspace.sh"
#!/usr/bin/env bash
# Pull this workspace, then put every submodule on main and pull it too.
# Stops if a pull can't fast-forward, so local work is never merged by surprise.
set -euo pipefail
cd "$(dirname "$0")"

git pull --ff-only
git submodule update --init
git submodule foreach 'git switch main && git pull --ff-only'
```

Run it at the start of a session, before you change anything.
