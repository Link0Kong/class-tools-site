// Only the built-in lesson bundle is loaded into the offline arithmetic interpreter.
(function (g) {
  if (!g.globalThis) g.globalThis = g;
  if (!Object.hasOwn)
    Object.hasOwn = function (o, k) {
      return Object.prototype.hasOwnProperty.call(o, k);
    };
  if (!Object.entries)
    Object.entries = function (o) {
      return Object.keys(o).map(function (k) {
        return [k, o[k]];
      });
    };
  if (!Object.values)
    Object.values = function (o) {
      return Object.keys(o).map(function (k) {
        return o[k];
      });
    };
  if (!Object.fromEntries)
    Object.fromEntries = function (pairs) {
      var o = {};
      Array.from(pairs).forEach(function (p) {
        Object.defineProperty(o, p[0], { value: p[1], configurable: true, writable: true, enumerable: true });
      });
      return o;
    };
  if (!Array.prototype.flat)
    Array.prototype.flat = function () {
      return [].concat.apply([], this);
    };
  if (!Array.prototype.flatMap)
    Array.prototype.flatMap = function (f) {
      return this.map(f).flat();
    };
  if (!Array.prototype.at)
    Array.prototype.at = function (i) {
      return this[i < 0 ? this.length + i : i];
    };
  if (!String.prototype.matchAll)
    String.prototype.matchAll = function (pattern) {
      var regex = new RegExp(pattern.source, pattern.flags || "g"),
        found = [],
        match;
      while ((match = regex.exec(this))) {
        found.push(match);
        if (!match[0]) regex.lastIndex++;
      }
      return found;
    };
  if (!String.prototype.trimStart)
    String.prototype.trimStart = function () {
      return this.replace(/^\s+/, "");
    };
  if (!String.prototype.replaceAll)
    String.prototype.replaceAll = function (a, b) {
      return this.split(a).join(b);
    };
  if (!g.TextEncoder)
    g.TextEncoder = function () {
      this.encode = function (s) {
        var b = unescape(encodeURIComponent(s));
        return Uint8Array.from(b, function (c) {
          return c.charCodeAt(0);
        });
      };
    };
})(typeof globalThis === "undefined" ? this : globalThis);
