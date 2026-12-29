// Runs inside the page. Measures every visible text and every painted shape on the frame.
// It must stay self-contained: the browser receives only this function. MIT licence.
export function collect() {
  const NOT_DRAWN = 'defs,clipPath,mask,pattern,marker,symbol,script,style,title,desc,noscript,template';
  const SHAPES = new Set(['rect', 'circle', 'ellipse', 'polygon', 'path']);
  const all = [...document.querySelectorAll('*')];
  const order = new Map(all.map((element, i) => [element, i]));
  const isSvg = (element) => element instanceof SVGElement;
  const styleOf = (element) => getComputedStyle(element);

  // Whether the element or a parent has the word in its id or class.
  const named = (element, word) => {
    for (let e = element; e && e !== document.body; e = e.parentElement) {
      if (word.test(`${e.id} ${e.getAttribute('class') ?? ''}`)) return true;
    }
    return false;
  };

  // Rotation and scale from the element up to the frame.
  const matrixOf = (element) => {
    if (isSvg(element) && element.getScreenCTM?.()) return element.getScreenCTM();
    let matrix = new DOMMatrix();
    for (let e = element; e; e = e.parentElement) {
      const { rotate, scale, transform } = styleOf(e);
      let own = new DOMMatrix();
      if (rotate !== 'none') own = own.rotate(parseFloat(rotate));
      if (scale !== 'none') { const [x, y = x] = scale.split(' ').map(Number); own = own.scale(x, y); }
      if (transform !== 'none') own = own.multiply(new DOMMatrix(transform));
      matrix = own.multiply(matrix);
    }
    return matrix;
  };
  const angleOf = (matrix) => Math.atan2(matrix.b, matrix.a);
  // The browser gives upright rectangles; this finds the turned box inside (not near 45 degrees).
  const unturn = (rect, angle) => {
    const c = Math.abs(Math.cos(angle)), s = Math.abs(Math.sin(angle)), d = c * c - s * s;
    const centre = { cx: rect.x + rect.width / 2, cy: rect.y + rect.height / 2 };
    if (Math.abs(d) < 0.5) return { ...centre, w: rect.width, h: rect.height, angle: 0 };
    return { ...centre, w: (rect.width * c - rect.height * s) / d, h: (rect.height * c - rect.width * s) / d, angle };
  };
  const quadFrom = ({ x, y, width, height }, matrix) => [[x, y], [x + width, y], [x + width, y + height], [x, y + height]]
    .map(([px, py]) => { const p = new DOMPoint(px, py).matrixTransform(matrix); return [p.x, p.y]; });
  const quadOf = (element) => {
    if (isSvg(element)) return quadFrom(element.getBBox(), element.getScreenCTM());
    const box = unturn(element.getBoundingClientRect(), angleOf(matrixOf(element)));
    const matrix = new DOMMatrix().translate(box.cx, box.cy).rotate((box.angle * 180) / Math.PI);
    return quadFrom({ x: -box.w / 2, y: -box.h / 2, width: box.w, height: box.h }, matrix);
  };

  const opacityOf = (element) => {
    let value = 1;
    for (let e = element; e; e = e.parentElement) value *= Number(styleOf(e).opacity);
    return value;
  };
  const alphaOf = (colour) => {
    if (colour === 'none' || colour === 'transparent') return 0;
    const alpha = colour.match(/^rgba\((?:[^,]+,){3}\s*([\d.]+)/) ?? colour.match(/\/\s*([\d.]+)\)/);
    return alpha ? Number(alpha[1]) : 1;
  };

  // A triangle or a blob is not a box: its fill must reach near the corners of its outline.
  const isBoxy = (element) => {
    if (!['polygon', 'path', 'circle', 'ellipse'].includes(element.tagName)) return true;
    const { x, y, width, height } = element.getBBox();
    return [[0.15, 0.15], [0.85, 0.15], [0.85, 0.85], [0.15, 0.85]]
      .every(([u, v]) => element.isPointInFill(new DOMPoint(x + u * width, y + v * height)));
  };

  const surfaces = all.flatMap((element) => {
    if (element === document.documentElement || element === document.body || element.closest(NOT_DRAWN)) return [];
    const svg = isSvg(element);
    if ((svg && !SHAPES.has(element.tagName)) || !element.getClientRects().length) return [];
    const style = styleOf(element);
    if (style.visibility !== 'visible') return [];
    const fade = opacityOf(element);
    const fill = svg ? alphaOf(style.fill) * Number(style.fillOpacity) : alphaOf(style.backgroundColor);
    const framed = !svg && (style.backgroundImage !== 'none' || (style.borderTopStyle !== 'none' && parseFloat(style.borderTopWidth) > 0));
    if (fade * Math.max(fill, framed ? 1 : 0) < 0.5) return [];
    const opaque = fade * fill >= 0.95 && !(svg && style.fill.startsWith('url('));
    return [{ element, order: order.get(element), quad: quadOf(element), opaque, boxy: !svg || isBoxy(element), marker: named(element, /marker/i) }];
  });

  const cards = new Map(surfaces.filter((s) => !isSvg(s.element) && !s.marker).map((s) => [s.element, s.quad]));
  const cardOf = (element) => {
    for (let e = element; e && !isSvg(e); e = e.parentElement) {
      if (cards.has(e)) return cards.get(e);
      // Something placed by hand need not lie inside its parent.
      if (['absolute', 'fixed'].includes(styleOf(e).position)) break;
    }
    return null;
  };

  // Windows (hidden overflow) and SVG clip paths around a text.
  const clipsOf = (element) => {
    const quads = [];
    for (let e = element; e && e !== document.body; e = e.parentElement) {
      const style = styleOf(e);
      if (!isSvg(e) && (style.overflowX !== 'visible' || style.overflowY !== 'visible')) quads.push(quadOf(e));
      const id = style.clipPath.match(/url\("?#([^")]+)"?\)/)?.[1];
      const clip = id && isSvg(e) ? document.getElementById(id) : null;
      if (!clip || clip.getAttribute('clipPathUnits') === 'objectBoundingBox') continue;
      const boxes = [...clip.children].map((child) => child.getBBox());
      const x = Math.min(...boxes.map((b) => b.x)), y = Math.min(...boxes.map((b) => b.y));
      const width = Math.max(...boxes.map((b) => b.x + b.width)) - x, height = Math.max(...boxes.map((b) => b.y + b.height)) - y;
      quads.push(quadFrom({ x, y, width, height }, e.getScreenCTM()));
    }
    return quads;
  };

  // A character is missing when its drawing equals that of a code point that no font has.
  const pad = Object.assign(document.createElement('canvas'), { width: 240, height: 200 });
  const pen = pad.getContext('2d', { willReadFrequently: true });
  const known = (window.checkedGlyphs ??= new Map());
  const drawing = (character, font) => {
    pen.clearRect(0, 0, pad.width, pad.height);
    pen.font = font;
    pen.fillText(character, 60, 130);
    return pad.toDataURL();
  };
  const cannotDraw = (character, font) => {
    const key = `${font}|${character}`;
    if (!known.has(key)) {
      const mine = drawing(character, font);
      known.set(key, ['\u{10FFFF}', '\u0378'].some((none) => drawing(none, font) === mine));
    }
    return known.get(key);
  };

  const groupOf = (element) => {
    if (isSvg(element)) return element.closest('text') ?? element;
    let e = element;
    while (e.parentElement && ['inline', 'contents'].includes(styleOf(e).display)) e = e.parentElement;
    return e;
  };
  const measure = (node) => {
    const element = node.parentElement, from = node.data.search(/\S/);
    if (from < 0 || element.closest(NOT_DRAWN)) return null;
    // Under display:none an SVG text still gives rectangles for a range, but none for itself.
    if (isSvg(element) && !(element.closest('text') ?? element).getClientRects().length) return null;
    const style = styleOf(element);
    const ink = isSvg(element)
      ? Math.max(alphaOf(style.fill) * Number(style.fillOpacity), alphaOf(style.stroke))
      : alphaOf(style.color);
    if (style.visibility !== 'visible' || opacityOf(element) * ink < 0.1) return null;
    const range = document.createRange();
    range.setStart(node, from);
    range.setEnd(node, node.data.trimEnd().length);
    const rects = [...range.getClientRects()].filter((r) => r.width > 0.5 && r.height > 0.5);
    if (!rects.length) return null;
    const matrix = matrixOf(element), scale = Math.hypot(matrix.c, matrix.d), angle = angleOf(matrix);
    const words = range.toString();
    pen.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    const m = pen.measureText(words);
    // From the line box of the font down to the ink of these letters.
    const top = (m.fontBoundingBoxAscent - m.actualBoundingBoxAscent) * scale;
    const bottom = (m.fontBoundingBoxAscent + m.actualBoundingBoxDescent) * scale;
    const boxes = rects.map((rect) => {
      const box = unturn(rect, angle), shift = (top + bottom) / 2 - box.h / 2;
      if (box.angle !== angle) return box;
      return { ...box, cx: box.cx - Math.sin(box.angle) * shift, cy: box.cy + Math.cos(box.angle) * shift, h: bottom - top };
    });
    const font = `${style.fontStyle} ${style.fontWeight} 64px ${style.fontFamily}`;
    const missing = [...new Set(words)]
      .filter((c) => !/[\s\p{Cc}\p{Cf}\uFE00-\uFE0F]/u.test(c) && cannotDraw(c, font))
      .map((c) => `U+${c.codePointAt(0).toString(16).toUpperCase().padStart(4, '0')}`);
    return { group: groupOf(element), data: node.data, boxes, missing, size: parseFloat(style.fontSize) * scale };
  };

  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const groups = new Map();
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const piece = measure(node);
    if (piece) groups.set(piece.group, [...(groups.get(piece.group) ?? []), piece]);
  }
  const texts = [...groups].map(([group, pieces]) => {
    const style = styleOf(group);
    const align = isSvg(group) ? style.textAnchor : ({ center: 'middle', right: 'end', end: 'end' }[style.textAlign] ?? 'start');
    return {
      content: pieces.map((p) => p.data).join('').replace(/\s+/g, ' ').trim(),
      order: order.get(group),
      end: order.get(group) + group.querySelectorAll('*').length,
      caption: named(group, /caption/i),
      align,
      size: Math.min(...pieces.map((p) => p.size)),
      boxes: pieces.flatMap((p) => p.boxes),
      clips: clipsOf(group),
      card: cardOf(group),
      missing: [...new Set(pieces.flatMap((p) => p.missing))],
    };
  });

  const canvas = [...document.querySelectorAll('canvas')].some((c) => {
    const { width, height } = c.getBoundingClientRect();
    return width * height > 10000 && styleOf(c).visibility === 'visible';
  });
  // Words that are drawn but are not text nodes of the page: they would pass unchecked.
  const hasWords = (root) => {
    const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let node = walk.nextNode(); node; node = walk.nextNode()) {
      if (node.data.trim() && !node.parentElement?.closest('style,script')) return true;
    }
    return false;
  };
  const generated = (element) => ['::before', '::after'].filter((which) => {
    const { content, display, visibility, opacity } = getComputedStyle(element, which);
    return !content.startsWith('url(') && /"[^"]*[^"\s][^"]*"|counters?\(/.test(content)
      && display !== 'none' && visibility === 'visible' && opacity !== '0';
  });
  // A child of a hidden scene keeps its own display value, so the parents have to be asked too.
  const removed = (element) => element !== null && (styleOf(element).display === 'none' || removed(element.parentElement));
  const unreadIn = (element) => {
    const style = styleOf(element);
    if (element.closest(NOT_DRAWN) || removed(element) || style.visibility !== 'visible' || opacityOf(element) < 0.1) return [];
    const found = generated(element).map((which) => `CSS ${which} content`);
    if (element.shadowRoot && hasWords(element.shadowRoot)) found.push('a shadow root');
    if (element.matches('iframe,frame,object,embed') && element.getClientRects().length) found.push('a frame (iframe, object, embed)');
    if (element.tagName === 'use') {
      const id = (element.getAttribute('href') ?? element.getAttribute('xlink:href') ?? '').replace('#', '');
      const target = document.getElementById(id);
      if (target && (target.matches('text') || target.querySelector('text'))) found.push('an SVG <use> of a text');
    }
    return found;
  };
  const unread = [...new Set([document.documentElement, document.body, ...document.body.querySelectorAll('*')].flatMap(unreadIn))];

  return { texts, surfaces: surfaces.map(({ element, ...surface }) => surface), canvas, unread };
}
