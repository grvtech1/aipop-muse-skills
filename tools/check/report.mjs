// One line for each finding, and the PASS/FAIL summary. MIT licence.
export const finding = (level, what, text, fix, at = null) => ({ level, what, text, fix, at });

// Error messages keep the file name only: the output is pasted into delivery notes.
export const hidePaths = (text) => String(text)
  .replace(/(file:\/*)?\b[A-Za-z]:[\\/]([^\\/:*?"<>|\r\n]*[\\/])*/g, '')
  .replace(/(file:\/\/)?\/(Users|home|tmp|var|private|root|mnt|opt)\/([^/\s"']+\/)*/g, '');

const seconds = (s) => s.toFixed(1);
const when = ({ at, until }) => {
  if (at === null) return 'all';
  return until > at ? `${seconds(at)}-${seconds(until)}s` : `${seconds(at)}s`;
};

export const format = (f) => `${f.level}  ${when(f)}  ${f.what}  ${f.text}  -> ${f.fix}`;

export function summarise(findings) {
  const count = (level) => findings.filter((f) => f.level === level).length;
  const fails = count('FAIL');
  return { ok: fails === 0, line: `${fails ? 'FAIL' : 'PASS'}: ${fails} fail(s), ${count('WARN')} warning(s)` };
}
