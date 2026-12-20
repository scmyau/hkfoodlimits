/* Shared header for every page. To add a page to the site, add one line to the
   right section below, a card on index.html and an entry in sitemap.xml.
   The rotaxane pages carry their own header and are not listed here. */
(function () {
  var SECTIONS = {
    food: {
      label: 'Food limits', zh: '食物限量', href: '#food',
      pages: [
        ['preservatives', 'Preservatives', '防腐劑', 'preservatives.html'],
        ['pesticides', 'Pesticides', '除害劑', 'pesticides.html'],
        ['nutrient-claims', 'Nutrient claims', '營養聲稱', 'nutrient-claims.html'],
        ['harmful-substances', 'Harmful substances', '有害物質', 'harmful-substances.html'],
        ['metal-contaminants', 'Metals', '金屬雜質', 'metal-contaminants.html'],
        ['chinese-medicines', 'Chinese medicines', '中藥材', 'chinese-medicines.html']
      ]
    }
  };
  var EMAIL = 'simon@simon-yau.com';

  // Link home as the bare folder on the live site, so search engines see one homepage address.
  var HOME = location.protocol === 'file:' ? 'index.html' : (document.currentScript.dataset.root ? '' : './');

  var me = document.currentScript;
  var root = me.dataset.root || '';
  var section = me.dataset.section || '';
  var page = me.dataset.page || '';

  var h = '<header class="sh"><div class="sh-in">' +
    '<a class="sh-brand" href="' + root + HOME + '">Simon Yau <span>Tools</span></a>' +
    '<nav class="sh-nav" aria-label="Main">';
  Object.keys(SECTIONS).forEach(function (k) {
    var s = SECTIONS[k];
    h += '<a href="' + root + (s.href.charAt(0) === '#' ? HOME : '') + s.href + '"' + (k === section ? ' aria-current="true"' : '') + '>' + s.label +
      (s.zh ? ' <span class="sh-zh" lang="zh-Hant">' + s.zh + '</span>' : '') + '</a>';
  });
  h += '<a class="sh-mail" href="mailto:' + EMAIL + '">Contact</a></nav></div></header>';

  var pages = SECTIONS[section] ? SECTIONS[section].pages : [];
  if (pages.length) {
    h += '<nav class="st" aria-label="' + SECTIONS[section].label + '"><div class="st-in">';
    pages.forEach(function (p) {
      h += '<a href="' + root + p[3] + '"' + (p[0] === page ? ' aria-current="page"' : '') + '>' + p[1] +
        ' <span lang="zh-Hant">' + p[2] + '</span></a>';
    });
    h += '</div></nav>';
  }
  me.insertAdjacentHTML('afterend', h);

  // On narrow screens, bring the current tab into view.
  var row = document.querySelector('.st-in'), cur = row && row.querySelector('[aria-current]');
  if (cur) row.scrollLeft = cur.offsetLeft - (row.clientWidth - cur.offsetWidth) / 2;
})();
