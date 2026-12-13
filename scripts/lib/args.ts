/** Positional arguments and `--name value` options from process.argv. */
export function parseArgs(argv = process.argv.slice(2)): { positional: string[]; options: Record<string, string> } {
  const positional: string[] = [];
  const options: Record<string, string> = {};
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i].startsWith("--")) {
      const next = argv[i + 1];
      options[argv[i].slice(2)] = next && !next.startsWith("--") ? argv[++i] : "true";
    } else positional.push(argv[i]);
  }
  return { positional, options };
}
