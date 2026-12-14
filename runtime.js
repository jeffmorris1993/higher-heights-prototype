/* Higher Heights prototype runtime (Sirrom Studios).
   Renders a page template with {{ holes }}, <template data-sc="if|for"> blocks and a logic class,
   using Preact for DOM updates. */
(function () {
  var P = window.preact, h = P.h;
  var HOLE = /\{\{\s*([^{}]+?)\s*\}\}/g, ONLY = /^\s*\{\{\s*([^{}]+?)\s*\}\}\s*$/;

  function get(scope, path) {
    var parts = path.split('.'), v = scope;
    for (var i = 0; i < parts.length; i++) { if (v == null) return undefined; v = v[parts[i]]; }
    return v;
  }
  function str(v) { return v == null || v === false ? '' : String(v); }
  function interp(s, scope) {
    var m = ONLY.exec(s);
    if (m) return get(scope, m[1]);
    return s.replace(HOLE, function (_, p) { return str(get(scope, p)); });
  }

  // compile a DOM node into a render function (scope) -> vnode | array | string
  function compile(node) {
    if (node.nodeType === 3) {
      var t = node.nodeValue;
      if (t.indexOf('{{') < 0) return function () { return t; };
      return function (s) { return t.replace(HOLE, function (_, p) { return str(get(s, p)); }); };
    }
    if (node.nodeType !== 1) return null;
    var tag = node.tagName.toLowerCase();
    if (node.namespaceURI === 'http://www.w3.org/2000/svg') tag = node.tagName; // keep case (linearGradient)
    if (tag === 'template' && node.getAttribute('data-sc')) {
      var kind = node.getAttribute('data-sc'), expr = node.getAttribute('data-v'), as = node.getAttribute('data-as');
      var kids = kidsOf(node.content);
      if (kind === 'if') return function (s) { return interp(expr, s) ? kids.map(function (k) { return k(s); }) : null; };
      return function (s) {
        var list = interp(expr, s) || [];
        return list.map(function (item, i) {
          var sc = Object.create(s); sc[as] = item; sc.index = i;
          return kids.map(function (k) { return k(sc); });
        });
      };
    }
    var attrs = [], type = (node.getAttribute('type') || '').toLowerCase();
    var textish = (tag === 'input' && type !== 'checkbox' && type !== 'radio') || tag === 'textarea';
    for (var i = 0; i < node.attributes.length; i++) {
      var a = node.attributes[i], n = a.name;
      if (n.indexOf('hint-') === 0 || n.indexOf('data-dc') === 0) continue;
      if (n === 'onchange' && textish) n = 'oninput';
      if (n === 'class') n = 'class';
      attrs.push([n, a.value, a.value.indexOf('{{') > -1]);
    }
    var children = kidsOf(node);
    return function (s) {
      var props = {};
      for (var j = 0; j < attrs.length; j++) {
        var at = attrs[j], v = at[2] ? interp(at[1], s) : at[1];
        if (at[0] === 'ref') { if (typeof v === 'function') props.ref = v; continue; }
        if (at[0].indexOf('on') === 0) { if (typeof v === 'function') props[at[0]] = v; continue; }
        if (at[0] === 'checked' || at[0] === 'open' || at[0] === 'disabled' || at[0] === 'selected') { props[at[0]] = v === true || v === 'true' || v === at[0] || v === ''; continue; }
        if (at[0] === 'value') { props.value = str(v); continue; }
        if (at[0] === 'tabindex') { props.tabIndex = v; continue; }
        props[at[0]] = (typeof v === 'boolean' && at[0].indexOf('aria-') === 0) ? String(v) : v;
      }
      return h.apply(null, [tag, props].concat(children.map(function (k) { return k(s); })));
    };
  }
  function kidsOf(parent) {
    var out = [];
    for (var c = parent.firstChild; c; c = c.nextSibling) { var f = compile(c); if (f) out.push(f); }
    return out;
  }

  window.DCLogic = class extends P.Component {
    constructor(props) { super(props); this.state = {}; }
    render() { var vals = this.renderVals(); var s = Object.create(null); for (var k in vals) s[k] = vals[k]; return h(P.Fragment, null, window.__dcRoot.map(function (f) { return f(s); })); }
  };

  window.__dcStart = function () {
    var tpl = document.getElementById('dc-template');
    window.__dcRoot = kidsOf(tpl.content);
    var src = document.getElementById('dc-logic').textContent;
    var Component = (0, eval)('(' + src.trim().replace(/;?\s*$/, '') + ')');
    P.render(h(Component, null), document.getElementById('dc-root'));
  };
})();
