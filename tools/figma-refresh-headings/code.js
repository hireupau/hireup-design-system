// Re-lays out every New Burns text layer on the current page (or in the selection),
// so headings that Claude created from Figma's servers draw with the real font.
(async () => {
  const roots = figma.currentPage.selection.length ? figma.currentPage.selection : [figma.currentPage];
  const texts = [];
  for (const root of roots) {
    if (root.type === 'TEXT') texts.push(root);
    if ('findAllWithCriteria' in root) texts.push(...root.findAllWithCriteria({ types: ['TEXT'] }));
  }
  const heading = texts.filter((t) => t.getRangeAllFontNames(0, t.characters.length).some((f) => /burns/i.test(f.family)));
  const fonts = new Map();
  for (const t of heading) for (const f of t.getRangeAllFontNames(0, t.characters.length)) fonts.set(f.family + '/' + f.style, f);
  try {
    await Promise.all([...fonts.values()].map((f) => figma.loadFontAsync(f)));
  } catch (e) {
    figma.closePlugin('New Burns is not installed on this computer: ' + e.message);
    return;
  }
  for (const t of heading) t.characters = t.characters; // forces a fresh layout with the loaded font
  figma.closePlugin(heading.length ? `Refreshed ${heading.length} New Burns heading${heading.length === 1 ? '' : 's'}.` : 'No New Burns headings found.');
})();
