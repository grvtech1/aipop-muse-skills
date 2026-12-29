// Finds the mechanical faults before a video is sent. MIT licence.
//
//   node tools/check/check.mjs video.mp4
//   node tools/check/check.mjs --page path/to/index.html
//   node tools/check/check.mjs video.mp4 --page path/to/index.html
import { checkPage } from './page.mjs';
import { format, summarise } from './report.mjs';
import { checkVideo } from './video.mjs';

const USAGE = 'Usage: node tools/check/check.mjs [video.mp4] [--page path/to/index.html]';

function parse(args) {
  const at = args.indexOf('--page');
  const page = at < 0 ? null : args[at + 1];
  const rest = args.filter((_, i) => at < 0 || (i !== at && i !== at + 1));
  const bad = args.includes('') || page === undefined || rest.length > 1 || rest.some((a) => a.startsWith('--')) || (!page && !rest.length);
  return bad ? null : { video: rest[0], page };
}

async function main() {
  const wanted = parse(process.argv.slice(2));
  if (!wanted) {
    process.stderr.write(`${USAGE}\n`);
    return 1;
  }
  const results = [];
  if (wanted.video) results.push(await checkVideo(wanted.video));
  if (wanted.page) results.push(await checkPage(wanted.page));
  const findings = results.flatMap((r) => r.findings);
  const summary = summarise(findings);
  const info = results.flatMap((r) => r.info).map((line) => `info  ${line}`);
  process.stdout.write(`${[...findings.map(format), ...info, summary.line].join('\n')}\n`);
  return summary.ok ? 0 : 1;
}

process.exitCode = await main();
