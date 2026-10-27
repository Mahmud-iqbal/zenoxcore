# Git Guide for zenox-core

This guide is for developers who are new to Git. It shows the exact commands to run and what they mean. No prior Git knowledge assumed.

We use the **terminal** for local work and the **GitHub website** for pull requests.

---

## Table of contents

1. [The golden rule](#2-the-golden-rule)
2. [Your daily workflow](#3-your-daily-workflow)
3. [Understanding what Git is telling you](#4-understanding-what-git-is-telling-you)
4. [Opening a Pull Request](#5-opening-a-pull-request)
5. [Common mistakes and how to fix them](#6-common-mistakes-and-how-to-fix-them)
6. [Merge conflicts](#7-merge-conflicts)
7. [What never to do](#8-what-never-to-do)
8. [Cheat sheet](#9-cheat-sheet)

---

## 1. The golden rule

> **Never work on `main`. Always create a branch first.**

`main` is the official version of the project. GitHub is set up to **reject** pushes to `main` directly. Every change goes through a branch and a Pull Request.

Starting a new piece of work? Run these three commands first, every single time:

```bash
git checkout main        # switch to main
git pull                 # download the latest changes from GitHub
git checkout -b feat/login-page   # create and switch to a NEW branch
```

Replace `feat/login-page` with a short name for your work. Use:

- `feat/` for new features
- `fix/` for bug fixes
- `docs/` for documentation changes
- `chore/` for small maintenance work

## 2. Your daily workflow

Here is the full loop. Repeat it for every change you make.

### Step 1 — Make sure you're on a branch

```bash
git branch
```

The output shows your current branch with a `*` next to it. It should **not** say `main`. If it does, go back to [section 2](#2-the-golden-rule).

### Step 2 — Do your work

Edit files, save them, test them. Normal coding.

### Step 3 — Check what changed

```bash
git status
```

This shows which files you changed. Then:

```bash
git diff
```

This shows the actual changes inside those files. Read it — you're checking you didn't break or change something by accident.

### Step 4 — "Stage" your changes

Staging means picking which changes go into the next commit.

```bash
git add .                 # stage everything you changed
```

Only stage files that belong to your task. If `git status` lists files you didn't mean to change, unstage them:

```bash
git restore --staged path/to/file.ts
```

### Step 5 — Commit

A commit is a saved checkpoint with a message.

```bash
git commit -m "feat: add login page"
```

The message starts with a type: `feat:`, `fix:`, `docs:`, `chore:`, `refactor:`. See [CONTRIBUTING.md](../CONTRIBUTING.md) for the full list.

### Step 6 — Push to GitHub

```bash
git push -u origin feat/login-page
```

Use your own branch name instead of `feat/login-page`. The first time you push a new branch, the `-u` flag connects it to GitHub so future pushes can just be `git push`.

### Step 7 — Open a Pull Request

Go to [github.com](https://github.com) and you'll see a yellow banner offering to open a Pull Request for your recently pushed branch. Click **Compare & pull request**, fill in the description, and submit.

Then wait for CI (the automatic checks) to pass, and ask for a review.

## 3. Understanding what Git is telling you

**`git status`** — your current situation. You'll see:

- **"Changes not staged"** — you edited files but haven't staged them yet (`git add`)
- **"Changes to be committed"** — you staged them, they're ready to commit (`git commit`)
- **"Your branch is ahead of 'origin/main' by 2 commits"** — you have 2 saved checkpoints not yet uploaded (`git push`)

**`git log --oneline`** — the history of checkpoints on this branch, newest first. Each line is one commit: a short code and the message.

**`origin`** — the name for the project on GitHub. `origin/main` is the `main` branch on GitHub; `main` is the `main` branch on your computer.

**`HEAD`** — Git's word for "where you are now". Usually your latest commit.

## 4. Opening a Pull Request

On the GitHub website:

1. Open the zenox-core repository.
2. You'll see a yellow "Compare & pull request" button for your branch. Click it. (If you don't see it, click **Pull requests** → **New pull request**, and select your branch as the "compare" branch.)
3. Make sure the base is `main` and the compare is your branch.
4. Give it a clear title, e.g. `feat: add login page`.
5. Describe what you changed and why. Add screenshots if you changed anything visual.
6. Click **Create pull request**.
7. Watch the **Checks** tab. All checks must pass (green).
8. Request a review. Once approved, it can be merged.

Do not merge your own PR unless you've been told to.

## 5. Common mistakes and how to fix them

Don't panic — almost everything in Git is fixable. If you're unsure, ask before running commands you don't understand.

### "I committed on `main` by accident"

Your work is safe. Move it to a new branch:

```bash
git branch feat/my-fix         # create a branch pointing at your commit
git reset --hard origin/main   # put main back to how it was on GitHub
git checkout feat/my-fix       # switch to your new branch
```

Now your commit lives on `feat/my-fix` and `main` is clean again.

### "I edited files but forgot to create a branch first"

Same fix as above — create a branch at your current position, then reset `main`:

```bash
git branch feat/my-fix
git reset --hard origin/main
git checkout feat/my-fix
```

If you have **uncommitted** changes (nothing committed yet), it's even easier. Your edits stay in your files:

```bash
git stash                      # temporarily set aside your edits
git checkout -b feat/my-fix    # create the branch
git stash pop                  # bring your edits back
```

### "I committed the wrong message"

If you haven't pushed yet:

```bash
git commit --amend -m "fix: the correct message"
```

If you already pushed, leave it. A wrong message is not worth the trouble of rewriting history.

### "I staged files I didn't mean to"

Unstage them (your edits stay in the files, nothing is lost):

```bash
git restore --staged path/to/file.ts
```

Or unstage everything:

```bash
git restore --staged .
```

### "I pushed to the wrong branch"

If you pushed to `main`, GitHub will reject it — so this usually can't happen. If you pushed to someone else's branch, tell a teammate; don't force-push.

### "I want to undo my last commit but keep my changes"

```bash
git reset --soft HEAD~1
```

The commit is undone, but your changes go back to "staged" so you can re-commit. `HEAD~1` means "one commit back".

### "I want to check out code from a teammate's branch"

```bash
git fetch                              # download their branch info
git checkout their-branch-name         # switch to it
```

### "I ran `git pull` and something looks broken"

`git pull` downloads new changes from GitHub and merges them into your branch. Nothing is deleted. Check `git status` to see where you are, and run `bun --bun run dev` to see if the app works.

## 6. Merge conflicts

A conflict happens when you and a teammate changed the **same lines** of the **same file**. Git doesn't know which version to keep, so it stops and asks you.

You'll see `CONFLICT` in the pull output, and `git status` will list the files.

### How to fix one

1. Open the file in your editor. You'll see markers like this:

   ```
   <<<<<<< HEAD
   const name = "my version"
   =======
   const name = "their version"
   >>>>>>> their-branch-name
   ```

   Everything between `<<<<<<<` and `=======` is **your** version. Everything between `=======` and `>>>>>>>` is **theirs**.

2. Decide what the code should actually be, and rewrite that section to just that — then **delete all the marker lines** (`<<<<<<<`, `=======`, `>>>>>>>`).

3. Save the file, then mark it as resolved:

   ```bash
   git add path/to/file.ts
   ```

4. Repeat for every conflicted file, then finish the merge:

   ```bash
   git commit -m "chore: resolve merge conflicts"
   ```

**If a conflict feels too big, don't guess — ask.** Better to pause than to silently delete a teammate's work.

## 7. What never to do

| Never                                                        | Why                                                                                         |
| ------------------------------------------------------------ | ------------------------------------------------------------------------------------------- |
| `git push --force` (or `--force-with-lease`)                 | Overwrites history on GitHub. Can destroy a teammate's work.                                |
| `git reset --hard` with uncommitted work                     | Permanently deletes changes that were never committed. Check `git status` first.            |
| Commit or push on `main`                                     | GitHub blocks it anyway. Always use a branch.                                               |
| `git checkout .` when you have changes you want to keep      | Discards all uncommitted edits in tracked files, permanently.                               |
| Edit `src/routeTree.gen.ts` or `src/components/ui/*` by hand | These are generated. Your edits get overwritten. See [CONTRIBUTING.md](../CONTRIBUTING.md). |

**If something feels wrong, stop and ask.** Git rarely destroys data unless you force it to — but these few commands can.

## 8. Cheat sheet

| Task                           | Command                                                      |
| ------------------------------ | ------------------------------------------------------------ |
| See current branch             | `git branch`                                                 |
| Start new work                 | `git checkout main && git pull && git checkout -b feat/name` |
| See what changed               | `git status` and `git diff`                                  |
| Stage everything               | `git add .`                                                  |
| Unstage a file                 | `git restore --staged path/to/file`                          |
| Save a checkpoint              | `git commit -m "feat: description"`                          |
| Upload to GitHub               | `git push -u origin feat/name`                               |
| Download latest changes        | `git pull`                                                   |
| Undo last commit, keep changes | `git reset --soft HEAD~1`                                    |
| View history                   | `git log --oneline`                                          |
| Switch branch                  | `git checkout other-branch`                                  |

---

More detail lives in [CONTRIBUTING.md](../CONTRIBUTING.md) and at [git-scm.com/docs](https://git-scm.com/docs).
