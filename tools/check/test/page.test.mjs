// Tiny synthetic pages that follow the seek contract. They need the browser that the example's render.mjs uses.
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import path from 'node:path';
import { after, before, describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { checkPage, findBrowser } from '../page.mjs';
import { remove, runCli, tempDir } from './media.mjs';

const EXAMPLE = fileURLToPath(new URL('../../../examples/low-power-mode/index.html', import.meta.url));
const skip = findBrowser() ? false : 'playwright is not installed (npm i playwright)';

const words = (x, y, content, size = 60, extra = '') => `<text x="${x}" y="${y}" font-size="${size}" ${extra}>${content}</text>`;
const paper = (x, y, width, height = 90, fill = '#FFFDF7') => `<rect x="${x}" y="${y}" width="${width}" height="${height}" fill="${fill}"/>`;

describe('page mode', { skip }, () => {
  let dir, count = 0;
  before(() => { dir = tempDir(); });
  after(() => remove(dir));

  // body: markup; seek: the statements that draw time t.
  function page({ svg = '', html = '', seek = '', duration = 1, contract = true }) {
    const file = path.join(dir, `page-${count += 1}.html`);
    writeFileSync(file, `<!doctype html><meta charset="utf-8">
<style>html,body{margin:0;width:1080px;height:1920px;overflow:hidden;background:#EAD9B8}
body{font:60px Arial,sans-serif;color:#15131A}svg{display:block;position:absolute}text{font-family:Arial,sans-serif;fill:#15131A}
div{position:absolute;white-space:nowrap}</style>
<svg width="1080" height="1920" viewBox="0 0 1080 1920">${svg}</svg>${html}
<script>window.FPS=30;window.DURATION=${duration};window.READY=document.fonts.ready;
${contract ? `window.seek=(t)=>{${seek}};` : ''}</script>`);
    return file;
  }
  const run = async (parts) => (await checkPage(page(parts))).findings;
  const brief = (findings) => findings.map((f) => `${f.level} ${f.what}`);
  const only = async (parts, expected) => {
    const findings = await run(parts);
    assert.deepEqual(brief(findings), expected, JSON.stringify(findings));
    return findings;
  };

  test('a clean page passes', async () => {
    await only({ svg: `<g id="captions">${paper(72, 250, 620, 78)}${words(90, 309, 'Phone ek <tspan font-style="italic">ghar</tspan> hai,', 62)}</g>
      ${paper(194, 1130, 692, 118)}${words(226, 1208, 'Low power mode', 56)}` }, []);
  });

  test('cut by the frame edge', async () => {
    await only({ svg: words(800, 800, 'This runs off the frame') }, ['FAIL off-screen']);
  });

  test('cut by a window with hidden overflow', async () => {
    await only({ html: '<div style="left:100px;top:700px;width:300px;overflow:hidden">This sentence is far too long</div>' }, ['FAIL clipped']);
  });

  test('cut by an SVG clip path', async () => {
    await only({ svg: `<clipPath id="w"><rect x="100" y="700" width="300" height="120"/></clipPath>
      <g clip-path="url(#w)">${words(100, 780, 'This sentence is far too long')}</g>` }, ['FAIL clipped']);
  });

  test('running out of its paper, in SVG and in HTML', async () => {
    await only({ svg: `${paper(150, 700, 400)}${words(170, 765, 'Wider than its strip')}` }, ['FAIL out-of-box']);
    await only({ html: '<div style="left:150px;top:700px;width:400px;background:#FFFDF7">Wider than its strip</div>' }, ['FAIL out-of-box']);
  });

  test('a paragraph running out of the bottom of its card', async () => {
    const card = 'left:100px;top:700px;width:500px;height:140px;background:#FFFDF7;line-height:70px;white-space:normal';
    await only({ html: `<div style="${card}">one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen</div>` }, ['FAIL out-of-box']);
  });

  test('a label placed outside its parent, or a parent with no size, is not out of a box', async () => {
    await only({ html: '<div style="left:100px;top:900px;width:400px;height:200px;background:#FFFDF7"><div style="top:-150px">above its parent</div></div>' }, []);
    await only({ html: '<div style="position:static;background:#FFFDF7"><div style="left:100px;top:700px">in a wrapper</div></div>' }, []);
  });

  test('a triangle behind part of a text is not its box and does not hide it', async () => {
    const roof = '<path d="M300 650 L600 850 L0 850 Z" fill="#E8553C"/>';
    await only({ svg: `${roof}${words(100, 780, 'A title across a roof')}` }, []);
    await only({ svg: `${words(100, 780, 'A title under a roof')}${roof}` }, []);
  });

  test('a label turned upright is measured as it stands', async () => {
    const [found] = await only({ svg: words(300, 800, 'A label that climbs far up', 60, 'transform="rotate(-90 300 800)"') }, ['FAIL zone']);
    assert.match(found.text, /top bar/);
  });

  test('a browser that cannot start does not print local folders', async () => {
    const original = process.env.CHROME_PATH;
    process.env.CHROME_PATH = path.join(path.dirname(dir), 'private-folder', 'no-browser.exe');
    try {
      const [found] = await only({ svg: words(100, 800, 'shown') }, ['FAIL page']);
      assert.ok(!found.text.includes('private-folder'), found.text);
    } finally {
      if (original === undefined) delete process.env.CHROME_PATH;
      else process.env.CHROME_PATH = original;
    }
  });

  test('outside the zones, also after a camera move', async () => {
    const [found] = await only({ svg: `<g transform="translate(0 -500)">${words(200, 800, 'Camera moved')}</g>` }, ['FAIL zone']);
    assert.match(found.text, /"Camera moved".*only captions/);
    assert.equal(found.at, 0);
  });

  test('size is the size on screen, after SVG and CSS scaling', async () => {
    await only({ svg: words(100, 600, 'small label', 30) }, ['FAIL text-size']);
    const found = await only({
      svg: `<g transform="translate(100 700) scale(0.5)">${words(0, 0, 'scaled in svg')}</g>`,
      html: '<div style="left:100px;top:900px;transform:scale(0.5);transform-origin:0 0">scaled in css</div>',
    }, ['FAIL text-size', 'FAIL text-size']);
    assert.ok(found.every((f) => f.text.includes('30 px')), JSON.stringify(found));
  });

  test('two texts on top of each other', async () => {
    const [found] = await only({ svg: `${words(100, 800, 'first words')}${words(150, 820, 'second words')}` }, ['FAIL overlap']);
    assert.match(found.text, /first words.*second words/);
  });

  test('turned paper with two close lines is fine', async () => {
    await only({ svg: `<g transform="rotate(-2 540 900)">${words(100, 800, 'A first line of quite some length')}${words(100, 872, 'and a second line below it')}</g>` }, []);
  });

  test('a character no font can draw, and an emoji', async () => {
    const found = await only({ svg: words(100, 800, 'bad &#x380; here') }, ['FAIL glyph']);
    assert.match(found[0].text, /U\+0380/);
    await only({ svg: words(100, 800, 'rupee ₹ and Roman text') }, []);
    await only({ svg: words(100, 800, 'tap &#x1F4A1; here') }, ['WARN emoji']);
  });

  test('a text that slides in from outside is judged only where it rests', async () => {
    await only({
      svg: `<g id="g">${words(100, 800, 'slides in')}</g>`, duration: 3,
      seek: "const p=Math.min(1,t/0.6);document.getElementById('g').setAttribute('transform','translate('+(-900*(1-p)**3)+' 0)')",
    }, []);
  });

  test('a fault that lasts is one line with its time range', async () => {
    const [found] = await only({
      svg: `<g id="g">${words(20, 800, 'too far left')}</g>`, duration: 4,
      seek: "document.getElementById('g').style.display=t>=1&&t<=2?'':'none'",
    }, ['FAIL zone']);
    assert.equal(found.at, 1);
    assert.equal(found.until, 2);
  });

  test('a text that never stands still, but stays inside, is only a warning', async () => {
    await only({
      svg: `<g id="g">${words(100, 800, 'always moving')}</g>`, duration: 3,
      seek: "document.getElementById('g').setAttribute('transform','translate('+(t*100)+' 0)')",
    }, ['WARN moving']);
  });

  // The whole picture drifts or sways, as a camera that never stops does.
  const camera = (svg, transform) => ({ svg: `<g id="cam">${svg}</g>`, duration: 4, seek: `document.getElementById('cam').setAttribute('transform',${transform})` });

  test('a camera drift that pushes text past the frame edge fails', async () => {
    const found = await run(camera(words(400, 800, 'carried off the edge'), "'translate('+(t*150)+' 0)'"));
    assert.ok(brief(found).includes('FAIL off-screen'), JSON.stringify(found));
  });

  test('a camera drift that carries text out of the zones fails', async () => {
    const found = await run(camera(words(300, 900, 'carried up'), "'translate(0 '+(-t*140)+')'"));
    assert.ok(brief(found).includes('FAIL zone'), JSON.stringify(found));
  });

  test('a camera that sways the whole frame fails when text leaves the zones', async () => {
    const found = await run(camera(words(420, 800, 'swaying words'), "'translate('+(260*Math.sin(t*Math.PI/1.2))+' 0)'"));
    assert.ok(found.some((f) => f.level === 'FAIL' && ['zone', 'off-screen'].includes(f.what)), JSON.stringify(found));
  });

  test('one camera move that ends in place is not a fault', async () => {
    await only(camera(words(100, 800, 'moved once'), "'translate('+(t<1?0:t>1.8?0:-700*Math.sin((t-1)/0.8*Math.PI))+' 0)'"), []);
  });

  test('a text hidden behind a shape is a warning, not a zone fault', async () => {
    await only({ svg: `${words(20, 800, 'old sheet')}${paper(0, 700, 1080, 200)}` }, ['WARN covered']);
  });

  test('hidden text is not judged', async () => {
    await only({ svg: `<g opacity="0">${words(0, 100, 'invisible', 20)}</g>${words(100, 800, 'shown')}<defs>${words(0, 10, 'in defs', 10)}</defs>` }, []);
  });

  test('nothing to read, or words drawn on a canvas, cannot pass silently', async () => {
    await only({ html: '<canvas width="1080" height="1920" style="position:absolute"></canvas>' }, ['WARN canvas', 'FAIL no-text']);
  });

  test('a marker stroke behind half a line is not its box, in SVG and HTML', async () => {
    await only({ svg: `${paper(150, 700, 700)}<rect class="marker" x="165" y="710" width="330" height="70" fill="#F4CF4B"/>${words(170, 765, 'Half of this line is marked')}` }, []);
    await only({ html: '<div class="marker" style="left:100px;top:700px;width:300px;height:70px;background:#F4CF4B">Half of this line is marked</div>' }, []);
  });

  test('an empty page fails', async () => {
    await only({}, ['FAIL no-text']);
  });

  test('words the check cannot read never end in PASS', async () => {
    const shown = words(100, 600, 'ordinary words');
    const host = (mode) => `document.getElementById('h').attachShadow({mode:'${mode}'}).innerHTML='<p>hidden words</p>'`;
    for (const parts of [
      { html: '<div id="h" style="left:100px;top:900px"></div>', seek: `if(!document.getElementById('h').shadowRoot){${host('open')}}` },
      { html: `<div id="h" style="left:100px;top:900px"></div><script>${host('closed')}</script>` },
      { html: '<iframe srcdoc="&lt;p>framed words&lt;/p>" style="position:absolute;left:100px;top:900px"></iframe>' },
      { html: '<style>#a::after{content:"words from CSS"}</style><div id="a" style="left:100px;top:900px"></div>' },
      { svg: `<defs><text id="d" font-size="60">used words</text></defs><use href="#d" x="100" y="900"/>` },
    ]) {
      const alone = brief(await run(parts));
      assert.ok(alone.includes('FAIL unread') && alone.includes('FAIL no-text'), JSON.stringify([parts, alone]));
      const mixed = brief(await run({ ...parts, svg: `${parts.svg ?? ''}${shown}` }));
      assert.deepEqual(mixed, ['FAIL unread'], JSON.stringify([parts, mixed]));
    }
    await only({ svg: shown, html: '<style>body::after{content:"words on the body"}</style>' }, ['FAIL unread']);
    await only({ svg: shown, html: '<style>#a::after{content:"";display:block;width:9px;height:9px}</style><div id="a"></div>' }, []);
  });

  test('words inside a hidden scene are not reported, words that are drawn still are', async () => {
    const shown = words(100, 600, 'ordinary words');
    const css = '<style>#a::after{content:"words from CSS"}</style>';
    await only({ svg: shown, html: `${css}<div style="display:none"><div id="a"></div></div>` }, []);
    await only({ svg: shown, html: `<div style="display:none"><div id="h"></div></div><script>document.getElementById('h').attachShadow({mode:'open'}).innerHTML='<p>hidden words</p>'</script>` }, []);
    await only({ svg: shown, html: `${css}<div id="a" style="display:contents"></div>` }, ['FAIL unread']);
  });

  test('a seek that swallows its own error fails', async () => {
    const [found] = await only({ svg: words(100, 800, 'still here'), seek: 'try{drawTheRest(t)}catch(e){}' }, ['FAIL seek-error']);
    assert.match(found.text, /drawTheRest/);
  });

  test('a text that keeps moving is still checked for size and place', async () => {
    const drift = "document.getElementById('g').setAttribute('transform','translate('+(t*100)+' 0)')";
    await only({ svg: `<g id="g">${words(100, 800, 'drifting tiny', 30)}</g>`, seek: drift, duration: 3 }, ['FAIL text-size', 'WARN moving']);
    await only({ svg: `<g id="g">${words(100, 100, 'drifting high')}</g>`, seek: drift, duration: 3 }, ['FAIL zone', 'WARN moving']);
  });

  test('a text that grows in from small is not called small', async () => {
    await only({
      svg: `<g id="g">${words(0, 0, 'grows in')}</g>`, duration: 3,
      seek: "const s=Math.min(1,0.5+t/0.8);document.getElementById('g').setAttribute('transform','translate(200 800) scale('+s+')')",
    }, []);
  });

  test('a page without the contract, and a missing file, fail', async () => {
    const found = await only({ contract: false }, ['FAIL page']);
    assert.ok(!found[0].text.includes(dir), found[0].text);
    assert.deepEqual(brief((await checkPage(path.join(dir, 'none.html'))).findings), ['FAIL page']);
  });

  test('a picture that does not load fails, without showing its folder', async () => {
    const [found] = await only({ html: '<img src="missing.png">', svg: words(100, 800, 'shown') }, ['FAIL not-loaded']);
    assert.equal(found.text, 'missing.png');
  });

  test('the example page of the pack passes', async () => {
    const { findings } = await checkPage(EXAMPLE);
    assert.deepEqual(findings, [], findings.map((f) => `${f.what} ${f.text}`).join('\n'));
  });

  test('command line: --page prints the finding and exits 1', () => {
    const result = runCli('--page', page({ svg: words(100, 600, 'small label', 30) }));
    assert.equal(result.status, 1, result.stderr);
    assert.match(result.stdout, /^FAIL {2}0\.0-1\.0s {2}text-size {2}"small label" is 30 px {2}-> /m);
    assert.ok(!result.stdout.includes(dir));
  });
});
