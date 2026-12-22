# sidaw

sidaw is an inspector for `.dockerignore` rules, previewing exactly what gets uploaded to the image builder and tracing every inclusion back to a pattern.

## Why the context matters

Anything not filtered out travels to the builder ahead of step one. One overlooked dependency folder slows everything dramatically, while an unnoticed secrets file may be copied into an image and published. The rules resemble Git's yet diverge in important ways, so mistakes are easy.

## Usage

```sh
sidaw ./web
sidaw --largest 15 ./backend
sidaw ./web --why certs/private.pem
```

The first command prints the total size and file count of the context. The last one answers for a single path which pattern decided its fate and on which line.

## How matching differs

- A pattern without a slash matches only at the context root, not at any depth.
- To match everywhere you need a `**/` prefix.
- The last matching line wins, including negations.
- A negated file inside an excluded directory is still sent, unlike in git.
- A per Dockerfile ignore file, named after it, replaces the root one entirely.

sidaw implements the builder's matching and prints a warning when a pattern would have behaved differently under git rules.

## The report

Files are grouped by top level directory with cumulative sizes, so the heavy subtree is obvious at once. Anything that looks sensitive is listed separately regardless of size: private keys, environment files, cloud credential folders and `.git` itself. The git directory is a frequent surprise, because it contains every file ever committed, including the password that was removed last year.

## Suggestions

`--suggest` emits lines to add, limited to directories that are conventionally generated such as build outputs and dependency caches. It never proposes excluding source files, because a missing file fails a build loudly while a wrong one can fail silently.

## Without a daemon

The analysis is pure filesystem work and needs no container engine, so it runs on a laptop without Docker installed or in a lightweight job before the build starts. Symbolic links are reported as links, matching what the builder sends.

## Failing a build

`--max-size 200MB` exits with status 1 when the context grows past the budget, and `--deny '*.pem'` does the same when a matching file would be included. Status 2 means the directory or ignore file could not be read. These two checks are cheap enough to run on every commit.

## Multi stage builds

The context is uploaded once for the whole build, no matter how many stages consume it. The tool scans copy directives and names uploaded items that no directive ever touches, which are good candidates for exclusion. Wildcard copies of the whole directory make that analysis meaningless, and the report says so when it sees one.

## Named contexts

Additional contexts passed with `--build-context` are not covered by the root ignore file at all. Point sidaw at each of those directories separately to see what they carry.

## Reading the totals

Sizes are of the files as they sit on disk; the transfer is incremental on recent builders, so a second build sends only what changed. The first build on a fresh runner pays the full price every time, which is the number worth optimising for hosted pipelines.
