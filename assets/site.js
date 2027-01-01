/* Shared header for the food law tools in tools/. To add a tool, add one line
   below, a card on tools/index.html and an entry in sitemap.xml.
   The homepage, stocks, prompts and rotaxane pages carry their own headers:
   keep the main menu (股票, AI 生圖指令, 香港法例工具) the same in all of them. */
(function () {
  var SECTIONS = {
    food: {
      label: 'Hong Kong law tools', menu: '香港法例工具',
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

  // Link to the bare tools folder on the live site, so search engines see one address for it.
  var HOME = location.protocol === 'file:' ? 'index.html' : (document.currentScript.dataset.root ? '' : './');

  var me = document.currentScript;
  var root = me.dataset.root || '';
  var section = me.dataset.section || '';
  var page = me.dataset.page || '';

  var h = '<header class="sh"><div class="sh-in">' +
    '<nav class="sh-nav" lang="zh-Hant" aria-label="主要頁面">' +
    '<a href="' + root + '../">股票</a><a href="' + root + '../prompts/">AI 生圖指令</a>';
  Object.keys(SECTIONS).forEach(function (k) {
    var s = SECTIONS[k];
    h += '<a href="' + root + HOME + '"' + (k === section ? ' aria-current="true"' : '') + '>' + s.menu + '</a>';
  });
  h += '<a class="sh-mail" href="mailto:' + EMAIL + '" lang="en">Contact</a></nav></div></header>';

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
