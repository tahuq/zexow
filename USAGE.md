# zexow usage

A tiny TypeScript checker: xpath probe for XML documents, readable in one sitting.

```sh
npx zexow sample.xml
```

From code:

```ts
import { run } from "./index";

process.exitCode = run(["--apply", "sample.xml"]);
```

Returns 0 if nothing was found, 1 if any check failed, 2 if the input could not be read.

## Command-line options

| Option | Effect |
|---|---|
| `--apply` | write fixes to a new file |
| `--first N` | check only the first N elements |
| `--stop` | halt after the first failing check |
| `--from-stdin` | take input on standard input |
