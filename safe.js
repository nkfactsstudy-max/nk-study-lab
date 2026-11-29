/* NK Study Lab - small safety helpers for showing text that comes from Blogger.
   NKSafe.esc(text)       -> text with < > & " ' made harmless
   NKSafe.url(u)          -> u only if it is a normal http(s) or relative link, else ''
   NKSafe.attr(u)         -> safe, escaped value for href="" / src=""
   NKSafe.sanitize(html)  -> post HTML with scripts, event handlers and bad links removed */
(function (w) {
  'use strict';
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function url(u) {
    u = String(u == null ? '' : u).trim();
    if (!u) return '';
    var compact = u.replace(/[\u0000-  ]/g, '').toLowerCase();
    if (/^(https?:|\/\/)/.test(compact)) return u;
    if (/^[a-z][a-z0-9+.\-]*:/.test(compact)) return '';      // javascript:, data:, vbscript: ...
    return u;                                                   // relative link
  }
  function attr(u) { return esc(url(u) || '#'); }

  var TAGS = 'a,abbr,b,blockquote,br,caption,code,col,colgroup,dd,del,div,dl,dt,em,figcaption,figure,h1,h2,h3,h4,h5,h6,hr,i,img,ins,li,mark,ol,p,pre,q,s,small,span,strike,strong,sub,sup,table,tbody,td,tfoot,th,thead,tr,u,ul,iframe'.split(',');
  var DROP = 'script,style,object,embed,applet,link,meta,base,form,input,button,textarea,select,svg,math,template,noscript,frame,frameset'.split(',');
  var ATTRS = ['href', 'src', 'alt', 'title', 'width', 'height', 'colspan', 'rowspan', 'class', 'style', 'target', 'rel', 'loading', 'allowfullscreen'];
  var YT = /^https:\/\/(www\.)?(youtube\.com|youtube-nocookie\.com)\/embed\//i;

  function clean(node) {
    var kids = Array.prototype.slice.call(node.childNodes);
    kids.forEach(function (n) {
      if (n.nodeType === 3) return;                       // text
      if (n.nodeType !== 1) { node.removeChild(n); return; }
      var tag = n.tagName.toLowerCase();
      if (DROP.indexOf(tag) !== -1) { node.removeChild(n); return; }
      if (TAGS.indexOf(tag) === -1) {                     // unknown tag: keep its text/children only
        clean(n);
        while (n.firstChild) node.insertBefore(n.firstChild, n);
        node.removeChild(n);
        return;
      }
      if (tag === 'iframe' && !YT.test(n.getAttribute('src') || '')) { node.removeChild(n); return; }
      Array.prototype.slice.call(n.attributes).forEach(function (a) {
        var name = a.name.toLowerCase(), val = a.value;
        if (ATTRS.indexOf(name) === -1) { n.removeAttribute(a.name); return; }
        if ((name === 'href' || name === 'src') && tag !== 'iframe' && !url(val)) { n.removeAttribute(a.name); return; }
        if (name === 'style' && /expression|javascript:|behavior|@import|url\s*\(/i.test(val)) { n.removeAttribute(a.name); return; }
      });
      if (tag === 'a' && n.getAttribute('target') === '_blank') n.setAttribute('rel', 'noopener noreferrer');
      if (tag === 'iframe') { n.setAttribute('loading', 'lazy'); n.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin'); }
      clean(n);
    });
  }
  function sanitize(html) {
    var doc = new DOMParser().parseFromString('<body>' + String(html == null ? '' : html), 'text/html');
    clean(doc.body);
    return doc.body.innerHTML;
  }
  w.NKSafe = { esc: esc, url: url, attr: attr, sanitize: sanitize };
})(window);
