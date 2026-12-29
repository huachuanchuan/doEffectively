var Df = Object.defineProperty;
var dc = (e) => {
  throw TypeError(e);
};
var Mf = (e, t, r) => t in e ? Df(e, t, { enumerable: !0, configurable: !0, writable: !0, value: r }) : e[t] = r;
var dn = (e, t, r) => Mf(e, typeof t != "symbol" ? t + "" : t, r), no = (e, t, r) => t.has(e) || dc("Cannot " + r);
var Y = (e, t, r) => (no(e, t, "read from private field"), r ? r.call(e) : t.get(e)), Xe = (e, t, r) => t.has(e) ? dc("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, r), Le = (e, t, r, n) => (no(e, t, "write to private field"), n ? n.call(e, r) : t.set(e, r), r), _t = (e, t, r) => (no(e, t, "access private method"), r);
import Jl, { safeStorage as fc, app as Te, screen as nt, globalShortcut as Xl, BrowserWindow as na, ipcMain as ct, Notification as vs, nativeImage as Ao, Tray as Lf, shell as Vf, Menu as Ff } from "electron";
import { fileURLToPath as zf } from "node:url";
import X from "node:path";
import sa, { networkInterfaces as Uf } from "node:os";
import Z, { unwatchFile as Yl, watchFile as qf, existsSync as Kf } from "node:fs";
import { readFile as Gf } from "node:fs/promises";
import { promisify as Ee, isDeepStrictEqual as ws } from "node:util";
import { execFile as Zl } from "node:child_process";
import me from "node:process";
import fn, { createDecipheriv as Hf, randomBytes as Ql, createCipheriv as Bf, randomUUID as Wf } from "node:crypto";
import hc from "node:assert";
import "node:events";
import "node:stream";
import { createServer as Jf } from "node:http";
import * as ko from "@hicccc77/electron-liquid-glass";
const wr = (e) => {
  const t = typeof e;
  return e !== null && (t === "object" || t === "function");
}, xl = /* @__PURE__ */ new Set([
  "__proto__",
  "prototype",
  "constructor"
]), eu = 1e6, Xf = (e) => e >= "0" && e <= "9";
function tu(e) {
  if (e === "0")
    return !0;
  if (/^[1-9]\d*$/.test(e)) {
    const t = Number.parseInt(e, 10);
    return t <= Number.MAX_SAFE_INTEGER && t <= eu;
  }
  return !1;
}
function so(e, t) {
  return xl.has(e) ? !1 : (e && tu(e) ? t.push(Number.parseInt(e, 10)) : t.push(e), !0);
}
function Yf(e) {
  if (typeof e != "string")
    throw new TypeError(`Expected a string, got ${typeof e}`);
  const t = [];
  let r = "", n = "start", s = !1, o = 0;
  for (const a of e) {
    if (o++, s) {
      r += a, s = !1;
      continue;
    }
    if (a === "\\") {
      if (n === "index")
        throw new Error(`Invalid character '${a}' in an index at position ${o}`);
      if (n === "indexEnd")
        throw new Error(`Invalid character '${a}' after an index at position ${o}`);
      s = !0, n = n === "start" ? "property" : n;
      continue;
    }
    switch (a) {
      case ".": {
        if (n === "index")
          throw new Error(`Invalid character '${a}' in an index at position ${o}`);
        if (n === "indexEnd") {
          n = "property";
          break;
        }
        if (!so(r, t))
          return [];
        r = "", n = "property";
        break;
      }
      case "[": {
        if (n === "index")
          throw new Error(`Invalid character '${a}' in an index at position ${o}`);
        if (n === "indexEnd") {
          n = "index";
          break;
        }
        if (n === "property" || n === "start") {
          if ((r || n === "property") && !so(r, t))
            return [];
          r = "";
        }
        n = "index";
        break;
      }
      case "]": {
        if (n === "index") {
          if (r === "")
            r = (t.pop() || "") + "[]", n = "property";
          else {
            const l = Number.parseInt(r, 10);
            !Number.isNaN(l) && Number.isFinite(l) && l >= 0 && l <= Number.MAX_SAFE_INTEGER && l <= eu && r === String(l) ? t.push(l) : t.push(r), r = "", n = "indexEnd";
          }
          break;
        }
        if (n === "indexEnd")
          throw new Error(`Invalid character '${a}' after an index at position ${o}`);
        r += a;
        break;
      }
      default: {
        if (n === "index" && !Xf(a))
          throw new Error(`Invalid character '${a}' in an index at position ${o}`);
        if (n === "indexEnd")
          throw new Error(`Invalid character '${a}' after an index at position ${o}`);
        n === "start" && (n = "property"), r += a;
      }
    }
  }
  switch (s && (r += "\\"), n) {
    case "property": {
      if (!so(r, t))
        return [];
      break;
    }
    case "index":
      throw new Error("Index was not closed");
    case "start": {
      t.push("");
      break;
    }
  }
  return t;
}
function Ms(e) {
  if (typeof e == "string")
    return Yf(e);
  if (Array.isArray(e)) {
    const t = [];
    for (const [r, n] of e.entries()) {
      if (typeof n != "string" && typeof n != "number")
        throw new TypeError(`Expected a string or number for path segment at index ${r}, got ${typeof n}`);
      if (typeof n == "number" && !Number.isFinite(n))
        throw new TypeError(`Path segment at index ${r} must be a finite number, got ${n}`);
      if (xl.has(n))
        return [];
      typeof n == "string" && tu(n) ? t.push(Number.parseInt(n, 10)) : t.push(n);
    }
    return t;
  }
  return [];
}
function pc(e, t, r) {
  if (!wr(e) || typeof t != "string" && !Array.isArray(t))
    return r === void 0 ? e : r;
  const n = Ms(t);
  if (n.length === 0)
    return r;
  for (let s = 0; s < n.length; s++) {
    const o = n[s];
    if (e = e[o], e == null) {
      if (s !== n.length - 1)
        return r;
      break;
    }
  }
  return e === void 0 ? r : e;
}
function Gn(e, t, r) {
  if (!wr(e) || typeof t != "string" && !Array.isArray(t))
    return e;
  const n = e, s = Ms(t);
  if (s.length === 0)
    return e;
  for (let o = 0; o < s.length; o++) {
    const a = s[o];
    if (o === s.length - 1)
      e[a] = r;
    else if (!wr(e[a])) {
      const c = typeof s[o + 1] == "number";
      e[a] = c ? [] : {};
    }
    e = e[a];
  }
  return n;
}
function Zf(e, t) {
  if (!wr(e) || typeof t != "string" && !Array.isArray(t))
    return !1;
  const r = Ms(t);
  if (r.length === 0)
    return !1;
  for (let n = 0; n < r.length; n++) {
    const s = r[n];
    if (n === r.length - 1)
      return Object.hasOwn(e, s) ? (delete e[s], !0) : !1;
    if (e = e[s], !wr(e))
      return !1;
  }
}
function oo(e, t) {
  if (!wr(e) || typeof t != "string" && !Array.isArray(t))
    return !1;
  const r = Ms(t);
  if (r.length === 0)
    return !1;
  for (const n of r) {
    if (!wr(e) || !(n in e))
      return !1;
    e = e[n];
  }
  return !0;
}
const Lt = sa.homedir(), oa = sa.tmpdir(), { env: Cr } = me, Qf = (e) => {
  const t = X.join(Lt, "Library");
  return {
    data: X.join(t, "Application Support", e),
    config: X.join(t, "Preferences", e),
    cache: X.join(t, "Caches", e),
    log: X.join(t, "Logs", e),
    temp: X.join(oa, e)
  };
}, xf = (e) => {
  const t = Cr.APPDATA || X.join(Lt, "AppData", "Roaming"), r = Cr.LOCALAPPDATA || X.join(Lt, "AppData", "Local");
  return {
    // Data/config/cache/log are invented by me as Windows isn't opinionated about this
    data: X.join(r, e, "Data"),
    config: X.join(t, e, "Config"),
    cache: X.join(r, e, "Cache"),
    log: X.join(r, e, "Log"),
    temp: X.join(oa, e)
  };
}, eh = (e) => {
  const t = X.basename(Lt);
  return {
    data: X.join(Cr.XDG_DATA_HOME || X.join(Lt, ".local", "share"), e),
    config: X.join(Cr.XDG_CONFIG_HOME || X.join(Lt, ".config"), e),
    cache: X.join(Cr.XDG_CACHE_HOME || X.join(Lt, ".cache"), e),
    // https://wiki.debian.org/XDGBaseDirectorySpecification#state
    log: X.join(Cr.XDG_STATE_HOME || X.join(Lt, ".local", "state"), e),
    temp: X.join(oa, t, e)
  };
};
function th(e, { suffix: t = "nodejs" } = {}) {
  if (typeof e != "string")
    throw new TypeError(`Expected a string, got ${typeof e}`);
  return t && (e += `-${t}`), me.platform === "darwin" ? Qf(e) : me.platform === "win32" ? xf(e) : eh(e);
}
const Rt = (e, t) => {
  const { onError: r } = t;
  return function(...s) {
    return e.apply(void 0, s).catch(r);
  };
}, vt = (e, t) => {
  const { onError: r } = t;
  return function(...s) {
    try {
      return e.apply(void 0, s);
    } catch (o) {
      return r(o);
    }
  };
}, rh = 250, Ot = (e, t) => {
  const { isRetriable: r } = t;
  return function(s) {
    const { timeout: o } = s, a = s.interval ?? rh, l = Date.now() + o;
    return function c(...d) {
      return e.apply(void 0, d).catch((u) => {
        if (!r(u) || Date.now() >= l)
          throw u;
        const h = Math.round(a * Math.random());
        return h > 0 ? new Promise((y) => setTimeout(y, h)).then(() => c.apply(void 0, d)) : c.apply(void 0, d);
      });
    };
  };
}, It = (e, t) => {
  const { isRetriable: r } = t;
  return function(s) {
    const { timeout: o } = s, a = Date.now() + o;
    return function(...c) {
      for (; ; )
        try {
          return e.apply(void 0, c);
        } catch (d) {
          if (!r(d) || Date.now() >= a)
            throw d;
          continue;
        }
    };
  };
}, Dr = {
  /* API */
  isChangeErrorOk: (e) => {
    if (!Dr.isNodeError(e))
      return !1;
    const { code: t } = e;
    return t === "ENOSYS" || !nh && (t === "EINVAL" || t === "EPERM");
  },
  isNodeError: (e) => e instanceof Error,
  isRetriableError: (e) => {
    if (!Dr.isNodeError(e))
      return !1;
    const { code: t } = e;
    return t === "EMFILE" || t === "ENFILE" || t === "EAGAIN" || t === "EBUSY" || t === "EACCESS" || t === "EACCES" || t === "EACCS" || t === "EPERM";
  },
  onChangeError: (e) => {
    if (!Dr.isNodeError(e))
      throw e;
    if (!Dr.isChangeErrorOk(e))
      throw e;
  }
}, Hn = {
  onError: Dr.onChangeError
}, Ke = {
  onError: () => {
  }
}, nh = me.getuid ? !me.getuid() : !1, Re = {
  isRetriable: Dr.isRetriableError
}, je = {
  attempt: {
    /* ASYNC */
    chmod: Rt(Ee(Z.chmod), Hn),
    chown: Rt(Ee(Z.chown), Hn),
    close: Rt(Ee(Z.close), Ke),
    fsync: Rt(Ee(Z.fsync), Ke),
    mkdir: Rt(Ee(Z.mkdir), Ke),
    realpath: Rt(Ee(Z.realpath), Ke),
    stat: Rt(Ee(Z.stat), Ke),
    unlink: Rt(Ee(Z.unlink), Ke),
    /* SYNC */
    chmodSync: vt(Z.chmodSync, Hn),
    chownSync: vt(Z.chownSync, Hn),
    closeSync: vt(Z.closeSync, Ke),
    existsSync: vt(Z.existsSync, Ke),
    fsyncSync: vt(Z.fsync, Ke),
    mkdirSync: vt(Z.mkdirSync, Ke),
    realpathSync: vt(Z.realpathSync, Ke),
    statSync: vt(Z.statSync, Ke),
    unlinkSync: vt(Z.unlinkSync, Ke)
  },
  retry: {
    /* ASYNC */
    close: Ot(Ee(Z.close), Re),
    fsync: Ot(Ee(Z.fsync), Re),
    open: Ot(Ee(Z.open), Re),
    readFile: Ot(Ee(Z.readFile), Re),
    rename: Ot(Ee(Z.rename), Re),
    stat: Ot(Ee(Z.stat), Re),
    write: Ot(Ee(Z.write), Re),
    writeFile: Ot(Ee(Z.writeFile), Re),
    /* SYNC */
    closeSync: It(Z.closeSync, Re),
    fsyncSync: It(Z.fsyncSync, Re),
    openSync: It(Z.openSync, Re),
    readFileSync: It(Z.readFileSync, Re),
    renameSync: It(Z.renameSync, Re),
    statSync: It(Z.statSync, Re),
    writeSync: It(Z.writeSync, Re),
    writeFileSync: It(Z.writeFileSync, Re)
  }
}, sh = "utf8", mc = 438, oh = 511, ah = {}, ih = me.geteuid ? me.geteuid() : -1, ch = me.getegid ? me.getegid() : -1, lh = 1e3, uh = !!me.getuid;
me.getuid && me.getuid();
const $c = 128, dh = (e) => e instanceof Error && "code" in e, yc = (e) => typeof e == "string", ao = (e) => e === void 0, fh = me.platform === "linux", ru = me.platform === "win32", aa = ["SIGHUP", "SIGINT", "SIGTERM"];
ru || aa.push("SIGALRM", "SIGABRT", "SIGVTALRM", "SIGXCPU", "SIGXFSZ", "SIGUSR2", "SIGTRAP", "SIGSYS", "SIGQUIT", "SIGIOT");
fh && aa.push("SIGIO", "SIGPOLL", "SIGPWR", "SIGSTKFLT");
class hh {
  /* CONSTRUCTOR */
  constructor() {
    this.callbacks = /* @__PURE__ */ new Set(), this.exited = !1, this.exit = (t) => {
      if (!this.exited) {
        this.exited = !0;
        for (const r of this.callbacks)
          r();
        t && (ru && t !== "SIGINT" && t !== "SIGTERM" && t !== "SIGKILL" ? me.kill(me.pid, "SIGTERM") : me.kill(me.pid, t));
      }
    }, this.hook = () => {
      me.once("exit", () => this.exit());
      for (const t of aa)
        try {
          me.once(t, () => this.exit(t));
        } catch {
        }
    }, this.register = (t) => (this.callbacks.add(t), () => {
      this.callbacks.delete(t);
    }), this.hook();
  }
}
const ph = new hh(), mh = ph.register, Ae = {
  /* VARIABLES */
  store: {},
  // filePath => purge
  /* API */
  create: (e) => {
    const t = `000000${Math.floor(Math.random() * 16777215).toString(16)}`.slice(-6), s = `.tmp-${Date.now().toString().slice(-10)}${t}`;
    return `${e}${s}`;
  },
  get: (e, t, r = !0) => {
    const n = Ae.truncate(t(e));
    return n in Ae.store ? Ae.get(e, t, r) : (Ae.store[n] = r, [n, () => delete Ae.store[n]]);
  },
  purge: (e) => {
    Ae.store[e] && (delete Ae.store[e], je.attempt.unlink(e));
  },
  purgeSync: (e) => {
    Ae.store[e] && (delete Ae.store[e], je.attempt.unlinkSync(e));
  },
  purgeSyncAll: () => {
    for (const e in Ae.store)
      Ae.purgeSync(e);
  },
  truncate: (e) => {
    const t = X.basename(e);
    if (t.length <= $c)
      return e;
    const r = /^(\.?)(.*?)((?:\.[^.]+)?(?:\.tmp-\d{10}[a-f0-9]{6})?)$/.exec(t);
    if (!r)
      return e;
    const n = t.length - $c;
    return `${e.slice(0, -t.length)}${r[1]}${r[2].slice(0, -n)}${r[3]}`;
  }
};
mh(Ae.purgeSyncAll);
function nu(e, t, r = ah) {
  if (yc(r))
    return nu(e, t, { encoding: r });
  const s = { timeout: r.timeout ?? lh };
  let o = null, a = null, l = null;
  try {
    const c = je.attempt.realpathSync(e), d = !!c;
    e = c || e, [a, o] = Ae.get(e, r.tmpCreate || Ae.create, r.tmpPurge !== !1);
    const u = uh && ao(r.chown), h = ao(r.mode);
    if (d && (u || h)) {
      const E = je.attempt.statSync(e);
      E && (r = { ...r }, u && (r.chown = { uid: E.uid, gid: E.gid }), h && (r.mode = E.mode));
    }
    if (!d) {
      const E = X.dirname(e);
      je.attempt.mkdirSync(E, {
        mode: oh,
        recursive: !0
      });
    }
    l = je.retry.openSync(s)(a, "w", r.mode || mc), r.tmpCreated && r.tmpCreated(a), yc(t) ? je.retry.writeSync(s)(l, t, 0, r.encoding || sh) : ao(t) || je.retry.writeSync(s)(l, t, 0, t.length, 0), r.fsync !== !1 && (r.fsyncWait !== !1 ? je.retry.fsyncSync(s)(l) : je.attempt.fsync(l)), je.retry.closeSync(s)(l), l = null, r.chown && (r.chown.uid !== ih || r.chown.gid !== ch) && je.attempt.chownSync(a, r.chown.uid, r.chown.gid), r.mode && r.mode !== mc && je.attempt.chmodSync(a, r.mode);
    try {
      je.retry.renameSync(s)(a, e);
    } catch (E) {
      if (!dh(E) || E.code !== "ENAMETOOLONG")
        throw E;
      je.retry.renameSync(s)(a, Ae.truncate(e));
    }
    o(), a = null;
  } finally {
    l && je.attempt.closeSync(l), a && Ae.purge(a);
  }
}
function su(e) {
  return e && e.__esModule && Object.prototype.hasOwnProperty.call(e, "default") ? e.default : e;
}
var Co = { exports: {} }, ou = {}, st = {}, Wr = {}, Mn = {}, Q = {}, An = {};
(function(e) {
  Object.defineProperty(e, "__esModule", { value: !0 }), e.regexpCode = e.getEsmExportName = e.getProperty = e.safeStringify = e.stringify = e.strConcat = e.addCodeArg = e.str = e._ = e.nil = e._Code = e.Name = e.IDENTIFIER = e._CodeOrName = void 0;
  class t {
  }
  e._CodeOrName = t, e.IDENTIFIER = /^[a-z$_][a-z$_0-9]*$/i;
  class r extends t {
    constructor(v) {
      if (super(), !e.IDENTIFIER.test(v))
        throw new Error("CodeGen: name must be a valid identifier");
      this.str = v;
    }
    toString() {
      return this.str;
    }
    emptyStr() {
      return !1;
    }
    get names() {
      return { [this.str]: 1 };
    }
  }
  e.Name = r;
  class n extends t {
    constructor(v) {
      super(), this._items = typeof v == "string" ? [v] : v;
    }
    toString() {
      return this.str;
    }
    emptyStr() {
      if (this._items.length > 1)
        return !1;
      const v = this._items[0];
      return v === "" || v === '""';
    }
    get str() {
      var v;
      return (v = this._str) !== null && v !== void 0 ? v : this._str = this._items.reduce((P, T) => `${P}${T}`, "");
    }
    get names() {
      var v;
      return (v = this._names) !== null && v !== void 0 ? v : this._names = this._items.reduce((P, T) => (T instanceof r && (P[T.str] = (P[T.str] || 0) + 1), P), {});
    }
  }
  e._Code = n, e.nil = new n("");
  function s(p, ...v) {
    const P = [p[0]];
    let T = 0;
    for (; T < v.length; )
      l(P, v[T]), P.push(p[++T]);
    return new n(P);
  }
  e._ = s;
  const o = new n("+");
  function a(p, ...v) {
    const P = [y(p[0])];
    let T = 0;
    for (; T < v.length; )
      P.push(o), l(P, v[T]), P.push(o, y(p[++T]));
    return c(P), new n(P);
  }
  e.str = a;
  function l(p, v) {
    v instanceof n ? p.push(...v._items) : v instanceof r ? p.push(v) : p.push(h(v));
  }
  e.addCodeArg = l;
  function c(p) {
    let v = 1;
    for (; v < p.length - 1; ) {
      if (p[v] === o) {
        const P = d(p[v - 1], p[v + 1]);
        if (P !== void 0) {
          p.splice(v - 1, 3, P);
          continue;
        }
        p[v++] = "+";
      }
      v++;
    }
  }
  function d(p, v) {
    if (v === '""')
      return p;
    if (p === '""')
      return v;
    if (typeof p == "string")
      return v instanceof r || p[p.length - 1] !== '"' ? void 0 : typeof v != "string" ? `${p.slice(0, -1)}${v}"` : v[0] === '"' ? p.slice(0, -1) + v.slice(1) : void 0;
    if (typeof v == "string" && v[0] === '"' && !(p instanceof r))
      return `"${p}${v.slice(1)}`;
  }
  function u(p, v) {
    return v.emptyStr() ? p : p.emptyStr() ? v : a`${p}${v}`;
  }
  e.strConcat = u;
  function h(p) {
    return typeof p == "number" || typeof p == "boolean" || p === null ? p : y(Array.isArray(p) ? p.join(",") : p);
  }
  function E(p) {
    return new n(y(p));
  }
  e.stringify = E;
  function y(p) {
    return JSON.stringify(p).replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
  }
  e.safeStringify = y;
  function w(p) {
    return typeof p == "string" && e.IDENTIFIER.test(p) ? new n(`.${p}`) : s`[${p}]`;
  }
  e.getProperty = w;
  function _(p) {
    if (typeof p == "string" && e.IDENTIFIER.test(p))
      return new n(`${p}`);
    throw new Error(`CodeGen: invalid export name: ${p}, use explicit $id name mapping`);
  }
  e.getEsmExportName = _;
  function g(p) {
    return new n(p.toString());
  }
  e.regexpCode = g;
})(An);
var Do = {};
(function(e) {
  Object.defineProperty(e, "__esModule", { value: !0 }), e.ValueScope = e.ValueScopeName = e.Scope = e.varKinds = e.UsedValueState = void 0;
  const t = An;
  class r extends Error {
    constructor(d) {
      super(`CodeGen: "code" for ${d} not defined`), this.value = d.value;
    }
  }
  var n;
  (function(c) {
    c[c.Started = 0] = "Started", c[c.Completed = 1] = "Completed";
  })(n || (e.UsedValueState = n = {})), e.varKinds = {
    const: new t.Name("const"),
    let: new t.Name("let"),
    var: new t.Name("var")
  };
  class s {
    constructor({ prefixes: d, parent: u } = {}) {
      this._names = {}, this._prefixes = d, this._parent = u;
    }
    toName(d) {
      return d instanceof t.Name ? d : this.name(d);
    }
    name(d) {
      return new t.Name(this._newName(d));
    }
    _newName(d) {
      const u = this._names[d] || this._nameGroup(d);
      return `${d}${u.index++}`;
    }
    _nameGroup(d) {
      var u, h;
      if (!((h = (u = this._parent) === null || u === void 0 ? void 0 : u._prefixes) === null || h === void 0) && h.has(d) || this._prefixes && !this._prefixes.has(d))
        throw new Error(`CodeGen: prefix "${d}" is not allowed in this scope`);
      return this._names[d] = { prefix: d, index: 0 };
    }
  }
  e.Scope = s;
  class o extends t.Name {
    constructor(d, u) {
      super(u), this.prefix = d;
    }
    setValue(d, { property: u, itemIndex: h }) {
      this.value = d, this.scopePath = (0, t._)`.${new t.Name(u)}[${h}]`;
    }
  }
  e.ValueScopeName = o;
  const a = (0, t._)`\n`;
  class l extends s {
    constructor(d) {
      super(d), this._values = {}, this._scope = d.scope, this.opts = { ...d, _n: d.lines ? a : t.nil };
    }
    get() {
      return this._scope;
    }
    name(d) {
      return new o(d, this._newName(d));
    }
    value(d, u) {
      var h;
      if (u.ref === void 0)
        throw new Error("CodeGen: ref must be passed in value");
      const E = this.toName(d), { prefix: y } = E, w = (h = u.key) !== null && h !== void 0 ? h : u.ref;
      let _ = this._values[y];
      if (_) {
        const v = _.get(w);
        if (v)
          return v;
      } else
        _ = this._values[y] = /* @__PURE__ */ new Map();
      _.set(w, E);
      const g = this._scope[y] || (this._scope[y] = []), p = g.length;
      return g[p] = u.ref, E.setValue(u, { property: y, itemIndex: p }), E;
    }
    getValue(d, u) {
      const h = this._values[d];
      if (h)
        return h.get(u);
    }
    scopeRefs(d, u = this._values) {
      return this._reduceValues(u, (h) => {
        if (h.scopePath === void 0)
          throw new Error(`CodeGen: name "${h}" has no value`);
        return (0, t._)`${d}${h.scopePath}`;
      });
    }
    scopeCode(d = this._values, u, h) {
      return this._reduceValues(d, (E) => {
        if (E.value === void 0)
          throw new Error(`CodeGen: name "${E}" has no value`);
        return E.value.code;
      }, u, h);
    }
    _reduceValues(d, u, h = {}, E) {
      let y = t.nil;
      for (const w in d) {
        const _ = d[w];
        if (!_)
          continue;
        const g = h[w] = h[w] || /* @__PURE__ */ new Map();
        _.forEach((p) => {
          if (g.has(p))
            return;
          g.set(p, n.Started);
          let v = u(p);
          if (v) {
            const P = this.opts.es5 ? e.varKinds.var : e.varKinds.const;
            y = (0, t._)`${y}${P} ${p} = ${v};${this.opts._n}`;
          } else if (v = E == null ? void 0 : E(p))
            y = (0, t._)`${y}${v}${this.opts._n}`;
          else
            throw new r(p);
          g.set(p, n.Completed);
        });
      }
      return y;
    }
  }
  e.ValueScope = l;
})(Do);
(function(e) {
  Object.defineProperty(e, "__esModule", { value: !0 }), e.or = e.and = e.not = e.CodeGen = e.operators = e.varKinds = e.ValueScopeName = e.ValueScope = e.Scope = e.Name = e.regexpCode = e.stringify = e.getProperty = e.nil = e.strConcat = e.str = e._ = void 0;
  const t = An, r = Do;
  var n = An;
  Object.defineProperty(e, "_", { enumerable: !0, get: function() {
    return n._;
  } }), Object.defineProperty(e, "str", { enumerable: !0, get: function() {
    return n.str;
  } }), Object.defineProperty(e, "strConcat", { enumerable: !0, get: function() {
    return n.strConcat;
  } }), Object.defineProperty(e, "nil", { enumerable: !0, get: function() {
    return n.nil;
  } }), Object.defineProperty(e, "getProperty", { enumerable: !0, get: function() {
    return n.getProperty;
  } }), Object.defineProperty(e, "stringify", { enumerable: !0, get: function() {
    return n.stringify;
  } }), Object.defineProperty(e, "regexpCode", { enumerable: !0, get: function() {
    return n.regexpCode;
  } }), Object.defineProperty(e, "Name", { enumerable: !0, get: function() {
    return n.Name;
  } });
  var s = Do;
  Object.defineProperty(e, "Scope", { enumerable: !0, get: function() {
    return s.Scope;
  } }), Object.defineProperty(e, "ValueScope", { enumerable: !0, get: function() {
    return s.ValueScope;
  } }), Object.defineProperty(e, "ValueScopeName", { enumerable: !0, get: function() {
    return s.ValueScopeName;
  } }), Object.defineProperty(e, "varKinds", { enumerable: !0, get: function() {
    return s.varKinds;
  } }), e.operators = {
    GT: new t._Code(">"),
    GTE: new t._Code(">="),
    LT: new t._Code("<"),
    LTE: new t._Code("<="),
    EQ: new t._Code("==="),
    NEQ: new t._Code("!=="),
    NOT: new t._Code("!"),
    OR: new t._Code("||"),
    AND: new t._Code("&&"),
    ADD: new t._Code("+")
  };
  class o {
    optimizeNodes() {
      return this;
    }
    optimizeNames(i, f) {
      return this;
    }
  }
  class a extends o {
    constructor(i, f, b) {
      super(), this.varKind = i, this.name = f, this.rhs = b;
    }
    render({ es5: i, _n: f }) {
      const b = i ? r.varKinds.var : this.varKind, O = this.rhs === void 0 ? "" : ` = ${this.rhs}`;
      return `${b} ${this.name}${O};` + f;
    }
    optimizeNames(i, f) {
      if (i[this.name.str])
        return this.rhs && (this.rhs = H(this.rhs, i, f)), this;
    }
    get names() {
      return this.rhs instanceof t._CodeOrName ? this.rhs.names : {};
    }
  }
  class l extends o {
    constructor(i, f, b) {
      super(), this.lhs = i, this.rhs = f, this.sideEffects = b;
    }
    render({ _n: i }) {
      return `${this.lhs} = ${this.rhs};` + i;
    }
    optimizeNames(i, f) {
      if (!(this.lhs instanceof t.Name && !i[this.lhs.str] && !this.sideEffects))
        return this.rhs = H(this.rhs, i, f), this;
    }
    get names() {
      const i = this.lhs instanceof t.Name ? {} : { ...this.lhs.names };
      return ae(i, this.rhs);
    }
  }
  class c extends l {
    constructor(i, f, b, O) {
      super(i, b, O), this.op = f;
    }
    render({ _n: i }) {
      return `${this.lhs} ${this.op}= ${this.rhs};` + i;
    }
  }
  class d extends o {
    constructor(i) {
      super(), this.label = i, this.names = {};
    }
    render({ _n: i }) {
      return `${this.label}:` + i;
    }
  }
  class u extends o {
    constructor(i) {
      super(), this.label = i, this.names = {};
    }
    render({ _n: i }) {
      return `break${this.label ? ` ${this.label}` : ""};` + i;
    }
  }
  class h extends o {
    constructor(i) {
      super(), this.error = i;
    }
    render({ _n: i }) {
      return `throw ${this.error};` + i;
    }
    get names() {
      return this.error.names;
    }
  }
  class E extends o {
    constructor(i) {
      super(), this.code = i;
    }
    render({ _n: i }) {
      return `${this.code};` + i;
    }
    optimizeNodes() {
      return `${this.code}` ? this : void 0;
    }
    optimizeNames(i, f) {
      return this.code = H(this.code, i, f), this;
    }
    get names() {
      return this.code instanceof t._CodeOrName ? this.code.names : {};
    }
  }
  class y extends o {
    constructor(i = []) {
      super(), this.nodes = i;
    }
    render(i) {
      return this.nodes.reduce((f, b) => f + b.render(i), "");
    }
    optimizeNodes() {
      const { nodes: i } = this;
      let f = i.length;
      for (; f--; ) {
        const b = i[f].optimizeNodes();
        Array.isArray(b) ? i.splice(f, 1, ...b) : b ? i[f] = b : i.splice(f, 1);
      }
      return i.length > 0 ? this : void 0;
    }
    optimizeNames(i, f) {
      const { nodes: b } = this;
      let O = b.length;
      for (; O--; ) {
        const I = b[O];
        I.optimizeNames(i, f) || (fe(i, I.names), b.splice(O, 1));
      }
      return b.length > 0 ? this : void 0;
    }
    get names() {
      return this.nodes.reduce((i, f) => G(i, f.names), {});
    }
  }
  class w extends y {
    render(i) {
      return "{" + i._n + super.render(i) + "}" + i._n;
    }
  }
  class _ extends y {
  }
  class g extends w {
  }
  g.kind = "else";
  class p extends w {
    constructor(i, f) {
      super(f), this.condition = i;
    }
    render(i) {
      let f = `if(${this.condition})` + super.render(i);
      return this.else && (f += "else " + this.else.render(i)), f;
    }
    optimizeNodes() {
      super.optimizeNodes();
      const i = this.condition;
      if (i === !0)
        return this.nodes;
      let f = this.else;
      if (f) {
        const b = f.optimizeNodes();
        f = this.else = Array.isArray(b) ? new g(b) : b;
      }
      if (f)
        return i === !1 ? f instanceof p ? f : f.nodes : this.nodes.length ? this : new p(k(i), f instanceof p ? [f] : f.nodes);
      if (!(i === !1 || !this.nodes.length))
        return this;
    }
    optimizeNames(i, f) {
      var b;
      if (this.else = (b = this.else) === null || b === void 0 ? void 0 : b.optimizeNames(i, f), !!(super.optimizeNames(i, f) || this.else))
        return this.condition = H(this.condition, i, f), this;
    }
    get names() {
      const i = super.names;
      return ae(i, this.condition), this.else && G(i, this.else.names), i;
    }
  }
  p.kind = "if";
  class v extends w {
  }
  v.kind = "for";
  class P extends v {
    constructor(i) {
      super(), this.iteration = i;
    }
    render(i) {
      return `for(${this.iteration})` + super.render(i);
    }
    optimizeNames(i, f) {
      if (super.optimizeNames(i, f))
        return this.iteration = H(this.iteration, i, f), this;
    }
    get names() {
      return G(super.names, this.iteration.names);
    }
  }
  class T extends v {
    constructor(i, f, b, O) {
      super(), this.varKind = i, this.name = f, this.from = b, this.to = O;
    }
    render(i) {
      const f = i.es5 ? r.varKinds.var : this.varKind, { name: b, from: O, to: I } = this;
      return `for(${f} ${b}=${O}; ${b}<${I}; ${b}++)` + super.render(i);
    }
    get names() {
      const i = ae(super.names, this.from);
      return ae(i, this.to);
    }
  }
  class R extends v {
    constructor(i, f, b, O) {
      super(), this.loop = i, this.varKind = f, this.name = b, this.iterable = O;
    }
    render(i) {
      return `for(${this.varKind} ${this.name} ${this.loop} ${this.iterable})` + super.render(i);
    }
    optimizeNames(i, f) {
      if (super.optimizeNames(i, f))
        return this.iterable = H(this.iterable, i, f), this;
    }
    get names() {
      return G(super.names, this.iterable.names);
    }
  }
  class V extends w {
    constructor(i, f, b) {
      super(), this.name = i, this.args = f, this.async = b;
    }
    render(i) {
      return `${this.async ? "async " : ""}function ${this.name}(${this.args})` + super.render(i);
    }
  }
  V.kind = "func";
  class J extends y {
    render(i) {
      return "return " + super.render(i);
    }
  }
  J.kind = "return";
  class re extends w {
    render(i) {
      let f = "try" + super.render(i);
      return this.catch && (f += this.catch.render(i)), this.finally && (f += this.finally.render(i)), f;
    }
    optimizeNodes() {
      var i, f;
      return super.optimizeNodes(), (i = this.catch) === null || i === void 0 || i.optimizeNodes(), (f = this.finally) === null || f === void 0 || f.optimizeNodes(), this;
    }
    optimizeNames(i, f) {
      var b, O;
      return super.optimizeNames(i, f), (b = this.catch) === null || b === void 0 || b.optimizeNames(i, f), (O = this.finally) === null || O === void 0 || O.optimizeNames(i, f), this;
    }
    get names() {
      const i = super.names;
      return this.catch && G(i, this.catch.names), this.finally && G(i, this.finally.names), i;
    }
  }
  class le extends w {
    constructor(i) {
      super(), this.error = i;
    }
    render(i) {
      return `catch(${this.error})` + super.render(i);
    }
  }
  le.kind = "catch";
  class ie extends w {
    render(i) {
      return "finally" + super.render(i);
    }
  }
  ie.kind = "finally";
  class z {
    constructor(i, f = {}) {
      this._values = {}, this._blockStarts = [], this._constants = {}, this.opts = { ...f, _n: f.lines ? `
` : "" }, this._extScope = i, this._scope = new r.Scope({ parent: i }), this._nodes = [new _()];
    }
    toString() {
      return this._root.render(this.opts);
    }
    // returns unique name in the internal scope
    name(i) {
      return this._scope.name(i);
    }
    // reserves unique name in the external scope
    scopeName(i) {
      return this._extScope.name(i);
    }
    // reserves unique name in the external scope and assigns value to it
    scopeValue(i, f) {
      const b = this._extScope.value(i, f);
      return (this._values[b.prefix] || (this._values[b.prefix] = /* @__PURE__ */ new Set())).add(b), b;
    }
    getScopeValue(i, f) {
      return this._extScope.getValue(i, f);
    }
    // return code that assigns values in the external scope to the names that are used internally
    // (same names that were returned by gen.scopeName or gen.scopeValue)
    scopeRefs(i) {
      return this._extScope.scopeRefs(i, this._values);
    }
    scopeCode() {
      return this._extScope.scopeCode(this._values);
    }
    _def(i, f, b, O) {
      const I = this._scope.toName(f);
      return b !== void 0 && O && (this._constants[I.str] = b), this._leafNode(new a(i, I, b)), I;
    }
    // `const` declaration (`var` in es5 mode)
    const(i, f, b) {
      return this._def(r.varKinds.const, i, f, b);
    }
    // `let` declaration with optional assignment (`var` in es5 mode)
    let(i, f, b) {
      return this._def(r.varKinds.let, i, f, b);
    }
    // `var` declaration with optional assignment
    var(i, f, b) {
      return this._def(r.varKinds.var, i, f, b);
    }
    // assignment code
    assign(i, f, b) {
      return this._leafNode(new l(i, f, b));
    }
    // `+=` code
    add(i, f) {
      return this._leafNode(new c(i, e.operators.ADD, f));
    }
    // appends passed SafeExpr to code or executes Block
    code(i) {
      return typeof i == "function" ? i() : i !== t.nil && this._leafNode(new E(i)), this;
    }
    // returns code for object literal for the passed argument list of key-value pairs
    object(...i) {
      const f = ["{"];
      for (const [b, O] of i)
        f.length > 1 && f.push(","), f.push(b), (b !== O || this.opts.es5) && (f.push(":"), (0, t.addCodeArg)(f, O));
      return f.push("}"), new t._Code(f);
    }
    // `if` clause (or statement if `thenBody` and, optionally, `elseBody` are passed)
    if(i, f, b) {
      if (this._blockNode(new p(i)), f && b)
        this.code(f).else().code(b).endIf();
      else if (f)
        this.code(f).endIf();
      else if (b)
        throw new Error('CodeGen: "else" body without "then" body');
      return this;
    }
    // `else if` clause - invalid without `if` or after `else` clauses
    elseIf(i) {
      return this._elseNode(new p(i));
    }
    // `else` clause - only valid after `if` or `else if` clauses
    else() {
      return this._elseNode(new g());
    }
    // end `if` statement (needed if gen.if was used only with condition)
    endIf() {
      return this._endBlockNode(p, g);
    }
    _for(i, f) {
      return this._blockNode(i), f && this.code(f).endFor(), this;
    }
    // a generic `for` clause (or statement if `forBody` is passed)
    for(i, f) {
      return this._for(new P(i), f);
    }
    // `for` statement for a range of values
    forRange(i, f, b, O, I = this.opts.es5 ? r.varKinds.var : r.varKinds.let) {
      const F = this._scope.toName(i);
      return this._for(new T(I, F, f, b), () => O(F));
    }
    // `for-of` statement (in es5 mode replace with a normal for loop)
    forOf(i, f, b, O = r.varKinds.const) {
      const I = this._scope.toName(i);
      if (this.opts.es5) {
        const F = f instanceof t.Name ? f : this.var("_arr", f);
        return this.forRange("_i", 0, (0, t._)`${F}.length`, (L) => {
          this.var(I, (0, t._)`${F}[${L}]`), b(I);
        });
      }
      return this._for(new R("of", O, I, f), () => b(I));
    }
    // `for-in` statement.
    // With option `ownProperties` replaced with a `for-of` loop for object keys
    forIn(i, f, b, O = this.opts.es5 ? r.varKinds.var : r.varKinds.const) {
      if (this.opts.ownProperties)
        return this.forOf(i, (0, t._)`Object.keys(${f})`, b);
      const I = this._scope.toName(i);
      return this._for(new R("in", O, I, f), () => b(I));
    }
    // end `for` loop
    endFor() {
      return this._endBlockNode(v);
    }
    // `label` statement
    label(i) {
      return this._leafNode(new d(i));
    }
    // `break` statement
    break(i) {
      return this._leafNode(new u(i));
    }
    // `return` statement
    return(i) {
      const f = new J();
      if (this._blockNode(f), this.code(i), f.nodes.length !== 1)
        throw new Error('CodeGen: "return" should have one node');
      return this._endBlockNode(J);
    }
    // `try` statement
    try(i, f, b) {
      if (!f && !b)
        throw new Error('CodeGen: "try" without "catch" and "finally"');
      const O = new re();
      if (this._blockNode(O), this.code(i), f) {
        const I = this.name("e");
        this._currNode = O.catch = new le(I), f(I);
      }
      return b && (this._currNode = O.finally = new ie(), this.code(b)), this._endBlockNode(le, ie);
    }
    // `throw` statement
    throw(i) {
      return this._leafNode(new h(i));
    }
    // start self-balancing block
    block(i, f) {
      return this._blockStarts.push(this._nodes.length), i && this.code(i).endBlock(f), this;
    }
    // end the current self-balancing block
    endBlock(i) {
      const f = this._blockStarts.pop();
      if (f === void 0)
        throw new Error("CodeGen: not in self-balancing block");
      const b = this._nodes.length - f;
      if (b < 0 || i !== void 0 && b !== i)
        throw new Error(`CodeGen: wrong number of nodes: ${b} vs ${i} expected`);
      return this._nodes.length = f, this;
    }
    // `function` heading (or definition if funcBody is passed)
    func(i, f = t.nil, b, O) {
      return this._blockNode(new V(i, f, b)), O && this.code(O).endFunc(), this;
    }
    // end function definition
    endFunc() {
      return this._endBlockNode(V);
    }
    optimize(i = 1) {
      for (; i-- > 0; )
        this._root.optimizeNodes(), this._root.optimizeNames(this._root.names, this._constants);
    }
    _leafNode(i) {
      return this._currNode.nodes.push(i), this;
    }
    _blockNode(i) {
      this._currNode.nodes.push(i), this._nodes.push(i);
    }
    _endBlockNode(i, f) {
      const b = this._currNode;
      if (b instanceof i || f && b instanceof f)
        return this._nodes.pop(), this;
      throw new Error(`CodeGen: not in block "${f ? `${i.kind}/${f.kind}` : i.kind}"`);
    }
    _elseNode(i) {
      const f = this._currNode;
      if (!(f instanceof p))
        throw new Error('CodeGen: "else" without "if"');
      return this._currNode = f.else = i, this;
    }
    get _root() {
      return this._nodes[0];
    }
    get _currNode() {
      const i = this._nodes;
      return i[i.length - 1];
    }
    set _currNode(i) {
      const f = this._nodes;
      f[f.length - 1] = i;
    }
  }
  e.CodeGen = z;
  function G($, i) {
    for (const f in i)
      $[f] = ($[f] || 0) + (i[f] || 0);
    return $;
  }
  function ae($, i) {
    return i instanceof t._CodeOrName ? G($, i.names) : $;
  }
  function H($, i, f) {
    if ($ instanceof t.Name)
      return b($);
    if (!O($))
      return $;
    return new t._Code($._items.reduce((I, F) => (F instanceof t.Name && (F = b(F)), F instanceof t._Code ? I.push(...F._items) : I.push(F), I), []));
    function b(I) {
      const F = f[I.str];
      return F === void 0 || i[I.str] !== 1 ? I : (delete i[I.str], F);
    }
    function O(I) {
      return I instanceof t._Code && I._items.some((F) => F instanceof t.Name && i[F.str] === 1 && f[F.str] !== void 0);
    }
  }
  function fe($, i) {
    for (const f in i)
      $[f] = ($[f] || 0) - (i[f] || 0);
  }
  function k($) {
    return typeof $ == "boolean" || typeof $ == "number" || $ === null ? !$ : (0, t._)`!${S($)}`;
  }
  e.not = k;
  const A = m(e.operators.AND);
  function U(...$) {
    return $.reduce(A);
  }
  e.and = U;
  const M = m(e.operators.OR);
  function N(...$) {
    return $.reduce(M);
  }
  e.or = N;
  function m($) {
    return (i, f) => i === t.nil ? f : f === t.nil ? i : (0, t._)`${S(i)} ${$} ${S(f)}`;
  }
  function S($) {
    return $ instanceof t.Name ? $ : (0, t._)`(${$})`;
  }
})(Q);
var C = {};
Object.defineProperty(C, "__esModule", { value: !0 });
C.checkStrictMode = C.getErrorPath = C.Type = C.useFunc = C.setEvaluated = C.evaluatedPropsToName = C.mergeEvaluated = C.eachItem = C.unescapeJsonPointer = C.escapeJsonPointer = C.escapeFragment = C.unescapeFragment = C.schemaRefOrVal = C.schemaHasRulesButRef = C.schemaHasRules = C.checkUnknownRules = C.alwaysValidSchema = C.toHash = void 0;
const ue = Q, $h = An;
function yh(e) {
  const t = {};
  for (const r of e)
    t[r] = !0;
  return t;
}
C.toHash = yh;
function gh(e, t) {
  return typeof t == "boolean" ? t : Object.keys(t).length === 0 ? !0 : (au(e, t), !iu(t, e.self.RULES.all));
}
C.alwaysValidSchema = gh;
function au(e, t = e.schema) {
  const { opts: r, self: n } = e;
  if (!r.strictSchema || typeof t == "boolean")
    return;
  const s = n.RULES.keywords;
  for (const o in t)
    s[o] || uu(e, `unknown keyword: "${o}"`);
}
C.checkUnknownRules = au;
function iu(e, t) {
  if (typeof e == "boolean")
    return !e;
  for (const r in e)
    if (t[r])
      return !0;
  return !1;
}
C.schemaHasRules = iu;
function _h(e, t) {
  if (typeof e == "boolean")
    return !e;
  for (const r in e)
    if (r !== "$ref" && t.all[r])
      return !0;
  return !1;
}
C.schemaHasRulesButRef = _h;
function vh({ topSchemaRef: e, schemaPath: t }, r, n, s) {
  if (!s) {
    if (typeof r == "number" || typeof r == "boolean")
      return r;
    if (typeof r == "string")
      return (0, ue._)`${r}`;
  }
  return (0, ue._)`${e}${t}${(0, ue.getProperty)(n)}`;
}
C.schemaRefOrVal = vh;
function wh(e) {
  return cu(decodeURIComponent(e));
}
C.unescapeFragment = wh;
function Eh(e) {
  return encodeURIComponent(ia(e));
}
C.escapeFragment = Eh;
function ia(e) {
  return typeof e == "number" ? `${e}` : e.replace(/~/g, "~0").replace(/\//g, "~1");
}
C.escapeJsonPointer = ia;
function cu(e) {
  return e.replace(/~1/g, "/").replace(/~0/g, "~");
}
C.unescapeJsonPointer = cu;
function bh(e, t) {
  if (Array.isArray(e))
    for (const r of e)
      t(r);
  else
    t(e);
}
C.eachItem = bh;
function gc({ mergeNames: e, mergeToName: t, mergeValues: r, resultToName: n }) {
  return (s, o, a, l) => {
    const c = a === void 0 ? o : a instanceof ue.Name ? (o instanceof ue.Name ? e(s, o, a) : t(s, o, a), a) : o instanceof ue.Name ? (t(s, a, o), o) : r(o, a);
    return l === ue.Name && !(c instanceof ue.Name) ? n(s, c) : c;
  };
}
C.mergeEvaluated = {
  props: gc({
    mergeNames: (e, t, r) => e.if((0, ue._)`${r} !== true && ${t} !== undefined`, () => {
      e.if((0, ue._)`${t} === true`, () => e.assign(r, !0), () => e.assign(r, (0, ue._)`${r} || {}`).code((0, ue._)`Object.assign(${r}, ${t})`));
    }),
    mergeToName: (e, t, r) => e.if((0, ue._)`${r} !== true`, () => {
      t === !0 ? e.assign(r, !0) : (e.assign(r, (0, ue._)`${r} || {}`), ca(e, r, t));
    }),
    mergeValues: (e, t) => e === !0 ? !0 : { ...e, ...t },
    resultToName: lu
  }),
  items: gc({
    mergeNames: (e, t, r) => e.if((0, ue._)`${r} !== true && ${t} !== undefined`, () => e.assign(r, (0, ue._)`${t} === true ? true : ${r} > ${t} ? ${r} : ${t}`)),
    mergeToName: (e, t, r) => e.if((0, ue._)`${r} !== true`, () => e.assign(r, t === !0 ? !0 : (0, ue._)`${r} > ${t} ? ${r} : ${t}`)),
    mergeValues: (e, t) => e === !0 ? !0 : Math.max(e, t),
    resultToName: (e, t) => e.var("items", t)
  })
};
function lu(e, t) {
  if (t === !0)
    return e.var("props", !0);
  const r = e.var("props", (0, ue._)`{}`);
  return t !== void 0 && ca(e, r, t), r;
}
C.evaluatedPropsToName = lu;
function ca(e, t, r) {
  Object.keys(r).forEach((n) => e.assign((0, ue._)`${t}${(0, ue.getProperty)(n)}`, !0));
}
C.setEvaluated = ca;
const _c = {};
function Sh(e, t) {
  return e.scopeValue("func", {
    ref: t,
    code: _c[t.code] || (_c[t.code] = new $h._Code(t.code))
  });
}
C.useFunc = Sh;
var Mo;
(function(e) {
  e[e.Num = 0] = "Num", e[e.Str = 1] = "Str";
})(Mo || (C.Type = Mo = {}));
function Ph(e, t, r) {
  if (e instanceof ue.Name) {
    const n = t === Mo.Num;
    return r ? n ? (0, ue._)`"[" + ${e} + "]"` : (0, ue._)`"['" + ${e} + "']"` : n ? (0, ue._)`"/" + ${e}` : (0, ue._)`"/" + ${e}.replace(/~/g, "~0").replace(/\\//g, "~1")`;
  }
  return r ? (0, ue.getProperty)(e).toString() : "/" + ia(e);
}
C.getErrorPath = Ph;
function uu(e, t, r = e.opts.strictSchema) {
  if (r) {
    if (t = `strict mode: ${t}`, r === !0)
      throw new Error(t);
    e.self.logger.warn(t);
  }
}
C.checkStrictMode = uu;
var Ge = {};
Object.defineProperty(Ge, "__esModule", { value: !0 });
const Oe = Q, Nh = {
  // validation function arguments
  data: new Oe.Name("data"),
  // data passed to validation function
  // args passed from referencing schema
  valCxt: new Oe.Name("valCxt"),
  // validation/data context - should not be used directly, it is destructured to the names below
  instancePath: new Oe.Name("instancePath"),
  parentData: new Oe.Name("parentData"),
  parentDataProperty: new Oe.Name("parentDataProperty"),
  rootData: new Oe.Name("rootData"),
  // root data - same as the data passed to the first/top validation function
  dynamicAnchors: new Oe.Name("dynamicAnchors"),
  // used to support recursiveRef and dynamicRef
  // function scoped variables
  vErrors: new Oe.Name("vErrors"),
  // null or array of validation errors
  errors: new Oe.Name("errors"),
  // counter of validation errors
  this: new Oe.Name("this"),
  // "globals"
  self: new Oe.Name("self"),
  scope: new Oe.Name("scope"),
  // JTD serialize/parse name for JSON string and position
  json: new Oe.Name("json"),
  jsonPos: new Oe.Name("jsonPos"),
  jsonLen: new Oe.Name("jsonLen"),
  jsonPart: new Oe.Name("jsonPart")
};
Ge.default = Nh;
(function(e) {
  Object.defineProperty(e, "__esModule", { value: !0 }), e.extendErrors = e.resetErrorsCount = e.reportExtraError = e.reportError = e.keyword$DataError = e.keywordError = void 0;
  const t = Q, r = C, n = Ge;
  e.keywordError = {
    message: ({ keyword: g }) => (0, t.str)`must pass "${g}" keyword validation`
  }, e.keyword$DataError = {
    message: ({ keyword: g, schemaType: p }) => p ? (0, t.str)`"${g}" keyword must be ${p} ($data)` : (0, t.str)`"${g}" keyword is invalid ($data)`
  };
  function s(g, p = e.keywordError, v, P) {
    const { it: T } = g, { gen: R, compositeRule: V, allErrors: J } = T, re = h(g, p, v);
    P ?? (V || J) ? c(R, re) : d(T, (0, t._)`[${re}]`);
  }
  e.reportError = s;
  function o(g, p = e.keywordError, v) {
    const { it: P } = g, { gen: T, compositeRule: R, allErrors: V } = P, J = h(g, p, v);
    c(T, J), R || V || d(P, n.default.vErrors);
  }
  e.reportExtraError = o;
  function a(g, p) {
    g.assign(n.default.errors, p), g.if((0, t._)`${n.default.vErrors} !== null`, () => g.if(p, () => g.assign((0, t._)`${n.default.vErrors}.length`, p), () => g.assign(n.default.vErrors, null)));
  }
  e.resetErrorsCount = a;
  function l({ gen: g, keyword: p, schemaValue: v, data: P, errsCount: T, it: R }) {
    if (T === void 0)
      throw new Error("ajv implementation error");
    const V = g.name("err");
    g.forRange("i", T, n.default.errors, (J) => {
      g.const(V, (0, t._)`${n.default.vErrors}[${J}]`), g.if((0, t._)`${V}.instancePath === undefined`, () => g.assign((0, t._)`${V}.instancePath`, (0, t.strConcat)(n.default.instancePath, R.errorPath))), g.assign((0, t._)`${V}.schemaPath`, (0, t.str)`${R.errSchemaPath}/${p}`), R.opts.verbose && (g.assign((0, t._)`${V}.schema`, v), g.assign((0, t._)`${V}.data`, P));
    });
  }
  e.extendErrors = l;
  function c(g, p) {
    const v = g.const("err", p);
    g.if((0, t._)`${n.default.vErrors} === null`, () => g.assign(n.default.vErrors, (0, t._)`[${v}]`), (0, t._)`${n.default.vErrors}.push(${v})`), g.code((0, t._)`${n.default.errors}++`);
  }
  function d(g, p) {
    const { gen: v, validateName: P, schemaEnv: T } = g;
    T.$async ? v.throw((0, t._)`new ${g.ValidationError}(${p})`) : (v.assign((0, t._)`${P}.errors`, p), v.return(!1));
  }
  const u = {
    keyword: new t.Name("keyword"),
    schemaPath: new t.Name("schemaPath"),
    // also used in JTD errors
    params: new t.Name("params"),
    propertyName: new t.Name("propertyName"),
    message: new t.Name("message"),
    schema: new t.Name("schema"),
    parentSchema: new t.Name("parentSchema")
  };
  function h(g, p, v) {
    const { createErrors: P } = g.it;
    return P === !1 ? (0, t._)`{}` : E(g, p, v);
  }
  function E(g, p, v = {}) {
    const { gen: P, it: T } = g, R = [
      y(T, v),
      w(g, v)
    ];
    return _(g, p, R), P.object(...R);
  }
  function y({ errorPath: g }, { instancePath: p }) {
    const v = p ? (0, t.str)`${g}${(0, r.getErrorPath)(p, r.Type.Str)}` : g;
    return [n.default.instancePath, (0, t.strConcat)(n.default.instancePath, v)];
  }
  function w({ keyword: g, it: { errSchemaPath: p } }, { schemaPath: v, parentSchema: P }) {
    let T = P ? p : (0, t.str)`${p}/${g}`;
    return v && (T = (0, t.str)`${T}${(0, r.getErrorPath)(v, r.Type.Str)}`), [u.schemaPath, T];
  }
  function _(g, { params: p, message: v }, P) {
    const { keyword: T, data: R, schemaValue: V, it: J } = g, { opts: re, propertyName: le, topSchemaRef: ie, schemaPath: z } = J;
    P.push([u.keyword, T], [u.params, typeof p == "function" ? p(g) : p || (0, t._)`{}`]), re.messages && P.push([u.message, typeof v == "function" ? v(g) : v]), re.verbose && P.push([u.schema, V], [u.parentSchema, (0, t._)`${ie}${z}`], [n.default.data, R]), le && P.push([u.propertyName, le]);
  }
})(Mn);
Object.defineProperty(Wr, "__esModule", { value: !0 });
Wr.boolOrEmptySchema = Wr.topBoolOrEmptySchema = void 0;
const Th = Mn, Rh = Q, Oh = Ge, Ih = {
  message: "boolean schema is false"
};
function jh(e) {
  const { gen: t, schema: r, validateName: n } = e;
  r === !1 ? du(e, !1) : typeof r == "object" && r.$async === !0 ? t.return(Oh.default.data) : (t.assign((0, Rh._)`${n}.errors`, null), t.return(!0));
}
Wr.topBoolOrEmptySchema = jh;
function Ah(e, t) {
  const { gen: r, schema: n } = e;
  n === !1 ? (r.var(t, !1), du(e)) : r.var(t, !0);
}
Wr.boolOrEmptySchema = Ah;
function du(e, t) {
  const { gen: r, data: n } = e, s = {
    gen: r,
    keyword: "false schema",
    data: n,
    schema: !1,
    schemaCode: !1,
    schemaValue: !1,
    params: {},
    it: e
  };
  (0, Th.reportError)(s, Ih, void 0, t);
}
var _e = {}, Er = {};
Object.defineProperty(Er, "__esModule", { value: !0 });
Er.getRules = Er.isJSONType = void 0;
const kh = ["string", "number", "integer", "boolean", "null", "object", "array"], Ch = new Set(kh);
function Dh(e) {
  return typeof e == "string" && Ch.has(e);
}
Er.isJSONType = Dh;
function Mh() {
  const e = {
    number: { type: "number", rules: [] },
    string: { type: "string", rules: [] },
    array: { type: "array", rules: [] },
    object: { type: "object", rules: [] }
  };
  return {
    types: { ...e, integer: !0, boolean: !0, null: !0 },
    rules: [{ rules: [] }, e.number, e.string, e.array, e.object],
    post: { rules: [] },
    all: {},
    keywords: {}
  };
}
Er.getRules = Mh;
var bt = {};
Object.defineProperty(bt, "__esModule", { value: !0 });
bt.shouldUseRule = bt.shouldUseGroup = bt.schemaHasRulesForType = void 0;
function Lh({ schema: e, self: t }, r) {
  const n = t.RULES.types[r];
  return n && n !== !0 && fu(e, n);
}
bt.schemaHasRulesForType = Lh;
function fu(e, t) {
  return t.rules.some((r) => hu(e, r));
}
bt.shouldUseGroup = fu;
function hu(e, t) {
  var r;
  return e[t.keyword] !== void 0 || ((r = t.definition.implements) === null || r === void 0 ? void 0 : r.some((n) => e[n] !== void 0));
}
bt.shouldUseRule = hu;
Object.defineProperty(_e, "__esModule", { value: !0 });
_e.reportTypeError = _e.checkDataTypes = _e.checkDataType = _e.coerceAndCheckDataType = _e.getJSONTypes = _e.getSchemaTypes = _e.DataType = void 0;
const Vh = Er, Fh = bt, zh = Mn, x = Q, pu = C;
var qr;
(function(e) {
  e[e.Correct = 0] = "Correct", e[e.Wrong = 1] = "Wrong";
})(qr || (_e.DataType = qr = {}));
function Uh(e) {
  const t = mu(e.type);
  if (t.includes("null")) {
    if (e.nullable === !1)
      throw new Error("type: null contradicts nullable: false");
  } else {
    if (!t.length && e.nullable !== void 0)
      throw new Error('"nullable" cannot be used without "type"');
    e.nullable === !0 && t.push("null");
  }
  return t;
}
_e.getSchemaTypes = Uh;
function mu(e) {
  const t = Array.isArray(e) ? e : e ? [e] : [];
  if (t.every(Vh.isJSONType))
    return t;
  throw new Error("type must be JSONType or JSONType[]: " + t.join(","));
}
_e.getJSONTypes = mu;
function qh(e, t) {
  const { gen: r, data: n, opts: s } = e, o = Kh(t, s.coerceTypes), a = t.length > 0 && !(o.length === 0 && t.length === 1 && (0, Fh.schemaHasRulesForType)(e, t[0]));
  if (a) {
    const l = la(t, n, s.strictNumbers, qr.Wrong);
    r.if(l, () => {
      o.length ? Gh(e, t, o) : ua(e);
    });
  }
  return a;
}
_e.coerceAndCheckDataType = qh;
const $u = /* @__PURE__ */ new Set(["string", "number", "integer", "boolean", "null"]);
function Kh(e, t) {
  return t ? e.filter((r) => $u.has(r) || t === "array" && r === "array") : [];
}
function Gh(e, t, r) {
  const { gen: n, data: s, opts: o } = e, a = n.let("dataType", (0, x._)`typeof ${s}`), l = n.let("coerced", (0, x._)`undefined`);
  o.coerceTypes === "array" && n.if((0, x._)`${a} == 'object' && Array.isArray(${s}) && ${s}.length == 1`, () => n.assign(s, (0, x._)`${s}[0]`).assign(a, (0, x._)`typeof ${s}`).if(la(t, s, o.strictNumbers), () => n.assign(l, s))), n.if((0, x._)`${l} !== undefined`);
  for (const d of r)
    ($u.has(d) || d === "array" && o.coerceTypes === "array") && c(d);
  n.else(), ua(e), n.endIf(), n.if((0, x._)`${l} !== undefined`, () => {
    n.assign(s, l), Hh(e, l);
  });
  function c(d) {
    switch (d) {
      case "string":
        n.elseIf((0, x._)`${a} == "number" || ${a} == "boolean"`).assign(l, (0, x._)`"" + ${s}`).elseIf((0, x._)`${s} === null`).assign(l, (0, x._)`""`);
        return;
      case "number":
        n.elseIf((0, x._)`${a} == "boolean" || ${s} === null
              || (${a} == "string" && ${s} && ${s} == +${s})`).assign(l, (0, x._)`+${s}`);
        return;
      case "integer":
        n.elseIf((0, x._)`${a} === "boolean" || ${s} === null
              || (${a} === "string" && ${s} && ${s} == +${s} && !(${s} % 1))`).assign(l, (0, x._)`+${s}`);
        return;
      case "boolean":
        n.elseIf((0, x._)`${s} === "false" || ${s} === 0 || ${s} === null`).assign(l, !1).elseIf((0, x._)`${s} === "true" || ${s} === 1`).assign(l, !0);
        return;
      case "null":
        n.elseIf((0, x._)`${s} === "" || ${s} === 0 || ${s} === false`), n.assign(l, null);
        return;
      case "array":
        n.elseIf((0, x._)`${a} === "string" || ${a} === "number"
              || ${a} === "boolean" || ${s} === null`).assign(l, (0, x._)`[${s}]`);
    }
  }
}
function Hh({ gen: e, parentData: t, parentDataProperty: r }, n) {
  e.if((0, x._)`${t} !== undefined`, () => e.assign((0, x._)`${t}[${r}]`, n));
}
function Lo(e, t, r, n = qr.Correct) {
  const s = n === qr.Correct ? x.operators.EQ : x.operators.NEQ;
  let o;
  switch (e) {
    case "null":
      return (0, x._)`${t} ${s} null`;
    case "array":
      o = (0, x._)`Array.isArray(${t})`;
      break;
    case "object":
      o = (0, x._)`${t} && typeof ${t} == "object" && !Array.isArray(${t})`;
      break;
    case "integer":
      o = a((0, x._)`!(${t} % 1) && !isNaN(${t})`);
      break;
    case "number":
      o = a();
      break;
    default:
      return (0, x._)`typeof ${t} ${s} ${e}`;
  }
  return n === qr.Correct ? o : (0, x.not)(o);
  function a(l = x.nil) {
    return (0, x.and)((0, x._)`typeof ${t} == "number"`, l, r ? (0, x._)`isFinite(${t})` : x.nil);
  }
}
_e.checkDataType = Lo;
function la(e, t, r, n) {
  if (e.length === 1)
    return Lo(e[0], t, r, n);
  let s;
  const o = (0, pu.toHash)(e);
  if (o.array && o.object) {
    const a = (0, x._)`typeof ${t} != "object"`;
    s = o.null ? a : (0, x._)`!${t} || ${a}`, delete o.null, delete o.array, delete o.object;
  } else
    s = x.nil;
  o.number && delete o.integer;
  for (const a in o)
    s = (0, x.and)(s, Lo(a, t, r, n));
  return s;
}
_e.checkDataTypes = la;
const Bh = {
  message: ({ schema: e }) => `must be ${e}`,
  params: ({ schema: e, schemaValue: t }) => typeof e == "string" ? (0, x._)`{type: ${e}}` : (0, x._)`{type: ${t}}`
};
function ua(e) {
  const t = Wh(e);
  (0, zh.reportError)(t, Bh);
}
_e.reportTypeError = ua;
function Wh(e) {
  const { gen: t, data: r, schema: n } = e, s = (0, pu.schemaRefOrVal)(e, n, "type");
  return {
    gen: t,
    keyword: "type",
    data: r,
    schema: n.type,
    schemaCode: s,
    schemaValue: s,
    parentSchema: n,
    params: {},
    it: e
  };
}
var Ls = {};
Object.defineProperty(Ls, "__esModule", { value: !0 });
Ls.assignDefaults = void 0;
const Tr = Q, Jh = C;
function Xh(e, t) {
  const { properties: r, items: n } = e.schema;
  if (t === "object" && r)
    for (const s in r)
      vc(e, s, r[s].default);
  else t === "array" && Array.isArray(n) && n.forEach((s, o) => vc(e, o, s.default));
}
Ls.assignDefaults = Xh;
function vc(e, t, r) {
  const { gen: n, compositeRule: s, data: o, opts: a } = e;
  if (r === void 0)
    return;
  const l = (0, Tr._)`${o}${(0, Tr.getProperty)(t)}`;
  if (s) {
    (0, Jh.checkStrictMode)(e, `default is ignored for: ${l}`);
    return;
  }
  let c = (0, Tr._)`${l} === undefined`;
  a.useDefaults === "empty" && (c = (0, Tr._)`${c} || ${l} === null || ${l} === ""`), n.if(c, (0, Tr._)`${l} = ${(0, Tr.stringify)(r)}`);
}
var mt = {}, ne = {};
Object.defineProperty(ne, "__esModule", { value: !0 });
ne.validateUnion = ne.validateArray = ne.usePattern = ne.callValidateCode = ne.schemaProperties = ne.allSchemaProperties = ne.noPropertyInData = ne.propertyInData = ne.isOwnProperty = ne.hasPropFunc = ne.reportMissingProp = ne.checkMissingProp = ne.checkReportMissingProp = void 0;
const he = Q, da = C, jt = Ge, Yh = C;
function Zh(e, t) {
  const { gen: r, data: n, it: s } = e;
  r.if(ha(r, n, t, s.opts.ownProperties), () => {
    e.setParams({ missingProperty: (0, he._)`${t}` }, !0), e.error();
  });
}
ne.checkReportMissingProp = Zh;
function Qh({ gen: e, data: t, it: { opts: r } }, n, s) {
  return (0, he.or)(...n.map((o) => (0, he.and)(ha(e, t, o, r.ownProperties), (0, he._)`${s} = ${o}`)));
}
ne.checkMissingProp = Qh;
function xh(e, t) {
  e.setParams({ missingProperty: t }, !0), e.error();
}
ne.reportMissingProp = xh;
function yu(e) {
  return e.scopeValue("func", {
    // eslint-disable-next-line @typescript-eslint/unbound-method
    ref: Object.prototype.hasOwnProperty,
    code: (0, he._)`Object.prototype.hasOwnProperty`
  });
}
ne.hasPropFunc = yu;
function fa(e, t, r) {
  return (0, he._)`${yu(e)}.call(${t}, ${r})`;
}
ne.isOwnProperty = fa;
function ep(e, t, r, n) {
  const s = (0, he._)`${t}${(0, he.getProperty)(r)} !== undefined`;
  return n ? (0, he._)`${s} && ${fa(e, t, r)}` : s;
}
ne.propertyInData = ep;
function ha(e, t, r, n) {
  const s = (0, he._)`${t}${(0, he.getProperty)(r)} === undefined`;
  return n ? (0, he.or)(s, (0, he.not)(fa(e, t, r))) : s;
}
ne.noPropertyInData = ha;
function gu(e) {
  return e ? Object.keys(e).filter((t) => t !== "__proto__") : [];
}
ne.allSchemaProperties = gu;
function tp(e, t) {
  return gu(t).filter((r) => !(0, da.alwaysValidSchema)(e, t[r]));
}
ne.schemaProperties = tp;
function rp({ schemaCode: e, data: t, it: { gen: r, topSchemaRef: n, schemaPath: s, errorPath: o }, it: a }, l, c, d) {
  const u = d ? (0, he._)`${e}, ${t}, ${n}${s}` : t, h = [
    [jt.default.instancePath, (0, he.strConcat)(jt.default.instancePath, o)],
    [jt.default.parentData, a.parentData],
    [jt.default.parentDataProperty, a.parentDataProperty],
    [jt.default.rootData, jt.default.rootData]
  ];
  a.opts.dynamicRef && h.push([jt.default.dynamicAnchors, jt.default.dynamicAnchors]);
  const E = (0, he._)`${u}, ${r.object(...h)}`;
  return c !== he.nil ? (0, he._)`${l}.call(${c}, ${E})` : (0, he._)`${l}(${E})`;
}
ne.callValidateCode = rp;
const np = (0, he._)`new RegExp`;
function sp({ gen: e, it: { opts: t } }, r) {
  const n = t.unicodeRegExp ? "u" : "", { regExp: s } = t.code, o = s(r, n);
  return e.scopeValue("pattern", {
    key: o.toString(),
    ref: o,
    code: (0, he._)`${s.code === "new RegExp" ? np : (0, Yh.useFunc)(e, s)}(${r}, ${n})`
  });
}
ne.usePattern = sp;
function op(e) {
  const { gen: t, data: r, keyword: n, it: s } = e, o = t.name("valid");
  if (s.allErrors) {
    const l = t.let("valid", !0);
    return a(() => t.assign(l, !1)), l;
  }
  return t.var(o, !0), a(() => t.break()), o;
  function a(l) {
    const c = t.const("len", (0, he._)`${r}.length`);
    t.forRange("i", 0, c, (d) => {
      e.subschema({
        keyword: n,
        dataProp: d,
        dataPropType: da.Type.Num
      }, o), t.if((0, he.not)(o), l);
    });
  }
}
ne.validateArray = op;
function ap(e) {
  const { gen: t, schema: r, keyword: n, it: s } = e;
  if (!Array.isArray(r))
    throw new Error("ajv implementation error");
  if (r.some((c) => (0, da.alwaysValidSchema)(s, c)) && !s.opts.unevaluated)
    return;
  const a = t.let("valid", !1), l = t.name("_valid");
  t.block(() => r.forEach((c, d) => {
    const u = e.subschema({
      keyword: n,
      schemaProp: d,
      compositeRule: !0
    }, l);
    t.assign(a, (0, he._)`${a} || ${l}`), e.mergeValidEvaluated(u, l) || t.if((0, he.not)(a));
  })), e.result(a, () => e.reset(), () => e.error(!0));
}
ne.validateUnion = ap;
Object.defineProperty(mt, "__esModule", { value: !0 });
mt.validateKeywordUsage = mt.validSchemaType = mt.funcKeywordCode = mt.macroKeywordCode = void 0;
const Ce = Q, cr = Ge, ip = ne, cp = Mn;
function lp(e, t) {
  const { gen: r, keyword: n, schema: s, parentSchema: o, it: a } = e, l = t.macro.call(a.self, s, o, a), c = _u(r, n, l);
  a.opts.validateSchema !== !1 && a.self.validateSchema(l, !0);
  const d = r.name("valid");
  e.subschema({
    schema: l,
    schemaPath: Ce.nil,
    errSchemaPath: `${a.errSchemaPath}/${n}`,
    topSchemaRef: c,
    compositeRule: !0
  }, d), e.pass(d, () => e.error(!0));
}
mt.macroKeywordCode = lp;
function up(e, t) {
  var r;
  const { gen: n, keyword: s, schema: o, parentSchema: a, $data: l, it: c } = e;
  fp(c, t);
  const d = !l && t.compile ? t.compile.call(c.self, o, a, c) : t.validate, u = _u(n, s, d), h = n.let("valid");
  e.block$data(h, E), e.ok((r = t.valid) !== null && r !== void 0 ? r : h);
  function E() {
    if (t.errors === !1)
      _(), t.modifying && wc(e), g(() => e.error());
    else {
      const p = t.async ? y() : w();
      t.modifying && wc(e), g(() => dp(e, p));
    }
  }
  function y() {
    const p = n.let("ruleErrs", null);
    return n.try(() => _((0, Ce._)`await `), (v) => n.assign(h, !1).if((0, Ce._)`${v} instanceof ${c.ValidationError}`, () => n.assign(p, (0, Ce._)`${v}.errors`), () => n.throw(v))), p;
  }
  function w() {
    const p = (0, Ce._)`${u}.errors`;
    return n.assign(p, null), _(Ce.nil), p;
  }
  function _(p = t.async ? (0, Ce._)`await ` : Ce.nil) {
    const v = c.opts.passContext ? cr.default.this : cr.default.self, P = !("compile" in t && !l || t.schema === !1);
    n.assign(h, (0, Ce._)`${p}${(0, ip.callValidateCode)(e, u, v, P)}`, t.modifying);
  }
  function g(p) {
    var v;
    n.if((0, Ce.not)((v = t.valid) !== null && v !== void 0 ? v : h), p);
  }
}
mt.funcKeywordCode = up;
function wc(e) {
  const { gen: t, data: r, it: n } = e;
  t.if(n.parentData, () => t.assign(r, (0, Ce._)`${n.parentData}[${n.parentDataProperty}]`));
}
function dp(e, t) {
  const { gen: r } = e;
  r.if((0, Ce._)`Array.isArray(${t})`, () => {
    r.assign(cr.default.vErrors, (0, Ce._)`${cr.default.vErrors} === null ? ${t} : ${cr.default.vErrors}.concat(${t})`).assign(cr.default.errors, (0, Ce._)`${cr.default.vErrors}.length`), (0, cp.extendErrors)(e);
  }, () => e.error());
}
function fp({ schemaEnv: e }, t) {
  if (t.async && !e.$async)
    throw new Error("async keyword in sync schema");
}
function _u(e, t, r) {
  if (r === void 0)
    throw new Error(`keyword "${t}" failed to compile`);
  return e.scopeValue("keyword", typeof r == "function" ? { ref: r } : { ref: r, code: (0, Ce.stringify)(r) });
}
function hp(e, t, r = !1) {
  return !t.length || t.some((n) => n === "array" ? Array.isArray(e) : n === "object" ? e && typeof e == "object" && !Array.isArray(e) : typeof e == n || r && typeof e > "u");
}
mt.validSchemaType = hp;
function pp({ schema: e, opts: t, self: r, errSchemaPath: n }, s, o) {
  if (Array.isArray(s.keyword) ? !s.keyword.includes(o) : s.keyword !== o)
    throw new Error("ajv implementation error");
  const a = s.dependencies;
  if (a != null && a.some((l) => !Object.prototype.hasOwnProperty.call(e, l)))
    throw new Error(`parent schema must have dependencies of ${o}: ${a.join(",")}`);
  if (s.validateSchema && !s.validateSchema(e[o])) {
    const c = `keyword "${o}" value is invalid at path "${n}": ` + r.errorsText(s.validateSchema.errors);
    if (t.validateSchema === "log")
      r.logger.error(c);
    else
      throw new Error(c);
  }
}
mt.validateKeywordUsage = pp;
var Gt = {};
Object.defineProperty(Gt, "__esModule", { value: !0 });
Gt.extendSubschemaMode = Gt.extendSubschemaData = Gt.getSubschema = void 0;
const ft = Q, vu = C;
function mp(e, { keyword: t, schemaProp: r, schema: n, schemaPath: s, errSchemaPath: o, topSchemaRef: a }) {
  if (t !== void 0 && n !== void 0)
    throw new Error('both "keyword" and "schema" passed, only one allowed');
  if (t !== void 0) {
    const l = e.schema[t];
    return r === void 0 ? {
      schema: l,
      schemaPath: (0, ft._)`${e.schemaPath}${(0, ft.getProperty)(t)}`,
      errSchemaPath: `${e.errSchemaPath}/${t}`
    } : {
      schema: l[r],
      schemaPath: (0, ft._)`${e.schemaPath}${(0, ft.getProperty)(t)}${(0, ft.getProperty)(r)}`,
      errSchemaPath: `${e.errSchemaPath}/${t}/${(0, vu.escapeFragment)(r)}`
    };
  }
  if (n !== void 0) {
    if (s === void 0 || o === void 0 || a === void 0)
      throw new Error('"schemaPath", "errSchemaPath" and "topSchemaRef" are required with "schema"');
    return {
      schema: n,
      schemaPath: s,
      topSchemaRef: a,
      errSchemaPath: o
    };
  }
  throw new Error('either "keyword" or "schema" must be passed');
}
Gt.getSubschema = mp;
function $p(e, t, { dataProp: r, dataPropType: n, data: s, dataTypes: o, propertyName: a }) {
  if (s !== void 0 && r !== void 0)
    throw new Error('both "data" and "dataProp" passed, only one allowed');
  const { gen: l } = t;
  if (r !== void 0) {
    const { errorPath: d, dataPathArr: u, opts: h } = t, E = l.let("data", (0, ft._)`${t.data}${(0, ft.getProperty)(r)}`, !0);
    c(E), e.errorPath = (0, ft.str)`${d}${(0, vu.getErrorPath)(r, n, h.jsPropertySyntax)}`, e.parentDataProperty = (0, ft._)`${r}`, e.dataPathArr = [...u, e.parentDataProperty];
  }
  if (s !== void 0) {
    const d = s instanceof ft.Name ? s : l.let("data", s, !0);
    c(d), a !== void 0 && (e.propertyName = a);
  }
  o && (e.dataTypes = o);
  function c(d) {
    e.data = d, e.dataLevel = t.dataLevel + 1, e.dataTypes = [], t.definedProperties = /* @__PURE__ */ new Set(), e.parentData = t.data, e.dataNames = [...t.dataNames, d];
  }
}
Gt.extendSubschemaData = $p;
function yp(e, { jtdDiscriminator: t, jtdMetadata: r, compositeRule: n, createErrors: s, allErrors: o }) {
  n !== void 0 && (e.compositeRule = n), s !== void 0 && (e.createErrors = s), o !== void 0 && (e.allErrors = o), e.jtdDiscriminator = t, e.jtdMetadata = r;
}
Gt.extendSubschemaMode = yp;
var Pe = {}, Vs = function e(t, r) {
  if (t === r) return !0;
  if (t && r && typeof t == "object" && typeof r == "object") {
    if (t.constructor !== r.constructor) return !1;
    var n, s, o;
    if (Array.isArray(t)) {
      if (n = t.length, n != r.length) return !1;
      for (s = n; s-- !== 0; )
        if (!e(t[s], r[s])) return !1;
      return !0;
    }
    if (t.constructor === RegExp) return t.source === r.source && t.flags === r.flags;
    if (t.valueOf !== Object.prototype.valueOf) return t.valueOf() === r.valueOf();
    if (t.toString !== Object.prototype.toString) return t.toString() === r.toString();
    if (o = Object.keys(t), n = o.length, n !== Object.keys(r).length) return !1;
    for (s = n; s-- !== 0; )
      if (!Object.prototype.hasOwnProperty.call(r, o[s])) return !1;
    for (s = n; s-- !== 0; ) {
      var a = o[s];
      if (!e(t[a], r[a])) return !1;
    }
    return !0;
  }
  return t !== t && r !== r;
}, wu = { exports: {} }, Ut = wu.exports = function(e, t, r) {
  typeof t == "function" && (r = t, t = {}), r = t.cb || r;
  var n = typeof r == "function" ? r : r.pre || function() {
  }, s = r.post || function() {
  };
  us(t, n, s, e, "", e);
};
Ut.keywords = {
  additionalItems: !0,
  items: !0,
  contains: !0,
  additionalProperties: !0,
  propertyNames: !0,
  not: !0,
  if: !0,
  then: !0,
  else: !0
};
Ut.arrayKeywords = {
  items: !0,
  allOf: !0,
  anyOf: !0,
  oneOf: !0
};
Ut.propsKeywords = {
  $defs: !0,
  definitions: !0,
  properties: !0,
  patternProperties: !0,
  dependencies: !0
};
Ut.skipKeywords = {
  default: !0,
  enum: !0,
  const: !0,
  required: !0,
  maximum: !0,
  minimum: !0,
  exclusiveMaximum: !0,
  exclusiveMinimum: !0,
  multipleOf: !0,
  maxLength: !0,
  minLength: !0,
  pattern: !0,
  format: !0,
  maxItems: !0,
  minItems: !0,
  uniqueItems: !0,
  maxProperties: !0,
  minProperties: !0
};
function us(e, t, r, n, s, o, a, l, c, d) {
  if (n && typeof n == "object" && !Array.isArray(n)) {
    t(n, s, o, a, l, c, d);
    for (var u in n) {
      var h = n[u];
      if (Array.isArray(h)) {
        if (u in Ut.arrayKeywords)
          for (var E = 0; E < h.length; E++)
            us(e, t, r, h[E], s + "/" + u + "/" + E, o, s, u, n, E);
      } else if (u in Ut.propsKeywords) {
        if (h && typeof h == "object")
          for (var y in h)
            us(e, t, r, h[y], s + "/" + u + "/" + gp(y), o, s, u, n, y);
      } else (u in Ut.keywords || e.allKeys && !(u in Ut.skipKeywords)) && us(e, t, r, h, s + "/" + u, o, s, u, n);
    }
    r(n, s, o, a, l, c, d);
  }
}
function gp(e) {
  return e.replace(/~/g, "~0").replace(/\//g, "~1");
}
var _p = wu.exports;
Object.defineProperty(Pe, "__esModule", { value: !0 });
Pe.getSchemaRefs = Pe.resolveUrl = Pe.normalizeId = Pe._getFullPath = Pe.getFullPath = Pe.inlineRef = void 0;
const vp = C, wp = Vs, Ep = _p, bp = /* @__PURE__ */ new Set([
  "type",
  "format",
  "pattern",
  "maxLength",
  "minLength",
  "maxProperties",
  "minProperties",
  "maxItems",
  "minItems",
  "maximum",
  "minimum",
  "uniqueItems",
  "multipleOf",
  "required",
  "enum",
  "const"
]);
function Sp(e, t = !0) {
  return typeof e == "boolean" ? !0 : t === !0 ? !Vo(e) : t ? Eu(e) <= t : !1;
}
Pe.inlineRef = Sp;
const Pp = /* @__PURE__ */ new Set([
  "$ref",
  "$recursiveRef",
  "$recursiveAnchor",
  "$dynamicRef",
  "$dynamicAnchor"
]);
function Vo(e) {
  for (const t in e) {
    if (Pp.has(t))
      return !0;
    const r = e[t];
    if (Array.isArray(r) && r.some(Vo) || typeof r == "object" && Vo(r))
      return !0;
  }
  return !1;
}
function Eu(e) {
  let t = 0;
  for (const r in e) {
    if (r === "$ref")
      return 1 / 0;
    if (t++, !bp.has(r) && (typeof e[r] == "object" && (0, vp.eachItem)(e[r], (n) => t += Eu(n)), t === 1 / 0))
      return 1 / 0;
  }
  return t;
}
function bu(e, t = "", r) {
  r !== !1 && (t = Kr(t));
  const n = e.parse(t);
  return Su(e, n);
}
Pe.getFullPath = bu;
function Su(e, t) {
  return e.serialize(t).split("#")[0] + "#";
}
Pe._getFullPath = Su;
const Np = /#\/?$/;
function Kr(e) {
  return e ? e.replace(Np, "") : "";
}
Pe.normalizeId = Kr;
function Tp(e, t, r) {
  return r = Kr(r), e.resolve(t, r);
}
Pe.resolveUrl = Tp;
const Rp = /^[a-z_][-a-z0-9._]*$/i;
function Op(e, t) {
  if (typeof e == "boolean")
    return {};
  const { schemaId: r, uriResolver: n } = this.opts, s = Kr(e[r] || t), o = { "": s }, a = bu(n, s, !1), l = {}, c = /* @__PURE__ */ new Set();
  return Ep(e, { allKeys: !0 }, (h, E, y, w) => {
    if (w === void 0)
      return;
    const _ = a + E;
    let g = o[w];
    typeof h[r] == "string" && (g = p.call(this, h[r])), v.call(this, h.$anchor), v.call(this, h.$dynamicAnchor), o[E] = g;
    function p(P) {
      const T = this.opts.uriResolver.resolve;
      if (P = Kr(g ? T(g, P) : P), c.has(P))
        throw u(P);
      c.add(P);
      let R = this.refs[P];
      return typeof R == "string" && (R = this.refs[R]), typeof R == "object" ? d(h, R.schema, P) : P !== Kr(_) && (P[0] === "#" ? (d(h, l[P], P), l[P] = h) : this.refs[P] = _), P;
    }
    function v(P) {
      if (typeof P == "string") {
        if (!Rp.test(P))
          throw new Error(`invalid anchor "${P}"`);
        p.call(this, `#${P}`);
      }
    }
  }), l;
  function d(h, E, y) {
    if (E !== void 0 && !wp(h, E))
      throw u(y);
  }
  function u(h) {
    return new Error(`reference "${h}" resolves to more than one schema`);
  }
}
Pe.getSchemaRefs = Op;
Object.defineProperty(st, "__esModule", { value: !0 });
st.getData = st.KeywordCxt = st.validateFunctionCode = void 0;
const Pu = Wr, Ec = _e, pa = bt, Es = _e, Ip = Ls, vn = mt, io = Gt, q = Q, B = Ge, jp = Pe, St = C, hn = Mn;
function Ap(e) {
  if (Ru(e) && (Ou(e), Tu(e))) {
    Dp(e);
    return;
  }
  Nu(e, () => (0, Pu.topBoolOrEmptySchema)(e));
}
st.validateFunctionCode = Ap;
function Nu({ gen: e, validateName: t, schema: r, schemaEnv: n, opts: s }, o) {
  s.code.es5 ? e.func(t, (0, q._)`${B.default.data}, ${B.default.valCxt}`, n.$async, () => {
    e.code((0, q._)`"use strict"; ${bc(r, s)}`), Cp(e, s), e.code(o);
  }) : e.func(t, (0, q._)`${B.default.data}, ${kp(s)}`, n.$async, () => e.code(bc(r, s)).code(o));
}
function kp(e) {
  return (0, q._)`{${B.default.instancePath}="", ${B.default.parentData}, ${B.default.parentDataProperty}, ${B.default.rootData}=${B.default.data}${e.dynamicRef ? (0, q._)`, ${B.default.dynamicAnchors}={}` : q.nil}}={}`;
}
function Cp(e, t) {
  e.if(B.default.valCxt, () => {
    e.var(B.default.instancePath, (0, q._)`${B.default.valCxt}.${B.default.instancePath}`), e.var(B.default.parentData, (0, q._)`${B.default.valCxt}.${B.default.parentData}`), e.var(B.default.parentDataProperty, (0, q._)`${B.default.valCxt}.${B.default.parentDataProperty}`), e.var(B.default.rootData, (0, q._)`${B.default.valCxt}.${B.default.rootData}`), t.dynamicRef && e.var(B.default.dynamicAnchors, (0, q._)`${B.default.valCxt}.${B.default.dynamicAnchors}`);
  }, () => {
    e.var(B.default.instancePath, (0, q._)`""`), e.var(B.default.parentData, (0, q._)`undefined`), e.var(B.default.parentDataProperty, (0, q._)`undefined`), e.var(B.default.rootData, B.default.data), t.dynamicRef && e.var(B.default.dynamicAnchors, (0, q._)`{}`);
  });
}
function Dp(e) {
  const { schema: t, opts: r, gen: n } = e;
  Nu(e, () => {
    r.$comment && t.$comment && ju(e), zp(e), n.let(B.default.vErrors, null), n.let(B.default.errors, 0), r.unevaluated && Mp(e), Iu(e), Kp(e);
  });
}
function Mp(e) {
  const { gen: t, validateName: r } = e;
  e.evaluated = t.const("evaluated", (0, q._)`${r}.evaluated`), t.if((0, q._)`${e.evaluated}.dynamicProps`, () => t.assign((0, q._)`${e.evaluated}.props`, (0, q._)`undefined`)), t.if((0, q._)`${e.evaluated}.dynamicItems`, () => t.assign((0, q._)`${e.evaluated}.items`, (0, q._)`undefined`));
}
function bc(e, t) {
  const r = typeof e == "object" && e[t.schemaId];
  return r && (t.code.source || t.code.process) ? (0, q._)`/*# sourceURL=${r} */` : q.nil;
}
function Lp(e, t) {
  if (Ru(e) && (Ou(e), Tu(e))) {
    Vp(e, t);
    return;
  }
  (0, Pu.boolOrEmptySchema)(e, t);
}
function Tu({ schema: e, self: t }) {
  if (typeof e == "boolean")
    return !e;
  for (const r in e)
    if (t.RULES.all[r])
      return !0;
  return !1;
}
function Ru(e) {
  return typeof e.schema != "boolean";
}
function Vp(e, t) {
  const { schema: r, gen: n, opts: s } = e;
  s.$comment && r.$comment && ju(e), Up(e), qp(e);
  const o = n.const("_errs", B.default.errors);
  Iu(e, o), n.var(t, (0, q._)`${o} === ${B.default.errors}`);
}
function Ou(e) {
  (0, St.checkUnknownRules)(e), Fp(e);
}
function Iu(e, t) {
  if (e.opts.jtd)
    return Sc(e, [], !1, t);
  const r = (0, Ec.getSchemaTypes)(e.schema), n = (0, Ec.coerceAndCheckDataType)(e, r);
  Sc(e, r, !n, t);
}
function Fp(e) {
  const { schema: t, errSchemaPath: r, opts: n, self: s } = e;
  t.$ref && n.ignoreKeywordsWithRef && (0, St.schemaHasRulesButRef)(t, s.RULES) && s.logger.warn(`$ref: keywords ignored in schema at path "${r}"`);
}
function zp(e) {
  const { schema: t, opts: r } = e;
  t.default !== void 0 && r.useDefaults && r.strictSchema && (0, St.checkStrictMode)(e, "default is ignored in the schema root");
}
function Up(e) {
  const t = e.schema[e.opts.schemaId];
  t && (e.baseId = (0, jp.resolveUrl)(e.opts.uriResolver, e.baseId, t));
}
function qp(e) {
  if (e.schema.$async && !e.schemaEnv.$async)
    throw new Error("async schema in sync schema");
}
function ju({ gen: e, schemaEnv: t, schema: r, errSchemaPath: n, opts: s }) {
  const o = r.$comment;
  if (s.$comment === !0)
    e.code((0, q._)`${B.default.self}.logger.log(${o})`);
  else if (typeof s.$comment == "function") {
    const a = (0, q.str)`${n}/$comment`, l = e.scopeValue("root", { ref: t.root });
    e.code((0, q._)`${B.default.self}.opts.$comment(${o}, ${a}, ${l}.schema)`);
  }
}
function Kp(e) {
  const { gen: t, schemaEnv: r, validateName: n, ValidationError: s, opts: o } = e;
  r.$async ? t.if((0, q._)`${B.default.errors} === 0`, () => t.return(B.default.data), () => t.throw((0, q._)`new ${s}(${B.default.vErrors})`)) : (t.assign((0, q._)`${n}.errors`, B.default.vErrors), o.unevaluated && Gp(e), t.return((0, q._)`${B.default.errors} === 0`));
}
function Gp({ gen: e, evaluated: t, props: r, items: n }) {
  r instanceof q.Name && e.assign((0, q._)`${t}.props`, r), n instanceof q.Name && e.assign((0, q._)`${t}.items`, n);
}
function Sc(e, t, r, n) {
  const { gen: s, schema: o, data: a, allErrors: l, opts: c, self: d } = e, { RULES: u } = d;
  if (o.$ref && (c.ignoreKeywordsWithRef || !(0, St.schemaHasRulesButRef)(o, u))) {
    s.block(() => Cu(e, "$ref", u.all.$ref.definition));
    return;
  }
  c.jtd || Hp(e, t), s.block(() => {
    for (const E of u.rules)
      h(E);
    h(u.post);
  });
  function h(E) {
    (0, pa.shouldUseGroup)(o, E) && (E.type ? (s.if((0, Es.checkDataType)(E.type, a, c.strictNumbers)), Pc(e, E), t.length === 1 && t[0] === E.type && r && (s.else(), (0, Es.reportTypeError)(e)), s.endIf()) : Pc(e, E), l || s.if((0, q._)`${B.default.errors} === ${n || 0}`));
  }
}
function Pc(e, t) {
  const { gen: r, schema: n, opts: { useDefaults: s } } = e;
  s && (0, Ip.assignDefaults)(e, t.type), r.block(() => {
    for (const o of t.rules)
      (0, pa.shouldUseRule)(n, o) && Cu(e, o.keyword, o.definition, t.type);
  });
}
function Hp(e, t) {
  e.schemaEnv.meta || !e.opts.strictTypes || (Bp(e, t), e.opts.allowUnionTypes || Wp(e, t), Jp(e, e.dataTypes));
}
function Bp(e, t) {
  if (t.length) {
    if (!e.dataTypes.length) {
      e.dataTypes = t;
      return;
    }
    t.forEach((r) => {
      Au(e.dataTypes, r) || ma(e, `type "${r}" not allowed by context "${e.dataTypes.join(",")}"`);
    }), Yp(e, t);
  }
}
function Wp(e, t) {
  t.length > 1 && !(t.length === 2 && t.includes("null")) && ma(e, "use allowUnionTypes to allow union type keyword");
}
function Jp(e, t) {
  const r = e.self.RULES.all;
  for (const n in r) {
    const s = r[n];
    if (typeof s == "object" && (0, pa.shouldUseRule)(e.schema, s)) {
      const { type: o } = s.definition;
      o.length && !o.some((a) => Xp(t, a)) && ma(e, `missing type "${o.join(",")}" for keyword "${n}"`);
    }
  }
}
function Xp(e, t) {
  return e.includes(t) || t === "number" && e.includes("integer");
}
function Au(e, t) {
  return e.includes(t) || t === "integer" && e.includes("number");
}
function Yp(e, t) {
  const r = [];
  for (const n of e.dataTypes)
    Au(t, n) ? r.push(n) : t.includes("integer") && n === "number" && r.push("integer");
  e.dataTypes = r;
}
function ma(e, t) {
  const r = e.schemaEnv.baseId + e.errSchemaPath;
  t += ` at "${r}" (strictTypes)`, (0, St.checkStrictMode)(e, t, e.opts.strictTypes);
}
let ku = class {
  constructor(t, r, n) {
    if ((0, vn.validateKeywordUsage)(t, r, n), this.gen = t.gen, this.allErrors = t.allErrors, this.keyword = n, this.data = t.data, this.schema = t.schema[n], this.$data = r.$data && t.opts.$data && this.schema && this.schema.$data, this.schemaValue = (0, St.schemaRefOrVal)(t, this.schema, n, this.$data), this.schemaType = r.schemaType, this.parentSchema = t.schema, this.params = {}, this.it = t, this.def = r, this.$data)
      this.schemaCode = t.gen.const("vSchema", Du(this.$data, t));
    else if (this.schemaCode = this.schemaValue, !(0, vn.validSchemaType)(this.schema, r.schemaType, r.allowUndefined))
      throw new Error(`${n} value must be ${JSON.stringify(r.schemaType)}`);
    ("code" in r ? r.trackErrors : r.errors !== !1) && (this.errsCount = t.gen.const("_errs", B.default.errors));
  }
  result(t, r, n) {
    this.failResult((0, q.not)(t), r, n);
  }
  failResult(t, r, n) {
    this.gen.if(t), n ? n() : this.error(), r ? (this.gen.else(), r(), this.allErrors && this.gen.endIf()) : this.allErrors ? this.gen.endIf() : this.gen.else();
  }
  pass(t, r) {
    this.failResult((0, q.not)(t), void 0, r);
  }
  fail(t) {
    if (t === void 0) {
      this.error(), this.allErrors || this.gen.if(!1);
      return;
    }
    this.gen.if(t), this.error(), this.allErrors ? this.gen.endIf() : this.gen.else();
  }
  fail$data(t) {
    if (!this.$data)
      return this.fail(t);
    const { schemaCode: r } = this;
    this.fail((0, q._)`${r} !== undefined && (${(0, q.or)(this.invalid$data(), t)})`);
  }
  error(t, r, n) {
    if (r) {
      this.setParams(r), this._error(t, n), this.setParams({});
      return;
    }
    this._error(t, n);
  }
  _error(t, r) {
    (t ? hn.reportExtraError : hn.reportError)(this, this.def.error, r);
  }
  $dataError() {
    (0, hn.reportError)(this, this.def.$dataError || hn.keyword$DataError);
  }
  reset() {
    if (this.errsCount === void 0)
      throw new Error('add "trackErrors" to keyword definition');
    (0, hn.resetErrorsCount)(this.gen, this.errsCount);
  }
  ok(t) {
    this.allErrors || this.gen.if(t);
  }
  setParams(t, r) {
    r ? Object.assign(this.params, t) : this.params = t;
  }
  block$data(t, r, n = q.nil) {
    this.gen.block(() => {
      this.check$data(t, n), r();
    });
  }
  check$data(t = q.nil, r = q.nil) {
    if (!this.$data)
      return;
    const { gen: n, schemaCode: s, schemaType: o, def: a } = this;
    n.if((0, q.or)((0, q._)`${s} === undefined`, r)), t !== q.nil && n.assign(t, !0), (o.length || a.validateSchema) && (n.elseIf(this.invalid$data()), this.$dataError(), t !== q.nil && n.assign(t, !1)), n.else();
  }
  invalid$data() {
    const { gen: t, schemaCode: r, schemaType: n, def: s, it: o } = this;
    return (0, q.or)(a(), l());
    function a() {
      if (n.length) {
        if (!(r instanceof q.Name))
          throw new Error("ajv implementation error");
        const c = Array.isArray(n) ? n : [n];
        return (0, q._)`${(0, Es.checkDataTypes)(c, r, o.opts.strictNumbers, Es.DataType.Wrong)}`;
      }
      return q.nil;
    }
    function l() {
      if (s.validateSchema) {
        const c = t.scopeValue("validate$data", { ref: s.validateSchema });
        return (0, q._)`!${c}(${r})`;
      }
      return q.nil;
    }
  }
  subschema(t, r) {
    const n = (0, io.getSubschema)(this.it, t);
    (0, io.extendSubschemaData)(n, this.it, t), (0, io.extendSubschemaMode)(n, t);
    const s = { ...this.it, ...n, items: void 0, props: void 0 };
    return Lp(s, r), s;
  }
  mergeEvaluated(t, r) {
    const { it: n, gen: s } = this;
    n.opts.unevaluated && (n.props !== !0 && t.props !== void 0 && (n.props = St.mergeEvaluated.props(s, t.props, n.props, r)), n.items !== !0 && t.items !== void 0 && (n.items = St.mergeEvaluated.items(s, t.items, n.items, r)));
  }
  mergeValidEvaluated(t, r) {
    const { it: n, gen: s } = this;
    if (n.opts.unevaluated && (n.props !== !0 || n.items !== !0))
      return s.if(r, () => this.mergeEvaluated(t, q.Name)), !0;
  }
};
st.KeywordCxt = ku;
function Cu(e, t, r, n) {
  const s = new ku(e, r, t);
  "code" in r ? r.code(s, n) : s.$data && r.validate ? (0, vn.funcKeywordCode)(s, r) : "macro" in r ? (0, vn.macroKeywordCode)(s, r) : (r.compile || r.validate) && (0, vn.funcKeywordCode)(s, r);
}
const Zp = /^\/(?:[^~]|~0|~1)*$/, Qp = /^([0-9]+)(#|\/(?:[^~]|~0|~1)*)?$/;
function Du(e, { dataLevel: t, dataNames: r, dataPathArr: n }) {
  let s, o;
  if (e === "")
    return B.default.rootData;
  if (e[0] === "/") {
    if (!Zp.test(e))
      throw new Error(`Invalid JSON-pointer: ${e}`);
    s = e, o = B.default.rootData;
  } else {
    const d = Qp.exec(e);
    if (!d)
      throw new Error(`Invalid JSON-pointer: ${e}`);
    const u = +d[1];
    if (s = d[2], s === "#") {
      if (u >= t)
        throw new Error(c("property/index", u));
      return n[t - u];
    }
    if (u > t)
      throw new Error(c("data", u));
    if (o = r[t - u], !s)
      return o;
  }
  let a = o;
  const l = s.split("/");
  for (const d of l)
    d && (o = (0, q._)`${o}${(0, q.getProperty)((0, St.unescapeJsonPointer)(d))}`, a = (0, q._)`${a} && ${o}`);
  return a;
  function c(d, u) {
    return `Cannot access ${d} ${u} levels up, current level is ${t}`;
  }
}
st.getData = Du;
var Ln = {};
Object.defineProperty(Ln, "__esModule", { value: !0 });
let xp = class extends Error {
  constructor(t) {
    super("validation failed"), this.errors = t, this.ajv = this.validation = !0;
  }
};
Ln.default = xp;
var en = {};
Object.defineProperty(en, "__esModule", { value: !0 });
const co = Pe;
let em = class extends Error {
  constructor(t, r, n, s) {
    super(s || `can't resolve reference ${n} from id ${r}`), this.missingRef = (0, co.resolveUrl)(t, r, n), this.missingSchema = (0, co.normalizeId)((0, co.getFullPath)(t, this.missingRef));
  }
};
en.default = em;
var Me = {};
Object.defineProperty(Me, "__esModule", { value: !0 });
Me.resolveSchema = Me.getCompilingSchema = Me.resolveRef = Me.compileSchema = Me.SchemaEnv = void 0;
const Ye = Q, tm = Ln, ar = Ge, et = Pe, Nc = C, rm = st;
let Fs = class {
  constructor(t) {
    var r;
    this.refs = {}, this.dynamicAnchors = {};
    let n;
    typeof t.schema == "object" && (n = t.schema), this.schema = t.schema, this.schemaId = t.schemaId, this.root = t.root || this, this.baseId = (r = t.baseId) !== null && r !== void 0 ? r : (0, et.normalizeId)(n == null ? void 0 : n[t.schemaId || "$id"]), this.schemaPath = t.schemaPath, this.localRefs = t.localRefs, this.meta = t.meta, this.$async = n == null ? void 0 : n.$async, this.refs = {};
  }
};
Me.SchemaEnv = Fs;
function $a(e) {
  const t = Mu.call(this, e);
  if (t)
    return t;
  const r = (0, et.getFullPath)(this.opts.uriResolver, e.root.baseId), { es5: n, lines: s } = this.opts.code, { ownProperties: o } = this.opts, a = new Ye.CodeGen(this.scope, { es5: n, lines: s, ownProperties: o });
  let l;
  e.$async && (l = a.scopeValue("Error", {
    ref: tm.default,
    code: (0, Ye._)`require("ajv/dist/runtime/validation_error").default`
  }));
  const c = a.scopeName("validate");
  e.validateName = c;
  const d = {
    gen: a,
    allErrors: this.opts.allErrors,
    data: ar.default.data,
    parentData: ar.default.parentData,
    parentDataProperty: ar.default.parentDataProperty,
    dataNames: [ar.default.data],
    dataPathArr: [Ye.nil],
    // TODO can its length be used as dataLevel if nil is removed?
    dataLevel: 0,
    dataTypes: [],
    definedProperties: /* @__PURE__ */ new Set(),
    topSchemaRef: a.scopeValue("schema", this.opts.code.source === !0 ? { ref: e.schema, code: (0, Ye.stringify)(e.schema) } : { ref: e.schema }),
    validateName: c,
    ValidationError: l,
    schema: e.schema,
    schemaEnv: e,
    rootId: r,
    baseId: e.baseId || r,
    schemaPath: Ye.nil,
    errSchemaPath: e.schemaPath || (this.opts.jtd ? "" : "#"),
    errorPath: (0, Ye._)`""`,
    opts: this.opts,
    self: this
  };
  let u;
  try {
    this._compilations.add(e), (0, rm.validateFunctionCode)(d), a.optimize(this.opts.code.optimize);
    const h = a.toString();
    u = `${a.scopeRefs(ar.default.scope)}return ${h}`, this.opts.code.process && (u = this.opts.code.process(u, e));
    const y = new Function(`${ar.default.self}`, `${ar.default.scope}`, u)(this, this.scope.get());
    if (this.scope.value(c, { ref: y }), y.errors = null, y.schema = e.schema, y.schemaEnv = e, e.$async && (y.$async = !0), this.opts.code.source === !0 && (y.source = { validateName: c, validateCode: h, scopeValues: a._values }), this.opts.unevaluated) {
      const { props: w, items: _ } = d;
      y.evaluated = {
        props: w instanceof Ye.Name ? void 0 : w,
        items: _ instanceof Ye.Name ? void 0 : _,
        dynamicProps: w instanceof Ye.Name,
        dynamicItems: _ instanceof Ye.Name
      }, y.source && (y.source.evaluated = (0, Ye.stringify)(y.evaluated));
    }
    return e.validate = y, e;
  } catch (h) {
    throw delete e.validate, delete e.validateName, u && this.logger.error("Error compiling schema, function code:", u), h;
  } finally {
    this._compilations.delete(e);
  }
}
Me.compileSchema = $a;
function nm(e, t, r) {
  var n;
  r = (0, et.resolveUrl)(this.opts.uriResolver, t, r);
  const s = e.refs[r];
  if (s)
    return s;
  let o = am.call(this, e, r);
  if (o === void 0) {
    const a = (n = e.localRefs) === null || n === void 0 ? void 0 : n[r], { schemaId: l } = this.opts;
    a && (o = new Fs({ schema: a, schemaId: l, root: e, baseId: t }));
  }
  if (o !== void 0)
    return e.refs[r] = sm.call(this, o);
}
Me.resolveRef = nm;
function sm(e) {
  return (0, et.inlineRef)(e.schema, this.opts.inlineRefs) ? e.schema : e.validate ? e : $a.call(this, e);
}
function Mu(e) {
  for (const t of this._compilations)
    if (om(t, e))
      return t;
}
Me.getCompilingSchema = Mu;
function om(e, t) {
  return e.schema === t.schema && e.root === t.root && e.baseId === t.baseId;
}
function am(e, t) {
  let r;
  for (; typeof (r = this.refs[t]) == "string"; )
    t = r;
  return r || this.schemas[t] || zs.call(this, e, t);
}
function zs(e, t) {
  const r = this.opts.uriResolver.parse(t), n = (0, et._getFullPath)(this.opts.uriResolver, r);
  let s = (0, et.getFullPath)(this.opts.uriResolver, e.baseId, void 0);
  if (Object.keys(e.schema).length > 0 && n === s)
    return lo.call(this, r, e);
  const o = (0, et.normalizeId)(n), a = this.refs[o] || this.schemas[o];
  if (typeof a == "string") {
    const l = zs.call(this, e, a);
    return typeof (l == null ? void 0 : l.schema) != "object" ? void 0 : lo.call(this, r, l);
  }
  if (typeof (a == null ? void 0 : a.schema) == "object") {
    if (a.validate || $a.call(this, a), o === (0, et.normalizeId)(t)) {
      const { schema: l } = a, { schemaId: c } = this.opts, d = l[c];
      return d && (s = (0, et.resolveUrl)(this.opts.uriResolver, s, d)), new Fs({ schema: l, schemaId: c, root: e, baseId: s });
    }
    return lo.call(this, r, a);
  }
}
Me.resolveSchema = zs;
const im = /* @__PURE__ */ new Set([
  "properties",
  "patternProperties",
  "enum",
  "dependencies",
  "definitions"
]);
function lo(e, { baseId: t, schema: r, root: n }) {
  var s;
  if (((s = e.fragment) === null || s === void 0 ? void 0 : s[0]) !== "/")
    return;
  for (const l of e.fragment.slice(1).split("/")) {
    if (typeof r == "boolean")
      return;
    const c = r[(0, Nc.unescapeFragment)(l)];
    if (c === void 0)
      return;
    r = c;
    const d = typeof r == "object" && r[this.opts.schemaId];
    !im.has(l) && d && (t = (0, et.resolveUrl)(this.opts.uriResolver, t, d));
  }
  let o;
  if (typeof r != "boolean" && r.$ref && !(0, Nc.schemaHasRulesButRef)(r, this.RULES)) {
    const l = (0, et.resolveUrl)(this.opts.uriResolver, t, r.$ref);
    o = zs.call(this, n, l);
  }
  const { schemaId: a } = this.opts;
  if (o = o || new Fs({ schema: r, schemaId: a, root: n, baseId: t }), o.schema !== o.root.schema)
    return o;
}
const cm = "https://raw.githubusercontent.com/ajv-validator/ajv/master/lib/refs/data.json#", lm = "Meta-schema for $data reference (JSON AnySchema extension proposal)", um = "object", dm = [
  "$data"
], fm = {
  $data: {
    type: "string",
    anyOf: [
      {
        format: "relative-json-pointer"
      },
      {
        format: "json-pointer"
      }
    ]
  }
}, hm = !1, pm = {
  $id: cm,
  description: lm,
  type: um,
  required: dm,
  properties: fm,
  additionalProperties: hm
};
var ya = {}, Us = { exports: {} };
const mm = RegExp.prototype.test.bind(/^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/iu), Lu = RegExp.prototype.test.bind(/^(?:(?:25[0-5]|2[0-4]\d|1\d{2}|[1-9]\d|\d)\.){3}(?:25[0-5]|2[0-4]\d|1\d{2}|[1-9]\d|\d)$/u), ga = RegExp.prototype.test.bind(/^[\da-f]{2}$/iu), Vu = RegExp.prototype.test.bind(/^[\da-z\-._~]$/iu), $m = RegExp.prototype.test.bind(/^[\da-z\-._~!$&'()*+,;=:@/]$/iu);
function Fu(e) {
  let t = "", r = 0, n = 0;
  for (n = 0; n < e.length; n++)
    if (r = e[n].charCodeAt(0), r !== 48) {
      if (!(r >= 48 && r <= 57 || r >= 65 && r <= 70 || r >= 97 && r <= 102))
        return "";
      t += e[n];
      break;
    }
  for (n += 1; n < e.length; n++) {
    if (r = e[n].charCodeAt(0), !(r >= 48 && r <= 57 || r >= 65 && r <= 70 || r >= 97 && r <= 102))
      return "";
    t += e[n];
  }
  return t;
}
const ym = RegExp.prototype.test.bind(/[^!"$&'()*+,\-.;=_`a-z{}~]/u);
function Tc(e) {
  return e.length = 0, !0;
}
function gm(e, t, r) {
  if (e.length) {
    const n = Fu(e);
    if (n !== "")
      t.push(n);
    else
      return r.error = !0, !1;
    e.length = 0;
  }
  return !0;
}
function _m(e) {
  let t = 0;
  const r = { error: !1, address: "", zone: "" }, n = [], s = [];
  let o = !1, a = !1, l = gm;
  for (let c = 0; c < e.length; c++) {
    const d = e[c];
    if (!(d === "[" || d === "]"))
      if (d === ":") {
        if (o === !0 && (a = !0), !l(s, n, r))
          break;
        if (++t > 7) {
          r.error = !0;
          break;
        }
        c > 0 && e[c - 1] === ":" && (o = !0), n.push(":");
        continue;
      } else if (d === "%") {
        if (!l(s, n, r))
          break;
        l = Tc;
      } else {
        s.push(d);
        continue;
      }
  }
  return s.length && (l === Tc ? r.zone = s.join("") : a ? n.push(s.join("")) : n.push(Fu(s))), r.address = n.join(""), r;
}
function zu(e) {
  if (vm(e, ":") < 2)
    return { host: e, isIPV6: !1 };
  const t = _m(e);
  if (t.error)
    return { host: e, isIPV6: !1 };
  {
    let r = t.address, n = t.address;
    return t.zone && (r += "%" + t.zone, n += "%25" + t.zone), { host: r, isIPV6: !0, escapedHost: n };
  }
}
function vm(e, t) {
  let r = 0;
  for (let n = 0; n < e.length; n++)
    e[n] === t && r++;
  return r;
}
function wm(e) {
  let t = e;
  const r = [];
  let n = -1, s = 0;
  for (; s = t.length; ) {
    if (s === 1) {
      if (t === ".")
        break;
      if (t === "/") {
        r.push("/");
        break;
      } else {
        r.push(t);
        break;
      }
    } else if (s === 2) {
      if (t[0] === ".") {
        if (t[1] === ".")
          break;
        if (t[1] === "/") {
          t = t.slice(2);
          continue;
        }
      } else if (t[0] === "/" && (t[1] === "." || t[1] === "/")) {
        r.push("/");
        break;
      }
    } else if (s === 3 && t === "/..") {
      r.length !== 0 && r.pop(), r.push("/");
      break;
    }
    if (t[0] === ".") {
      if (t[1] === ".") {
        if (t[2] === "/") {
          t = t.slice(3);
          continue;
        }
      } else if (t[1] === "/") {
        t = t.slice(2);
        continue;
      }
    } else if (t[0] === "/" && t[1] === ".") {
      if (t[2] === "/") {
        t = t.slice(2);
        continue;
      } else if (t[2] === "." && t[3] === "/") {
        t = t.slice(3), r.length !== 0 && r.pop();
        continue;
      }
    }
    if ((n = t.indexOf("/", 1)) === -1) {
      r.push(t);
      break;
    } else
      r.push(t.slice(0, n)), t = t.slice(n);
  }
  return r.join("");
}
const Em = { "@": "%40", "/": "%2F", "?": "%3F", "#": "%23", ":": "%3A" }, bm = /[@/?#:]/g, Sm = /[@/?#]/g;
function Uu(e, t) {
  const r = t ? Sm : bm;
  return r.lastIndex = 0, e.replace(r, (n) => Em[n]);
}
function Pm(e, t = !1) {
  if (e.indexOf("%") === -1)
    return e;
  let r = "";
  for (let n = 0; n < e.length; n++) {
    if (e[n] === "%" && n + 2 < e.length) {
      const s = e.slice(n + 1, n + 3);
      if (ga(s)) {
        const o = s.toUpperCase(), a = String.fromCharCode(parseInt(o, 16));
        t && Vu(a) ? r += a : r += "%" + o, n += 2;
        continue;
      }
    }
    r += e[n];
  }
  return r;
}
function Nm(e) {
  let t = "";
  for (let r = 0; r < e.length; r++) {
    if (e[r] === "%" && r + 2 < e.length) {
      const n = e.slice(r + 1, r + 3);
      if (ga(n)) {
        const s = n.toUpperCase(), o = String.fromCharCode(parseInt(s, 16));
        o !== "." && Vu(o) ? t += o : t += "%" + s, r += 2;
        continue;
      }
    }
    $m(e[r]) ? t += e[r] : t += escape(e[r]);
  }
  return t;
}
function Tm(e) {
  let t = "";
  for (let r = 0; r < e.length; r++) {
    if (e[r] === "%" && r + 2 < e.length) {
      const n = e.slice(r + 1, r + 3);
      if (ga(n)) {
        t += "%" + n.toUpperCase(), r += 2;
        continue;
      }
    }
    t += escape(e[r]);
  }
  return t;
}
function Rm(e) {
  const t = [];
  if (e.userinfo !== void 0 && (t.push(e.userinfo), t.push("@")), e.host !== void 0) {
    let r = unescape(e.host);
    if (!Lu(r)) {
      const n = zu(r);
      n.isIPV6 === !0 ? r = `[${n.escapedHost}]` : r = Uu(r, !1);
    }
    t.push(r);
  }
  return (typeof e.port == "number" || typeof e.port == "string") && (t.push(":"), t.push(String(e.port))), t.length ? t.join("") : void 0;
}
var qu = {
  nonSimpleDomain: ym,
  recomposeAuthority: Rm,
  reescapeHostDelimiters: Uu,
  normalizePercentEncoding: Pm,
  normalizePathEncoding: Nm,
  escapePreservingEscapes: Tm,
  removeDotSegments: wm,
  isIPv4: Lu,
  isUUID: mm,
  normalizeIPv6: zu
};
const { isUUID: Om } = qu, Im = /([\da-z][\d\-a-z]{0,31}):((?:[\w!$'()*+,\-.:;=@]|%[\da-f]{2})+)/iu;
function Ku(e) {
  return e.secure === !0 ? !0 : e.secure === !1 ? !1 : e.scheme ? e.scheme.length === 3 && (e.scheme[0] === "w" || e.scheme[0] === "W") && (e.scheme[1] === "s" || e.scheme[1] === "S") && (e.scheme[2] === "s" || e.scheme[2] === "S") : !1;
}
function Gu(e) {
  return e.host || (e.error = e.error || "HTTP URIs must have a host."), e;
}
function Hu(e) {
  const t = String(e.scheme).toLowerCase() === "https";
  return (e.port === (t ? 443 : 80) || e.port === "") && (e.port = void 0), e.path || (e.path = "/"), e;
}
function jm(e) {
  return e.secure = Ku(e), e.resourceName = (e.path || "/") + (e.query ? "?" + e.query : ""), e.path = void 0, e.query = void 0, e;
}
function Am(e) {
  if ((e.port === (Ku(e) ? 443 : 80) || e.port === "") && (e.port = void 0), typeof e.secure == "boolean" && (e.scheme = e.secure ? "wss" : "ws", e.secure = void 0), e.resourceName) {
    const [t, r] = e.resourceName.split("?");
    e.path = t && t !== "/" ? t : void 0, e.query = r, e.resourceName = void 0;
  }
  return e.fragment = void 0, e;
}
function km(e, t) {
  if (!e.path)
    return e.error = "URN can not be parsed", e;
  const r = e.path.match(Im);
  if (r) {
    const n = t.scheme || e.scheme || "urn";
    e.nid = r[1].toLowerCase(), e.nss = r[2];
    const s = `${n}:${t.nid || e.nid}`, o = _a(s);
    e.path = void 0, o && (e = o.parse(e, t));
  } else
    e.error = e.error || "URN can not be parsed.";
  return e;
}
function Cm(e, t) {
  if (e.nid === void 0)
    throw new Error("URN without nid cannot be serialized");
  const r = t.scheme || e.scheme || "urn", n = e.nid.toLowerCase(), s = `${r}:${t.nid || n}`, o = _a(s);
  o && (e = o.serialize(e, t));
  const a = e, l = e.nss;
  return a.path = `${n || t.nid}:${l}`, t.skipEscape = !0, a;
}
function Dm(e, t) {
  const r = e;
  return r.uuid = r.nss, r.nss = void 0, !t.tolerant && (!r.uuid || !Om(r.uuid)) && (r.error = r.error || "UUID is not valid."), r;
}
function Mm(e) {
  const t = e;
  return t.nss = (e.uuid || "").toLowerCase(), t;
}
const Bu = (
  /** @type {SchemeHandler} */
  {
    scheme: "http",
    domainHost: !0,
    parse: Gu,
    serialize: Hu
  }
), Lm = (
  /** @type {SchemeHandler} */
  {
    scheme: "https",
    domainHost: Bu.domainHost,
    parse: Gu,
    serialize: Hu
  }
), ds = (
  /** @type {SchemeHandler} */
  {
    scheme: "ws",
    domainHost: !0,
    parse: jm,
    serialize: Am
  }
), Vm = (
  /** @type {SchemeHandler} */
  {
    scheme: "wss",
    domainHost: ds.domainHost,
    parse: ds.parse,
    serialize: ds.serialize
  }
), Fm = (
  /** @type {SchemeHandler} */
  {
    scheme: "urn",
    parse: km,
    serialize: Cm,
    skipNormalize: !0
  }
), zm = (
  /** @type {SchemeHandler} */
  {
    scheme: "urn:uuid",
    parse: Dm,
    serialize: Mm,
    skipNormalize: !0
  }
), bs = (
  /** @type {Record<SchemeName, SchemeHandler>} */
  {
    http: Bu,
    https: Lm,
    ws: ds,
    wss: Vm,
    urn: Fm,
    "urn:uuid": zm
  }
);
Object.setPrototypeOf(bs, null);
function _a(e) {
  return e && (bs[
    /** @type {SchemeName} */
    e
  ] || bs[
    /** @type {SchemeName} */
    e.toLowerCase()
  ]) || void 0;
}
var Um = {
  SCHEMES: bs,
  getSchemeHandler: _a
};
const { normalizeIPv6: qm, removeDotSegments: yn, recomposeAuthority: Km, normalizePercentEncoding: Gm, normalizePathEncoding: Hm, escapePreservingEscapes: Bm, reescapeHostDelimiters: Wm, isIPv4: Jm, nonSimpleDomain: Xm } = qu, { SCHEMES: Ym, getSchemeHandler: Wu } = Um;
function Zm(e, t) {
  return typeof e == "string" ? e = /** @type {T} */
  r$(e, t) : typeof e == "object" && (e = /** @type {T} */
  Jr(br(e, t), t)), e;
}
function Qm(e, t, r) {
  const n = r ? Object.assign({ scheme: "null" }, r) : { scheme: "null" }, s = Ju(Jr(e, n), Jr(t, n), n, !0);
  return n.skipEscape = !0, br(s, n);
}
function Ju(e, t, r, n) {
  const s = {};
  return n || (e = Jr(br(e, r), r), t = Jr(br(t, r), r)), r = r || {}, !r.tolerant && t.scheme ? (s.scheme = t.scheme, s.userinfo = t.userinfo, s.host = t.host, s.port = t.port, s.path = yn(t.path || ""), s.query = t.query) : (t.userinfo !== void 0 || t.host !== void 0 || t.port !== void 0 ? (s.userinfo = t.userinfo, s.host = t.host, s.port = t.port, s.path = yn(t.path || ""), s.query = t.query) : (t.path ? (t.path[0] === "/" ? s.path = yn(t.path) : ((e.userinfo !== void 0 || e.host !== void 0 || e.port !== void 0) && !e.path ? s.path = "/" + t.path : e.path ? s.path = e.path.slice(0, e.path.lastIndexOf("/") + 1) + t.path : s.path = t.path, s.path = yn(s.path)), s.query = t.query) : (s.path = e.path, t.query !== void 0 ? s.query = t.query : s.query = e.query), s.userinfo = e.userinfo, s.host = e.host, s.port = e.port), s.scheme = e.scheme), s.fragment = t.fragment, s;
}
function xm(e, t, r) {
  const n = Rc(e, r), s = Rc(t, r);
  return n !== void 0 && s !== void 0 && n.toLowerCase() === s.toLowerCase();
}
function br(e, t) {
  const r = {
    host: e.host,
    scheme: e.scheme,
    userinfo: e.userinfo,
    port: e.port,
    path: e.path,
    query: e.query,
    nid: e.nid,
    nss: e.nss,
    uuid: e.uuid,
    fragment: e.fragment,
    reference: e.reference,
    resourceName: e.resourceName,
    secure: e.secure,
    error: ""
  }, n = Object.assign({}, t), s = [], o = Wu(n.scheme || r.scheme);
  o && o.serialize && o.serialize(r, n), r.path !== void 0 && (n.skipEscape ? r.path = Gm(r.path) : (r.path = Bm(r.path), r.scheme !== void 0 && (r.path = r.path.split("%3A").join(":")))), n.reference !== "suffix" && r.scheme && s.push(r.scheme, ":");
  const a = Km(r);
  if (a !== void 0 && (n.reference !== "suffix" && s.push("//"), s.push(a), r.path && r.path[0] !== "/" && s.push("/")), r.path !== void 0) {
    let l = r.path;
    !n.absolutePath && (!o || !o.absolutePath) && (l = yn(l)), a === void 0 && l[0] === "/" && l[1] === "/" && (l = "/%2F" + l.slice(2)), s.push(l);
  }
  return r.query !== void 0 && s.push("?", r.query), r.fragment !== void 0 && s.push("#", r.fragment), s.join("");
}
const e$ = /^(?:([^#/:?]+):)?(?:\/\/((?:([^#/?@]*)@)?(\[[^#/?\]]+\]|[^#/:?]*)(?::(\d*))?))?([^#?]*)(?:\?([^#]*))?(?:#((?:.|[\n\r])*))?/u;
function t$(e, t) {
  if (t[2] !== void 0 && e.path && e.path[0] !== "/")
    return 'URI path must start with "/" when authority is present.';
  if (typeof e.port == "number" && (e.port < 0 || e.port > 65535))
    return "URI port is malformed.";
}
function Xu(e, t) {
  const r = Object.assign({}, t), n = {
    scheme: void 0,
    userinfo: void 0,
    host: "",
    port: void 0,
    path: "",
    query: void 0,
    fragment: void 0
  };
  let s = !1, o = !1;
  r.reference === "suffix" && (r.scheme ? e = r.scheme + ":" + e : e = "//" + e);
  const a = e.match(e$);
  if (a) {
    n.scheme = a[1], n.userinfo = a[3], n.host = a[4], n.port = parseInt(a[5], 10), n.path = a[6] || "", n.query = a[7], n.fragment = a[8], isNaN(n.port) && (n.port = a[5]);
    const l = t$(n, a);
    if (l !== void 0 && (n.error = n.error || l, s = !0), n.host)
      if (Jm(n.host) === !1) {
        const u = qm(n.host);
        n.host = u.host.toLowerCase(), o = u.isIPV6;
      } else
        o = !0;
    n.scheme === void 0 && n.userinfo === void 0 && n.host === void 0 && n.port === void 0 && n.query === void 0 && !n.path ? n.reference = "same-document" : n.scheme === void 0 ? n.reference = "relative" : n.fragment === void 0 ? n.reference = "absolute" : n.reference = "uri", r.reference && r.reference !== "suffix" && r.reference !== n.reference && (n.error = n.error || "URI is not a " + r.reference + " reference.");
    const c = Wu(r.scheme || n.scheme);
    if (!r.unicodeSupport && (!c || !c.unicodeSupport) && n.host && (r.domainHost || c && c.domainHost) && o === !1 && Xm(n.host))
      try {
        n.host = URL.domainToASCII(n.host.toLowerCase());
      } catch (d) {
        n.error = n.error || "Host's domain name can not be converted to ASCII: " + d;
      }
    if ((!c || c && !c.skipNormalize) && (e.indexOf("%") !== -1 && (n.scheme !== void 0 && (n.scheme = unescape(n.scheme)), n.host !== void 0 && (n.host = Wm(unescape(n.host), o))), n.path && (n.path = Hm(n.path)), n.fragment))
      try {
        n.fragment = encodeURI(decodeURIComponent(n.fragment));
      } catch {
        n.error = n.error || "URI malformed";
      }
    c && c.parse && c.parse(n, r);
  } else
    n.error = n.error || "URI can not be parsed.";
  return { parsed: n, malformedAuthorityOrPort: s };
}
function Jr(e, t) {
  return Xu(e, t).parsed;
}
function r$(e, t) {
  return Yu(e, t).normalized;
}
function Yu(e, t) {
  const { parsed: r, malformedAuthorityOrPort: n } = Xu(e, t);
  return {
    normalized: n ? e : br(r, t),
    malformedAuthorityOrPort: n
  };
}
function Rc(e, t) {
  if (typeof e == "string") {
    const { normalized: r, malformedAuthorityOrPort: n } = Yu(e, t);
    return n ? void 0 : r;
  }
  if (typeof e == "object")
    return br(e, t);
}
const va = {
  SCHEMES: Ym,
  normalize: Zm,
  resolve: Qm,
  resolveComponent: Ju,
  equal: xm,
  serialize: br,
  parse: Jr
};
Us.exports = va;
Us.exports.default = va;
Us.exports.fastUri = va;
var Zu = Us.exports;
Object.defineProperty(ya, "__esModule", { value: !0 });
const Qu = Zu;
Qu.code = 'require("ajv/dist/runtime/uri").default';
ya.default = Qu;
(function(e) {
  Object.defineProperty(e, "__esModule", { value: !0 }), e.CodeGen = e.Name = e.nil = e.stringify = e.str = e._ = e.KeywordCxt = void 0;
  var t = st;
  Object.defineProperty(e, "KeywordCxt", { enumerable: !0, get: function() {
    return t.KeywordCxt;
  } });
  var r = Q;
  Object.defineProperty(e, "_", { enumerable: !0, get: function() {
    return r._;
  } }), Object.defineProperty(e, "str", { enumerable: !0, get: function() {
    return r.str;
  } }), Object.defineProperty(e, "stringify", { enumerable: !0, get: function() {
    return r.stringify;
  } }), Object.defineProperty(e, "nil", { enumerable: !0, get: function() {
    return r.nil;
  } }), Object.defineProperty(e, "Name", { enumerable: !0, get: function() {
    return r.Name;
  } }), Object.defineProperty(e, "CodeGen", { enumerable: !0, get: function() {
    return r.CodeGen;
  } });
  const n = Ln, s = en, o = Er, a = Me, l = Q, c = Pe, d = _e, u = C, h = pm, E = ya, y = (N, m) => new RegExp(N, m);
  y.code = "new RegExp";
  const w = ["removeAdditional", "useDefaults", "coerceTypes"], _ = /* @__PURE__ */ new Set([
    "validate",
    "serialize",
    "parse",
    "wrapper",
    "root",
    "schema",
    "keyword",
    "pattern",
    "formats",
    "validate$data",
    "func",
    "obj",
    "Error"
  ]), g = {
    errorDataPath: "",
    format: "`validateFormats: false` can be used instead.",
    nullable: '"nullable" keyword is supported by default.',
    jsonPointers: "Deprecated jsPropertySyntax can be used instead.",
    extendRefs: "Deprecated ignoreKeywordsWithRef can be used instead.",
    missingRefs: "Pass empty schema with $id that should be ignored to ajv.addSchema.",
    processCode: "Use option `code: {process: (code, schemaEnv: object) => string}`",
    sourceCode: "Use option `code: {source: true}`",
    strictDefaults: "It is default now, see option `strict`.",
    strictKeywords: "It is default now, see option `strict`.",
    uniqueItems: '"uniqueItems" keyword is always validated.',
    unknownFormats: "Disable strict mode or pass `true` to `ajv.addFormat` (or `formats` option).",
    cache: "Map is used as cache, schema object as key.",
    serialize: "Map is used as cache, schema object as key.",
    ajvErrors: "It is default now."
  }, p = {
    ignoreKeywordsWithRef: "",
    jsPropertySyntax: "",
    unicode: '"minLength"/"maxLength" account for unicode characters by default.'
  }, v = 200;
  function P(N) {
    var m, S, $, i, f, b, O, I, F, L, oe, qe, Bt, Wt, Jt, Xt, Yt, Zt, Qt, xt, er, tr, rr, nr, sr;
    const Je = N.strict, or = (m = N.code) === null || m === void 0 ? void 0 : m.optimize, ln = or === !0 || or === void 0 ? 1 : or || 0, un = ($ = (S = N.code) === null || S === void 0 ? void 0 : S.regExp) !== null && $ !== void 0 ? $ : y, ro = (i = N.uriResolver) !== null && i !== void 0 ? i : E.default;
    return {
      strictSchema: (b = (f = N.strictSchema) !== null && f !== void 0 ? f : Je) !== null && b !== void 0 ? b : !0,
      strictNumbers: (I = (O = N.strictNumbers) !== null && O !== void 0 ? O : Je) !== null && I !== void 0 ? I : !0,
      strictTypes: (L = (F = N.strictTypes) !== null && F !== void 0 ? F : Je) !== null && L !== void 0 ? L : "log",
      strictTuples: (qe = (oe = N.strictTuples) !== null && oe !== void 0 ? oe : Je) !== null && qe !== void 0 ? qe : "log",
      strictRequired: (Wt = (Bt = N.strictRequired) !== null && Bt !== void 0 ? Bt : Je) !== null && Wt !== void 0 ? Wt : !1,
      code: N.code ? { ...N.code, optimize: ln, regExp: un } : { optimize: ln, regExp: un },
      loopRequired: (Jt = N.loopRequired) !== null && Jt !== void 0 ? Jt : v,
      loopEnum: (Xt = N.loopEnum) !== null && Xt !== void 0 ? Xt : v,
      meta: (Yt = N.meta) !== null && Yt !== void 0 ? Yt : !0,
      messages: (Zt = N.messages) !== null && Zt !== void 0 ? Zt : !0,
      inlineRefs: (Qt = N.inlineRefs) !== null && Qt !== void 0 ? Qt : !0,
      schemaId: (xt = N.schemaId) !== null && xt !== void 0 ? xt : "$id",
      addUsedSchema: (er = N.addUsedSchema) !== null && er !== void 0 ? er : !0,
      validateSchema: (tr = N.validateSchema) !== null && tr !== void 0 ? tr : !0,
      validateFormats: (rr = N.validateFormats) !== null && rr !== void 0 ? rr : !0,
      unicodeRegExp: (nr = N.unicodeRegExp) !== null && nr !== void 0 ? nr : !0,
      int32range: (sr = N.int32range) !== null && sr !== void 0 ? sr : !0,
      uriResolver: ro
    };
  }
  class T {
    constructor(m = {}) {
      this.schemas = {}, this.refs = {}, this.formats = /* @__PURE__ */ Object.create(null), this._compilations = /* @__PURE__ */ new Set(), this._loading = {}, this._cache = /* @__PURE__ */ new Map(), m = this.opts = { ...m, ...P(m) };
      const { es5: S, lines: $ } = this.opts.code;
      this.scope = new l.ValueScope({ scope: {}, prefixes: _, es5: S, lines: $ }), this.logger = G(m.logger);
      const i = m.validateFormats;
      m.validateFormats = !1, this.RULES = (0, o.getRules)(), R.call(this, g, m, "NOT SUPPORTED"), R.call(this, p, m, "DEPRECATED", "warn"), this._metaOpts = ie.call(this), m.formats && re.call(this), this._addVocabularies(), this._addDefaultMetaSchema(), m.keywords && le.call(this, m.keywords), typeof m.meta == "object" && this.addMetaSchema(m.meta), J.call(this), m.validateFormats = i;
    }
    _addVocabularies() {
      this.addKeyword("$async");
    }
    _addDefaultMetaSchema() {
      const { $data: m, meta: S, schemaId: $ } = this.opts;
      let i = h;
      $ === "id" && (i = { ...h }, i.id = i.$id, delete i.$id), S && m && this.addMetaSchema(i, i[$], !1);
    }
    defaultMeta() {
      const { meta: m, schemaId: S } = this.opts;
      return this.opts.defaultMeta = typeof m == "object" ? m[S] || m : void 0;
    }
    validate(m, S) {
      let $;
      if (typeof m == "string") {
        if ($ = this.getSchema(m), !$)
          throw new Error(`no schema with key or ref "${m}"`);
      } else
        $ = this.compile(m);
      const i = $(S);
      return "$async" in $ || (this.errors = $.errors), i;
    }
    compile(m, S) {
      const $ = this._addSchema(m, S);
      return $.validate || this._compileSchemaEnv($);
    }
    compileAsync(m, S) {
      if (typeof this.opts.loadSchema != "function")
        throw new Error("options.loadSchema should be a function");
      const { loadSchema: $ } = this.opts;
      return i.call(this, m, S);
      async function i(L, oe) {
        await f.call(this, L.$schema);
        const qe = this._addSchema(L, oe);
        return qe.validate || b.call(this, qe);
      }
      async function f(L) {
        L && !this.getSchema(L) && await i.call(this, { $ref: L }, !0);
      }
      async function b(L) {
        try {
          return this._compileSchemaEnv(L);
        } catch (oe) {
          if (!(oe instanceof s.default))
            throw oe;
          return O.call(this, oe), await I.call(this, oe.missingSchema), b.call(this, L);
        }
      }
      function O({ missingSchema: L, missingRef: oe }) {
        if (this.refs[L])
          throw new Error(`AnySchema ${L} is loaded but ${oe} cannot be resolved`);
      }
      async function I(L) {
        const oe = await F.call(this, L);
        this.refs[L] || await f.call(this, oe.$schema), this.refs[L] || this.addSchema(oe, L, S);
      }
      async function F(L) {
        const oe = this._loading[L];
        if (oe)
          return oe;
        try {
          return await (this._loading[L] = $(L));
        } finally {
          delete this._loading[L];
        }
      }
    }
    // Adds schema to the instance
    addSchema(m, S, $, i = this.opts.validateSchema) {
      if (Array.isArray(m)) {
        for (const b of m)
          this.addSchema(b, void 0, $, i);
        return this;
      }
      let f;
      if (typeof m == "object") {
        const { schemaId: b } = this.opts;
        if (f = m[b], f !== void 0 && typeof f != "string")
          throw new Error(`schema ${b} must be string`);
      }
      return S = (0, c.normalizeId)(S || f), this._checkUnique(S), this.schemas[S] = this._addSchema(m, $, S, i, !0), this;
    }
    // Add schema that will be used to validate other schemas
    // options in META_IGNORE_OPTIONS are alway set to false
    addMetaSchema(m, S, $ = this.opts.validateSchema) {
      return this.addSchema(m, S, !0, $), this;
    }
    //  Validate schema against its meta-schema
    validateSchema(m, S) {
      if (typeof m == "boolean")
        return !0;
      let $;
      if ($ = m.$schema, $ !== void 0 && typeof $ != "string")
        throw new Error("$schema must be a string");
      if ($ = $ || this.opts.defaultMeta || this.defaultMeta(), !$)
        return this.logger.warn("meta-schema not available"), this.errors = null, !0;
      const i = this.validate($, m);
      if (!i && S) {
        const f = "schema is invalid: " + this.errorsText();
        if (this.opts.validateSchema === "log")
          this.logger.error(f);
        else
          throw new Error(f);
      }
      return i;
    }
    // Get compiled schema by `key` or `ref`.
    // (`key` that was passed to `addSchema` or full schema reference - `schema.$id` or resolved id)
    getSchema(m) {
      let S;
      for (; typeof (S = V.call(this, m)) == "string"; )
        m = S;
      if (S === void 0) {
        const { schemaId: $ } = this.opts, i = new a.SchemaEnv({ schema: {}, schemaId: $ });
        if (S = a.resolveSchema.call(this, i, m), !S)
          return;
        this.refs[m] = S;
      }
      return S.validate || this._compileSchemaEnv(S);
    }
    // Remove cached schema(s).
    // If no parameter is passed all schemas but meta-schemas are removed.
    // If RegExp is passed all schemas with key/id matching pattern but meta-schemas are removed.
    // Even if schema is referenced by other schemas it still can be removed as other schemas have local references.
    removeSchema(m) {
      if (m instanceof RegExp)
        return this._removeAllSchemas(this.schemas, m), this._removeAllSchemas(this.refs, m), this;
      switch (typeof m) {
        case "undefined":
          return this._removeAllSchemas(this.schemas), this._removeAllSchemas(this.refs), this._cache.clear(), this;
        case "string": {
          const S = V.call(this, m);
          return typeof S == "object" && this._cache.delete(S.schema), delete this.schemas[m], delete this.refs[m], this;
        }
        case "object": {
          const S = m;
          this._cache.delete(S);
          let $ = m[this.opts.schemaId];
          return $ && ($ = (0, c.normalizeId)($), delete this.schemas[$], delete this.refs[$]), this;
        }
        default:
          throw new Error("ajv.removeSchema: invalid parameter");
      }
    }
    // add "vocabulary" - a collection of keywords
    addVocabulary(m) {
      for (const S of m)
        this.addKeyword(S);
      return this;
    }
    addKeyword(m, S) {
      let $;
      if (typeof m == "string")
        $ = m, typeof S == "object" && (this.logger.warn("these parameters are deprecated, see docs for addKeyword"), S.keyword = $);
      else if (typeof m == "object" && S === void 0) {
        if (S = m, $ = S.keyword, Array.isArray($) && !$.length)
          throw new Error("addKeywords: keyword must be string or non-empty array");
      } else
        throw new Error("invalid addKeywords parameters");
      if (H.call(this, $, S), !S)
        return (0, u.eachItem)($, (f) => fe.call(this, f)), this;
      A.call(this, S);
      const i = {
        ...S,
        type: (0, d.getJSONTypes)(S.type),
        schemaType: (0, d.getJSONTypes)(S.schemaType)
      };
      return (0, u.eachItem)($, i.type.length === 0 ? (f) => fe.call(this, f, i) : (f) => i.type.forEach((b) => fe.call(this, f, i, b))), this;
    }
    getKeyword(m) {
      const S = this.RULES.all[m];
      return typeof S == "object" ? S.definition : !!S;
    }
    // Remove keyword
    removeKeyword(m) {
      const { RULES: S } = this;
      delete S.keywords[m], delete S.all[m];
      for (const $ of S.rules) {
        const i = $.rules.findIndex((f) => f.keyword === m);
        i >= 0 && $.rules.splice(i, 1);
      }
      return this;
    }
    // Add format
    addFormat(m, S) {
      return typeof S == "string" && (S = new RegExp(S)), this.formats[m] = S, this;
    }
    errorsText(m = this.errors, { separator: S = ", ", dataVar: $ = "data" } = {}) {
      return !m || m.length === 0 ? "No errors" : m.map((i) => `${$}${i.instancePath} ${i.message}`).reduce((i, f) => i + S + f);
    }
    $dataMetaSchema(m, S) {
      const $ = this.RULES.all;
      m = JSON.parse(JSON.stringify(m));
      for (const i of S) {
        const f = i.split("/").slice(1);
        let b = m;
        for (const O of f)
          b = b[O];
        for (const O in $) {
          const I = $[O];
          if (typeof I != "object")
            continue;
          const { $data: F } = I.definition, L = b[O];
          F && L && (b[O] = M(L));
        }
      }
      return m;
    }
    _removeAllSchemas(m, S) {
      for (const $ in m) {
        const i = m[$];
        (!S || S.test($)) && (typeof i == "string" ? delete m[$] : i && !i.meta && (this._cache.delete(i.schema), delete m[$]));
      }
    }
    _addSchema(m, S, $, i = this.opts.validateSchema, f = this.opts.addUsedSchema) {
      let b;
      const { schemaId: O } = this.opts;
      if (typeof m == "object")
        b = m[O];
      else {
        if (this.opts.jtd)
          throw new Error("schema must be object");
        if (typeof m != "boolean")
          throw new Error("schema must be object or boolean");
      }
      let I = this._cache.get(m);
      if (I !== void 0)
        return I;
      $ = (0, c.normalizeId)(b || $);
      const F = c.getSchemaRefs.call(this, m, $);
      return I = new a.SchemaEnv({ schema: m, schemaId: O, meta: S, baseId: $, localRefs: F }), this._cache.set(I.schema, I), f && !$.startsWith("#") && ($ && this._checkUnique($), this.refs[$] = I), i && this.validateSchema(m, !0), I;
    }
    _checkUnique(m) {
      if (this.schemas[m] || this.refs[m])
        throw new Error(`schema with key or id "${m}" already exists`);
    }
    _compileSchemaEnv(m) {
      if (m.meta ? this._compileMetaSchema(m) : a.compileSchema.call(this, m), !m.validate)
        throw new Error("ajv implementation error");
      return m.validate;
    }
    _compileMetaSchema(m) {
      const S = this.opts;
      this.opts = this._metaOpts;
      try {
        a.compileSchema.call(this, m);
      } finally {
        this.opts = S;
      }
    }
  }
  T.ValidationError = n.default, T.MissingRefError = s.default, e.default = T;
  function R(N, m, S, $ = "error") {
    for (const i in N) {
      const f = i;
      f in m && this.logger[$](`${S}: option ${i}. ${N[f]}`);
    }
  }
  function V(N) {
    return N = (0, c.normalizeId)(N), this.schemas[N] || this.refs[N];
  }
  function J() {
    const N = this.opts.schemas;
    if (N)
      if (Array.isArray(N))
        this.addSchema(N);
      else
        for (const m in N)
          this.addSchema(N[m], m);
  }
  function re() {
    for (const N in this.opts.formats) {
      const m = this.opts.formats[N];
      m && this.addFormat(N, m);
    }
  }
  function le(N) {
    if (Array.isArray(N)) {
      this.addVocabulary(N);
      return;
    }
    this.logger.warn("keywords option as map is deprecated, pass array");
    for (const m in N) {
      const S = N[m];
      S.keyword || (S.keyword = m), this.addKeyword(S);
    }
  }
  function ie() {
    const N = { ...this.opts };
    for (const m of w)
      delete N[m];
    return N;
  }
  const z = { log() {
  }, warn() {
  }, error() {
  } };
  function G(N) {
    if (N === !1)
      return z;
    if (N === void 0)
      return console;
    if (N.log && N.warn && N.error)
      return N;
    throw new Error("logger must implement log, warn and error methods");
  }
  const ae = /^[a-z_$][a-z0-9_$:-]*$/i;
  function H(N, m) {
    const { RULES: S } = this;
    if ((0, u.eachItem)(N, ($) => {
      if (S.keywords[$])
        throw new Error(`Keyword ${$} is already defined`);
      if (!ae.test($))
        throw new Error(`Keyword ${$} has invalid name`);
    }), !!m && m.$data && !("code" in m || "validate" in m))
      throw new Error('$data keyword must have "code" or "validate" function');
  }
  function fe(N, m, S) {
    var $;
    const i = m == null ? void 0 : m.post;
    if (S && i)
      throw new Error('keyword with "post" flag cannot have "type"');
    const { RULES: f } = this;
    let b = i ? f.post : f.rules.find(({ type: I }) => I === S);
    if (b || (b = { type: S, rules: [] }, f.rules.push(b)), f.keywords[N] = !0, !m)
      return;
    const O = {
      keyword: N,
      definition: {
        ...m,
        type: (0, d.getJSONTypes)(m.type),
        schemaType: (0, d.getJSONTypes)(m.schemaType)
      }
    };
    m.before ? k.call(this, b, O, m.before) : b.rules.push(O), f.all[N] = O, ($ = m.implements) === null || $ === void 0 || $.forEach((I) => this.addKeyword(I));
  }
  function k(N, m, S) {
    const $ = N.rules.findIndex((i) => i.keyword === S);
    $ >= 0 ? N.rules.splice($, 0, m) : (N.rules.push(m), this.logger.warn(`rule ${S} is not defined`));
  }
  function A(N) {
    let { metaSchema: m } = N;
    m !== void 0 && (N.$data && this.opts.$data && (m = M(m)), N.validateSchema = this.compile(m, !0));
  }
  const U = {
    $ref: "https://raw.githubusercontent.com/ajv-validator/ajv/master/lib/refs/data.json#"
  };
  function M(N) {
    return { anyOf: [N, U] };
  }
})(ou);
var wa = {}, Ea = {}, ba = {};
Object.defineProperty(ba, "__esModule", { value: !0 });
const n$ = {
  keyword: "id",
  code() {
    throw new Error('NOT SUPPORTED: keyword "id", use "$id" for schema ID');
  }
};
ba.default = n$;
var Tt = {};
Object.defineProperty(Tt, "__esModule", { value: !0 });
Tt.callRef = Tt.getValidate = void 0;
const s$ = en, Oc = ne, Fe = Q, Rr = Ge, Ic = Me, Bn = C, o$ = {
  keyword: "$ref",
  schemaType: "string",
  code(e) {
    const { gen: t, schema: r, it: n } = e, { baseId: s, schemaEnv: o, validateName: a, opts: l, self: c } = n, { root: d } = o;
    if ((r === "#" || r === "#/") && s === d.baseId)
      return h();
    const u = Ic.resolveRef.call(c, d, s, r);
    if (u === void 0)
      throw new s$.default(n.opts.uriResolver, s, r);
    if (u instanceof Ic.SchemaEnv)
      return E(u);
    return y(u);
    function h() {
      if (o === d)
        return fs(e, a, o, o.$async);
      const w = t.scopeValue("root", { ref: d });
      return fs(e, (0, Fe._)`${w}.validate`, d, d.$async);
    }
    function E(w) {
      const _ = xu(e, w);
      fs(e, _, w, w.$async);
    }
    function y(w) {
      const _ = t.scopeValue("schema", l.code.source === !0 ? { ref: w, code: (0, Fe.stringify)(w) } : { ref: w }), g = t.name("valid"), p = e.subschema({
        schema: w,
        dataTypes: [],
        schemaPath: Fe.nil,
        topSchemaRef: _,
        errSchemaPath: r
      }, g);
      e.mergeEvaluated(p), e.ok(g);
    }
  }
};
function xu(e, t) {
  const { gen: r } = e;
  return t.validate ? r.scopeValue("validate", { ref: t.validate }) : (0, Fe._)`${r.scopeValue("wrapper", { ref: t })}.validate`;
}
Tt.getValidate = xu;
function fs(e, t, r, n) {
  const { gen: s, it: o } = e, { allErrors: a, schemaEnv: l, opts: c } = o, d = c.passContext ? Rr.default.this : Fe.nil;
  n ? u() : h();
  function u() {
    if (!l.$async)
      throw new Error("async schema referenced by sync schema");
    const w = s.let("valid");
    s.try(() => {
      s.code((0, Fe._)`await ${(0, Oc.callValidateCode)(e, t, d)}`), y(t), a || s.assign(w, !0);
    }, (_) => {
      s.if((0, Fe._)`!(${_} instanceof ${o.ValidationError})`, () => s.throw(_)), E(_), a || s.assign(w, !1);
    }), e.ok(w);
  }
  function h() {
    e.result((0, Oc.callValidateCode)(e, t, d), () => y(t), () => E(t));
  }
  function E(w) {
    const _ = (0, Fe._)`${w}.errors`;
    s.assign(Rr.default.vErrors, (0, Fe._)`${Rr.default.vErrors} === null ? ${_} : ${Rr.default.vErrors}.concat(${_})`), s.assign(Rr.default.errors, (0, Fe._)`${Rr.default.vErrors}.length`);
  }
  function y(w) {
    var _;
    if (!o.opts.unevaluated)
      return;
    const g = (_ = r == null ? void 0 : r.validate) === null || _ === void 0 ? void 0 : _.evaluated;
    if (o.props !== !0)
      if (g && !g.dynamicProps)
        g.props !== void 0 && (o.props = Bn.mergeEvaluated.props(s, g.props, o.props));
      else {
        const p = s.var("props", (0, Fe._)`${w}.evaluated.props`);
        o.props = Bn.mergeEvaluated.props(s, p, o.props, Fe.Name);
      }
    if (o.items !== !0)
      if (g && !g.dynamicItems)
        g.items !== void 0 && (o.items = Bn.mergeEvaluated.items(s, g.items, o.items));
      else {
        const p = s.var("items", (0, Fe._)`${w}.evaluated.items`);
        o.items = Bn.mergeEvaluated.items(s, p, o.items, Fe.Name);
      }
  }
}
Tt.callRef = fs;
Tt.default = o$;
Object.defineProperty(Ea, "__esModule", { value: !0 });
const a$ = ba, i$ = Tt, c$ = [
  "$schema",
  "$id",
  "$defs",
  "$vocabulary",
  { keyword: "$comment" },
  "definitions",
  a$.default,
  i$.default
];
Ea.default = c$;
var Sa = {}, Pa = {};
Object.defineProperty(Pa, "__esModule", { value: !0 });
const Ss = Q, At = Ss.operators, Ps = {
  maximum: { okStr: "<=", ok: At.LTE, fail: At.GT },
  minimum: { okStr: ">=", ok: At.GTE, fail: At.LT },
  exclusiveMaximum: { okStr: "<", ok: At.LT, fail: At.GTE },
  exclusiveMinimum: { okStr: ">", ok: At.GT, fail: At.LTE }
}, l$ = {
  message: ({ keyword: e, schemaCode: t }) => (0, Ss.str)`must be ${Ps[e].okStr} ${t}`,
  params: ({ keyword: e, schemaCode: t }) => (0, Ss._)`{comparison: ${Ps[e].okStr}, limit: ${t}}`
}, u$ = {
  keyword: Object.keys(Ps),
  type: "number",
  schemaType: "number",
  $data: !0,
  error: l$,
  code(e) {
    const { keyword: t, data: r, schemaCode: n } = e;
    e.fail$data((0, Ss._)`${r} ${Ps[t].fail} ${n} || isNaN(${r})`);
  }
};
Pa.default = u$;
var Na = {};
Object.defineProperty(Na, "__esModule", { value: !0 });
const wn = Q, d$ = {
  message: ({ schemaCode: e }) => (0, wn.str)`must be multiple of ${e}`,
  params: ({ schemaCode: e }) => (0, wn._)`{multipleOf: ${e}}`
}, f$ = {
  keyword: "multipleOf",
  type: "number",
  schemaType: "number",
  $data: !0,
  error: d$,
  code(e) {
    const { gen: t, data: r, schemaCode: n, it: s } = e, o = s.opts.multipleOfPrecision, a = t.let("res"), l = o ? (0, wn._)`Math.abs(Math.round(${a}) - ${a}) > 1e-${o}` : (0, wn._)`${a} !== parseInt(${a})`;
    e.fail$data((0, wn._)`(${n} === 0 || (${a} = ${r}/${n}, ${l}))`);
  }
};
Na.default = f$;
var Ta = {}, Ra = {};
Object.defineProperty(Ra, "__esModule", { value: !0 });
function ed(e) {
  const t = e.length;
  let r = 0, n = 0, s;
  for (; n < t; )
    r++, s = e.charCodeAt(n++), s >= 55296 && s <= 56319 && n < t && (s = e.charCodeAt(n), (s & 64512) === 56320 && n++);
  return r;
}
Ra.default = ed;
ed.code = 'require("ajv/dist/runtime/ucs2length").default';
Object.defineProperty(Ta, "__esModule", { value: !0 });
const lr = Q, h$ = C, p$ = Ra, m$ = {
  message({ keyword: e, schemaCode: t }) {
    const r = e === "maxLength" ? "more" : "fewer";
    return (0, lr.str)`must NOT have ${r} than ${t} characters`;
  },
  params: ({ schemaCode: e }) => (0, lr._)`{limit: ${e}}`
}, $$ = {
  keyword: ["maxLength", "minLength"],
  type: "string",
  schemaType: "number",
  $data: !0,
  error: m$,
  code(e) {
    const { keyword: t, data: r, schemaCode: n, it: s } = e, o = t === "maxLength" ? lr.operators.GT : lr.operators.LT, a = s.opts.unicode === !1 ? (0, lr._)`${r}.length` : (0, lr._)`${(0, h$.useFunc)(e.gen, p$.default)}(${r})`;
    e.fail$data((0, lr._)`${a} ${o} ${n}`);
  }
};
Ta.default = $$;
var Oa = {};
Object.defineProperty(Oa, "__esModule", { value: !0 });
const y$ = ne, g$ = C, Mr = Q, _$ = {
  message: ({ schemaCode: e }) => (0, Mr.str)`must match pattern "${e}"`,
  params: ({ schemaCode: e }) => (0, Mr._)`{pattern: ${e}}`
}, v$ = {
  keyword: "pattern",
  type: "string",
  schemaType: "string",
  $data: !0,
  error: _$,
  code(e) {
    const { gen: t, data: r, $data: n, schema: s, schemaCode: o, it: a } = e, l = a.opts.unicodeRegExp ? "u" : "";
    if (n) {
      const { regExp: c } = a.opts.code, d = c.code === "new RegExp" ? (0, Mr._)`new RegExp` : (0, g$.useFunc)(t, c), u = t.let("valid");
      t.try(() => t.assign(u, (0, Mr._)`${d}(${o}, ${l}).test(${r})`), () => t.assign(u, !1)), e.fail$data((0, Mr._)`!${u}`);
    } else {
      const c = (0, y$.usePattern)(e, s);
      e.fail$data((0, Mr._)`!${c}.test(${r})`);
    }
  }
};
Oa.default = v$;
var Ia = {};
Object.defineProperty(Ia, "__esModule", { value: !0 });
const En = Q, w$ = {
  message({ keyword: e, schemaCode: t }) {
    const r = e === "maxProperties" ? "more" : "fewer";
    return (0, En.str)`must NOT have ${r} than ${t} properties`;
  },
  params: ({ schemaCode: e }) => (0, En._)`{limit: ${e}}`
}, E$ = {
  keyword: ["maxProperties", "minProperties"],
  type: "object",
  schemaType: "number",
  $data: !0,
  error: w$,
  code(e) {
    const { keyword: t, data: r, schemaCode: n } = e, s = t === "maxProperties" ? En.operators.GT : En.operators.LT;
    e.fail$data((0, En._)`Object.keys(${r}).length ${s} ${n}`);
  }
};
Ia.default = E$;
var ja = {};
Object.defineProperty(ja, "__esModule", { value: !0 });
const pn = ne, bn = Q, b$ = C, S$ = {
  message: ({ params: { missingProperty: e } }) => (0, bn.str)`must have required property '${e}'`,
  params: ({ params: { missingProperty: e } }) => (0, bn._)`{missingProperty: ${e}}`
}, P$ = {
  keyword: "required",
  type: "object",
  schemaType: "array",
  $data: !0,
  error: S$,
  code(e) {
    const { gen: t, schema: r, schemaCode: n, data: s, $data: o, it: a } = e, { opts: l } = a;
    if (!o && r.length === 0)
      return;
    const c = r.length >= l.loopRequired;
    if (a.allErrors ? d() : u(), l.strictRequired) {
      const y = e.parentSchema.properties, { definedProperties: w } = e.it;
      for (const _ of r)
        if ((y == null ? void 0 : y[_]) === void 0 && !w.has(_)) {
          const g = a.schemaEnv.baseId + a.errSchemaPath, p = `required property "${_}" is not defined at "${g}" (strictRequired)`;
          (0, b$.checkStrictMode)(a, p, a.opts.strictRequired);
        }
    }
    function d() {
      if (c || o)
        e.block$data(bn.nil, h);
      else
        for (const y of r)
          (0, pn.checkReportMissingProp)(e, y);
    }
    function u() {
      const y = t.let("missing");
      if (c || o) {
        const w = t.let("valid", !0);
        e.block$data(w, () => E(y, w)), e.ok(w);
      } else
        t.if((0, pn.checkMissingProp)(e, r, y)), (0, pn.reportMissingProp)(e, y), t.else();
    }
    function h() {
      t.forOf("prop", n, (y) => {
        e.setParams({ missingProperty: y }), t.if((0, pn.noPropertyInData)(t, s, y, l.ownProperties), () => e.error());
      });
    }
    function E(y, w) {
      e.setParams({ missingProperty: y }), t.forOf(y, n, () => {
        t.assign(w, (0, pn.propertyInData)(t, s, y, l.ownProperties)), t.if((0, bn.not)(w), () => {
          e.error(), t.break();
        });
      }, bn.nil);
    }
  }
};
ja.default = P$;
var Aa = {};
Object.defineProperty(Aa, "__esModule", { value: !0 });
const Sn = Q, N$ = {
  message({ keyword: e, schemaCode: t }) {
    const r = e === "maxItems" ? "more" : "fewer";
    return (0, Sn.str)`must NOT have ${r} than ${t} items`;
  },
  params: ({ schemaCode: e }) => (0, Sn._)`{limit: ${e}}`
}, T$ = {
  keyword: ["maxItems", "minItems"],
  type: "array",
  schemaType: "number",
  $data: !0,
  error: N$,
  code(e) {
    const { keyword: t, data: r, schemaCode: n } = e, s = t === "maxItems" ? Sn.operators.GT : Sn.operators.LT;
    e.fail$data((0, Sn._)`${r}.length ${s} ${n}`);
  }
};
Aa.default = T$;
var ka = {}, Vn = {};
Object.defineProperty(Vn, "__esModule", { value: !0 });
const td = Vs;
td.code = 'require("ajv/dist/runtime/equal").default';
Vn.default = td;
Object.defineProperty(ka, "__esModule", { value: !0 });
const uo = _e, be = Q, R$ = C, O$ = Vn, I$ = {
  message: ({ params: { i: e, j: t } }) => (0, be.str)`must NOT have duplicate items (items ## ${t} and ${e} are identical)`,
  params: ({ params: { i: e, j: t } }) => (0, be._)`{i: ${e}, j: ${t}}`
}, j$ = {
  keyword: "uniqueItems",
  type: "array",
  schemaType: "boolean",
  $data: !0,
  error: I$,
  code(e) {
    const { gen: t, data: r, $data: n, schema: s, parentSchema: o, schemaCode: a, it: l } = e;
    if (!n && !s)
      return;
    const c = t.let("valid"), d = o.items ? (0, uo.getSchemaTypes)(o.items) : [];
    e.block$data(c, u, (0, be._)`${a} === false`), e.ok(c);
    function u() {
      const w = t.let("i", (0, be._)`${r}.length`), _ = t.let("j");
      e.setParams({ i: w, j: _ }), t.assign(c, !0), t.if((0, be._)`${w} > 1`, () => (h() ? E : y)(w, _));
    }
    function h() {
      return d.length > 0 && !d.some((w) => w === "object" || w === "array");
    }
    function E(w, _) {
      const g = t.name("item"), p = (0, uo.checkDataTypes)(d, g, l.opts.strictNumbers, uo.DataType.Wrong), v = t.const("indices", (0, be._)`{}`);
      t.for((0, be._)`;${w}--;`, () => {
        t.let(g, (0, be._)`${r}[${w}]`), t.if(p, (0, be._)`continue`), d.length > 1 && t.if((0, be._)`typeof ${g} == "string"`, (0, be._)`${g} += "_"`), t.if((0, be._)`typeof ${v}[${g}] == "number"`, () => {
          t.assign(_, (0, be._)`${v}[${g}]`), e.error(), t.assign(c, !1).break();
        }).code((0, be._)`${v}[${g}] = ${w}`);
      });
    }
    function y(w, _) {
      const g = (0, R$.useFunc)(t, O$.default), p = t.name("outer");
      t.label(p).for((0, be._)`;${w}--;`, () => t.for((0, be._)`${_} = ${w}; ${_}--;`, () => t.if((0, be._)`${g}(${r}[${w}], ${r}[${_}])`, () => {
        e.error(), t.assign(c, !1).break(p);
      })));
    }
  }
};
ka.default = j$;
var Ca = {};
Object.defineProperty(Ca, "__esModule", { value: !0 });
const Fo = Q, A$ = C, k$ = Vn, C$ = {
  message: "must be equal to constant",
  params: ({ schemaCode: e }) => (0, Fo._)`{allowedValue: ${e}}`
}, D$ = {
  keyword: "const",
  $data: !0,
  error: C$,
  code(e) {
    const { gen: t, data: r, $data: n, schemaCode: s, schema: o } = e;
    n || o && typeof o == "object" ? e.fail$data((0, Fo._)`!${(0, A$.useFunc)(t, k$.default)}(${r}, ${s})`) : e.fail((0, Fo._)`${o} !== ${r}`);
  }
};
Ca.default = D$;
var Da = {};
Object.defineProperty(Da, "__esModule", { value: !0 });
const gn = Q, M$ = C, L$ = Vn, V$ = {
  message: "must be equal to one of the allowed values",
  params: ({ schemaCode: e }) => (0, gn._)`{allowedValues: ${e}}`
}, F$ = {
  keyword: "enum",
  schemaType: "array",
  $data: !0,
  error: V$,
  code(e) {
    const { gen: t, data: r, $data: n, schema: s, schemaCode: o, it: a } = e;
    if (!n && s.length === 0)
      throw new Error("enum must have non-empty array");
    const l = s.length >= a.opts.loopEnum;
    let c;
    const d = () => c ?? (c = (0, M$.useFunc)(t, L$.default));
    let u;
    if (l || n)
      u = t.let("valid"), e.block$data(u, h);
    else {
      if (!Array.isArray(s))
        throw new Error("ajv implementation error");
      const y = t.const("vSchema", o);
      u = (0, gn.or)(...s.map((w, _) => E(y, _)));
    }
    e.pass(u);
    function h() {
      t.assign(u, !1), t.forOf("v", o, (y) => t.if((0, gn._)`${d()}(${r}, ${y})`, () => t.assign(u, !0).break()));
    }
    function E(y, w) {
      const _ = s[w];
      return typeof _ == "object" && _ !== null ? (0, gn._)`${d()}(${r}, ${y}[${w}])` : (0, gn._)`${r} === ${_}`;
    }
  }
};
Da.default = F$;
Object.defineProperty(Sa, "__esModule", { value: !0 });
const z$ = Pa, U$ = Na, q$ = Ta, K$ = Oa, G$ = Ia, H$ = ja, B$ = Aa, W$ = ka, J$ = Ca, X$ = Da, Y$ = [
  // number
  z$.default,
  U$.default,
  // string
  q$.default,
  K$.default,
  // object
  G$.default,
  H$.default,
  // array
  B$.default,
  W$.default,
  // any
  { keyword: "type", schemaType: ["string", "array"] },
  { keyword: "nullable", schemaType: "boolean" },
  J$.default,
  X$.default
];
Sa.default = Y$;
var Ma = {}, tn = {};
Object.defineProperty(tn, "__esModule", { value: !0 });
tn.validateAdditionalItems = void 0;
const ur = Q, zo = C, Z$ = {
  message: ({ params: { len: e } }) => (0, ur.str)`must NOT have more than ${e} items`,
  params: ({ params: { len: e } }) => (0, ur._)`{limit: ${e}}`
}, Q$ = {
  keyword: "additionalItems",
  type: "array",
  schemaType: ["boolean", "object"],
  before: "uniqueItems",
  error: Z$,
  code(e) {
    const { parentSchema: t, it: r } = e, { items: n } = t;
    if (!Array.isArray(n)) {
      (0, zo.checkStrictMode)(r, '"additionalItems" is ignored when "items" is not an array of schemas');
      return;
    }
    rd(e, n);
  }
};
function rd(e, t) {
  const { gen: r, schema: n, data: s, keyword: o, it: a } = e;
  a.items = !0;
  const l = r.const("len", (0, ur._)`${s}.length`);
  if (n === !1)
    e.setParams({ len: t.length }), e.pass((0, ur._)`${l} <= ${t.length}`);
  else if (typeof n == "object" && !(0, zo.alwaysValidSchema)(a, n)) {
    const d = r.var("valid", (0, ur._)`${l} <= ${t.length}`);
    r.if((0, ur.not)(d), () => c(d)), e.ok(d);
  }
  function c(d) {
    r.forRange("i", t.length, l, (u) => {
      e.subschema({ keyword: o, dataProp: u, dataPropType: zo.Type.Num }, d), a.allErrors || r.if((0, ur.not)(d), () => r.break());
    });
  }
}
tn.validateAdditionalItems = rd;
tn.default = Q$;
var La = {}, rn = {};
Object.defineProperty(rn, "__esModule", { value: !0 });
rn.validateTuple = void 0;
const jc = Q, hs = C, x$ = ne, ey = {
  keyword: "items",
  type: "array",
  schemaType: ["object", "array", "boolean"],
  before: "uniqueItems",
  code(e) {
    const { schema: t, it: r } = e;
    if (Array.isArray(t))
      return nd(e, "additionalItems", t);
    r.items = !0, !(0, hs.alwaysValidSchema)(r, t) && e.ok((0, x$.validateArray)(e));
  }
};
function nd(e, t, r = e.schema) {
  const { gen: n, parentSchema: s, data: o, keyword: a, it: l } = e;
  u(s), l.opts.unevaluated && r.length && l.items !== !0 && (l.items = hs.mergeEvaluated.items(n, r.length, l.items));
  const c = n.name("valid"), d = n.const("len", (0, jc._)`${o}.length`);
  r.forEach((h, E) => {
    (0, hs.alwaysValidSchema)(l, h) || (n.if((0, jc._)`${d} > ${E}`, () => e.subschema({
      keyword: a,
      schemaProp: E,
      dataProp: E
    }, c)), e.ok(c));
  });
  function u(h) {
    const { opts: E, errSchemaPath: y } = l, w = r.length, _ = w === h.minItems && (w === h.maxItems || h[t] === !1);
    if (E.strictTuples && !_) {
      const g = `"${a}" is ${w}-tuple, but minItems or maxItems/${t} are not specified or different at path "${y}"`;
      (0, hs.checkStrictMode)(l, g, E.strictTuples);
    }
  }
}
rn.validateTuple = nd;
rn.default = ey;
Object.defineProperty(La, "__esModule", { value: !0 });
const ty = rn, ry = {
  keyword: "prefixItems",
  type: "array",
  schemaType: ["array"],
  before: "uniqueItems",
  code: (e) => (0, ty.validateTuple)(e, "items")
};
La.default = ry;
var Va = {};
Object.defineProperty(Va, "__esModule", { value: !0 });
const Ac = Q, ny = C, sy = ne, oy = tn, ay = {
  message: ({ params: { len: e } }) => (0, Ac.str)`must NOT have more than ${e} items`,
  params: ({ params: { len: e } }) => (0, Ac._)`{limit: ${e}}`
}, iy = {
  keyword: "items",
  type: "array",
  schemaType: ["object", "boolean"],
  before: "uniqueItems",
  error: ay,
  code(e) {
    const { schema: t, parentSchema: r, it: n } = e, { prefixItems: s } = r;
    n.items = !0, !(0, ny.alwaysValidSchema)(n, t) && (s ? (0, oy.validateAdditionalItems)(e, s) : e.ok((0, sy.validateArray)(e)));
  }
};
Va.default = iy;
var Fa = {};
Object.defineProperty(Fa, "__esModule", { value: !0 });
const Be = Q, Wn = C, cy = {
  message: ({ params: { min: e, max: t } }) => t === void 0 ? (0, Be.str)`must contain at least ${e} valid item(s)` : (0, Be.str)`must contain at least ${e} and no more than ${t} valid item(s)`,
  params: ({ params: { min: e, max: t } }) => t === void 0 ? (0, Be._)`{minContains: ${e}}` : (0, Be._)`{minContains: ${e}, maxContains: ${t}}`
}, ly = {
  keyword: "contains",
  type: "array",
  schemaType: ["object", "boolean"],
  before: "uniqueItems",
  trackErrors: !0,
  error: cy,
  code(e) {
    const { gen: t, schema: r, parentSchema: n, data: s, it: o } = e;
    let a, l;
    const { minContains: c, maxContains: d } = n;
    o.opts.next ? (a = c === void 0 ? 1 : c, l = d) : a = 1;
    const u = t.const("len", (0, Be._)`${s}.length`);
    if (e.setParams({ min: a, max: l }), l === void 0 && a === 0) {
      (0, Wn.checkStrictMode)(o, '"minContains" == 0 without "maxContains": "contains" keyword ignored');
      return;
    }
    if (l !== void 0 && a > l) {
      (0, Wn.checkStrictMode)(o, '"minContains" > "maxContains" is always invalid'), e.fail();
      return;
    }
    if ((0, Wn.alwaysValidSchema)(o, r)) {
      let _ = (0, Be._)`${u} >= ${a}`;
      l !== void 0 && (_ = (0, Be._)`${_} && ${u} <= ${l}`), e.pass(_);
      return;
    }
    o.items = !0;
    const h = t.name("valid");
    l === void 0 && a === 1 ? y(h, () => t.if(h, () => t.break())) : a === 0 ? (t.let(h, !0), l !== void 0 && t.if((0, Be._)`${s}.length > 0`, E)) : (t.let(h, !1), E()), e.result(h, () => e.reset());
    function E() {
      const _ = t.name("_valid"), g = t.let("count", 0);
      y(_, () => t.if(_, () => w(g)));
    }
    function y(_, g) {
      t.forRange("i", 0, u, (p) => {
        e.subschema({
          keyword: "contains",
          dataProp: p,
          dataPropType: Wn.Type.Num,
          compositeRule: !0
        }, _), g();
      });
    }
    function w(_) {
      t.code((0, Be._)`${_}++`), l === void 0 ? t.if((0, Be._)`${_} >= ${a}`, () => t.assign(h, !0).break()) : (t.if((0, Be._)`${_} > ${l}`, () => t.assign(h, !1).break()), a === 1 ? t.assign(h, !0) : t.if((0, Be._)`${_} >= ${a}`, () => t.assign(h, !0)));
    }
  }
};
Fa.default = ly;
var qs = {};
(function(e) {
  Object.defineProperty(e, "__esModule", { value: !0 }), e.validateSchemaDeps = e.validatePropertyDeps = e.error = void 0;
  const t = Q, r = C, n = ne;
  e.error = {
    message: ({ params: { property: c, depsCount: d, deps: u } }) => {
      const h = d === 1 ? "property" : "properties";
      return (0, t.str)`must have ${h} ${u} when property ${c} is present`;
    },
    params: ({ params: { property: c, depsCount: d, deps: u, missingProperty: h } }) => (0, t._)`{property: ${c},
    missingProperty: ${h},
    depsCount: ${d},
    deps: ${u}}`
    // TODO change to reference
  };
  const s = {
    keyword: "dependencies",
    type: "object",
    schemaType: "object",
    error: e.error,
    code(c) {
      const [d, u] = o(c);
      a(c, d), l(c, u);
    }
  };
  function o({ schema: c }) {
    const d = {}, u = {};
    for (const h in c) {
      if (h === "__proto__")
        continue;
      const E = Array.isArray(c[h]) ? d : u;
      E[h] = c[h];
    }
    return [d, u];
  }
  function a(c, d = c.schema) {
    const { gen: u, data: h, it: E } = c;
    if (Object.keys(d).length === 0)
      return;
    const y = u.let("missing");
    for (const w in d) {
      const _ = d[w];
      if (_.length === 0)
        continue;
      const g = (0, n.propertyInData)(u, h, w, E.opts.ownProperties);
      c.setParams({
        property: w,
        depsCount: _.length,
        deps: _.join(", ")
      }), E.allErrors ? u.if(g, () => {
        for (const p of _)
          (0, n.checkReportMissingProp)(c, p);
      }) : (u.if((0, t._)`${g} && (${(0, n.checkMissingProp)(c, _, y)})`), (0, n.reportMissingProp)(c, y), u.else());
    }
  }
  e.validatePropertyDeps = a;
  function l(c, d = c.schema) {
    const { gen: u, data: h, keyword: E, it: y } = c, w = u.name("valid");
    for (const _ in d)
      (0, r.alwaysValidSchema)(y, d[_]) || (u.if(
        (0, n.propertyInData)(u, h, _, y.opts.ownProperties),
        () => {
          const g = c.subschema({ keyword: E, schemaProp: _ }, w);
          c.mergeValidEvaluated(g, w);
        },
        () => u.var(w, !0)
        // TODO var
      ), c.ok(w));
  }
  e.validateSchemaDeps = l, e.default = s;
})(qs);
var za = {};
Object.defineProperty(za, "__esModule", { value: !0 });
const sd = Q, uy = C, dy = {
  message: "property name must be valid",
  params: ({ params: e }) => (0, sd._)`{propertyName: ${e.propertyName}}`
}, fy = {
  keyword: "propertyNames",
  type: "object",
  schemaType: ["object", "boolean"],
  error: dy,
  code(e) {
    const { gen: t, schema: r, data: n, it: s } = e;
    if ((0, uy.alwaysValidSchema)(s, r))
      return;
    const o = t.name("valid");
    t.forIn("key", n, (a) => {
      e.setParams({ propertyName: a }), e.subschema({
        keyword: "propertyNames",
        data: a,
        dataTypes: ["string"],
        propertyName: a,
        compositeRule: !0
      }, o), t.if((0, sd.not)(o), () => {
        e.error(!0), s.allErrors || t.break();
      });
    }), e.ok(o);
  }
};
za.default = fy;
var Ks = {};
Object.defineProperty(Ks, "__esModule", { value: !0 });
const Jn = ne, Qe = Q, hy = Ge, Xn = C, py = {
  message: "must NOT have additional properties",
  params: ({ params: e }) => (0, Qe._)`{additionalProperty: ${e.additionalProperty}}`
}, my = {
  keyword: "additionalProperties",
  type: ["object"],
  schemaType: ["boolean", "object"],
  allowUndefined: !0,
  trackErrors: !0,
  error: py,
  code(e) {
    const { gen: t, schema: r, parentSchema: n, data: s, errsCount: o, it: a } = e;
    if (!o)
      throw new Error("ajv implementation error");
    const { allErrors: l, opts: c } = a;
    if (a.props = !0, c.removeAdditional !== "all" && (0, Xn.alwaysValidSchema)(a, r))
      return;
    const d = (0, Jn.allSchemaProperties)(n.properties), u = (0, Jn.allSchemaProperties)(n.patternProperties);
    h(), e.ok((0, Qe._)`${o} === ${hy.default.errors}`);
    function h() {
      t.forIn("key", s, (g) => {
        !d.length && !u.length ? w(g) : t.if(E(g), () => w(g));
      });
    }
    function E(g) {
      let p;
      if (d.length > 8) {
        const v = (0, Xn.schemaRefOrVal)(a, n.properties, "properties");
        p = (0, Jn.isOwnProperty)(t, v, g);
      } else d.length ? p = (0, Qe.or)(...d.map((v) => (0, Qe._)`${g} === ${v}`)) : p = Qe.nil;
      return u.length && (p = (0, Qe.or)(p, ...u.map((v) => (0, Qe._)`${(0, Jn.usePattern)(e, v)}.test(${g})`))), (0, Qe.not)(p);
    }
    function y(g) {
      t.code((0, Qe._)`delete ${s}[${g}]`);
    }
    function w(g) {
      if (c.removeAdditional === "all" || c.removeAdditional && r === !1) {
        y(g);
        return;
      }
      if (r === !1) {
        e.setParams({ additionalProperty: g }), e.error(), l || t.break();
        return;
      }
      if (typeof r == "object" && !(0, Xn.alwaysValidSchema)(a, r)) {
        const p = t.name("valid");
        c.removeAdditional === "failing" ? (_(g, p, !1), t.if((0, Qe.not)(p), () => {
          e.reset(), y(g);
        })) : (_(g, p), l || t.if((0, Qe.not)(p), () => t.break()));
      }
    }
    function _(g, p, v) {
      const P = {
        keyword: "additionalProperties",
        dataProp: g,
        dataPropType: Xn.Type.Str
      };
      v === !1 && Object.assign(P, {
        compositeRule: !0,
        createErrors: !1,
        allErrors: !1
      }), e.subschema(P, p);
    }
  }
};
Ks.default = my;
var Ua = {};
Object.defineProperty(Ua, "__esModule", { value: !0 });
const $y = st, kc = ne, fo = C, Cc = Ks, yy = {
  keyword: "properties",
  type: "object",
  schemaType: "object",
  code(e) {
    const { gen: t, schema: r, parentSchema: n, data: s, it: o } = e;
    o.opts.removeAdditional === "all" && n.additionalProperties === void 0 && Cc.default.code(new $y.KeywordCxt(o, Cc.default, "additionalProperties"));
    const a = (0, kc.allSchemaProperties)(r);
    for (const h of a)
      o.definedProperties.add(h);
    o.opts.unevaluated && a.length && o.props !== !0 && (o.props = fo.mergeEvaluated.props(t, (0, fo.toHash)(a), o.props));
    const l = a.filter((h) => !(0, fo.alwaysValidSchema)(o, r[h]));
    if (l.length === 0)
      return;
    const c = t.name("valid");
    for (const h of l)
      d(h) ? u(h) : (t.if((0, kc.propertyInData)(t, s, h, o.opts.ownProperties)), u(h), o.allErrors || t.else().var(c, !0), t.endIf()), e.it.definedProperties.add(h), e.ok(c);
    function d(h) {
      return o.opts.useDefaults && !o.compositeRule && r[h].default !== void 0;
    }
    function u(h) {
      e.subschema({
        keyword: "properties",
        schemaProp: h,
        dataProp: h
      }, c);
    }
  }
};
Ua.default = yy;
var qa = {};
Object.defineProperty(qa, "__esModule", { value: !0 });
const Dc = ne, Yn = Q, Mc = C, Lc = C, gy = {
  keyword: "patternProperties",
  type: "object",
  schemaType: "object",
  code(e) {
    const { gen: t, schema: r, data: n, parentSchema: s, it: o } = e, { opts: a } = o, l = (0, Dc.allSchemaProperties)(r), c = l.filter((_) => (0, Mc.alwaysValidSchema)(o, r[_]));
    if (l.length === 0 || c.length === l.length && (!o.opts.unevaluated || o.props === !0))
      return;
    const d = a.strictSchema && !a.allowMatchingProperties && s.properties, u = t.name("valid");
    o.props !== !0 && !(o.props instanceof Yn.Name) && (o.props = (0, Lc.evaluatedPropsToName)(t, o.props));
    const { props: h } = o;
    E();
    function E() {
      for (const _ of l)
        d && y(_), o.allErrors ? w(_) : (t.var(u, !0), w(_), t.if(u));
    }
    function y(_) {
      for (const g in d)
        new RegExp(_).test(g) && (0, Mc.checkStrictMode)(o, `property ${g} matches pattern ${_} (use allowMatchingProperties)`);
    }
    function w(_) {
      t.forIn("key", n, (g) => {
        t.if((0, Yn._)`${(0, Dc.usePattern)(e, _)}.test(${g})`, () => {
          const p = c.includes(_);
          p || e.subschema({
            keyword: "patternProperties",
            schemaProp: _,
            dataProp: g,
            dataPropType: Lc.Type.Str
          }, u), o.opts.unevaluated && h !== !0 ? t.assign((0, Yn._)`${h}[${g}]`, !0) : !p && !o.allErrors && t.if((0, Yn.not)(u), () => t.break());
        });
      });
    }
  }
};
qa.default = gy;
var Ka = {};
Object.defineProperty(Ka, "__esModule", { value: !0 });
const _y = C, vy = {
  keyword: "not",
  schemaType: ["object", "boolean"],
  trackErrors: !0,
  code(e) {
    const { gen: t, schema: r, it: n } = e;
    if ((0, _y.alwaysValidSchema)(n, r)) {
      e.fail();
      return;
    }
    const s = t.name("valid");
    e.subschema({
      keyword: "not",
      compositeRule: !0,
      createErrors: !1,
      allErrors: !1
    }, s), e.failResult(s, () => e.reset(), () => e.error());
  },
  error: { message: "must NOT be valid" }
};
Ka.default = vy;
var Ga = {};
Object.defineProperty(Ga, "__esModule", { value: !0 });
const wy = ne, Ey = {
  keyword: "anyOf",
  schemaType: "array",
  trackErrors: !0,
  code: wy.validateUnion,
  error: { message: "must match a schema in anyOf" }
};
Ga.default = Ey;
var Ha = {};
Object.defineProperty(Ha, "__esModule", { value: !0 });
const ps = Q, by = C, Sy = {
  message: "must match exactly one schema in oneOf",
  params: ({ params: e }) => (0, ps._)`{passingSchemas: ${e.passing}}`
}, Py = {
  keyword: "oneOf",
  schemaType: "array",
  trackErrors: !0,
  error: Sy,
  code(e) {
    const { gen: t, schema: r, parentSchema: n, it: s } = e;
    if (!Array.isArray(r))
      throw new Error("ajv implementation error");
    if (s.opts.discriminator && n.discriminator)
      return;
    const o = r, a = t.let("valid", !1), l = t.let("passing", null), c = t.name("_valid");
    e.setParams({ passing: l }), t.block(d), e.result(a, () => e.reset(), () => e.error(!0));
    function d() {
      o.forEach((u, h) => {
        let E;
        (0, by.alwaysValidSchema)(s, u) ? t.var(c, !0) : E = e.subschema({
          keyword: "oneOf",
          schemaProp: h,
          compositeRule: !0
        }, c), h > 0 && t.if((0, ps._)`${c} && ${a}`).assign(a, !1).assign(l, (0, ps._)`[${l}, ${h}]`).else(), t.if(c, () => {
          t.assign(a, !0), t.assign(l, h), E && e.mergeEvaluated(E, ps.Name);
        });
      });
    }
  }
};
Ha.default = Py;
var Ba = {};
Object.defineProperty(Ba, "__esModule", { value: !0 });
const Ny = C, Ty = {
  keyword: "allOf",
  schemaType: "array",
  code(e) {
    const { gen: t, schema: r, it: n } = e;
    if (!Array.isArray(r))
      throw new Error("ajv implementation error");
    const s = t.name("valid");
    r.forEach((o, a) => {
      if ((0, Ny.alwaysValidSchema)(n, o))
        return;
      const l = e.subschema({ keyword: "allOf", schemaProp: a }, s);
      e.ok(s), e.mergeEvaluated(l);
    });
  }
};
Ba.default = Ty;
var Wa = {};
Object.defineProperty(Wa, "__esModule", { value: !0 });
const Ns = Q, od = C, Ry = {
  message: ({ params: e }) => (0, Ns.str)`must match "${e.ifClause}" schema`,
  params: ({ params: e }) => (0, Ns._)`{failingKeyword: ${e.ifClause}}`
}, Oy = {
  keyword: "if",
  schemaType: ["object", "boolean"],
  trackErrors: !0,
  error: Ry,
  code(e) {
    const { gen: t, parentSchema: r, it: n } = e;
    r.then === void 0 && r.else === void 0 && (0, od.checkStrictMode)(n, '"if" without "then" and "else" is ignored');
    const s = Vc(n, "then"), o = Vc(n, "else");
    if (!s && !o)
      return;
    const a = t.let("valid", !0), l = t.name("_valid");
    if (c(), e.reset(), s && o) {
      const u = t.let("ifClause");
      e.setParams({ ifClause: u }), t.if(l, d("then", u), d("else", u));
    } else s ? t.if(l, d("then")) : t.if((0, Ns.not)(l), d("else"));
    e.pass(a, () => e.error(!0));
    function c() {
      const u = e.subschema({
        keyword: "if",
        compositeRule: !0,
        createErrors: !1,
        allErrors: !1
      }, l);
      e.mergeEvaluated(u);
    }
    function d(u, h) {
      return () => {
        const E = e.subschema({ keyword: u }, l);
        t.assign(a, l), e.mergeValidEvaluated(E, a), h ? t.assign(h, (0, Ns._)`${u}`) : e.setParams({ ifClause: u });
      };
    }
  }
};
function Vc(e, t) {
  const r = e.schema[t];
  return r !== void 0 && !(0, od.alwaysValidSchema)(e, r);
}
Wa.default = Oy;
var Ja = {};
Object.defineProperty(Ja, "__esModule", { value: !0 });
const Iy = C, jy = {
  keyword: ["then", "else"],
  schemaType: ["object", "boolean"],
  code({ keyword: e, parentSchema: t, it: r }) {
    t.if === void 0 && (0, Iy.checkStrictMode)(r, `"${e}" without "if" is ignored`);
  }
};
Ja.default = jy;
Object.defineProperty(Ma, "__esModule", { value: !0 });
const Ay = tn, ky = La, Cy = rn, Dy = Va, My = Fa, Ly = qs, Vy = za, Fy = Ks, zy = Ua, Uy = qa, qy = Ka, Ky = Ga, Gy = Ha, Hy = Ba, By = Wa, Wy = Ja;
function Jy(e = !1) {
  const t = [
    // any
    qy.default,
    Ky.default,
    Gy.default,
    Hy.default,
    By.default,
    Wy.default,
    // object
    Vy.default,
    Fy.default,
    Ly.default,
    zy.default,
    Uy.default
  ];
  return e ? t.push(ky.default, Dy.default) : t.push(Ay.default, Cy.default), t.push(My.default), t;
}
Ma.default = Jy;
var Xa = {}, nn = {};
Object.defineProperty(nn, "__esModule", { value: !0 });
nn.dynamicAnchor = void 0;
const ho = Q, Xy = Ge, Fc = Me, Yy = Tt, Zy = {
  keyword: "$dynamicAnchor",
  schemaType: "string",
  code: (e) => ad(e, e.schema)
};
function ad(e, t) {
  const { gen: r, it: n } = e;
  n.schemaEnv.root.dynamicAnchors[t] = !0;
  const s = (0, ho._)`${Xy.default.dynamicAnchors}${(0, ho.getProperty)(t)}`, o = n.errSchemaPath === "#" ? n.validateName : Qy(e);
  r.if((0, ho._)`!${s}`, () => r.assign(s, o));
}
nn.dynamicAnchor = ad;
function Qy(e) {
  const { schemaEnv: t, schema: r, self: n } = e.it, { root: s, baseId: o, localRefs: a, meta: l } = t.root, { schemaId: c } = n.opts, d = new Fc.SchemaEnv({ schema: r, schemaId: c, root: s, baseId: o, localRefs: a, meta: l });
  return Fc.compileSchema.call(n, d), (0, Yy.getValidate)(e, d);
}
nn.default = Zy;
var sn = {};
Object.defineProperty(sn, "__esModule", { value: !0 });
sn.dynamicRef = void 0;
const zc = Q, xy = Ge, Uc = Tt, eg = {
  keyword: "$dynamicRef",
  schemaType: "string",
  code: (e) => id(e, e.schema)
};
function id(e, t) {
  const { gen: r, keyword: n, it: s } = e;
  if (t[0] !== "#")
    throw new Error(`"${n}" only supports hash fragment reference`);
  const o = t.slice(1);
  if (s.allErrors)
    a();
  else {
    const c = r.let("valid", !1);
    a(c), e.ok(c);
  }
  function a(c) {
    if (s.schemaEnv.root.dynamicAnchors[o]) {
      const d = r.let("_v", (0, zc._)`${xy.default.dynamicAnchors}${(0, zc.getProperty)(o)}`);
      r.if(d, l(d, c), l(s.validateName, c));
    } else
      l(s.validateName, c)();
  }
  function l(c, d) {
    return d ? () => r.block(() => {
      (0, Uc.callRef)(e, c), r.let(d, !0);
    }) : () => (0, Uc.callRef)(e, c);
  }
}
sn.dynamicRef = id;
sn.default = eg;
var Ya = {};
Object.defineProperty(Ya, "__esModule", { value: !0 });
const tg = nn, rg = C, ng = {
  keyword: "$recursiveAnchor",
  schemaType: "boolean",
  code(e) {
    e.schema ? (0, tg.dynamicAnchor)(e, "") : (0, rg.checkStrictMode)(e.it, "$recursiveAnchor: false is ignored");
  }
};
Ya.default = ng;
var Za = {};
Object.defineProperty(Za, "__esModule", { value: !0 });
const sg = sn, og = {
  keyword: "$recursiveRef",
  schemaType: "string",
  code: (e) => (0, sg.dynamicRef)(e, e.schema)
};
Za.default = og;
Object.defineProperty(Xa, "__esModule", { value: !0 });
const ag = nn, ig = sn, cg = Ya, lg = Za, ug = [ag.default, ig.default, cg.default, lg.default];
Xa.default = ug;
var Qa = {}, xa = {};
Object.defineProperty(xa, "__esModule", { value: !0 });
const qc = qs, dg = {
  keyword: "dependentRequired",
  type: "object",
  schemaType: "object",
  error: qc.error,
  code: (e) => (0, qc.validatePropertyDeps)(e)
};
xa.default = dg;
var ei = {};
Object.defineProperty(ei, "__esModule", { value: !0 });
const fg = qs, hg = {
  keyword: "dependentSchemas",
  type: "object",
  schemaType: "object",
  code: (e) => (0, fg.validateSchemaDeps)(e)
};
ei.default = hg;
var ti = {};
Object.defineProperty(ti, "__esModule", { value: !0 });
const pg = C, mg = {
  keyword: ["maxContains", "minContains"],
  type: "array",
  schemaType: "number",
  code({ keyword: e, parentSchema: t, it: r }) {
    t.contains === void 0 && (0, pg.checkStrictMode)(r, `"${e}" without "contains" is ignored`);
  }
};
ti.default = mg;
Object.defineProperty(Qa, "__esModule", { value: !0 });
const $g = xa, yg = ei, gg = ti, _g = [$g.default, yg.default, gg.default];
Qa.default = _g;
var ri = {}, ni = {};
Object.defineProperty(ni, "__esModule", { value: !0 });
const Dt = Q, Kc = C, vg = Ge, wg = {
  message: "must NOT have unevaluated properties",
  params: ({ params: e }) => (0, Dt._)`{unevaluatedProperty: ${e.unevaluatedProperty}}`
}, Eg = {
  keyword: "unevaluatedProperties",
  type: "object",
  schemaType: ["boolean", "object"],
  trackErrors: !0,
  error: wg,
  code(e) {
    const { gen: t, schema: r, data: n, errsCount: s, it: o } = e;
    if (!s)
      throw new Error("ajv implementation error");
    const { allErrors: a, props: l } = o;
    l instanceof Dt.Name ? t.if((0, Dt._)`${l} !== true`, () => t.forIn("key", n, (h) => t.if(d(l, h), () => c(h)))) : l !== !0 && t.forIn("key", n, (h) => l === void 0 ? c(h) : t.if(u(l, h), () => c(h))), o.props = !0, e.ok((0, Dt._)`${s} === ${vg.default.errors}`);
    function c(h) {
      if (r === !1) {
        e.setParams({ unevaluatedProperty: h }), e.error(), a || t.break();
        return;
      }
      if (!(0, Kc.alwaysValidSchema)(o, r)) {
        const E = t.name("valid");
        e.subschema({
          keyword: "unevaluatedProperties",
          dataProp: h,
          dataPropType: Kc.Type.Str
        }, E), a || t.if((0, Dt.not)(E), () => t.break());
      }
    }
    function d(h, E) {
      return (0, Dt._)`!${h} || !${h}[${E}]`;
    }
    function u(h, E) {
      const y = [];
      for (const w in h)
        h[w] === !0 && y.push((0, Dt._)`${E} !== ${w}`);
      return (0, Dt.and)(...y);
    }
  }
};
ni.default = Eg;
var si = {};
Object.defineProperty(si, "__esModule", { value: !0 });
const dr = Q, Gc = C, bg = {
  message: ({ params: { len: e } }) => (0, dr.str)`must NOT have more than ${e} items`,
  params: ({ params: { len: e } }) => (0, dr._)`{limit: ${e}}`
}, Sg = {
  keyword: "unevaluatedItems",
  type: "array",
  schemaType: ["boolean", "object"],
  error: bg,
  code(e) {
    const { gen: t, schema: r, data: n, it: s } = e, o = s.items || 0;
    if (o === !0)
      return;
    const a = t.const("len", (0, dr._)`${n}.length`);
    if (r === !1)
      e.setParams({ len: o }), e.fail((0, dr._)`${a} > ${o}`);
    else if (typeof r == "object" && !(0, Gc.alwaysValidSchema)(s, r)) {
      const c = t.var("valid", (0, dr._)`${a} <= ${o}`);
      t.if((0, dr.not)(c), () => l(c, o)), e.ok(c);
    }
    s.items = !0;
    function l(c, d) {
      t.forRange("i", d, a, (u) => {
        e.subschema({ keyword: "unevaluatedItems", dataProp: u, dataPropType: Gc.Type.Num }, c), s.allErrors || t.if((0, dr.not)(c), () => t.break());
      });
    }
  }
};
si.default = Sg;
Object.defineProperty(ri, "__esModule", { value: !0 });
const Pg = ni, Ng = si, Tg = [Pg.default, Ng.default];
ri.default = Tg;
var oi = {}, ai = {};
Object.defineProperty(ai, "__esModule", { value: !0 });
const $e = Q, Rg = {
  message: ({ schemaCode: e }) => (0, $e.str)`must match format "${e}"`,
  params: ({ schemaCode: e }) => (0, $e._)`{format: ${e}}`
}, Og = {
  keyword: "format",
  type: ["number", "string"],
  schemaType: "string",
  $data: !0,
  error: Rg,
  code(e, t) {
    const { gen: r, data: n, $data: s, schema: o, schemaCode: a, it: l } = e, { opts: c, errSchemaPath: d, schemaEnv: u, self: h } = l;
    if (!c.validateFormats)
      return;
    s ? E() : y();
    function E() {
      const w = r.scopeValue("formats", {
        ref: h.formats,
        code: c.code.formats
      }), _ = r.const("fDef", (0, $e._)`${w}[${a}]`), g = r.let("fType"), p = r.let("format");
      r.if((0, $e._)`typeof ${_} == "object" && !(${_} instanceof RegExp)`, () => r.assign(g, (0, $e._)`${_}.type || "string"`).assign(p, (0, $e._)`${_}.validate`), () => r.assign(g, (0, $e._)`"string"`).assign(p, _)), e.fail$data((0, $e.or)(v(), P()));
      function v() {
        return c.strictSchema === !1 ? $e.nil : (0, $e._)`${a} && !${p}`;
      }
      function P() {
        const T = u.$async ? (0, $e._)`(${_}.async ? await ${p}(${n}) : ${p}(${n}))` : (0, $e._)`${p}(${n})`, R = (0, $e._)`(typeof ${p} == "function" ? ${T} : ${p}.test(${n}))`;
        return (0, $e._)`${p} && ${p} !== true && ${g} === ${t} && !${R}`;
      }
    }
    function y() {
      const w = h.formats[o];
      if (!w) {
        v();
        return;
      }
      if (w === !0)
        return;
      const [_, g, p] = P(w);
      _ === t && e.pass(T());
      function v() {
        if (c.strictSchema === !1) {
          h.logger.warn(R());
          return;
        }
        throw new Error(R());
        function R() {
          return `unknown format "${o}" ignored in schema at path "${d}"`;
        }
      }
      function P(R) {
        const V = R instanceof RegExp ? (0, $e.regexpCode)(R) : c.code.formats ? (0, $e._)`${c.code.formats}${(0, $e.getProperty)(o)}` : void 0, J = r.scopeValue("formats", { key: o, ref: R, code: V });
        return typeof R == "object" && !(R instanceof RegExp) ? [R.type || "string", R.validate, (0, $e._)`${J}.validate`] : ["string", R, J];
      }
      function T() {
        if (typeof w == "object" && !(w instanceof RegExp) && w.async) {
          if (!u.$async)
            throw new Error("async format in sync schema");
          return (0, $e._)`await ${p}(${n})`;
        }
        return typeof g == "function" ? (0, $e._)`${p}(${n})` : (0, $e._)`${p}.test(${n})`;
      }
    }
  }
};
ai.default = Og;
Object.defineProperty(oi, "__esModule", { value: !0 });
const Ig = ai, jg = [Ig.default];
oi.default = jg;
var Xr = {};
Object.defineProperty(Xr, "__esModule", { value: !0 });
Xr.contentVocabulary = Xr.metadataVocabulary = void 0;
Xr.metadataVocabulary = [
  "title",
  "description",
  "default",
  "deprecated",
  "readOnly",
  "writeOnly",
  "examples"
];
Xr.contentVocabulary = [
  "contentMediaType",
  "contentEncoding",
  "contentSchema"
];
Object.defineProperty(wa, "__esModule", { value: !0 });
const Ag = Ea, kg = Sa, Cg = Ma, Dg = Xa, Mg = Qa, Lg = ri, Vg = oi, Hc = Xr, Fg = [
  Dg.default,
  Ag.default,
  kg.default,
  (0, Cg.default)(!0),
  Vg.default,
  Hc.metadataVocabulary,
  Hc.contentVocabulary,
  Mg.default,
  Lg.default
];
wa.default = Fg;
var ii = {}, Gs = {};
Object.defineProperty(Gs, "__esModule", { value: !0 });
Gs.DiscrError = void 0;
var Bc;
(function(e) {
  e.Tag = "tag", e.Mapping = "mapping";
})(Bc || (Gs.DiscrError = Bc = {}));
Object.defineProperty(ii, "__esModule", { value: !0 });
const Ar = Q, Uo = Gs, Wc = Me, zg = en, Ug = C, qg = {
  message: ({ params: { discrError: e, tagName: t } }) => e === Uo.DiscrError.Tag ? `tag "${t}" must be string` : `value of tag "${t}" must be in oneOf`,
  params: ({ params: { discrError: e, tag: t, tagName: r } }) => (0, Ar._)`{error: ${e}, tag: ${r}, tagValue: ${t}}`
}, Kg = {
  keyword: "discriminator",
  type: "object",
  schemaType: "object",
  error: qg,
  code(e) {
    const { gen: t, data: r, schema: n, parentSchema: s, it: o } = e, { oneOf: a } = s;
    if (!o.opts.discriminator)
      throw new Error("discriminator: requires discriminator option");
    const l = n.propertyName;
    if (typeof l != "string")
      throw new Error("discriminator: requires propertyName");
    if (n.mapping)
      throw new Error("discriminator: mapping is not supported");
    if (!a)
      throw new Error("discriminator: requires oneOf keyword");
    const c = t.let("valid", !1), d = t.const("tag", (0, Ar._)`${r}${(0, Ar.getProperty)(l)}`);
    t.if((0, Ar._)`typeof ${d} == "string"`, () => u(), () => e.error(!1, { discrError: Uo.DiscrError.Tag, tag: d, tagName: l })), e.ok(c);
    function u() {
      const y = E();
      t.if(!1);
      for (const w in y)
        t.elseIf((0, Ar._)`${d} === ${w}`), t.assign(c, h(y[w]));
      t.else(), e.error(!1, { discrError: Uo.DiscrError.Mapping, tag: d, tagName: l }), t.endIf();
    }
    function h(y) {
      const w = t.name("valid"), _ = e.subschema({ keyword: "oneOf", schemaProp: y }, w);
      return e.mergeEvaluated(_, Ar.Name), w;
    }
    function E() {
      var y;
      const w = {}, _ = p(s);
      let g = !0;
      for (let T = 0; T < a.length; T++) {
        let R = a[T];
        if (R != null && R.$ref && !(0, Ug.schemaHasRulesButRef)(R, o.self.RULES)) {
          const J = R.$ref;
          if (R = Wc.resolveRef.call(o.self, o.schemaEnv.root, o.baseId, J), R instanceof Wc.SchemaEnv && (R = R.schema), R === void 0)
            throw new zg.default(o.opts.uriResolver, o.baseId, J);
        }
        const V = (y = R == null ? void 0 : R.properties) === null || y === void 0 ? void 0 : y[l];
        if (typeof V != "object")
          throw new Error(`discriminator: oneOf subschemas (or referenced schemas) must have "properties/${l}"`);
        g = g && (_ || p(R)), v(V, T);
      }
      if (!g)
        throw new Error(`discriminator: "${l}" must be required`);
      return w;
      function p({ required: T }) {
        return Array.isArray(T) && T.includes(l);
      }
      function v(T, R) {
        if (T.const)
          P(T.const, R);
        else if (T.enum)
          for (const V of T.enum)
            P(V, R);
        else
          throw new Error(`discriminator: "properties/${l}" must have "const" or "enum"`);
      }
      function P(T, R) {
        if (typeof T != "string" || T in w)
          throw new Error(`discriminator: "${l}" values must be unique strings`);
        w[T] = R;
      }
    }
  }
};
ii.default = Kg;
var ci = {};
const Gg = "https://json-schema.org/draft/2020-12/schema", Hg = "https://json-schema.org/draft/2020-12/schema", Bg = {
  "https://json-schema.org/draft/2020-12/vocab/core": !0,
  "https://json-schema.org/draft/2020-12/vocab/applicator": !0,
  "https://json-schema.org/draft/2020-12/vocab/unevaluated": !0,
  "https://json-schema.org/draft/2020-12/vocab/validation": !0,
  "https://json-schema.org/draft/2020-12/vocab/meta-data": !0,
  "https://json-schema.org/draft/2020-12/vocab/format-annotation": !0,
  "https://json-schema.org/draft/2020-12/vocab/content": !0
}, Wg = "meta", Jg = "Core and Validation specifications meta-schema", Xg = [
  {
    $ref: "meta/core"
  },
  {
    $ref: "meta/applicator"
  },
  {
    $ref: "meta/unevaluated"
  },
  {
    $ref: "meta/validation"
  },
  {
    $ref: "meta/meta-data"
  },
  {
    $ref: "meta/format-annotation"
  },
  {
    $ref: "meta/content"
  }
], Yg = [
  "object",
  "boolean"
], Zg = "This meta-schema also defines keywords that have appeared in previous drafts in order to prevent incompatible extensions as they remain in common use.", Qg = {
  definitions: {
    $comment: '"definitions" has been replaced by "$defs".',
    type: "object",
    additionalProperties: {
      $dynamicRef: "#meta"
    },
    deprecated: !0,
    default: {}
  },
  dependencies: {
    $comment: '"dependencies" has been split and replaced by "dependentSchemas" and "dependentRequired" in order to serve their differing semantics.',
    type: "object",
    additionalProperties: {
      anyOf: [
        {
          $dynamicRef: "#meta"
        },
        {
          $ref: "meta/validation#/$defs/stringArray"
        }
      ]
    },
    deprecated: !0,
    default: {}
  },
  $recursiveAnchor: {
    $comment: '"$recursiveAnchor" has been replaced by "$dynamicAnchor".',
    $ref: "meta/core#/$defs/anchorString",
    deprecated: !0
  },
  $recursiveRef: {
    $comment: '"$recursiveRef" has been replaced by "$dynamicRef".',
    $ref: "meta/core#/$defs/uriReferenceString",
    deprecated: !0
  }
}, xg = {
  $schema: Gg,
  $id: Hg,
  $vocabulary: Bg,
  $dynamicAnchor: Wg,
  title: Jg,
  allOf: Xg,
  type: Yg,
  $comment: Zg,
  properties: Qg
}, e0 = "https://json-schema.org/draft/2020-12/schema", t0 = "https://json-schema.org/draft/2020-12/meta/applicator", r0 = {
  "https://json-schema.org/draft/2020-12/vocab/applicator": !0
}, n0 = "meta", s0 = "Applicator vocabulary meta-schema", o0 = [
  "object",
  "boolean"
], a0 = {
  prefixItems: {
    $ref: "#/$defs/schemaArray"
  },
  items: {
    $dynamicRef: "#meta"
  },
  contains: {
    $dynamicRef: "#meta"
  },
  additionalProperties: {
    $dynamicRef: "#meta"
  },
  properties: {
    type: "object",
    additionalProperties: {
      $dynamicRef: "#meta"
    },
    default: {}
  },
  patternProperties: {
    type: "object",
    additionalProperties: {
      $dynamicRef: "#meta"
    },
    propertyNames: {
      format: "regex"
    },
    default: {}
  },
  dependentSchemas: {
    type: "object",
    additionalProperties: {
      $dynamicRef: "#meta"
    },
    default: {}
  },
  propertyNames: {
    $dynamicRef: "#meta"
  },
  if: {
    $dynamicRef: "#meta"
  },
  then: {
    $dynamicRef: "#meta"
  },
  else: {
    $dynamicRef: "#meta"
  },
  allOf: {
    $ref: "#/$defs/schemaArray"
  },
  anyOf: {
    $ref: "#/$defs/schemaArray"
  },
  oneOf: {
    $ref: "#/$defs/schemaArray"
  },
  not: {
    $dynamicRef: "#meta"
  }
}, i0 = {
  schemaArray: {
    type: "array",
    minItems: 1,
    items: {
      $dynamicRef: "#meta"
    }
  }
}, c0 = {
  $schema: e0,
  $id: t0,
  $vocabulary: r0,
  $dynamicAnchor: n0,
  title: s0,
  type: o0,
  properties: a0,
  $defs: i0
}, l0 = "https://json-schema.org/draft/2020-12/schema", u0 = "https://json-schema.org/draft/2020-12/meta/unevaluated", d0 = {
  "https://json-schema.org/draft/2020-12/vocab/unevaluated": !0
}, f0 = "meta", h0 = "Unevaluated applicator vocabulary meta-schema", p0 = [
  "object",
  "boolean"
], m0 = {
  unevaluatedItems: {
    $dynamicRef: "#meta"
  },
  unevaluatedProperties: {
    $dynamicRef: "#meta"
  }
}, $0 = {
  $schema: l0,
  $id: u0,
  $vocabulary: d0,
  $dynamicAnchor: f0,
  title: h0,
  type: p0,
  properties: m0
}, y0 = "https://json-schema.org/draft/2020-12/schema", g0 = "https://json-schema.org/draft/2020-12/meta/content", _0 = {
  "https://json-schema.org/draft/2020-12/vocab/content": !0
}, v0 = "meta", w0 = "Content vocabulary meta-schema", E0 = [
  "object",
  "boolean"
], b0 = {
  contentEncoding: {
    type: "string"
  },
  contentMediaType: {
    type: "string"
  },
  contentSchema: {
    $dynamicRef: "#meta"
  }
}, S0 = {
  $schema: y0,
  $id: g0,
  $vocabulary: _0,
  $dynamicAnchor: v0,
  title: w0,
  type: E0,
  properties: b0
}, P0 = "https://json-schema.org/draft/2020-12/schema", N0 = "https://json-schema.org/draft/2020-12/meta/core", T0 = {
  "https://json-schema.org/draft/2020-12/vocab/core": !0
}, R0 = "meta", O0 = "Core vocabulary meta-schema", I0 = [
  "object",
  "boolean"
], j0 = {
  $id: {
    $ref: "#/$defs/uriReferenceString",
    $comment: "Non-empty fragments not allowed.",
    pattern: "^[^#]*#?$"
  },
  $schema: {
    $ref: "#/$defs/uriString"
  },
  $ref: {
    $ref: "#/$defs/uriReferenceString"
  },
  $anchor: {
    $ref: "#/$defs/anchorString"
  },
  $dynamicRef: {
    $ref: "#/$defs/uriReferenceString"
  },
  $dynamicAnchor: {
    $ref: "#/$defs/anchorString"
  },
  $vocabulary: {
    type: "object",
    propertyNames: {
      $ref: "#/$defs/uriString"
    },
    additionalProperties: {
      type: "boolean"
    }
  },
  $comment: {
    type: "string"
  },
  $defs: {
    type: "object",
    additionalProperties: {
      $dynamicRef: "#meta"
    }
  }
}, A0 = {
  anchorString: {
    type: "string",
    pattern: "^[A-Za-z_][-A-Za-z0-9._]*$"
  },
  uriString: {
    type: "string",
    format: "uri"
  },
  uriReferenceString: {
    type: "string",
    format: "uri-reference"
  }
}, k0 = {
  $schema: P0,
  $id: N0,
  $vocabulary: T0,
  $dynamicAnchor: R0,
  title: O0,
  type: I0,
  properties: j0,
  $defs: A0
}, C0 = "https://json-schema.org/draft/2020-12/schema", D0 = "https://json-schema.org/draft/2020-12/meta/format-annotation", M0 = {
  "https://json-schema.org/draft/2020-12/vocab/format-annotation": !0
}, L0 = "meta", V0 = "Format vocabulary meta-schema for annotation results", F0 = [
  "object",
  "boolean"
], z0 = {
  format: {
    type: "string"
  }
}, U0 = {
  $schema: C0,
  $id: D0,
  $vocabulary: M0,
  $dynamicAnchor: L0,
  title: V0,
  type: F0,
  properties: z0
}, q0 = "https://json-schema.org/draft/2020-12/schema", K0 = "https://json-schema.org/draft/2020-12/meta/meta-data", G0 = {
  "https://json-schema.org/draft/2020-12/vocab/meta-data": !0
}, H0 = "meta", B0 = "Meta-data vocabulary meta-schema", W0 = [
  "object",
  "boolean"
], J0 = {
  title: {
    type: "string"
  },
  description: {
    type: "string"
  },
  default: !0,
  deprecated: {
    type: "boolean",
    default: !1
  },
  readOnly: {
    type: "boolean",
    default: !1
  },
  writeOnly: {
    type: "boolean",
    default: !1
  },
  examples: {
    type: "array",
    items: !0
  }
}, X0 = {
  $schema: q0,
  $id: K0,
  $vocabulary: G0,
  $dynamicAnchor: H0,
  title: B0,
  type: W0,
  properties: J0
}, Y0 = "https://json-schema.org/draft/2020-12/schema", Z0 = "https://json-schema.org/draft/2020-12/meta/validation", Q0 = {
  "https://json-schema.org/draft/2020-12/vocab/validation": !0
}, x0 = "meta", e_ = "Validation vocabulary meta-schema", t_ = [
  "object",
  "boolean"
], r_ = {
  type: {
    anyOf: [
      {
        $ref: "#/$defs/simpleTypes"
      },
      {
        type: "array",
        items: {
          $ref: "#/$defs/simpleTypes"
        },
        minItems: 1,
        uniqueItems: !0
      }
    ]
  },
  const: !0,
  enum: {
    type: "array",
    items: !0
  },
  multipleOf: {
    type: "number",
    exclusiveMinimum: 0
  },
  maximum: {
    type: "number"
  },
  exclusiveMaximum: {
    type: "number"
  },
  minimum: {
    type: "number"
  },
  exclusiveMinimum: {
    type: "number"
  },
  maxLength: {
    $ref: "#/$defs/nonNegativeInteger"
  },
  minLength: {
    $ref: "#/$defs/nonNegativeIntegerDefault0"
  },
  pattern: {
    type: "string",
    format: "regex"
  },
  maxItems: {
    $ref: "#/$defs/nonNegativeInteger"
  },
  minItems: {
    $ref: "#/$defs/nonNegativeIntegerDefault0"
  },
  uniqueItems: {
    type: "boolean",
    default: !1
  },
  maxContains: {
    $ref: "#/$defs/nonNegativeInteger"
  },
  minContains: {
    $ref: "#/$defs/nonNegativeInteger",
    default: 1
  },
  maxProperties: {
    $ref: "#/$defs/nonNegativeInteger"
  },
  minProperties: {
    $ref: "#/$defs/nonNegativeIntegerDefault0"
  },
  required: {
    $ref: "#/$defs/stringArray"
  },
  dependentRequired: {
    type: "object",
    additionalProperties: {
      $ref: "#/$defs/stringArray"
    }
  }
}, n_ = {
  nonNegativeInteger: {
    type: "integer",
    minimum: 0
  },
  nonNegativeIntegerDefault0: {
    $ref: "#/$defs/nonNegativeInteger",
    default: 0
  },
  simpleTypes: {
    enum: [
      "array",
      "boolean",
      "integer",
      "null",
      "number",
      "object",
      "string"
    ]
  },
  stringArray: {
    type: "array",
    items: {
      type: "string"
    },
    uniqueItems: !0,
    default: []
  }
}, s_ = {
  $schema: Y0,
  $id: Z0,
  $vocabulary: Q0,
  $dynamicAnchor: x0,
  title: e_,
  type: t_,
  properties: r_,
  $defs: n_
};
Object.defineProperty(ci, "__esModule", { value: !0 });
const o_ = xg, a_ = c0, i_ = $0, c_ = S0, l_ = k0, u_ = U0, d_ = X0, f_ = s_, h_ = ["/properties"];
function p_(e) {
  return [
    o_,
    a_,
    i_,
    c_,
    l_,
    t(this, u_),
    d_,
    t(this, f_)
  ].forEach((r) => this.addMetaSchema(r, void 0, !1)), this;
  function t(r, n) {
    return e ? r.$dataMetaSchema(n, h_) : n;
  }
}
ci.default = p_;
(function(e, t) {
  Object.defineProperty(t, "__esModule", { value: !0 }), t.MissingRefError = t.ValidationError = t.CodeGen = t.Name = t.nil = t.stringify = t.str = t._ = t.KeywordCxt = t.Ajv2020 = void 0;
  const r = ou, n = wa, s = ii, o = ci, a = "https://json-schema.org/draft/2020-12/schema";
  class l extends r.default {
    constructor(y = {}) {
      super({
        ...y,
        dynamicRef: !0,
        next: !0,
        unevaluated: !0
      });
    }
    _addVocabularies() {
      super._addVocabularies(), n.default.forEach((y) => this.addVocabulary(y)), this.opts.discriminator && this.addKeyword(s.default);
    }
    _addDefaultMetaSchema() {
      super._addDefaultMetaSchema();
      const { $data: y, meta: w } = this.opts;
      w && (o.default.call(this, y), this.refs["http://json-schema.org/schema"] = a);
    }
    defaultMeta() {
      return this.opts.defaultMeta = super.defaultMeta() || (this.getSchema(a) ? a : void 0);
    }
  }
  t.Ajv2020 = l, e.exports = t = l, e.exports.Ajv2020 = l, Object.defineProperty(t, "__esModule", { value: !0 }), t.default = l;
  var c = st;
  Object.defineProperty(t, "KeywordCxt", { enumerable: !0, get: function() {
    return c.KeywordCxt;
  } });
  var d = Q;
  Object.defineProperty(t, "_", { enumerable: !0, get: function() {
    return d._;
  } }), Object.defineProperty(t, "str", { enumerable: !0, get: function() {
    return d.str;
  } }), Object.defineProperty(t, "stringify", { enumerable: !0, get: function() {
    return d.stringify;
  } }), Object.defineProperty(t, "nil", { enumerable: !0, get: function() {
    return d.nil;
  } }), Object.defineProperty(t, "Name", { enumerable: !0, get: function() {
    return d.Name;
  } }), Object.defineProperty(t, "CodeGen", { enumerable: !0, get: function() {
    return d.CodeGen;
  } });
  var u = Ln;
  Object.defineProperty(t, "ValidationError", { enumerable: !0, get: function() {
    return u.default;
  } });
  var h = en;
  Object.defineProperty(t, "MissingRefError", { enumerable: !0, get: function() {
    return h.default;
  } });
})(Co, Co.exports);
var m_ = Co.exports, qo = { exports: {} }, cd = {};
(function(e) {
  Object.defineProperty(e, "__esModule", { value: !0 }), e.formatNames = e.fastFormats = e.fullFormats = void 0;
  function t(z, G) {
    return { validate: z, compare: G };
  }
  e.fullFormats = {
    // date: http://tools.ietf.org/html/rfc3339#section-5.6
    date: t(o, a),
    // date-time: http://tools.ietf.org/html/rfc3339#section-5.6
    time: t(c(!0), d),
    "date-time": t(E(!0), y),
    "iso-time": t(c(), u),
    "iso-date-time": t(E(), w),
    // duration: https://tools.ietf.org/html/rfc3339#appendix-A
    duration: /^P(?!$)((\d+Y)?(\d+M)?(\d+D)?(T(?=\d)(\d+H)?(\d+M)?(\d+S)?)?|(\d+W)?)$/,
    uri: p,
    "uri-reference": /^(?:[a-z][a-z0-9+\-.]*:)?(?:\/?\/(?:(?:[a-z0-9\-._~!$&'()*+,;=:]|%[0-9a-f]{2})*@)?(?:\[(?:(?:(?:(?:[0-9a-f]{1,4}:){6}|::(?:[0-9a-f]{1,4}:){5}|(?:[0-9a-f]{1,4})?::(?:[0-9a-f]{1,4}:){4}|(?:(?:[0-9a-f]{1,4}:){0,1}[0-9a-f]{1,4})?::(?:[0-9a-f]{1,4}:){3}|(?:(?:[0-9a-f]{1,4}:){0,2}[0-9a-f]{1,4})?::(?:[0-9a-f]{1,4}:){2}|(?:(?:[0-9a-f]{1,4}:){0,3}[0-9a-f]{1,4})?::[0-9a-f]{1,4}:|(?:(?:[0-9a-f]{1,4}:){0,4}[0-9a-f]{1,4})?::)(?:[0-9a-f]{1,4}:[0-9a-f]{1,4}|(?:(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\.){3}(?:25[0-5]|2[0-4]\d|[01]?\d\d?))|(?:(?:[0-9a-f]{1,4}:){0,5}[0-9a-f]{1,4})?::[0-9a-f]{1,4}|(?:(?:[0-9a-f]{1,4}:){0,6}[0-9a-f]{1,4})?::)|[Vv][0-9a-f]+\.[a-z0-9\-._~!$&'()*+,;=:]+)\]|(?:(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\.){3}(?:25[0-5]|2[0-4]\d|[01]?\d\d?)|(?:[a-z0-9\-._~!$&'"()*+,;=]|%[0-9a-f]{2})*)(?::\d*)?(?:\/(?:[a-z0-9\-._~!$&'"()*+,;=:@]|%[0-9a-f]{2})*)*|\/(?:(?:[a-z0-9\-._~!$&'"()*+,;=:@]|%[0-9a-f]{2})+(?:\/(?:[a-z0-9\-._~!$&'"()*+,;=:@]|%[0-9a-f]{2})*)*)?|(?:[a-z0-9\-._~!$&'"()*+,;=:@]|%[0-9a-f]{2})+(?:\/(?:[a-z0-9\-._~!$&'"()*+,;=:@]|%[0-9a-f]{2})*)*)?(?:\?(?:[a-z0-9\-._~!$&'"()*+,;=:@/?]|%[0-9a-f]{2})*)?(?:#(?:[a-z0-9\-._~!$&'"()*+,;=:@/?]|%[0-9a-f]{2})*)?$/i,
    // uri-template: https://tools.ietf.org/html/rfc6570
    "uri-template": /^(?:(?:[^\x00-\x20"'<>%\\^`{|}]|%[0-9a-f]{2})|\{[+#./;?&=,!@|]?(?:[a-z0-9_]|%[0-9a-f]{2})+(?::[1-9][0-9]{0,3}|\*)?(?:,(?:[a-z0-9_]|%[0-9a-f]{2})+(?::[1-9][0-9]{0,3}|\*)?)*\})*$/i,
    // For the source: https://gist.github.com/dperini/729294
    // For test cases: https://mathiasbynens.be/demo/url-regex
    url: /^(?:https?|ftp):\/\/(?:\S+(?::\S*)?@)?(?:(?!(?:10|127)(?:\.\d{1,3}){3})(?!(?:169\.254|192\.168)(?:\.\d{1,3}){2})(?!172\.(?:1[6-9]|2\d|3[0-1])(?:\.\d{1,3}){2})(?:[1-9]\d?|1\d\d|2[01]\d|22[0-3])(?:\.(?:1?\d{1,2}|2[0-4]\d|25[0-5])){2}(?:\.(?:[1-9]\d?|1\d\d|2[0-4]\d|25[0-4]))|(?:(?:[a-z0-9\u{00a1}-\u{ffff}]+-)*[a-z0-9\u{00a1}-\u{ffff}]+)(?:\.(?:[a-z0-9\u{00a1}-\u{ffff}]+-)*[a-z0-9\u{00a1}-\u{ffff}]+)*(?:\.(?:[a-z\u{00a1}-\u{ffff}]{2,})))(?::\d{2,5})?(?:\/[^\s]*)?$/iu,
    email: /^[a-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/i,
    hostname: /^(?=.{1,253}\.?$)[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[-0-9a-z]{0,61}[0-9a-z])?)*\.?$/i,
    // optimized https://www.safaribooksonline.com/library/view/regular-expressions-cookbook/9780596802837/ch07s16.html
    ipv4: /^(?:(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)\.){3}(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)$/,
    ipv6: /^((([0-9a-f]{1,4}:){7}([0-9a-f]{1,4}|:))|(([0-9a-f]{1,4}:){6}(:[0-9a-f]{1,4}|((25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3})|:))|(([0-9a-f]{1,4}:){5}(((:[0-9a-f]{1,4}){1,2})|:((25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3})|:))|(([0-9a-f]{1,4}:){4}(((:[0-9a-f]{1,4}){1,3})|((:[0-9a-f]{1,4})?:((25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}))|:))|(([0-9a-f]{1,4}:){3}(((:[0-9a-f]{1,4}){1,4})|((:[0-9a-f]{1,4}){0,2}:((25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}))|:))|(([0-9a-f]{1,4}:){2}(((:[0-9a-f]{1,4}){1,5})|((:[0-9a-f]{1,4}){0,3}:((25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}))|:))|(([0-9a-f]{1,4}:){1}(((:[0-9a-f]{1,4}){1,6})|((:[0-9a-f]{1,4}){0,4}:((25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}))|:))|(:(((:[0-9a-f]{1,4}){1,7})|((:[0-9a-f]{1,4}){0,5}:((25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}))|:)))$/i,
    regex: ie,
    // uuid: http://tools.ietf.org/html/rfc4122
    uuid: /^(?:urn:uuid:)?[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i,
    // JSON-pointer: https://tools.ietf.org/html/rfc6901
    // uri fragment: https://tools.ietf.org/html/rfc3986#appendix-A
    "json-pointer": /^(?:\/(?:[^~/]|~0|~1)*)*$/,
    "json-pointer-uri-fragment": /^#(?:\/(?:[a-z0-9_\-.!$&'()*+,;:=@]|%[0-9a-f]{2}|~0|~1)*)*$/i,
    // relative JSON-pointer: http://tools.ietf.org/html/draft-luff-relative-json-pointer-00
    "relative-json-pointer": /^(?:0|[1-9][0-9]*)(?:#|(?:\/(?:[^~/]|~0|~1)*)*)$/,
    // the following formats are used by the openapi specification: https://spec.openapis.org/oas/v3.0.0#data-types
    // byte: https://github.com/miguelmota/is-base64
    byte: P,
    // signed 32 bit integer
    int32: { type: "number", validate: V },
    // signed 64 bit integer
    int64: { type: "number", validate: J },
    // C-type float
    float: { type: "number", validate: re },
    // C-type double
    double: { type: "number", validate: re },
    // hint to the UI to hide input strings
    password: !0,
    // unchecked string payload
    binary: !0
  }, e.fastFormats = {
    ...e.fullFormats,
    date: t(/^\d\d\d\d-[0-1]\d-[0-3]\d$/, a),
    time: t(/^(?:[0-2]\d:[0-5]\d:[0-5]\d|23:59:60)(?:\.\d+)?(?:z|[+-]\d\d(?::?\d\d)?)$/i, d),
    "date-time": t(/^\d\d\d\d-[0-1]\d-[0-3]\dt(?:[0-2]\d:[0-5]\d:[0-5]\d|23:59:60)(?:\.\d+)?(?:z|[+-]\d\d(?::?\d\d)?)$/i, y),
    "iso-time": t(/^(?:[0-2]\d:[0-5]\d:[0-5]\d|23:59:60)(?:\.\d+)?(?:z|[+-]\d\d(?::?\d\d)?)?$/i, u),
    "iso-date-time": t(/^\d\d\d\d-[0-1]\d-[0-3]\d[t\s](?:[0-2]\d:[0-5]\d:[0-5]\d|23:59:60)(?:\.\d+)?(?:z|[+-]\d\d(?::?\d\d)?)?$/i, w),
    // uri: https://github.com/mafintosh/is-my-json-valid/blob/master/formats.js
    uri: /^(?:[a-z][a-z0-9+\-.]*:)(?:\/?\/)?[^\s]*$/i,
    "uri-reference": /^(?:(?:[a-z][a-z0-9+\-.]*:)?\/?\/)?(?:[^\\\s#][^\s#]*)?(?:#[^\\\s]*)?$/i,
    // email (sources from jsen validator):
    // http://stackoverflow.com/questions/201323/using-a-regular-expression-to-validate-an-email-address#answer-8829363
    // http://www.w3.org/TR/html5/forms.html#valid-e-mail-address (search for 'wilful violation')
    email: /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)*$/i
  }, e.formatNames = Object.keys(e.fullFormats);
  function r(z) {
    return z % 4 === 0 && (z % 100 !== 0 || z % 400 === 0);
  }
  const n = /^(\d\d\d\d)-(\d\d)-(\d\d)$/, s = [0, 31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  function o(z) {
    const G = n.exec(z);
    if (!G)
      return !1;
    const ae = +G[1], H = +G[2], fe = +G[3];
    return H >= 1 && H <= 12 && fe >= 1 && fe <= (H === 2 && r(ae) ? 29 : s[H]);
  }
  function a(z, G) {
    if (z && G)
      return z > G ? 1 : z < G ? -1 : 0;
  }
  const l = /^(\d\d):(\d\d):(\d\d(?:\.\d+)?)(z|([+-])(\d\d)(?::?(\d\d))?)?$/i;
  function c(z) {
    return function(ae) {
      const H = l.exec(ae);
      if (!H)
        return !1;
      const fe = +H[1], k = +H[2], A = +H[3], U = H[4], M = H[5] === "-" ? -1 : 1, N = +(H[6] || 0), m = +(H[7] || 0);
      if (N > 23 || m > 59 || z && !U)
        return !1;
      if (fe <= 23 && k <= 59 && A < 60)
        return !0;
      const S = k - m * M, $ = fe - N * M - (S < 0 ? 1 : 0);
      return ($ === 23 || $ === -1) && (S === 59 || S === -1) && A < 61;
    };
  }
  function d(z, G) {
    if (!(z && G))
      return;
    const ae = (/* @__PURE__ */ new Date("2020-01-01T" + z)).valueOf(), H = (/* @__PURE__ */ new Date("2020-01-01T" + G)).valueOf();
    if (ae && H)
      return ae - H;
  }
  function u(z, G) {
    if (!(z && G))
      return;
    const ae = l.exec(z), H = l.exec(G);
    if (ae && H)
      return z = ae[1] + ae[2] + ae[3], G = H[1] + H[2] + H[3], z > G ? 1 : z < G ? -1 : 0;
  }
  const h = /t|\s/i;
  function E(z) {
    const G = c(z);
    return function(H) {
      const fe = H.split(h);
      return fe.length === 2 && o(fe[0]) && G(fe[1]);
    };
  }
  function y(z, G) {
    if (!(z && G))
      return;
    const ae = new Date(z).valueOf(), H = new Date(G).valueOf();
    if (ae && H)
      return ae - H;
  }
  function w(z, G) {
    if (!(z && G))
      return;
    const [ae, H] = z.split(h), [fe, k] = G.split(h), A = a(ae, fe);
    if (A !== void 0)
      return A || d(H, k);
  }
  const _ = /\/|:/, g = /^(?:[a-z][a-z0-9+\-.]*:)(?:\/?\/(?:(?:[a-z0-9\-._~!$&'()*+,;=:]|%[0-9a-f]{2})*@)?(?:\[(?:(?:(?:(?:[0-9a-f]{1,4}:){6}|::(?:[0-9a-f]{1,4}:){5}|(?:[0-9a-f]{1,4})?::(?:[0-9a-f]{1,4}:){4}|(?:(?:[0-9a-f]{1,4}:){0,1}[0-9a-f]{1,4})?::(?:[0-9a-f]{1,4}:){3}|(?:(?:[0-9a-f]{1,4}:){0,2}[0-9a-f]{1,4})?::(?:[0-9a-f]{1,4}:){2}|(?:(?:[0-9a-f]{1,4}:){0,3}[0-9a-f]{1,4})?::[0-9a-f]{1,4}:|(?:(?:[0-9a-f]{1,4}:){0,4}[0-9a-f]{1,4})?::)(?:[0-9a-f]{1,4}:[0-9a-f]{1,4}|(?:(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\.){3}(?:25[0-5]|2[0-4]\d|[01]?\d\d?))|(?:(?:[0-9a-f]{1,4}:){0,5}[0-9a-f]{1,4})?::[0-9a-f]{1,4}|(?:(?:[0-9a-f]{1,4}:){0,6}[0-9a-f]{1,4})?::)|[Vv][0-9a-f]+\.[a-z0-9\-._~!$&'()*+,;=:]+)\]|(?:(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\.){3}(?:25[0-5]|2[0-4]\d|[01]?\d\d?)|(?:[a-z0-9\-._~!$&'()*+,;=]|%[0-9a-f]{2})*)(?::\d*)?(?:\/(?:[a-z0-9\-._~!$&'()*+,;=:@]|%[0-9a-f]{2})*)*|\/(?:(?:[a-z0-9\-._~!$&'()*+,;=:@]|%[0-9a-f]{2})+(?:\/(?:[a-z0-9\-._~!$&'()*+,;=:@]|%[0-9a-f]{2})*)*)?|(?:[a-z0-9\-._~!$&'()*+,;=:@]|%[0-9a-f]{2})+(?:\/(?:[a-z0-9\-._~!$&'()*+,;=:@]|%[0-9a-f]{2})*)*)(?:\?(?:[a-z0-9\-._~!$&'()*+,;=:@/?]|%[0-9a-f]{2})*)?(?:#(?:[a-z0-9\-._~!$&'()*+,;=:@/?]|%[0-9a-f]{2})*)?$/i;
  function p(z) {
    return _.test(z) && g.test(z);
  }
  const v = /^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/gm;
  function P(z) {
    return v.lastIndex = 0, v.test(z);
  }
  const T = -2147483648, R = 2 ** 31 - 1;
  function V(z) {
    return Number.isInteger(z) && z <= R && z >= T;
  }
  function J(z) {
    return Number.isInteger(z);
  }
  function re() {
    return !0;
  }
  const le = /[^\\]\\Z/;
  function ie(z) {
    if (le.test(z))
      return !1;
    try {
      return new RegExp(z), !0;
    } catch {
      return !1;
    }
  }
})(cd);
var ld = {}, Ko = { exports: {} }, ud = {}, ot = {}, Yr = {}, Fn = {}, te = {}, kn = {};
(function(e) {
  Object.defineProperty(e, "__esModule", { value: !0 }), e.regexpCode = e.getEsmExportName = e.getProperty = e.safeStringify = e.stringify = e.strConcat = e.addCodeArg = e.str = e._ = e.nil = e._Code = e.Name = e.IDENTIFIER = e._CodeOrName = void 0;
  class t {
  }
  e._CodeOrName = t, e.IDENTIFIER = /^[a-z$_][a-z$_0-9]*$/i;
  class r extends t {
    constructor(v) {
      if (super(), !e.IDENTIFIER.test(v))
        throw new Error("CodeGen: name must be a valid identifier");
      this.str = v;
    }
    toString() {
      return this.str;
    }
    emptyStr() {
      return !1;
    }
    get names() {
      return { [this.str]: 1 };
    }
  }
  e.Name = r;
  class n extends t {
    constructor(v) {
      super(), this._items = typeof v == "string" ? [v] : v;
    }
    toString() {
      return this.str;
    }
    emptyStr() {
      if (this._items.length > 1)
        return !1;
      const v = this._items[0];
      return v === "" || v === '""';
    }
    get str() {
      var v;
      return (v = this._str) !== null && v !== void 0 ? v : this._str = this._items.reduce((P, T) => `${P}${T}`, "");
    }
    get names() {
      var v;
      return (v = this._names) !== null && v !== void 0 ? v : this._names = this._items.reduce((P, T) => (T instanceof r && (P[T.str] = (P[T.str] || 0) + 1), P), {});
    }
  }
  e._Code = n, e.nil = new n("");
  function s(p, ...v) {
    const P = [p[0]];
    let T = 0;
    for (; T < v.length; )
      l(P, v[T]), P.push(p[++T]);
    return new n(P);
  }
  e._ = s;
  const o = new n("+");
  function a(p, ...v) {
    const P = [y(p[0])];
    let T = 0;
    for (; T < v.length; )
      P.push(o), l(P, v[T]), P.push(o, y(p[++T]));
    return c(P), new n(P);
  }
  e.str = a;
  function l(p, v) {
    v instanceof n ? p.push(...v._items) : v instanceof r ? p.push(v) : p.push(h(v));
  }
  e.addCodeArg = l;
  function c(p) {
    let v = 1;
    for (; v < p.length - 1; ) {
      if (p[v] === o) {
        const P = d(p[v - 1], p[v + 1]);
        if (P !== void 0) {
          p.splice(v - 1, 3, P);
          continue;
        }
        p[v++] = "+";
      }
      v++;
    }
  }
  function d(p, v) {
    if (v === '""')
      return p;
    if (p === '""')
      return v;
    if (typeof p == "string")
      return v instanceof r || p[p.length - 1] !== '"' ? void 0 : typeof v != "string" ? `${p.slice(0, -1)}${v}"` : v[0] === '"' ? p.slice(0, -1) + v.slice(1) : void 0;
    if (typeof v == "string" && v[0] === '"' && !(p instanceof r))
      return `"${p}${v.slice(1)}`;
  }
  function u(p, v) {
    return v.emptyStr() ? p : p.emptyStr() ? v : a`${p}${v}`;
  }
  e.strConcat = u;
  function h(p) {
    return typeof p == "number" || typeof p == "boolean" || p === null ? p : y(Array.isArray(p) ? p.join(",") : p);
  }
  function E(p) {
    return new n(y(p));
  }
  e.stringify = E;
  function y(p) {
    return JSON.stringify(p).replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
  }
  e.safeStringify = y;
  function w(p) {
    return typeof p == "string" && e.IDENTIFIER.test(p) ? new n(`.${p}`) : s`[${p}]`;
  }
  e.getProperty = w;
  function _(p) {
    if (typeof p == "string" && e.IDENTIFIER.test(p))
      return new n(`${p}`);
    throw new Error(`CodeGen: invalid export name: ${p}, use explicit $id name mapping`);
  }
  e.getEsmExportName = _;
  function g(p) {
    return new n(p.toString());
  }
  e.regexpCode = g;
})(kn);
var Go = {};
(function(e) {
  Object.defineProperty(e, "__esModule", { value: !0 }), e.ValueScope = e.ValueScopeName = e.Scope = e.varKinds = e.UsedValueState = void 0;
  const t = kn;
  class r extends Error {
    constructor(d) {
      super(`CodeGen: "code" for ${d} not defined`), this.value = d.value;
    }
  }
  var n;
  (function(c) {
    c[c.Started = 0] = "Started", c[c.Completed = 1] = "Completed";
  })(n || (e.UsedValueState = n = {})), e.varKinds = {
    const: new t.Name("const"),
    let: new t.Name("let"),
    var: new t.Name("var")
  };
  class s {
    constructor({ prefixes: d, parent: u } = {}) {
      this._names = {}, this._prefixes = d, this._parent = u;
    }
    toName(d) {
      return d instanceof t.Name ? d : this.name(d);
    }
    name(d) {
      return new t.Name(this._newName(d));
    }
    _newName(d) {
      const u = this._names[d] || this._nameGroup(d);
      return `${d}${u.index++}`;
    }
    _nameGroup(d) {
      var u, h;
      if (!((h = (u = this._parent) === null || u === void 0 ? void 0 : u._prefixes) === null || h === void 0) && h.has(d) || this._prefixes && !this._prefixes.has(d))
        throw new Error(`CodeGen: prefix "${d}" is not allowed in this scope`);
      return this._names[d] = { prefix: d, index: 0 };
    }
  }
  e.Scope = s;
  class o extends t.Name {
    constructor(d, u) {
      super(u), this.prefix = d;
    }
    setValue(d, { property: u, itemIndex: h }) {
      this.value = d, this.scopePath = (0, t._)`.${new t.Name(u)}[${h}]`;
    }
  }
  e.ValueScopeName = o;
  const a = (0, t._)`\n`;
  class l extends s {
    constructor(d) {
      super(d), this._values = {}, this._scope = d.scope, this.opts = { ...d, _n: d.lines ? a : t.nil };
    }
    get() {
      return this._scope;
    }
    name(d) {
      return new o(d, this._newName(d));
    }
    value(d, u) {
      var h;
      if (u.ref === void 0)
        throw new Error("CodeGen: ref must be passed in value");
      const E = this.toName(d), { prefix: y } = E, w = (h = u.key) !== null && h !== void 0 ? h : u.ref;
      let _ = this._values[y];
      if (_) {
        const v = _.get(w);
        if (v)
          return v;
      } else
        _ = this._values[y] = /* @__PURE__ */ new Map();
      _.set(w, E);
      const g = this._scope[y] || (this._scope[y] = []), p = g.length;
      return g[p] = u.ref, E.setValue(u, { property: y, itemIndex: p }), E;
    }
    getValue(d, u) {
      const h = this._values[d];
      if (h)
        return h.get(u);
    }
    scopeRefs(d, u = this._values) {
      return this._reduceValues(u, (h) => {
        if (h.scopePath === void 0)
          throw new Error(`CodeGen: name "${h}" has no value`);
        return (0, t._)`${d}${h.scopePath}`;
      });
    }
    scopeCode(d = this._values, u, h) {
      return this._reduceValues(d, (E) => {
        if (E.value === void 0)
          throw new Error(`CodeGen: name "${E}" has no value`);
        return E.value.code;
      }, u, h);
    }
    _reduceValues(d, u, h = {}, E) {
      let y = t.nil;
      for (const w in d) {
        const _ = d[w];
        if (!_)
          continue;
        const g = h[w] = h[w] || /* @__PURE__ */ new Map();
        _.forEach((p) => {
          if (g.has(p))
            return;
          g.set(p, n.Started);
          let v = u(p);
          if (v) {
            const P = this.opts.es5 ? e.varKinds.var : e.varKinds.const;
            y = (0, t._)`${y}${P} ${p} = ${v};${this.opts._n}`;
          } else if (v = E == null ? void 0 : E(p))
            y = (0, t._)`${y}${v}${this.opts._n}`;
          else
            throw new r(p);
          g.set(p, n.Completed);
        });
      }
      return y;
    }
  }
  e.ValueScope = l;
})(Go);
(function(e) {
  Object.defineProperty(e, "__esModule", { value: !0 }), e.or = e.and = e.not = e.CodeGen = e.operators = e.varKinds = e.ValueScopeName = e.ValueScope = e.Scope = e.Name = e.regexpCode = e.stringify = e.getProperty = e.nil = e.strConcat = e.str = e._ = void 0;
  const t = kn, r = Go;
  var n = kn;
  Object.defineProperty(e, "_", { enumerable: !0, get: function() {
    return n._;
  } }), Object.defineProperty(e, "str", { enumerable: !0, get: function() {
    return n.str;
  } }), Object.defineProperty(e, "strConcat", { enumerable: !0, get: function() {
    return n.strConcat;
  } }), Object.defineProperty(e, "nil", { enumerable: !0, get: function() {
    return n.nil;
  } }), Object.defineProperty(e, "getProperty", { enumerable: !0, get: function() {
    return n.getProperty;
  } }), Object.defineProperty(e, "stringify", { enumerable: !0, get: function() {
    return n.stringify;
  } }), Object.defineProperty(e, "regexpCode", { enumerable: !0, get: function() {
    return n.regexpCode;
  } }), Object.defineProperty(e, "Name", { enumerable: !0, get: function() {
    return n.Name;
  } });
  var s = Go;
  Object.defineProperty(e, "Scope", { enumerable: !0, get: function() {
    return s.Scope;
  } }), Object.defineProperty(e, "ValueScope", { enumerable: !0, get: function() {
    return s.ValueScope;
  } }), Object.defineProperty(e, "ValueScopeName", { enumerable: !0, get: function() {
    return s.ValueScopeName;
  } }), Object.defineProperty(e, "varKinds", { enumerable: !0, get: function() {
    return s.varKinds;
  } }), e.operators = {
    GT: new t._Code(">"),
    GTE: new t._Code(">="),
    LT: new t._Code("<"),
    LTE: new t._Code("<="),
    EQ: new t._Code("==="),
    NEQ: new t._Code("!=="),
    NOT: new t._Code("!"),
    OR: new t._Code("||"),
    AND: new t._Code("&&"),
    ADD: new t._Code("+")
  };
  class o {
    optimizeNodes() {
      return this;
    }
    optimizeNames(i, f) {
      return this;
    }
  }
  class a extends o {
    constructor(i, f, b) {
      super(), this.varKind = i, this.name = f, this.rhs = b;
    }
    render({ es5: i, _n: f }) {
      const b = i ? r.varKinds.var : this.varKind, O = this.rhs === void 0 ? "" : ` = ${this.rhs}`;
      return `${b} ${this.name}${O};` + f;
    }
    optimizeNames(i, f) {
      if (i[this.name.str])
        return this.rhs && (this.rhs = H(this.rhs, i, f)), this;
    }
    get names() {
      return this.rhs instanceof t._CodeOrName ? this.rhs.names : {};
    }
  }
  class l extends o {
    constructor(i, f, b) {
      super(), this.lhs = i, this.rhs = f, this.sideEffects = b;
    }
    render({ _n: i }) {
      return `${this.lhs} = ${this.rhs};` + i;
    }
    optimizeNames(i, f) {
      if (!(this.lhs instanceof t.Name && !i[this.lhs.str] && !this.sideEffects))
        return this.rhs = H(this.rhs, i, f), this;
    }
    get names() {
      const i = this.lhs instanceof t.Name ? {} : { ...this.lhs.names };
      return ae(i, this.rhs);
    }
  }
  class c extends l {
    constructor(i, f, b, O) {
      super(i, b, O), this.op = f;
    }
    render({ _n: i }) {
      return `${this.lhs} ${this.op}= ${this.rhs};` + i;
    }
  }
  class d extends o {
    constructor(i) {
      super(), this.label = i, this.names = {};
    }
    render({ _n: i }) {
      return `${this.label}:` + i;
    }
  }
  class u extends o {
    constructor(i) {
      super(), this.label = i, this.names = {};
    }
    render({ _n: i }) {
      return `break${this.label ? ` ${this.label}` : ""};` + i;
    }
  }
  class h extends o {
    constructor(i) {
      super(), this.error = i;
    }
    render({ _n: i }) {
      return `throw ${this.error};` + i;
    }
    get names() {
      return this.error.names;
    }
  }
  class E extends o {
    constructor(i) {
      super(), this.code = i;
    }
    render({ _n: i }) {
      return `${this.code};` + i;
    }
    optimizeNodes() {
      return `${this.code}` ? this : void 0;
    }
    optimizeNames(i, f) {
      return this.code = H(this.code, i, f), this;
    }
    get names() {
      return this.code instanceof t._CodeOrName ? this.code.names : {};
    }
  }
  class y extends o {
    constructor(i = []) {
      super(), this.nodes = i;
    }
    render(i) {
      return this.nodes.reduce((f, b) => f + b.render(i), "");
    }
    optimizeNodes() {
      const { nodes: i } = this;
      let f = i.length;
      for (; f--; ) {
        const b = i[f].optimizeNodes();
        Array.isArray(b) ? i.splice(f, 1, ...b) : b ? i[f] = b : i.splice(f, 1);
      }
      return i.length > 0 ? this : void 0;
    }
    optimizeNames(i, f) {
      const { nodes: b } = this;
      let O = b.length;
      for (; O--; ) {
        const I = b[O];
        I.optimizeNames(i, f) || (fe(i, I.names), b.splice(O, 1));
      }
      return b.length > 0 ? this : void 0;
    }
    get names() {
      return this.nodes.reduce((i, f) => G(i, f.names), {});
    }
  }
  class w extends y {
    render(i) {
      return "{" + i._n + super.render(i) + "}" + i._n;
    }
  }
  class _ extends y {
  }
  class g extends w {
  }
  g.kind = "else";
  class p extends w {
    constructor(i, f) {
      super(f), this.condition = i;
    }
    render(i) {
      let f = `if(${this.condition})` + super.render(i);
      return this.else && (f += "else " + this.else.render(i)), f;
    }
    optimizeNodes() {
      super.optimizeNodes();
      const i = this.condition;
      if (i === !0)
        return this.nodes;
      let f = this.else;
      if (f) {
        const b = f.optimizeNodes();
        f = this.else = Array.isArray(b) ? new g(b) : b;
      }
      if (f)
        return i === !1 ? f instanceof p ? f : f.nodes : this.nodes.length ? this : new p(k(i), f instanceof p ? [f] : f.nodes);
      if (!(i === !1 || !this.nodes.length))
        return this;
    }
    optimizeNames(i, f) {
      var b;
      if (this.else = (b = this.else) === null || b === void 0 ? void 0 : b.optimizeNames(i, f), !!(super.optimizeNames(i, f) || this.else))
        return this.condition = H(this.condition, i, f), this;
    }
    get names() {
      const i = super.names;
      return ae(i, this.condition), this.else && G(i, this.else.names), i;
    }
  }
  p.kind = "if";
  class v extends w {
  }
  v.kind = "for";
  class P extends v {
    constructor(i) {
      super(), this.iteration = i;
    }
    render(i) {
      return `for(${this.iteration})` + super.render(i);
    }
    optimizeNames(i, f) {
      if (super.optimizeNames(i, f))
        return this.iteration = H(this.iteration, i, f), this;
    }
    get names() {
      return G(super.names, this.iteration.names);
    }
  }
  class T extends v {
    constructor(i, f, b, O) {
      super(), this.varKind = i, this.name = f, this.from = b, this.to = O;
    }
    render(i) {
      const f = i.es5 ? r.varKinds.var : this.varKind, { name: b, from: O, to: I } = this;
      return `for(${f} ${b}=${O}; ${b}<${I}; ${b}++)` + super.render(i);
    }
    get names() {
      const i = ae(super.names, this.from);
      return ae(i, this.to);
    }
  }
  class R extends v {
    constructor(i, f, b, O) {
      super(), this.loop = i, this.varKind = f, this.name = b, this.iterable = O;
    }
    render(i) {
      return `for(${this.varKind} ${this.name} ${this.loop} ${this.iterable})` + super.render(i);
    }
    optimizeNames(i, f) {
      if (super.optimizeNames(i, f))
        return this.iterable = H(this.iterable, i, f), this;
    }
    get names() {
      return G(super.names, this.iterable.names);
    }
  }
  class V extends w {
    constructor(i, f, b) {
      super(), this.name = i, this.args = f, this.async = b;
    }
    render(i) {
      return `${this.async ? "async " : ""}function ${this.name}(${this.args})` + super.render(i);
    }
  }
  V.kind = "func";
  class J extends y {
    render(i) {
      return "return " + super.render(i);
    }
  }
  J.kind = "return";
  class re extends w {
    render(i) {
      let f = "try" + super.render(i);
      return this.catch && (f += this.catch.render(i)), this.finally && (f += this.finally.render(i)), f;
    }
    optimizeNodes() {
      var i, f;
      return super.optimizeNodes(), (i = this.catch) === null || i === void 0 || i.optimizeNodes(), (f = this.finally) === null || f === void 0 || f.optimizeNodes(), this;
    }
    optimizeNames(i, f) {
      var b, O;
      return super.optimizeNames(i, f), (b = this.catch) === null || b === void 0 || b.optimizeNames(i, f), (O = this.finally) === null || O === void 0 || O.optimizeNames(i, f), this;
    }
    get names() {
      const i = super.names;
      return this.catch && G(i, this.catch.names), this.finally && G(i, this.finally.names), i;
    }
  }
  class le extends w {
    constructor(i) {
      super(), this.error = i;
    }
    render(i) {
      return `catch(${this.error})` + super.render(i);
    }
  }
  le.kind = "catch";
  class ie extends w {
    render(i) {
      return "finally" + super.render(i);
    }
  }
  ie.kind = "finally";
  class z {
    constructor(i, f = {}) {
      this._values = {}, this._blockStarts = [], this._constants = {}, this.opts = { ...f, _n: f.lines ? `
` : "" }, this._extScope = i, this._scope = new r.Scope({ parent: i }), this._nodes = [new _()];
    }
    toString() {
      return this._root.render(this.opts);
    }
    // returns unique name in the internal scope
    name(i) {
      return this._scope.name(i);
    }
    // reserves unique name in the external scope
    scopeName(i) {
      return this._extScope.name(i);
    }
    // reserves unique name in the external scope and assigns value to it
    scopeValue(i, f) {
      const b = this._extScope.value(i, f);
      return (this._values[b.prefix] || (this._values[b.prefix] = /* @__PURE__ */ new Set())).add(b), b;
    }
    getScopeValue(i, f) {
      return this._extScope.getValue(i, f);
    }
    // return code that assigns values in the external scope to the names that are used internally
    // (same names that were returned by gen.scopeName or gen.scopeValue)
    scopeRefs(i) {
      return this._extScope.scopeRefs(i, this._values);
    }
    scopeCode() {
      return this._extScope.scopeCode(this._values);
    }
    _def(i, f, b, O) {
      const I = this._scope.toName(f);
      return b !== void 0 && O && (this._constants[I.str] = b), this._leafNode(new a(i, I, b)), I;
    }
    // `const` declaration (`var` in es5 mode)
    const(i, f, b) {
      return this._def(r.varKinds.const, i, f, b);
    }
    // `let` declaration with optional assignment (`var` in es5 mode)
    let(i, f, b) {
      return this._def(r.varKinds.let, i, f, b);
    }
    // `var` declaration with optional assignment
    var(i, f, b) {
      return this._def(r.varKinds.var, i, f, b);
    }
    // assignment code
    assign(i, f, b) {
      return this._leafNode(new l(i, f, b));
    }
    // `+=` code
    add(i, f) {
      return this._leafNode(new c(i, e.operators.ADD, f));
    }
    // appends passed SafeExpr to code or executes Block
    code(i) {
      return typeof i == "function" ? i() : i !== t.nil && this._leafNode(new E(i)), this;
    }
    // returns code for object literal for the passed argument list of key-value pairs
    object(...i) {
      const f = ["{"];
      for (const [b, O] of i)
        f.length > 1 && f.push(","), f.push(b), (b !== O || this.opts.es5) && (f.push(":"), (0, t.addCodeArg)(f, O));
      return f.push("}"), new t._Code(f);
    }
    // `if` clause (or statement if `thenBody` and, optionally, `elseBody` are passed)
    if(i, f, b) {
      if (this._blockNode(new p(i)), f && b)
        this.code(f).else().code(b).endIf();
      else if (f)
        this.code(f).endIf();
      else if (b)
        throw new Error('CodeGen: "else" body without "then" body');
      return this;
    }
    // `else if` clause - invalid without `if` or after `else` clauses
    elseIf(i) {
      return this._elseNode(new p(i));
    }
    // `else` clause - only valid after `if` or `else if` clauses
    else() {
      return this._elseNode(new g());
    }
    // end `if` statement (needed if gen.if was used only with condition)
    endIf() {
      return this._endBlockNode(p, g);
    }
    _for(i, f) {
      return this._blockNode(i), f && this.code(f).endFor(), this;
    }
    // a generic `for` clause (or statement if `forBody` is passed)
    for(i, f) {
      return this._for(new P(i), f);
    }
    // `for` statement for a range of values
    forRange(i, f, b, O, I = this.opts.es5 ? r.varKinds.var : r.varKinds.let) {
      const F = this._scope.toName(i);
      return this._for(new T(I, F, f, b), () => O(F));
    }
    // `for-of` statement (in es5 mode replace with a normal for loop)
    forOf(i, f, b, O = r.varKinds.const) {
      const I = this._scope.toName(i);
      if (this.opts.es5) {
        const F = f instanceof t.Name ? f : this.var("_arr", f);
        return this.forRange("_i", 0, (0, t._)`${F}.length`, (L) => {
          this.var(I, (0, t._)`${F}[${L}]`), b(I);
        });
      }
      return this._for(new R("of", O, I, f), () => b(I));
    }
    // `for-in` statement.
    // With option `ownProperties` replaced with a `for-of` loop for object keys
    forIn(i, f, b, O = this.opts.es5 ? r.varKinds.var : r.varKinds.const) {
      if (this.opts.ownProperties)
        return this.forOf(i, (0, t._)`Object.keys(${f})`, b);
      const I = this._scope.toName(i);
      return this._for(new R("in", O, I, f), () => b(I));
    }
    // end `for` loop
    endFor() {
      return this._endBlockNode(v);
    }
    // `label` statement
    label(i) {
      return this._leafNode(new d(i));
    }
    // `break` statement
    break(i) {
      return this._leafNode(new u(i));
    }
    // `return` statement
    return(i) {
      const f = new J();
      if (this._blockNode(f), this.code(i), f.nodes.length !== 1)
        throw new Error('CodeGen: "return" should have one node');
      return this._endBlockNode(J);
    }
    // `try` statement
    try(i, f, b) {
      if (!f && !b)
        throw new Error('CodeGen: "try" without "catch" and "finally"');
      const O = new re();
      if (this._blockNode(O), this.code(i), f) {
        const I = this.name("e");
        this._currNode = O.catch = new le(I), f(I);
      }
      return b && (this._currNode = O.finally = new ie(), this.code(b)), this._endBlockNode(le, ie);
    }
    // `throw` statement
    throw(i) {
      return this._leafNode(new h(i));
    }
    // start self-balancing block
    block(i, f) {
      return this._blockStarts.push(this._nodes.length), i && this.code(i).endBlock(f), this;
    }
    // end the current self-balancing block
    endBlock(i) {
      const f = this._blockStarts.pop();
      if (f === void 0)
        throw new Error("CodeGen: not in self-balancing block");
      const b = this._nodes.length - f;
      if (b < 0 || i !== void 0 && b !== i)
        throw new Error(`CodeGen: wrong number of nodes: ${b} vs ${i} expected`);
      return this._nodes.length = f, this;
    }
    // `function` heading (or definition if funcBody is passed)
    func(i, f = t.nil, b, O) {
      return this._blockNode(new V(i, f, b)), O && this.code(O).endFunc(), this;
    }
    // end function definition
    endFunc() {
      return this._endBlockNode(V);
    }
    optimize(i = 1) {
      for (; i-- > 0; )
        this._root.optimizeNodes(), this._root.optimizeNames(this._root.names, this._constants);
    }
    _leafNode(i) {
      return this._currNode.nodes.push(i), this;
    }
    _blockNode(i) {
      this._currNode.nodes.push(i), this._nodes.push(i);
    }
    _endBlockNode(i, f) {
      const b = this._currNode;
      if (b instanceof i || f && b instanceof f)
        return this._nodes.pop(), this;
      throw new Error(`CodeGen: not in block "${f ? `${i.kind}/${f.kind}` : i.kind}"`);
    }
    _elseNode(i) {
      const f = this._currNode;
      if (!(f instanceof p))
        throw new Error('CodeGen: "else" without "if"');
      return this._currNode = f.else = i, this;
    }
    get _root() {
      return this._nodes[0];
    }
    get _currNode() {
      const i = this._nodes;
      return i[i.length - 1];
    }
    set _currNode(i) {
      const f = this._nodes;
      f[f.length - 1] = i;
    }
  }
  e.CodeGen = z;
  function G($, i) {
    for (const f in i)
      $[f] = ($[f] || 0) + (i[f] || 0);
    return $;
  }
  function ae($, i) {
    return i instanceof t._CodeOrName ? G($, i.names) : $;
  }
  function H($, i, f) {
    if ($ instanceof t.Name)
      return b($);
    if (!O($))
      return $;
    return new t._Code($._items.reduce((I, F) => (F instanceof t.Name && (F = b(F)), F instanceof t._Code ? I.push(...F._items) : I.push(F), I), []));
    function b(I) {
      const F = f[I.str];
      return F === void 0 || i[I.str] !== 1 ? I : (delete i[I.str], F);
    }
    function O(I) {
      return I instanceof t._Code && I._items.some((F) => F instanceof t.Name && i[F.str] === 1 && f[F.str] !== void 0);
    }
  }
  function fe($, i) {
    for (const f in i)
      $[f] = ($[f] || 0) - (i[f] || 0);
  }
  function k($) {
    return typeof $ == "boolean" || typeof $ == "number" || $ === null ? !$ : (0, t._)`!${S($)}`;
  }
  e.not = k;
  const A = m(e.operators.AND);
  function U(...$) {
    return $.reduce(A);
  }
  e.and = U;
  const M = m(e.operators.OR);
  function N(...$) {
    return $.reduce(M);
  }
  e.or = N;
  function m($) {
    return (i, f) => i === t.nil ? f : f === t.nil ? i : (0, t._)`${S(i)} ${$} ${S(f)}`;
  }
  function S($) {
    return $ instanceof t.Name ? $ : (0, t._)`(${$})`;
  }
})(te);
var D = {};
Object.defineProperty(D, "__esModule", { value: !0 });
D.checkStrictMode = D.getErrorPath = D.Type = D.useFunc = D.setEvaluated = D.evaluatedPropsToName = D.mergeEvaluated = D.eachItem = D.unescapeJsonPointer = D.escapeJsonPointer = D.escapeFragment = D.unescapeFragment = D.schemaRefOrVal = D.schemaHasRulesButRef = D.schemaHasRules = D.checkUnknownRules = D.alwaysValidSchema = D.toHash = void 0;
const de = te, $_ = kn;
function y_(e) {
  const t = {};
  for (const r of e)
    t[r] = !0;
  return t;
}
D.toHash = y_;
function g_(e, t) {
  return typeof t == "boolean" ? t : Object.keys(t).length === 0 ? !0 : (dd(e, t), !fd(t, e.self.RULES.all));
}
D.alwaysValidSchema = g_;
function dd(e, t = e.schema) {
  const { opts: r, self: n } = e;
  if (!r.strictSchema || typeof t == "boolean")
    return;
  const s = n.RULES.keywords;
  for (const o in t)
    s[o] || md(e, `unknown keyword: "${o}"`);
}
D.checkUnknownRules = dd;
function fd(e, t) {
  if (typeof e == "boolean")
    return !e;
  for (const r in e)
    if (t[r])
      return !0;
  return !1;
}
D.schemaHasRules = fd;
function __(e, t) {
  if (typeof e == "boolean")
    return !e;
  for (const r in e)
    if (r !== "$ref" && t.all[r])
      return !0;
  return !1;
}
D.schemaHasRulesButRef = __;
function v_({ topSchemaRef: e, schemaPath: t }, r, n, s) {
  if (!s) {
    if (typeof r == "number" || typeof r == "boolean")
      return r;
    if (typeof r == "string")
      return (0, de._)`${r}`;
  }
  return (0, de._)`${e}${t}${(0, de.getProperty)(n)}`;
}
D.schemaRefOrVal = v_;
function w_(e) {
  return hd(decodeURIComponent(e));
}
D.unescapeFragment = w_;
function E_(e) {
  return encodeURIComponent(li(e));
}
D.escapeFragment = E_;
function li(e) {
  return typeof e == "number" ? `${e}` : e.replace(/~/g, "~0").replace(/\//g, "~1");
}
D.escapeJsonPointer = li;
function hd(e) {
  return e.replace(/~1/g, "/").replace(/~0/g, "~");
}
D.unescapeJsonPointer = hd;
function b_(e, t) {
  if (Array.isArray(e))
    for (const r of e)
      t(r);
  else
    t(e);
}
D.eachItem = b_;
function Jc({ mergeNames: e, mergeToName: t, mergeValues: r, resultToName: n }) {
  return (s, o, a, l) => {
    const c = a === void 0 ? o : a instanceof de.Name ? (o instanceof de.Name ? e(s, o, a) : t(s, o, a), a) : o instanceof de.Name ? (t(s, a, o), o) : r(o, a);
    return l === de.Name && !(c instanceof de.Name) ? n(s, c) : c;
  };
}
D.mergeEvaluated = {
  props: Jc({
    mergeNames: (e, t, r) => e.if((0, de._)`${r} !== true && ${t} !== undefined`, () => {
      e.if((0, de._)`${t} === true`, () => e.assign(r, !0), () => e.assign(r, (0, de._)`${r} || {}`).code((0, de._)`Object.assign(${r}, ${t})`));
    }),
    mergeToName: (e, t, r) => e.if((0, de._)`${r} !== true`, () => {
      t === !0 ? e.assign(r, !0) : (e.assign(r, (0, de._)`${r} || {}`), ui(e, r, t));
    }),
    mergeValues: (e, t) => e === !0 ? !0 : { ...e, ...t },
    resultToName: pd
  }),
  items: Jc({
    mergeNames: (e, t, r) => e.if((0, de._)`${r} !== true && ${t} !== undefined`, () => e.assign(r, (0, de._)`${t} === true ? true : ${r} > ${t} ? ${r} : ${t}`)),
    mergeToName: (e, t, r) => e.if((0, de._)`${r} !== true`, () => e.assign(r, t === !0 ? !0 : (0, de._)`${r} > ${t} ? ${r} : ${t}`)),
    mergeValues: (e, t) => e === !0 ? !0 : Math.max(e, t),
    resultToName: (e, t) => e.var("items", t)
  })
};
function pd(e, t) {
  if (t === !0)
    return e.var("props", !0);
  const r = e.var("props", (0, de._)`{}`);
  return t !== void 0 && ui(e, r, t), r;
}
D.evaluatedPropsToName = pd;
function ui(e, t, r) {
  Object.keys(r).forEach((n) => e.assign((0, de._)`${t}${(0, de.getProperty)(n)}`, !0));
}
D.setEvaluated = ui;
const Xc = {};
function S_(e, t) {
  return e.scopeValue("func", {
    ref: t,
    code: Xc[t.code] || (Xc[t.code] = new $_._Code(t.code))
  });
}
D.useFunc = S_;
var Ho;
(function(e) {
  e[e.Num = 0] = "Num", e[e.Str = 1] = "Str";
})(Ho || (D.Type = Ho = {}));
function P_(e, t, r) {
  if (e instanceof de.Name) {
    const n = t === Ho.Num;
    return r ? n ? (0, de._)`"[" + ${e} + "]"` : (0, de._)`"['" + ${e} + "']"` : n ? (0, de._)`"/" + ${e}` : (0, de._)`"/" + ${e}.replace(/~/g, "~0").replace(/\\//g, "~1")`;
  }
  return r ? (0, de.getProperty)(e).toString() : "/" + li(e);
}
D.getErrorPath = P_;
function md(e, t, r = e.opts.strictSchema) {
  if (r) {
    if (t = `strict mode: ${t}`, r === !0)
      throw new Error(t);
    e.self.logger.warn(t);
  }
}
D.checkStrictMode = md;
var gt = {};
Object.defineProperty(gt, "__esModule", { value: !0 });
const Ie = te, N_ = {
  // validation function arguments
  data: new Ie.Name("data"),
  // data passed to validation function
  // args passed from referencing schema
  valCxt: new Ie.Name("valCxt"),
  // validation/data context - should not be used directly, it is destructured to the names below
  instancePath: new Ie.Name("instancePath"),
  parentData: new Ie.Name("parentData"),
  parentDataProperty: new Ie.Name("parentDataProperty"),
  rootData: new Ie.Name("rootData"),
  // root data - same as the data passed to the first/top validation function
  dynamicAnchors: new Ie.Name("dynamicAnchors"),
  // used to support recursiveRef and dynamicRef
  // function scoped variables
  vErrors: new Ie.Name("vErrors"),
  // null or array of validation errors
  errors: new Ie.Name("errors"),
  // counter of validation errors
  this: new Ie.Name("this"),
  // "globals"
  self: new Ie.Name("self"),
  scope: new Ie.Name("scope"),
  // JTD serialize/parse name for JSON string and position
  json: new Ie.Name("json"),
  jsonPos: new Ie.Name("jsonPos"),
  jsonLen: new Ie.Name("jsonLen"),
  jsonPart: new Ie.Name("jsonPart")
};
gt.default = N_;
(function(e) {
  Object.defineProperty(e, "__esModule", { value: !0 }), e.extendErrors = e.resetErrorsCount = e.reportExtraError = e.reportError = e.keyword$DataError = e.keywordError = void 0;
  const t = te, r = D, n = gt;
  e.keywordError = {
    message: ({ keyword: g }) => (0, t.str)`must pass "${g}" keyword validation`
  }, e.keyword$DataError = {
    message: ({ keyword: g, schemaType: p }) => p ? (0, t.str)`"${g}" keyword must be ${p} ($data)` : (0, t.str)`"${g}" keyword is invalid ($data)`
  };
  function s(g, p = e.keywordError, v, P) {
    const { it: T } = g, { gen: R, compositeRule: V, allErrors: J } = T, re = h(g, p, v);
    P ?? (V || J) ? c(R, re) : d(T, (0, t._)`[${re}]`);
  }
  e.reportError = s;
  function o(g, p = e.keywordError, v) {
    const { it: P } = g, { gen: T, compositeRule: R, allErrors: V } = P, J = h(g, p, v);
    c(T, J), R || V || d(P, n.default.vErrors);
  }
  e.reportExtraError = o;
  function a(g, p) {
    g.assign(n.default.errors, p), g.if((0, t._)`${n.default.vErrors} !== null`, () => g.if(p, () => g.assign((0, t._)`${n.default.vErrors}.length`, p), () => g.assign(n.default.vErrors, null)));
  }
  e.resetErrorsCount = a;
  function l({ gen: g, keyword: p, schemaValue: v, data: P, errsCount: T, it: R }) {
    if (T === void 0)
      throw new Error("ajv implementation error");
    const V = g.name("err");
    g.forRange("i", T, n.default.errors, (J) => {
      g.const(V, (0, t._)`${n.default.vErrors}[${J}]`), g.if((0, t._)`${V}.instancePath === undefined`, () => g.assign((0, t._)`${V}.instancePath`, (0, t.strConcat)(n.default.instancePath, R.errorPath))), g.assign((0, t._)`${V}.schemaPath`, (0, t.str)`${R.errSchemaPath}/${p}`), R.opts.verbose && (g.assign((0, t._)`${V}.schema`, v), g.assign((0, t._)`${V}.data`, P));
    });
  }
  e.extendErrors = l;
  function c(g, p) {
    const v = g.const("err", p);
    g.if((0, t._)`${n.default.vErrors} === null`, () => g.assign(n.default.vErrors, (0, t._)`[${v}]`), (0, t._)`${n.default.vErrors}.push(${v})`), g.code((0, t._)`${n.default.errors}++`);
  }
  function d(g, p) {
    const { gen: v, validateName: P, schemaEnv: T } = g;
    T.$async ? v.throw((0, t._)`new ${g.ValidationError}(${p})`) : (v.assign((0, t._)`${P}.errors`, p), v.return(!1));
  }
  const u = {
    keyword: new t.Name("keyword"),
    schemaPath: new t.Name("schemaPath"),
    // also used in JTD errors
    params: new t.Name("params"),
    propertyName: new t.Name("propertyName"),
    message: new t.Name("message"),
    schema: new t.Name("schema"),
    parentSchema: new t.Name("parentSchema")
  };
  function h(g, p, v) {
    const { createErrors: P } = g.it;
    return P === !1 ? (0, t._)`{}` : E(g, p, v);
  }
  function E(g, p, v = {}) {
    const { gen: P, it: T } = g, R = [
      y(T, v),
      w(g, v)
    ];
    return _(g, p, R), P.object(...R);
  }
  function y({ errorPath: g }, { instancePath: p }) {
    const v = p ? (0, t.str)`${g}${(0, r.getErrorPath)(p, r.Type.Str)}` : g;
    return [n.default.instancePath, (0, t.strConcat)(n.default.instancePath, v)];
  }
  function w({ keyword: g, it: { errSchemaPath: p } }, { schemaPath: v, parentSchema: P }) {
    let T = P ? p : (0, t.str)`${p}/${g}`;
    return v && (T = (0, t.str)`${T}${(0, r.getErrorPath)(v, r.Type.Str)}`), [u.schemaPath, T];
  }
  function _(g, { params: p, message: v }, P) {
    const { keyword: T, data: R, schemaValue: V, it: J } = g, { opts: re, propertyName: le, topSchemaRef: ie, schemaPath: z } = J;
    P.push([u.keyword, T], [u.params, typeof p == "function" ? p(g) : p || (0, t._)`{}`]), re.messages && P.push([u.message, typeof v == "function" ? v(g) : v]), re.verbose && P.push([u.schema, V], [u.parentSchema, (0, t._)`${ie}${z}`], [n.default.data, R]), le && P.push([u.propertyName, le]);
  }
})(Fn);
Object.defineProperty(Yr, "__esModule", { value: !0 });
Yr.boolOrEmptySchema = Yr.topBoolOrEmptySchema = void 0;
const T_ = Fn, R_ = te, O_ = gt, I_ = {
  message: "boolean schema is false"
};
function j_(e) {
  const { gen: t, schema: r, validateName: n } = e;
  r === !1 ? $d(e, !1) : typeof r == "object" && r.$async === !0 ? t.return(O_.default.data) : (t.assign((0, R_._)`${n}.errors`, null), t.return(!0));
}
Yr.topBoolOrEmptySchema = j_;
function A_(e, t) {
  const { gen: r, schema: n } = e;
  n === !1 ? (r.var(t, !1), $d(e)) : r.var(t, !0);
}
Yr.boolOrEmptySchema = A_;
function $d(e, t) {
  const { gen: r, data: n } = e, s = {
    gen: r,
    keyword: "false schema",
    data: n,
    schema: !1,
    schemaCode: !1,
    schemaValue: !1,
    params: {},
    it: e
  };
  (0, T_.reportError)(s, I_, void 0, t);
}
var ve = {}, Sr = {};
Object.defineProperty(Sr, "__esModule", { value: !0 });
Sr.getRules = Sr.isJSONType = void 0;
const k_ = ["string", "number", "integer", "boolean", "null", "object", "array"], C_ = new Set(k_);
function D_(e) {
  return typeof e == "string" && C_.has(e);
}
Sr.isJSONType = D_;
function M_() {
  const e = {
    number: { type: "number", rules: [] },
    string: { type: "string", rules: [] },
    array: { type: "array", rules: [] },
    object: { type: "object", rules: [] }
  };
  return {
    types: { ...e, integer: !0, boolean: !0, null: !0 },
    rules: [{ rules: [] }, e.number, e.string, e.array, e.object],
    post: { rules: [] },
    all: {},
    keywords: {}
  };
}
Sr.getRules = M_;
var Pt = {};
Object.defineProperty(Pt, "__esModule", { value: !0 });
Pt.shouldUseRule = Pt.shouldUseGroup = Pt.schemaHasRulesForType = void 0;
function L_({ schema: e, self: t }, r) {
  const n = t.RULES.types[r];
  return n && n !== !0 && yd(e, n);
}
Pt.schemaHasRulesForType = L_;
function yd(e, t) {
  return t.rules.some((r) => gd(e, r));
}
Pt.shouldUseGroup = yd;
function gd(e, t) {
  var r;
  return e[t.keyword] !== void 0 || ((r = t.definition.implements) === null || r === void 0 ? void 0 : r.some((n) => e[n] !== void 0));
}
Pt.shouldUseRule = gd;
Object.defineProperty(ve, "__esModule", { value: !0 });
ve.reportTypeError = ve.checkDataTypes = ve.checkDataType = ve.coerceAndCheckDataType = ve.getJSONTypes = ve.getSchemaTypes = ve.DataType = void 0;
const V_ = Sr, F_ = Pt, z_ = Fn, ee = te, _d = D;
var Gr;
(function(e) {
  e[e.Correct = 0] = "Correct", e[e.Wrong = 1] = "Wrong";
})(Gr || (ve.DataType = Gr = {}));
function U_(e) {
  const t = vd(e.type);
  if (t.includes("null")) {
    if (e.nullable === !1)
      throw new Error("type: null contradicts nullable: false");
  } else {
    if (!t.length && e.nullable !== void 0)
      throw new Error('"nullable" cannot be used without "type"');
    e.nullable === !0 && t.push("null");
  }
  return t;
}
ve.getSchemaTypes = U_;
function vd(e) {
  const t = Array.isArray(e) ? e : e ? [e] : [];
  if (t.every(V_.isJSONType))
    return t;
  throw new Error("type must be JSONType or JSONType[]: " + t.join(","));
}
ve.getJSONTypes = vd;
function q_(e, t) {
  const { gen: r, data: n, opts: s } = e, o = K_(t, s.coerceTypes), a = t.length > 0 && !(o.length === 0 && t.length === 1 && (0, F_.schemaHasRulesForType)(e, t[0]));
  if (a) {
    const l = di(t, n, s.strictNumbers, Gr.Wrong);
    r.if(l, () => {
      o.length ? G_(e, t, o) : fi(e);
    });
  }
  return a;
}
ve.coerceAndCheckDataType = q_;
const wd = /* @__PURE__ */ new Set(["string", "number", "integer", "boolean", "null"]);
function K_(e, t) {
  return t ? e.filter((r) => wd.has(r) || t === "array" && r === "array") : [];
}
function G_(e, t, r) {
  const { gen: n, data: s, opts: o } = e, a = n.let("dataType", (0, ee._)`typeof ${s}`), l = n.let("coerced", (0, ee._)`undefined`);
  o.coerceTypes === "array" && n.if((0, ee._)`${a} == 'object' && Array.isArray(${s}) && ${s}.length == 1`, () => n.assign(s, (0, ee._)`${s}[0]`).assign(a, (0, ee._)`typeof ${s}`).if(di(t, s, o.strictNumbers), () => n.assign(l, s))), n.if((0, ee._)`${l} !== undefined`);
  for (const d of r)
    (wd.has(d) || d === "array" && o.coerceTypes === "array") && c(d);
  n.else(), fi(e), n.endIf(), n.if((0, ee._)`${l} !== undefined`, () => {
    n.assign(s, l), H_(e, l);
  });
  function c(d) {
    switch (d) {
      case "string":
        n.elseIf((0, ee._)`${a} == "number" || ${a} == "boolean"`).assign(l, (0, ee._)`"" + ${s}`).elseIf((0, ee._)`${s} === null`).assign(l, (0, ee._)`""`);
        return;
      case "number":
        n.elseIf((0, ee._)`${a} == "boolean" || ${s} === null
              || (${a} == "string" && ${s} && ${s} == +${s})`).assign(l, (0, ee._)`+${s}`);
        return;
      case "integer":
        n.elseIf((0, ee._)`${a} === "boolean" || ${s} === null
              || (${a} === "string" && ${s} && ${s} == +${s} && !(${s} % 1))`).assign(l, (0, ee._)`+${s}`);
        return;
      case "boolean":
        n.elseIf((0, ee._)`${s} === "false" || ${s} === 0 || ${s} === null`).assign(l, !1).elseIf((0, ee._)`${s} === "true" || ${s} === 1`).assign(l, !0);
        return;
      case "null":
        n.elseIf((0, ee._)`${s} === "" || ${s} === 0 || ${s} === false`), n.assign(l, null);
        return;
      case "array":
        n.elseIf((0, ee._)`${a} === "string" || ${a} === "number"
              || ${a} === "boolean" || ${s} === null`).assign(l, (0, ee._)`[${s}]`);
    }
  }
}
function H_({ gen: e, parentData: t, parentDataProperty: r }, n) {
  e.if((0, ee._)`${t} !== undefined`, () => e.assign((0, ee._)`${t}[${r}]`, n));
}
function Bo(e, t, r, n = Gr.Correct) {
  const s = n === Gr.Correct ? ee.operators.EQ : ee.operators.NEQ;
  let o;
  switch (e) {
    case "null":
      return (0, ee._)`${t} ${s} null`;
    case "array":
      o = (0, ee._)`Array.isArray(${t})`;
      break;
    case "object":
      o = (0, ee._)`${t} && typeof ${t} == "object" && !Array.isArray(${t})`;
      break;
    case "integer":
      o = a((0, ee._)`!(${t} % 1) && !isNaN(${t})`);
      break;
    case "number":
      o = a();
      break;
    default:
      return (0, ee._)`typeof ${t} ${s} ${e}`;
  }
  return n === Gr.Correct ? o : (0, ee.not)(o);
  function a(l = ee.nil) {
    return (0, ee.and)((0, ee._)`typeof ${t} == "number"`, l, r ? (0, ee._)`isFinite(${t})` : ee.nil);
  }
}
ve.checkDataType = Bo;
function di(e, t, r, n) {
  if (e.length === 1)
    return Bo(e[0], t, r, n);
  let s;
  const o = (0, _d.toHash)(e);
  if (o.array && o.object) {
    const a = (0, ee._)`typeof ${t} != "object"`;
    s = o.null ? a : (0, ee._)`!${t} || ${a}`, delete o.null, delete o.array, delete o.object;
  } else
    s = ee.nil;
  o.number && delete o.integer;
  for (const a in o)
    s = (0, ee.and)(s, Bo(a, t, r, n));
  return s;
}
ve.checkDataTypes = di;
const B_ = {
  message: ({ schema: e }) => `must be ${e}`,
  params: ({ schema: e, schemaValue: t }) => typeof e == "string" ? (0, ee._)`{type: ${e}}` : (0, ee._)`{type: ${t}}`
};
function fi(e) {
  const t = W_(e);
  (0, z_.reportError)(t, B_);
}
ve.reportTypeError = fi;
function W_(e) {
  const { gen: t, data: r, schema: n } = e, s = (0, _d.schemaRefOrVal)(e, n, "type");
  return {
    gen: t,
    keyword: "type",
    data: r,
    schema: n.type,
    schemaCode: s,
    schemaValue: s,
    parentSchema: n,
    params: {},
    it: e
  };
}
var Hs = {};
Object.defineProperty(Hs, "__esModule", { value: !0 });
Hs.assignDefaults = void 0;
const Or = te, J_ = D;
function X_(e, t) {
  const { properties: r, items: n } = e.schema;
  if (t === "object" && r)
    for (const s in r)
      Yc(e, s, r[s].default);
  else t === "array" && Array.isArray(n) && n.forEach((s, o) => Yc(e, o, s.default));
}
Hs.assignDefaults = X_;
function Yc(e, t, r) {
  const { gen: n, compositeRule: s, data: o, opts: a } = e;
  if (r === void 0)
    return;
  const l = (0, Or._)`${o}${(0, Or.getProperty)(t)}`;
  if (s) {
    (0, J_.checkStrictMode)(e, `default is ignored for: ${l}`);
    return;
  }
  let c = (0, Or._)`${l} === undefined`;
  a.useDefaults === "empty" && (c = (0, Or._)`${c} || ${l} === null || ${l} === ""`), n.if(c, (0, Or._)`${l} = ${(0, Or.stringify)(r)}`);
}
var $t = {}, se = {};
Object.defineProperty(se, "__esModule", { value: !0 });
se.validateUnion = se.validateArray = se.usePattern = se.callValidateCode = se.schemaProperties = se.allSchemaProperties = se.noPropertyInData = se.propertyInData = se.isOwnProperty = se.hasPropFunc = se.reportMissingProp = se.checkMissingProp = se.checkReportMissingProp = void 0;
const pe = te, hi = D, kt = gt, Y_ = D;
function Z_(e, t) {
  const { gen: r, data: n, it: s } = e;
  r.if(mi(r, n, t, s.opts.ownProperties), () => {
    e.setParams({ missingProperty: (0, pe._)`${t}` }, !0), e.error();
  });
}
se.checkReportMissingProp = Z_;
function Q_({ gen: e, data: t, it: { opts: r } }, n, s) {
  return (0, pe.or)(...n.map((o) => (0, pe.and)(mi(e, t, o, r.ownProperties), (0, pe._)`${s} = ${o}`)));
}
se.checkMissingProp = Q_;
function x_(e, t) {
  e.setParams({ missingProperty: t }, !0), e.error();
}
se.reportMissingProp = x_;
function Ed(e) {
  return e.scopeValue("func", {
    // eslint-disable-next-line @typescript-eslint/unbound-method
    ref: Object.prototype.hasOwnProperty,
    code: (0, pe._)`Object.prototype.hasOwnProperty`
  });
}
se.hasPropFunc = Ed;
function pi(e, t, r) {
  return (0, pe._)`${Ed(e)}.call(${t}, ${r})`;
}
se.isOwnProperty = pi;
function ev(e, t, r, n) {
  const s = (0, pe._)`${t}${(0, pe.getProperty)(r)} !== undefined`;
  return n ? (0, pe._)`${s} && ${pi(e, t, r)}` : s;
}
se.propertyInData = ev;
function mi(e, t, r, n) {
  const s = (0, pe._)`${t}${(0, pe.getProperty)(r)} === undefined`;
  return n ? (0, pe.or)(s, (0, pe.not)(pi(e, t, r))) : s;
}
se.noPropertyInData = mi;
function bd(e) {
  return e ? Object.keys(e).filter((t) => t !== "__proto__") : [];
}
se.allSchemaProperties = bd;
function tv(e, t) {
  return bd(t).filter((r) => !(0, hi.alwaysValidSchema)(e, t[r]));
}
se.schemaProperties = tv;
function rv({ schemaCode: e, data: t, it: { gen: r, topSchemaRef: n, schemaPath: s, errorPath: o }, it: a }, l, c, d) {
  const u = d ? (0, pe._)`${e}, ${t}, ${n}${s}` : t, h = [
    [kt.default.instancePath, (0, pe.strConcat)(kt.default.instancePath, o)],
    [kt.default.parentData, a.parentData],
    [kt.default.parentDataProperty, a.parentDataProperty],
    [kt.default.rootData, kt.default.rootData]
  ];
  a.opts.dynamicRef && h.push([kt.default.dynamicAnchors, kt.default.dynamicAnchors]);
  const E = (0, pe._)`${u}, ${r.object(...h)}`;
  return c !== pe.nil ? (0, pe._)`${l}.call(${c}, ${E})` : (0, pe._)`${l}(${E})`;
}
se.callValidateCode = rv;
const nv = (0, pe._)`new RegExp`;
function sv({ gen: e, it: { opts: t } }, r) {
  const n = t.unicodeRegExp ? "u" : "", { regExp: s } = t.code, o = s(r, n);
  return e.scopeValue("pattern", {
    key: o.toString(),
    ref: o,
    code: (0, pe._)`${s.code === "new RegExp" ? nv : (0, Y_.useFunc)(e, s)}(${r}, ${n})`
  });
}
se.usePattern = sv;
function ov(e) {
  const { gen: t, data: r, keyword: n, it: s } = e, o = t.name("valid");
  if (s.allErrors) {
    const l = t.let("valid", !0);
    return a(() => t.assign(l, !1)), l;
  }
  return t.var(o, !0), a(() => t.break()), o;
  function a(l) {
    const c = t.const("len", (0, pe._)`${r}.length`);
    t.forRange("i", 0, c, (d) => {
      e.subschema({
        keyword: n,
        dataProp: d,
        dataPropType: hi.Type.Num
      }, o), t.if((0, pe.not)(o), l);
    });
  }
}
se.validateArray = ov;
function av(e) {
  const { gen: t, schema: r, keyword: n, it: s } = e;
  if (!Array.isArray(r))
    throw new Error("ajv implementation error");
  if (r.some((c) => (0, hi.alwaysValidSchema)(s, c)) && !s.opts.unevaluated)
    return;
  const a = t.let("valid", !1), l = t.name("_valid");
  t.block(() => r.forEach((c, d) => {
    const u = e.subschema({
      keyword: n,
      schemaProp: d,
      compositeRule: !0
    }, l);
    t.assign(a, (0, pe._)`${a} || ${l}`), e.mergeValidEvaluated(u, l) || t.if((0, pe.not)(a));
  })), e.result(a, () => e.reset(), () => e.error(!0));
}
se.validateUnion = av;
Object.defineProperty($t, "__esModule", { value: !0 });
$t.validateKeywordUsage = $t.validSchemaType = $t.funcKeywordCode = $t.macroKeywordCode = void 0;
const De = te, fr = gt, iv = se, cv = Fn;
function lv(e, t) {
  const { gen: r, keyword: n, schema: s, parentSchema: o, it: a } = e, l = t.macro.call(a.self, s, o, a), c = Sd(r, n, l);
  a.opts.validateSchema !== !1 && a.self.validateSchema(l, !0);
  const d = r.name("valid");
  e.subschema({
    schema: l,
    schemaPath: De.nil,
    errSchemaPath: `${a.errSchemaPath}/${n}`,
    topSchemaRef: c,
    compositeRule: !0
  }, d), e.pass(d, () => e.error(!0));
}
$t.macroKeywordCode = lv;
function uv(e, t) {
  var r;
  const { gen: n, keyword: s, schema: o, parentSchema: a, $data: l, it: c } = e;
  fv(c, t);
  const d = !l && t.compile ? t.compile.call(c.self, o, a, c) : t.validate, u = Sd(n, s, d), h = n.let("valid");
  e.block$data(h, E), e.ok((r = t.valid) !== null && r !== void 0 ? r : h);
  function E() {
    if (t.errors === !1)
      _(), t.modifying && Zc(e), g(() => e.error());
    else {
      const p = t.async ? y() : w();
      t.modifying && Zc(e), g(() => dv(e, p));
    }
  }
  function y() {
    const p = n.let("ruleErrs", null);
    return n.try(() => _((0, De._)`await `), (v) => n.assign(h, !1).if((0, De._)`${v} instanceof ${c.ValidationError}`, () => n.assign(p, (0, De._)`${v}.errors`), () => n.throw(v))), p;
  }
  function w() {
    const p = (0, De._)`${u}.errors`;
    return n.assign(p, null), _(De.nil), p;
  }
  function _(p = t.async ? (0, De._)`await ` : De.nil) {
    const v = c.opts.passContext ? fr.default.this : fr.default.self, P = !("compile" in t && !l || t.schema === !1);
    n.assign(h, (0, De._)`${p}${(0, iv.callValidateCode)(e, u, v, P)}`, t.modifying);
  }
  function g(p) {
    var v;
    n.if((0, De.not)((v = t.valid) !== null && v !== void 0 ? v : h), p);
  }
}
$t.funcKeywordCode = uv;
function Zc(e) {
  const { gen: t, data: r, it: n } = e;
  t.if(n.parentData, () => t.assign(r, (0, De._)`${n.parentData}[${n.parentDataProperty}]`));
}
function dv(e, t) {
  const { gen: r } = e;
  r.if((0, De._)`Array.isArray(${t})`, () => {
    r.assign(fr.default.vErrors, (0, De._)`${fr.default.vErrors} === null ? ${t} : ${fr.default.vErrors}.concat(${t})`).assign(fr.default.errors, (0, De._)`${fr.default.vErrors}.length`), (0, cv.extendErrors)(e);
  }, () => e.error());
}
function fv({ schemaEnv: e }, t) {
  if (t.async && !e.$async)
    throw new Error("async keyword in sync schema");
}
function Sd(e, t, r) {
  if (r === void 0)
    throw new Error(`keyword "${t}" failed to compile`);
  return e.scopeValue("keyword", typeof r == "function" ? { ref: r } : { ref: r, code: (0, De.stringify)(r) });
}
function hv(e, t, r = !1) {
  return !t.length || t.some((n) => n === "array" ? Array.isArray(e) : n === "object" ? e && typeof e == "object" && !Array.isArray(e) : typeof e == n || r && typeof e > "u");
}
$t.validSchemaType = hv;
function pv({ schema: e, opts: t, self: r, errSchemaPath: n }, s, o) {
  if (Array.isArray(s.keyword) ? !s.keyword.includes(o) : s.keyword !== o)
    throw new Error("ajv implementation error");
  const a = s.dependencies;
  if (a != null && a.some((l) => !Object.prototype.hasOwnProperty.call(e, l)))
    throw new Error(`parent schema must have dependencies of ${o}: ${a.join(",")}`);
  if (s.validateSchema && !s.validateSchema(e[o])) {
    const c = `keyword "${o}" value is invalid at path "${n}": ` + r.errorsText(s.validateSchema.errors);
    if (t.validateSchema === "log")
      r.logger.error(c);
    else
      throw new Error(c);
  }
}
$t.validateKeywordUsage = pv;
var Ht = {};
Object.defineProperty(Ht, "__esModule", { value: !0 });
Ht.extendSubschemaMode = Ht.extendSubschemaData = Ht.getSubschema = void 0;
const ht = te, Pd = D;
function mv(e, { keyword: t, schemaProp: r, schema: n, schemaPath: s, errSchemaPath: o, topSchemaRef: a }) {
  if (t !== void 0 && n !== void 0)
    throw new Error('both "keyword" and "schema" passed, only one allowed');
  if (t !== void 0) {
    const l = e.schema[t];
    return r === void 0 ? {
      schema: l,
      schemaPath: (0, ht._)`${e.schemaPath}${(0, ht.getProperty)(t)}`,
      errSchemaPath: `${e.errSchemaPath}/${t}`
    } : {
      schema: l[r],
      schemaPath: (0, ht._)`${e.schemaPath}${(0, ht.getProperty)(t)}${(0, ht.getProperty)(r)}`,
      errSchemaPath: `${e.errSchemaPath}/${t}/${(0, Pd.escapeFragment)(r)}`
    };
  }
  if (n !== void 0) {
    if (s === void 0 || o === void 0 || a === void 0)
      throw new Error('"schemaPath", "errSchemaPath" and "topSchemaRef" are required with "schema"');
    return {
      schema: n,
      schemaPath: s,
      topSchemaRef: a,
      errSchemaPath: o
    };
  }
  throw new Error('either "keyword" or "schema" must be passed');
}
Ht.getSubschema = mv;
function $v(e, t, { dataProp: r, dataPropType: n, data: s, dataTypes: o, propertyName: a }) {
  if (s !== void 0 && r !== void 0)
    throw new Error('both "data" and "dataProp" passed, only one allowed');
  const { gen: l } = t;
  if (r !== void 0) {
    const { errorPath: d, dataPathArr: u, opts: h } = t, E = l.let("data", (0, ht._)`${t.data}${(0, ht.getProperty)(r)}`, !0);
    c(E), e.errorPath = (0, ht.str)`${d}${(0, Pd.getErrorPath)(r, n, h.jsPropertySyntax)}`, e.parentDataProperty = (0, ht._)`${r}`, e.dataPathArr = [...u, e.parentDataProperty];
  }
  if (s !== void 0) {
    const d = s instanceof ht.Name ? s : l.let("data", s, !0);
    c(d), a !== void 0 && (e.propertyName = a);
  }
  o && (e.dataTypes = o);
  function c(d) {
    e.data = d, e.dataLevel = t.dataLevel + 1, e.dataTypes = [], t.definedProperties = /* @__PURE__ */ new Set(), e.parentData = t.data, e.dataNames = [...t.dataNames, d];
  }
}
Ht.extendSubschemaData = $v;
function yv(e, { jtdDiscriminator: t, jtdMetadata: r, compositeRule: n, createErrors: s, allErrors: o }) {
  n !== void 0 && (e.compositeRule = n), s !== void 0 && (e.createErrors = s), o !== void 0 && (e.allErrors = o), e.jtdDiscriminator = t, e.jtdMetadata = r;
}
Ht.extendSubschemaMode = yv;
var Ne = {}, Nd = { exports: {} }, qt = Nd.exports = function(e, t, r) {
  typeof t == "function" && (r = t, t = {}), r = t.cb || r;
  var n = typeof r == "function" ? r : r.pre || function() {
  }, s = r.post || function() {
  };
  ms(t, n, s, e, "", e);
};
qt.keywords = {
  additionalItems: !0,
  items: !0,
  contains: !0,
  additionalProperties: !0,
  propertyNames: !0,
  not: !0,
  if: !0,
  then: !0,
  else: !0
};
qt.arrayKeywords = {
  items: !0,
  allOf: !0,
  anyOf: !0,
  oneOf: !0
};
qt.propsKeywords = {
  $defs: !0,
  definitions: !0,
  properties: !0,
  patternProperties: !0,
  dependencies: !0
};
qt.skipKeywords = {
  default: !0,
  enum: !0,
  const: !0,
  required: !0,
  maximum: !0,
  minimum: !0,
  exclusiveMaximum: !0,
  exclusiveMinimum: !0,
  multipleOf: !0,
  maxLength: !0,
  minLength: !0,
  pattern: !0,
  format: !0,
  maxItems: !0,
  minItems: !0,
  uniqueItems: !0,
  maxProperties: !0,
  minProperties: !0
};
function ms(e, t, r, n, s, o, a, l, c, d) {
  if (n && typeof n == "object" && !Array.isArray(n)) {
    t(n, s, o, a, l, c, d);
    for (var u in n) {
      var h = n[u];
      if (Array.isArray(h)) {
        if (u in qt.arrayKeywords)
          for (var E = 0; E < h.length; E++)
            ms(e, t, r, h[E], s + "/" + u + "/" + E, o, s, u, n, E);
      } else if (u in qt.propsKeywords) {
        if (h && typeof h == "object")
          for (var y in h)
            ms(e, t, r, h[y], s + "/" + u + "/" + gv(y), o, s, u, n, y);
      } else (u in qt.keywords || e.allKeys && !(u in qt.skipKeywords)) && ms(e, t, r, h, s + "/" + u, o, s, u, n);
    }
    r(n, s, o, a, l, c, d);
  }
}
function gv(e) {
  return e.replace(/~/g, "~0").replace(/\//g, "~1");
}
var _v = Nd.exports;
Object.defineProperty(Ne, "__esModule", { value: !0 });
Ne.getSchemaRefs = Ne.resolveUrl = Ne.normalizeId = Ne._getFullPath = Ne.getFullPath = Ne.inlineRef = void 0;
const vv = D, wv = Vs, Ev = _v, bv = /* @__PURE__ */ new Set([
  "type",
  "format",
  "pattern",
  "maxLength",
  "minLength",
  "maxProperties",
  "minProperties",
  "maxItems",
  "minItems",
  "maximum",
  "minimum",
  "uniqueItems",
  "multipleOf",
  "required",
  "enum",
  "const"
]);
function Sv(e, t = !0) {
  return typeof e == "boolean" ? !0 : t === !0 ? !Wo(e) : t ? Td(e) <= t : !1;
}
Ne.inlineRef = Sv;
const Pv = /* @__PURE__ */ new Set([
  "$ref",
  "$recursiveRef",
  "$recursiveAnchor",
  "$dynamicRef",
  "$dynamicAnchor"
]);
function Wo(e) {
  for (const t in e) {
    if (Pv.has(t))
      return !0;
    const r = e[t];
    if (Array.isArray(r) && r.some(Wo) || typeof r == "object" && Wo(r))
      return !0;
  }
  return !1;
}
function Td(e) {
  let t = 0;
  for (const r in e) {
    if (r === "$ref")
      return 1 / 0;
    if (t++, !bv.has(r) && (typeof e[r] == "object" && (0, vv.eachItem)(e[r], (n) => t += Td(n)), t === 1 / 0))
      return 1 / 0;
  }
  return t;
}
function Rd(e, t = "", r) {
  r !== !1 && (t = Hr(t));
  const n = e.parse(t);
  return Od(e, n);
}
Ne.getFullPath = Rd;
function Od(e, t) {
  return e.serialize(t).split("#")[0] + "#";
}
Ne._getFullPath = Od;
const Nv = /#\/?$/;
function Hr(e) {
  return e ? e.replace(Nv, "") : "";
}
Ne.normalizeId = Hr;
function Tv(e, t, r) {
  return r = Hr(r), e.resolve(t, r);
}
Ne.resolveUrl = Tv;
const Rv = /^[a-z_][-a-z0-9._]*$/i;
function Ov(e, t) {
  if (typeof e == "boolean")
    return {};
  const { schemaId: r, uriResolver: n } = this.opts, s = Hr(e[r] || t), o = { "": s }, a = Rd(n, s, !1), l = {}, c = /* @__PURE__ */ new Set();
  return Ev(e, { allKeys: !0 }, (h, E, y, w) => {
    if (w === void 0)
      return;
    const _ = a + E;
    let g = o[w];
    typeof h[r] == "string" && (g = p.call(this, h[r])), v.call(this, h.$anchor), v.call(this, h.$dynamicAnchor), o[E] = g;
    function p(P) {
      const T = this.opts.uriResolver.resolve;
      if (P = Hr(g ? T(g, P) : P), c.has(P))
        throw u(P);
      c.add(P);
      let R = this.refs[P];
      return typeof R == "string" && (R = this.refs[R]), typeof R == "object" ? d(h, R.schema, P) : P !== Hr(_) && (P[0] === "#" ? (d(h, l[P], P), l[P] = h) : this.refs[P] = _), P;
    }
    function v(P) {
      if (typeof P == "string") {
        if (!Rv.test(P))
          throw new Error(`invalid anchor "${P}"`);
        p.call(this, `#${P}`);
      }
    }
  }), l;
  function d(h, E, y) {
    if (E !== void 0 && !wv(h, E))
      throw u(y);
  }
  function u(h) {
    return new Error(`reference "${h}" resolves to more than one schema`);
  }
}
Ne.getSchemaRefs = Ov;
Object.defineProperty(ot, "__esModule", { value: !0 });
ot.getData = ot.KeywordCxt = ot.validateFunctionCode = void 0;
const Id = Yr, Qc = ve, $i = Pt, Ts = ve, Iv = Hs, Pn = $t, po = Ht, K = te, W = gt, jv = Ne, Nt = D, mn = Fn;
function Av(e) {
  if (kd(e) && (Cd(e), Ad(e))) {
    Dv(e);
    return;
  }
  jd(e, () => (0, Id.topBoolOrEmptySchema)(e));
}
ot.validateFunctionCode = Av;
function jd({ gen: e, validateName: t, schema: r, schemaEnv: n, opts: s }, o) {
  s.code.es5 ? e.func(t, (0, K._)`${W.default.data}, ${W.default.valCxt}`, n.$async, () => {
    e.code((0, K._)`"use strict"; ${xc(r, s)}`), Cv(e, s), e.code(o);
  }) : e.func(t, (0, K._)`${W.default.data}, ${kv(s)}`, n.$async, () => e.code(xc(r, s)).code(o));
}
function kv(e) {
  return (0, K._)`{${W.default.instancePath}="", ${W.default.parentData}, ${W.default.parentDataProperty}, ${W.default.rootData}=${W.default.data}${e.dynamicRef ? (0, K._)`, ${W.default.dynamicAnchors}={}` : K.nil}}={}`;
}
function Cv(e, t) {
  e.if(W.default.valCxt, () => {
    e.var(W.default.instancePath, (0, K._)`${W.default.valCxt}.${W.default.instancePath}`), e.var(W.default.parentData, (0, K._)`${W.default.valCxt}.${W.default.parentData}`), e.var(W.default.parentDataProperty, (0, K._)`${W.default.valCxt}.${W.default.parentDataProperty}`), e.var(W.default.rootData, (0, K._)`${W.default.valCxt}.${W.default.rootData}`), t.dynamicRef && e.var(W.default.dynamicAnchors, (0, K._)`${W.default.valCxt}.${W.default.dynamicAnchors}`);
  }, () => {
    e.var(W.default.instancePath, (0, K._)`""`), e.var(W.default.parentData, (0, K._)`undefined`), e.var(W.default.parentDataProperty, (0, K._)`undefined`), e.var(W.default.rootData, W.default.data), t.dynamicRef && e.var(W.default.dynamicAnchors, (0, K._)`{}`);
  });
}
function Dv(e) {
  const { schema: t, opts: r, gen: n } = e;
  jd(e, () => {
    r.$comment && t.$comment && Md(e), zv(e), n.let(W.default.vErrors, null), n.let(W.default.errors, 0), r.unevaluated && Mv(e), Dd(e), Kv(e);
  });
}
function Mv(e) {
  const { gen: t, validateName: r } = e;
  e.evaluated = t.const("evaluated", (0, K._)`${r}.evaluated`), t.if((0, K._)`${e.evaluated}.dynamicProps`, () => t.assign((0, K._)`${e.evaluated}.props`, (0, K._)`undefined`)), t.if((0, K._)`${e.evaluated}.dynamicItems`, () => t.assign((0, K._)`${e.evaluated}.items`, (0, K._)`undefined`));
}
function xc(e, t) {
  const r = typeof e == "object" && e[t.schemaId];
  return r && (t.code.source || t.code.process) ? (0, K._)`/*# sourceURL=${r} */` : K.nil;
}
function Lv(e, t) {
  if (kd(e) && (Cd(e), Ad(e))) {
    Vv(e, t);
    return;
  }
  (0, Id.boolOrEmptySchema)(e, t);
}
function Ad({ schema: e, self: t }) {
  if (typeof e == "boolean")
    return !e;
  for (const r in e)
    if (t.RULES.all[r])
      return !0;
  return !1;
}
function kd(e) {
  return typeof e.schema != "boolean";
}
function Vv(e, t) {
  const { schema: r, gen: n, opts: s } = e;
  s.$comment && r.$comment && Md(e), Uv(e), qv(e);
  const o = n.const("_errs", W.default.errors);
  Dd(e, o), n.var(t, (0, K._)`${o} === ${W.default.errors}`);
}
function Cd(e) {
  (0, Nt.checkUnknownRules)(e), Fv(e);
}
function Dd(e, t) {
  if (e.opts.jtd)
    return el(e, [], !1, t);
  const r = (0, Qc.getSchemaTypes)(e.schema), n = (0, Qc.coerceAndCheckDataType)(e, r);
  el(e, r, !n, t);
}
function Fv(e) {
  const { schema: t, errSchemaPath: r, opts: n, self: s } = e;
  t.$ref && n.ignoreKeywordsWithRef && (0, Nt.schemaHasRulesButRef)(t, s.RULES) && s.logger.warn(`$ref: keywords ignored in schema at path "${r}"`);
}
function zv(e) {
  const { schema: t, opts: r } = e;
  t.default !== void 0 && r.useDefaults && r.strictSchema && (0, Nt.checkStrictMode)(e, "default is ignored in the schema root");
}
function Uv(e) {
  const t = e.schema[e.opts.schemaId];
  t && (e.baseId = (0, jv.resolveUrl)(e.opts.uriResolver, e.baseId, t));
}
function qv(e) {
  if (e.schema.$async && !e.schemaEnv.$async)
    throw new Error("async schema in sync schema");
}
function Md({ gen: e, schemaEnv: t, schema: r, errSchemaPath: n, opts: s }) {
  const o = r.$comment;
  if (s.$comment === !0)
    e.code((0, K._)`${W.default.self}.logger.log(${o})`);
  else if (typeof s.$comment == "function") {
    const a = (0, K.str)`${n}/$comment`, l = e.scopeValue("root", { ref: t.root });
    e.code((0, K._)`${W.default.self}.opts.$comment(${o}, ${a}, ${l}.schema)`);
  }
}
function Kv(e) {
  const { gen: t, schemaEnv: r, validateName: n, ValidationError: s, opts: o } = e;
  r.$async ? t.if((0, K._)`${W.default.errors} === 0`, () => t.return(W.default.data), () => t.throw((0, K._)`new ${s}(${W.default.vErrors})`)) : (t.assign((0, K._)`${n}.errors`, W.default.vErrors), o.unevaluated && Gv(e), t.return((0, K._)`${W.default.errors} === 0`));
}
function Gv({ gen: e, evaluated: t, props: r, items: n }) {
  r instanceof K.Name && e.assign((0, K._)`${t}.props`, r), n instanceof K.Name && e.assign((0, K._)`${t}.items`, n);
}
function el(e, t, r, n) {
  const { gen: s, schema: o, data: a, allErrors: l, opts: c, self: d } = e, { RULES: u } = d;
  if (o.$ref && (c.ignoreKeywordsWithRef || !(0, Nt.schemaHasRulesButRef)(o, u))) {
    s.block(() => Fd(e, "$ref", u.all.$ref.definition));
    return;
  }
  c.jtd || Hv(e, t), s.block(() => {
    for (const E of u.rules)
      h(E);
    h(u.post);
  });
  function h(E) {
    (0, $i.shouldUseGroup)(o, E) && (E.type ? (s.if((0, Ts.checkDataType)(E.type, a, c.strictNumbers)), tl(e, E), t.length === 1 && t[0] === E.type && r && (s.else(), (0, Ts.reportTypeError)(e)), s.endIf()) : tl(e, E), l || s.if((0, K._)`${W.default.errors} === ${n || 0}`));
  }
}
function tl(e, t) {
  const { gen: r, schema: n, opts: { useDefaults: s } } = e;
  s && (0, Iv.assignDefaults)(e, t.type), r.block(() => {
    for (const o of t.rules)
      (0, $i.shouldUseRule)(n, o) && Fd(e, o.keyword, o.definition, t.type);
  });
}
function Hv(e, t) {
  e.schemaEnv.meta || !e.opts.strictTypes || (Bv(e, t), e.opts.allowUnionTypes || Wv(e, t), Jv(e, e.dataTypes));
}
function Bv(e, t) {
  if (t.length) {
    if (!e.dataTypes.length) {
      e.dataTypes = t;
      return;
    }
    t.forEach((r) => {
      Ld(e.dataTypes, r) || yi(e, `type "${r}" not allowed by context "${e.dataTypes.join(",")}"`);
    }), Yv(e, t);
  }
}
function Wv(e, t) {
  t.length > 1 && !(t.length === 2 && t.includes("null")) && yi(e, "use allowUnionTypes to allow union type keyword");
}
function Jv(e, t) {
  const r = e.self.RULES.all;
  for (const n in r) {
    const s = r[n];
    if (typeof s == "object" && (0, $i.shouldUseRule)(e.schema, s)) {
      const { type: o } = s.definition;
      o.length && !o.some((a) => Xv(t, a)) && yi(e, `missing type "${o.join(",")}" for keyword "${n}"`);
    }
  }
}
function Xv(e, t) {
  return e.includes(t) || t === "number" && e.includes("integer");
}
function Ld(e, t) {
  return e.includes(t) || t === "integer" && e.includes("number");
}
function Yv(e, t) {
  const r = [];
  for (const n of e.dataTypes)
    Ld(t, n) ? r.push(n) : t.includes("integer") && n === "number" && r.push("integer");
  e.dataTypes = r;
}
function yi(e, t) {
  const r = e.schemaEnv.baseId + e.errSchemaPath;
  t += ` at "${r}" (strictTypes)`, (0, Nt.checkStrictMode)(e, t, e.opts.strictTypes);
}
class Vd {
  constructor(t, r, n) {
    if ((0, Pn.validateKeywordUsage)(t, r, n), this.gen = t.gen, this.allErrors = t.allErrors, this.keyword = n, this.data = t.data, this.schema = t.schema[n], this.$data = r.$data && t.opts.$data && this.schema && this.schema.$data, this.schemaValue = (0, Nt.schemaRefOrVal)(t, this.schema, n, this.$data), this.schemaType = r.schemaType, this.parentSchema = t.schema, this.params = {}, this.it = t, this.def = r, this.$data)
      this.schemaCode = t.gen.const("vSchema", zd(this.$data, t));
    else if (this.schemaCode = this.schemaValue, !(0, Pn.validSchemaType)(this.schema, r.schemaType, r.allowUndefined))
      throw new Error(`${n} value must be ${JSON.stringify(r.schemaType)}`);
    ("code" in r ? r.trackErrors : r.errors !== !1) && (this.errsCount = t.gen.const("_errs", W.default.errors));
  }
  result(t, r, n) {
    this.failResult((0, K.not)(t), r, n);
  }
  failResult(t, r, n) {
    this.gen.if(t), n ? n() : this.error(), r ? (this.gen.else(), r(), this.allErrors && this.gen.endIf()) : this.allErrors ? this.gen.endIf() : this.gen.else();
  }
  pass(t, r) {
    this.failResult((0, K.not)(t), void 0, r);
  }
  fail(t) {
    if (t === void 0) {
      this.error(), this.allErrors || this.gen.if(!1);
      return;
    }
    this.gen.if(t), this.error(), this.allErrors ? this.gen.endIf() : this.gen.else();
  }
  fail$data(t) {
    if (!this.$data)
      return this.fail(t);
    const { schemaCode: r } = this;
    this.fail((0, K._)`${r} !== undefined && (${(0, K.or)(this.invalid$data(), t)})`);
  }
  error(t, r, n) {
    if (r) {
      this.setParams(r), this._error(t, n), this.setParams({});
      return;
    }
    this._error(t, n);
  }
  _error(t, r) {
    (t ? mn.reportExtraError : mn.reportError)(this, this.def.error, r);
  }
  $dataError() {
    (0, mn.reportError)(this, this.def.$dataError || mn.keyword$DataError);
  }
  reset() {
    if (this.errsCount === void 0)
      throw new Error('add "trackErrors" to keyword definition');
    (0, mn.resetErrorsCount)(this.gen, this.errsCount);
  }
  ok(t) {
    this.allErrors || this.gen.if(t);
  }
  setParams(t, r) {
    r ? Object.assign(this.params, t) : this.params = t;
  }
  block$data(t, r, n = K.nil) {
    this.gen.block(() => {
      this.check$data(t, n), r();
    });
  }
  check$data(t = K.nil, r = K.nil) {
    if (!this.$data)
      return;
    const { gen: n, schemaCode: s, schemaType: o, def: a } = this;
    n.if((0, K.or)((0, K._)`${s} === undefined`, r)), t !== K.nil && n.assign(t, !0), (o.length || a.validateSchema) && (n.elseIf(this.invalid$data()), this.$dataError(), t !== K.nil && n.assign(t, !1)), n.else();
  }
  invalid$data() {
    const { gen: t, schemaCode: r, schemaType: n, def: s, it: o } = this;
    return (0, K.or)(a(), l());
    function a() {
      if (n.length) {
        if (!(r instanceof K.Name))
          throw new Error("ajv implementation error");
        const c = Array.isArray(n) ? n : [n];
        return (0, K._)`${(0, Ts.checkDataTypes)(c, r, o.opts.strictNumbers, Ts.DataType.Wrong)}`;
      }
      return K.nil;
    }
    function l() {
      if (s.validateSchema) {
        const c = t.scopeValue("validate$data", { ref: s.validateSchema });
        return (0, K._)`!${c}(${r})`;
      }
      return K.nil;
    }
  }
  subschema(t, r) {
    const n = (0, po.getSubschema)(this.it, t);
    (0, po.extendSubschemaData)(n, this.it, t), (0, po.extendSubschemaMode)(n, t);
    const s = { ...this.it, ...n, items: void 0, props: void 0 };
    return Lv(s, r), s;
  }
  mergeEvaluated(t, r) {
    const { it: n, gen: s } = this;
    n.opts.unevaluated && (n.props !== !0 && t.props !== void 0 && (n.props = Nt.mergeEvaluated.props(s, t.props, n.props, r)), n.items !== !0 && t.items !== void 0 && (n.items = Nt.mergeEvaluated.items(s, t.items, n.items, r)));
  }
  mergeValidEvaluated(t, r) {
    const { it: n, gen: s } = this;
    if (n.opts.unevaluated && (n.props !== !0 || n.items !== !0))
      return s.if(r, () => this.mergeEvaluated(t, K.Name)), !0;
  }
}
ot.KeywordCxt = Vd;
function Fd(e, t, r, n) {
  const s = new Vd(e, r, t);
  "code" in r ? r.code(s, n) : s.$data && r.validate ? (0, Pn.funcKeywordCode)(s, r) : "macro" in r ? (0, Pn.macroKeywordCode)(s, r) : (r.compile || r.validate) && (0, Pn.funcKeywordCode)(s, r);
}
const Zv = /^\/(?:[^~]|~0|~1)*$/, Qv = /^([0-9]+)(#|\/(?:[^~]|~0|~1)*)?$/;
function zd(e, { dataLevel: t, dataNames: r, dataPathArr: n }) {
  let s, o;
  if (e === "")
    return W.default.rootData;
  if (e[0] === "/") {
    if (!Zv.test(e))
      throw new Error(`Invalid JSON-pointer: ${e}`);
    s = e, o = W.default.rootData;
  } else {
    const d = Qv.exec(e);
    if (!d)
      throw new Error(`Invalid JSON-pointer: ${e}`);
    const u = +d[1];
    if (s = d[2], s === "#") {
      if (u >= t)
        throw new Error(c("property/index", u));
      return n[t - u];
    }
    if (u > t)
      throw new Error(c("data", u));
    if (o = r[t - u], !s)
      return o;
  }
  let a = o;
  const l = s.split("/");
  for (const d of l)
    d && (o = (0, K._)`${o}${(0, K.getProperty)((0, Nt.unescapeJsonPointer)(d))}`, a = (0, K._)`${a} && ${o}`);
  return a;
  function c(d, u) {
    return `Cannot access ${d} ${u} levels up, current level is ${t}`;
  }
}
ot.getData = zd;
var zn = {};
Object.defineProperty(zn, "__esModule", { value: !0 });
class xv extends Error {
  constructor(t) {
    super("validation failed"), this.errors = t, this.ajv = this.validation = !0;
  }
}
zn.default = xv;
var on = {};
Object.defineProperty(on, "__esModule", { value: !0 });
const mo = Ne;
class ew extends Error {
  constructor(t, r, n, s) {
    super(s || `can't resolve reference ${n} from id ${r}`), this.missingRef = (0, mo.resolveUrl)(t, r, n), this.missingSchema = (0, mo.normalizeId)((0, mo.getFullPath)(t, this.missingRef));
  }
}
on.default = ew;
var Ue = {};
Object.defineProperty(Ue, "__esModule", { value: !0 });
Ue.resolveSchema = Ue.getCompilingSchema = Ue.resolveRef = Ue.compileSchema = Ue.SchemaEnv = void 0;
const Ze = te, tw = zn, ir = gt, tt = Ne, rl = D, rw = ot;
class Bs {
  constructor(t) {
    var r;
    this.refs = {}, this.dynamicAnchors = {};
    let n;
    typeof t.schema == "object" && (n = t.schema), this.schema = t.schema, this.schemaId = t.schemaId, this.root = t.root || this, this.baseId = (r = t.baseId) !== null && r !== void 0 ? r : (0, tt.normalizeId)(n == null ? void 0 : n[t.schemaId || "$id"]), this.schemaPath = t.schemaPath, this.localRefs = t.localRefs, this.meta = t.meta, this.$async = n == null ? void 0 : n.$async, this.refs = {};
  }
}
Ue.SchemaEnv = Bs;
function gi(e) {
  const t = Ud.call(this, e);
  if (t)
    return t;
  const r = (0, tt.getFullPath)(this.opts.uriResolver, e.root.baseId), { es5: n, lines: s } = this.opts.code, { ownProperties: o } = this.opts, a = new Ze.CodeGen(this.scope, { es5: n, lines: s, ownProperties: o });
  let l;
  e.$async && (l = a.scopeValue("Error", {
    ref: tw.default,
    code: (0, Ze._)`require("ajv/dist/runtime/validation_error").default`
  }));
  const c = a.scopeName("validate");
  e.validateName = c;
  const d = {
    gen: a,
    allErrors: this.opts.allErrors,
    data: ir.default.data,
    parentData: ir.default.parentData,
    parentDataProperty: ir.default.parentDataProperty,
    dataNames: [ir.default.data],
    dataPathArr: [Ze.nil],
    // TODO can its length be used as dataLevel if nil is removed?
    dataLevel: 0,
    dataTypes: [],
    definedProperties: /* @__PURE__ */ new Set(),
    topSchemaRef: a.scopeValue("schema", this.opts.code.source === !0 ? { ref: e.schema, code: (0, Ze.stringify)(e.schema) } : { ref: e.schema }),
    validateName: c,
    ValidationError: l,
    schema: e.schema,
    schemaEnv: e,
    rootId: r,
    baseId: e.baseId || r,
    schemaPath: Ze.nil,
    errSchemaPath: e.schemaPath || (this.opts.jtd ? "" : "#"),
    errorPath: (0, Ze._)`""`,
    opts: this.opts,
    self: this
  };
  let u;
  try {
    this._compilations.add(e), (0, rw.validateFunctionCode)(d), a.optimize(this.opts.code.optimize);
    const h = a.toString();
    u = `${a.scopeRefs(ir.default.scope)}return ${h}`, this.opts.code.process && (u = this.opts.code.process(u, e));
    const y = new Function(`${ir.default.self}`, `${ir.default.scope}`, u)(this, this.scope.get());
    if (this.scope.value(c, { ref: y }), y.errors = null, y.schema = e.schema, y.schemaEnv = e, e.$async && (y.$async = !0), this.opts.code.source === !0 && (y.source = { validateName: c, validateCode: h, scopeValues: a._values }), this.opts.unevaluated) {
      const { props: w, items: _ } = d;
      y.evaluated = {
        props: w instanceof Ze.Name ? void 0 : w,
        items: _ instanceof Ze.Name ? void 0 : _,
        dynamicProps: w instanceof Ze.Name,
        dynamicItems: _ instanceof Ze.Name
      }, y.source && (y.source.evaluated = (0, Ze.stringify)(y.evaluated));
    }
    return e.validate = y, e;
  } catch (h) {
    throw delete e.validate, delete e.validateName, u && this.logger.error("Error compiling schema, function code:", u), h;
  } finally {
    this._compilations.delete(e);
  }
}
Ue.compileSchema = gi;
function nw(e, t, r) {
  var n;
  r = (0, tt.resolveUrl)(this.opts.uriResolver, t, r);
  const s = e.refs[r];
  if (s)
    return s;
  let o = aw.call(this, e, r);
  if (o === void 0) {
    const a = (n = e.localRefs) === null || n === void 0 ? void 0 : n[r], { schemaId: l } = this.opts;
    a && (o = new Bs({ schema: a, schemaId: l, root: e, baseId: t }));
  }
  if (o !== void 0)
    return e.refs[r] = sw.call(this, o);
}
Ue.resolveRef = nw;
function sw(e) {
  return (0, tt.inlineRef)(e.schema, this.opts.inlineRefs) ? e.schema : e.validate ? e : gi.call(this, e);
}
function Ud(e) {
  for (const t of this._compilations)
    if (ow(t, e))
      return t;
}
Ue.getCompilingSchema = Ud;
function ow(e, t) {
  return e.schema === t.schema && e.root === t.root && e.baseId === t.baseId;
}
function aw(e, t) {
  let r;
  for (; typeof (r = this.refs[t]) == "string"; )
    t = r;
  return r || this.schemas[t] || Ws.call(this, e, t);
}
function Ws(e, t) {
  const r = this.opts.uriResolver.parse(t), n = (0, tt._getFullPath)(this.opts.uriResolver, r);
  let s = (0, tt.getFullPath)(this.opts.uriResolver, e.baseId, void 0);
  if (Object.keys(e.schema).length > 0 && n === s)
    return $o.call(this, r, e);
  const o = (0, tt.normalizeId)(n), a = this.refs[o] || this.schemas[o];
  if (typeof a == "string") {
    const l = Ws.call(this, e, a);
    return typeof (l == null ? void 0 : l.schema) != "object" ? void 0 : $o.call(this, r, l);
  }
  if (typeof (a == null ? void 0 : a.schema) == "object") {
    if (a.validate || gi.call(this, a), o === (0, tt.normalizeId)(t)) {
      const { schema: l } = a, { schemaId: c } = this.opts, d = l[c];
      return d && (s = (0, tt.resolveUrl)(this.opts.uriResolver, s, d)), new Bs({ schema: l, schemaId: c, root: e, baseId: s });
    }
    return $o.call(this, r, a);
  }
}
Ue.resolveSchema = Ws;
const iw = /* @__PURE__ */ new Set([
  "properties",
  "patternProperties",
  "enum",
  "dependencies",
  "definitions"
]);
function $o(e, { baseId: t, schema: r, root: n }) {
  var s;
  if (((s = e.fragment) === null || s === void 0 ? void 0 : s[0]) !== "/")
    return;
  for (const l of e.fragment.slice(1).split("/")) {
    if (typeof r == "boolean")
      return;
    const c = r[(0, rl.unescapeFragment)(l)];
    if (c === void 0)
      return;
    r = c;
    const d = typeof r == "object" && r[this.opts.schemaId];
    !iw.has(l) && d && (t = (0, tt.resolveUrl)(this.opts.uriResolver, t, d));
  }
  let o;
  if (typeof r != "boolean" && r.$ref && !(0, rl.schemaHasRulesButRef)(r, this.RULES)) {
    const l = (0, tt.resolveUrl)(this.opts.uriResolver, t, r.$ref);
    o = Ws.call(this, n, l);
  }
  const { schemaId: a } = this.opts;
  if (o = o || new Bs({ schema: r, schemaId: a, root: n, baseId: t }), o.schema !== o.root.schema)
    return o;
}
const cw = "https://raw.githubusercontent.com/ajv-validator/ajv/master/lib/refs/data.json#", lw = "Meta-schema for $data reference (JSON AnySchema extension proposal)", uw = "object", dw = [
  "$data"
], fw = {
  $data: {
    type: "string",
    anyOf: [
      {
        format: "relative-json-pointer"
      },
      {
        format: "json-pointer"
      }
    ]
  }
}, hw = !1, pw = {
  $id: cw,
  description: lw,
  type: uw,
  required: dw,
  properties: fw,
  additionalProperties: hw
};
var _i = {};
Object.defineProperty(_i, "__esModule", { value: !0 });
const qd = Zu;
qd.code = 'require("ajv/dist/runtime/uri").default';
_i.default = qd;
(function(e) {
  Object.defineProperty(e, "__esModule", { value: !0 }), e.CodeGen = e.Name = e.nil = e.stringify = e.str = e._ = e.KeywordCxt = void 0;
  var t = ot;
  Object.defineProperty(e, "KeywordCxt", { enumerable: !0, get: function() {
    return t.KeywordCxt;
  } });
  var r = te;
  Object.defineProperty(e, "_", { enumerable: !0, get: function() {
    return r._;
  } }), Object.defineProperty(e, "str", { enumerable: !0, get: function() {
    return r.str;
  } }), Object.defineProperty(e, "stringify", { enumerable: !0, get: function() {
    return r.stringify;
  } }), Object.defineProperty(e, "nil", { enumerable: !0, get: function() {
    return r.nil;
  } }), Object.defineProperty(e, "Name", { enumerable: !0, get: function() {
    return r.Name;
  } }), Object.defineProperty(e, "CodeGen", { enumerable: !0, get: function() {
    return r.CodeGen;
  } });
  const n = zn, s = on, o = Sr, a = Ue, l = te, c = Ne, d = ve, u = D, h = pw, E = _i, y = (N, m) => new RegExp(N, m);
  y.code = "new RegExp";
  const w = ["removeAdditional", "useDefaults", "coerceTypes"], _ = /* @__PURE__ */ new Set([
    "validate",
    "serialize",
    "parse",
    "wrapper",
    "root",
    "schema",
    "keyword",
    "pattern",
    "formats",
    "validate$data",
    "func",
    "obj",
    "Error"
  ]), g = {
    errorDataPath: "",
    format: "`validateFormats: false` can be used instead.",
    nullable: '"nullable" keyword is supported by default.',
    jsonPointers: "Deprecated jsPropertySyntax can be used instead.",
    extendRefs: "Deprecated ignoreKeywordsWithRef can be used instead.",
    missingRefs: "Pass empty schema with $id that should be ignored to ajv.addSchema.",
    processCode: "Use option `code: {process: (code, schemaEnv: object) => string}`",
    sourceCode: "Use option `code: {source: true}`",
    strictDefaults: "It is default now, see option `strict`.",
    strictKeywords: "It is default now, see option `strict`.",
    uniqueItems: '"uniqueItems" keyword is always validated.',
    unknownFormats: "Disable strict mode or pass `true` to `ajv.addFormat` (or `formats` option).",
    cache: "Map is used as cache, schema object as key.",
    serialize: "Map is used as cache, schema object as key.",
    ajvErrors: "It is default now."
  }, p = {
    ignoreKeywordsWithRef: "",
    jsPropertySyntax: "",
    unicode: '"minLength"/"maxLength" account for unicode characters by default.'
  }, v = 200;
  function P(N) {
    var m, S, $, i, f, b, O, I, F, L, oe, qe, Bt, Wt, Jt, Xt, Yt, Zt, Qt, xt, er, tr, rr, nr, sr;
    const Je = N.strict, or = (m = N.code) === null || m === void 0 ? void 0 : m.optimize, ln = or === !0 || or === void 0 ? 1 : or || 0, un = ($ = (S = N.code) === null || S === void 0 ? void 0 : S.regExp) !== null && $ !== void 0 ? $ : y, ro = (i = N.uriResolver) !== null && i !== void 0 ? i : E.default;
    return {
      strictSchema: (b = (f = N.strictSchema) !== null && f !== void 0 ? f : Je) !== null && b !== void 0 ? b : !0,
      strictNumbers: (I = (O = N.strictNumbers) !== null && O !== void 0 ? O : Je) !== null && I !== void 0 ? I : !0,
      strictTypes: (L = (F = N.strictTypes) !== null && F !== void 0 ? F : Je) !== null && L !== void 0 ? L : "log",
      strictTuples: (qe = (oe = N.strictTuples) !== null && oe !== void 0 ? oe : Je) !== null && qe !== void 0 ? qe : "log",
      strictRequired: (Wt = (Bt = N.strictRequired) !== null && Bt !== void 0 ? Bt : Je) !== null && Wt !== void 0 ? Wt : !1,
      code: N.code ? { ...N.code, optimize: ln, regExp: un } : { optimize: ln, regExp: un },
      loopRequired: (Jt = N.loopRequired) !== null && Jt !== void 0 ? Jt : v,
      loopEnum: (Xt = N.loopEnum) !== null && Xt !== void 0 ? Xt : v,
      meta: (Yt = N.meta) !== null && Yt !== void 0 ? Yt : !0,
      messages: (Zt = N.messages) !== null && Zt !== void 0 ? Zt : !0,
      inlineRefs: (Qt = N.inlineRefs) !== null && Qt !== void 0 ? Qt : !0,
      schemaId: (xt = N.schemaId) !== null && xt !== void 0 ? xt : "$id",
      addUsedSchema: (er = N.addUsedSchema) !== null && er !== void 0 ? er : !0,
      validateSchema: (tr = N.validateSchema) !== null && tr !== void 0 ? tr : !0,
      validateFormats: (rr = N.validateFormats) !== null && rr !== void 0 ? rr : !0,
      unicodeRegExp: (nr = N.unicodeRegExp) !== null && nr !== void 0 ? nr : !0,
      int32range: (sr = N.int32range) !== null && sr !== void 0 ? sr : !0,
      uriResolver: ro
    };
  }
  class T {
    constructor(m = {}) {
      this.schemas = {}, this.refs = {}, this.formats = /* @__PURE__ */ Object.create(null), this._compilations = /* @__PURE__ */ new Set(), this._loading = {}, this._cache = /* @__PURE__ */ new Map(), m = this.opts = { ...m, ...P(m) };
      const { es5: S, lines: $ } = this.opts.code;
      this.scope = new l.ValueScope({ scope: {}, prefixes: _, es5: S, lines: $ }), this.logger = G(m.logger);
      const i = m.validateFormats;
      m.validateFormats = !1, this.RULES = (0, o.getRules)(), R.call(this, g, m, "NOT SUPPORTED"), R.call(this, p, m, "DEPRECATED", "warn"), this._metaOpts = ie.call(this), m.formats && re.call(this), this._addVocabularies(), this._addDefaultMetaSchema(), m.keywords && le.call(this, m.keywords), typeof m.meta == "object" && this.addMetaSchema(m.meta), J.call(this), m.validateFormats = i;
    }
    _addVocabularies() {
      this.addKeyword("$async");
    }
    _addDefaultMetaSchema() {
      const { $data: m, meta: S, schemaId: $ } = this.opts;
      let i = h;
      $ === "id" && (i = { ...h }, i.id = i.$id, delete i.$id), S && m && this.addMetaSchema(i, i[$], !1);
    }
    defaultMeta() {
      const { meta: m, schemaId: S } = this.opts;
      return this.opts.defaultMeta = typeof m == "object" ? m[S] || m : void 0;
    }
    validate(m, S) {
      let $;
      if (typeof m == "string") {
        if ($ = this.getSchema(m), !$)
          throw new Error(`no schema with key or ref "${m}"`);
      } else
        $ = this.compile(m);
      const i = $(S);
      return "$async" in $ || (this.errors = $.errors), i;
    }
    compile(m, S) {
      const $ = this._addSchema(m, S);
      return $.validate || this._compileSchemaEnv($);
    }
    compileAsync(m, S) {
      if (typeof this.opts.loadSchema != "function")
        throw new Error("options.loadSchema should be a function");
      const { loadSchema: $ } = this.opts;
      return i.call(this, m, S);
      async function i(L, oe) {
        await f.call(this, L.$schema);
        const qe = this._addSchema(L, oe);
        return qe.validate || b.call(this, qe);
      }
      async function f(L) {
        L && !this.getSchema(L) && await i.call(this, { $ref: L }, !0);
      }
      async function b(L) {
        try {
          return this._compileSchemaEnv(L);
        } catch (oe) {
          if (!(oe instanceof s.default))
            throw oe;
          return O.call(this, oe), await I.call(this, oe.missingSchema), b.call(this, L);
        }
      }
      function O({ missingSchema: L, missingRef: oe }) {
        if (this.refs[L])
          throw new Error(`AnySchema ${L} is loaded but ${oe} cannot be resolved`);
      }
      async function I(L) {
        const oe = await F.call(this, L);
        this.refs[L] || await f.call(this, oe.$schema), this.refs[L] || this.addSchema(oe, L, S);
      }
      async function F(L) {
        const oe = this._loading[L];
        if (oe)
          return oe;
        try {
          return await (this._loading[L] = $(L));
        } finally {
          delete this._loading[L];
        }
      }
    }
    // Adds schema to the instance
    addSchema(m, S, $, i = this.opts.validateSchema) {
      if (Array.isArray(m)) {
        for (const b of m)
          this.addSchema(b, void 0, $, i);
        return this;
      }
      let f;
      if (typeof m == "object") {
        const { schemaId: b } = this.opts;
        if (f = m[b], f !== void 0 && typeof f != "string")
          throw new Error(`schema ${b} must be string`);
      }
      return S = (0, c.normalizeId)(S || f), this._checkUnique(S), this.schemas[S] = this._addSchema(m, $, S, i, !0), this;
    }
    // Add schema that will be used to validate other schemas
    // options in META_IGNORE_OPTIONS are alway set to false
    addMetaSchema(m, S, $ = this.opts.validateSchema) {
      return this.addSchema(m, S, !0, $), this;
    }
    //  Validate schema against its meta-schema
    validateSchema(m, S) {
      if (typeof m == "boolean")
        return !0;
      let $;
      if ($ = m.$schema, $ !== void 0 && typeof $ != "string")
        throw new Error("$schema must be a string");
      if ($ = $ || this.opts.defaultMeta || this.defaultMeta(), !$)
        return this.logger.warn("meta-schema not available"), this.errors = null, !0;
      const i = this.validate($, m);
      if (!i && S) {
        const f = "schema is invalid: " + this.errorsText();
        if (this.opts.validateSchema === "log")
          this.logger.error(f);
        else
          throw new Error(f);
      }
      return i;
    }
    // Get compiled schema by `key` or `ref`.
    // (`key` that was passed to `addSchema` or full schema reference - `schema.$id` or resolved id)
    getSchema(m) {
      let S;
      for (; typeof (S = V.call(this, m)) == "string"; )
        m = S;
      if (S === void 0) {
        const { schemaId: $ } = this.opts, i = new a.SchemaEnv({ schema: {}, schemaId: $ });
        if (S = a.resolveSchema.call(this, i, m), !S)
          return;
        this.refs[m] = S;
      }
      return S.validate || this._compileSchemaEnv(S);
    }
    // Remove cached schema(s).
    // If no parameter is passed all schemas but meta-schemas are removed.
    // If RegExp is passed all schemas with key/id matching pattern but meta-schemas are removed.
    // Even if schema is referenced by other schemas it still can be removed as other schemas have local references.
    removeSchema(m) {
      if (m instanceof RegExp)
        return this._removeAllSchemas(this.schemas, m), this._removeAllSchemas(this.refs, m), this;
      switch (typeof m) {
        case "undefined":
          return this._removeAllSchemas(this.schemas), this._removeAllSchemas(this.refs), this._cache.clear(), this;
        case "string": {
          const S = V.call(this, m);
          return typeof S == "object" && this._cache.delete(S.schema), delete this.schemas[m], delete this.refs[m], this;
        }
        case "object": {
          const S = m;
          this._cache.delete(S);
          let $ = m[this.opts.schemaId];
          return $ && ($ = (0, c.normalizeId)($), delete this.schemas[$], delete this.refs[$]), this;
        }
        default:
          throw new Error("ajv.removeSchema: invalid parameter");
      }
    }
    // add "vocabulary" - a collection of keywords
    addVocabulary(m) {
      for (const S of m)
        this.addKeyword(S);
      return this;
    }
    addKeyword(m, S) {
      let $;
      if (typeof m == "string")
        $ = m, typeof S == "object" && (this.logger.warn("these parameters are deprecated, see docs for addKeyword"), S.keyword = $);
      else if (typeof m == "object" && S === void 0) {
        if (S = m, $ = S.keyword, Array.isArray($) && !$.length)
          throw new Error("addKeywords: keyword must be string or non-empty array");
      } else
        throw new Error("invalid addKeywords parameters");
      if (H.call(this, $, S), !S)
        return (0, u.eachItem)($, (f) => fe.call(this, f)), this;
      A.call(this, S);
      const i = {
        ...S,
        type: (0, d.getJSONTypes)(S.type),
        schemaType: (0, d.getJSONTypes)(S.schemaType)
      };
      return (0, u.eachItem)($, i.type.length === 0 ? (f) => fe.call(this, f, i) : (f) => i.type.forEach((b) => fe.call(this, f, i, b))), this;
    }
    getKeyword(m) {
      const S = this.RULES.all[m];
      return typeof S == "object" ? S.definition : !!S;
    }
    // Remove keyword
    removeKeyword(m) {
      const { RULES: S } = this;
      delete S.keywords[m], delete S.all[m];
      for (const $ of S.rules) {
        const i = $.rules.findIndex((f) => f.keyword === m);
        i >= 0 && $.rules.splice(i, 1);
      }
      return this;
    }
    // Add format
    addFormat(m, S) {
      return typeof S == "string" && (S = new RegExp(S)), this.formats[m] = S, this;
    }
    errorsText(m = this.errors, { separator: S = ", ", dataVar: $ = "data" } = {}) {
      return !m || m.length === 0 ? "No errors" : m.map((i) => `${$}${i.instancePath} ${i.message}`).reduce((i, f) => i + S + f);
    }
    $dataMetaSchema(m, S) {
      const $ = this.RULES.all;
      m = JSON.parse(JSON.stringify(m));
      for (const i of S) {
        const f = i.split("/").slice(1);
        let b = m;
        for (const O of f)
          b = b[O];
        for (const O in $) {
          const I = $[O];
          if (typeof I != "object")
            continue;
          const { $data: F } = I.definition, L = b[O];
          F && L && (b[O] = M(L));
        }
      }
      return m;
    }
    _removeAllSchemas(m, S) {
      for (const $ in m) {
        const i = m[$];
        (!S || S.test($)) && (typeof i == "string" ? delete m[$] : i && !i.meta && (this._cache.delete(i.schema), delete m[$]));
      }
    }
    _addSchema(m, S, $, i = this.opts.validateSchema, f = this.opts.addUsedSchema) {
      let b;
      const { schemaId: O } = this.opts;
      if (typeof m == "object")
        b = m[O];
      else {
        if (this.opts.jtd)
          throw new Error("schema must be object");
        if (typeof m != "boolean")
          throw new Error("schema must be object or boolean");
      }
      let I = this._cache.get(m);
      if (I !== void 0)
        return I;
      $ = (0, c.normalizeId)(b || $);
      const F = c.getSchemaRefs.call(this, m, $);
      return I = new a.SchemaEnv({ schema: m, schemaId: O, meta: S, baseId: $, localRefs: F }), this._cache.set(I.schema, I), f && !$.startsWith("#") && ($ && this._checkUnique($), this.refs[$] = I), i && this.validateSchema(m, !0), I;
    }
    _checkUnique(m) {
      if (this.schemas[m] || this.refs[m])
        throw new Error(`schema with key or id "${m}" already exists`);
    }
    _compileSchemaEnv(m) {
      if (m.meta ? this._compileMetaSchema(m) : a.compileSchema.call(this, m), !m.validate)
        throw new Error("ajv implementation error");
      return m.validate;
    }
    _compileMetaSchema(m) {
      const S = this.opts;
      this.opts = this._metaOpts;
      try {
        a.compileSchema.call(this, m);
      } finally {
        this.opts = S;
      }
    }
  }
  T.ValidationError = n.default, T.MissingRefError = s.default, e.default = T;
  function R(N, m, S, $ = "error") {
    for (const i in N) {
      const f = i;
      f in m && this.logger[$](`${S}: option ${i}. ${N[f]}`);
    }
  }
  function V(N) {
    return N = (0, c.normalizeId)(N), this.schemas[N] || this.refs[N];
  }
  function J() {
    const N = this.opts.schemas;
    if (N)
      if (Array.isArray(N))
        this.addSchema(N);
      else
        for (const m in N)
          this.addSchema(N[m], m);
  }
  function re() {
    for (const N in this.opts.formats) {
      const m = this.opts.formats[N];
      m && this.addFormat(N, m);
    }
  }
  function le(N) {
    if (Array.isArray(N)) {
      this.addVocabulary(N);
      return;
    }
    this.logger.warn("keywords option as map is deprecated, pass array");
    for (const m in N) {
      const S = N[m];
      S.keyword || (S.keyword = m), this.addKeyword(S);
    }
  }
  function ie() {
    const N = { ...this.opts };
    for (const m of w)
      delete N[m];
    return N;
  }
  const z = { log() {
  }, warn() {
  }, error() {
  } };
  function G(N) {
    if (N === !1)
      return z;
    if (N === void 0)
      return console;
    if (N.log && N.warn && N.error)
      return N;
    throw new Error("logger must implement log, warn and error methods");
  }
  const ae = /^[a-z_$][a-z0-9_$:-]*$/i;
  function H(N, m) {
    const { RULES: S } = this;
    if ((0, u.eachItem)(N, ($) => {
      if (S.keywords[$])
        throw new Error(`Keyword ${$} is already defined`);
      if (!ae.test($))
        throw new Error(`Keyword ${$} has invalid name`);
    }), !!m && m.$data && !("code" in m || "validate" in m))
      throw new Error('$data keyword must have "code" or "validate" function');
  }
  function fe(N, m, S) {
    var $;
    const i = m == null ? void 0 : m.post;
    if (S && i)
      throw new Error('keyword with "post" flag cannot have "type"');
    const { RULES: f } = this;
    let b = i ? f.post : f.rules.find(({ type: I }) => I === S);
    if (b || (b = { type: S, rules: [] }, f.rules.push(b)), f.keywords[N] = !0, !m)
      return;
    const O = {
      keyword: N,
      definition: {
        ...m,
        type: (0, d.getJSONTypes)(m.type),
        schemaType: (0, d.getJSONTypes)(m.schemaType)
      }
    };
    m.before ? k.call(this, b, O, m.before) : b.rules.push(O), f.all[N] = O, ($ = m.implements) === null || $ === void 0 || $.forEach((I) => this.addKeyword(I));
  }
  function k(N, m, S) {
    const $ = N.rules.findIndex((i) => i.keyword === S);
    $ >= 0 ? N.rules.splice($, 0, m) : (N.rules.push(m), this.logger.warn(`rule ${S} is not defined`));
  }
  function A(N) {
    let { metaSchema: m } = N;
    m !== void 0 && (N.$data && this.opts.$data && (m = M(m)), N.validateSchema = this.compile(m, !0));
  }
  const U = {
    $ref: "https://raw.githubusercontent.com/ajv-validator/ajv/master/lib/refs/data.json#"
  };
  function M(N) {
    return { anyOf: [N, U] };
  }
})(ud);
var vi = {}, wi = {}, Ei = {};
Object.defineProperty(Ei, "__esModule", { value: !0 });
const mw = {
  keyword: "id",
  code() {
    throw new Error('NOT SUPPORTED: keyword "id", use "$id" for schema ID');
  }
};
Ei.default = mw;
var Pr = {};
Object.defineProperty(Pr, "__esModule", { value: !0 });
Pr.callRef = Pr.getValidate = void 0;
const $w = on, nl = se, ze = te, Ir = gt, sl = Ue, Zn = D, yw = {
  keyword: "$ref",
  schemaType: "string",
  code(e) {
    const { gen: t, schema: r, it: n } = e, { baseId: s, schemaEnv: o, validateName: a, opts: l, self: c } = n, { root: d } = o;
    if ((r === "#" || r === "#/") && s === d.baseId)
      return h();
    const u = sl.resolveRef.call(c, d, s, r);
    if (u === void 0)
      throw new $w.default(n.opts.uriResolver, s, r);
    if (u instanceof sl.SchemaEnv)
      return E(u);
    return y(u);
    function h() {
      if (o === d)
        return $s(e, a, o, o.$async);
      const w = t.scopeValue("root", { ref: d });
      return $s(e, (0, ze._)`${w}.validate`, d, d.$async);
    }
    function E(w) {
      const _ = Kd(e, w);
      $s(e, _, w, w.$async);
    }
    function y(w) {
      const _ = t.scopeValue("schema", l.code.source === !0 ? { ref: w, code: (0, ze.stringify)(w) } : { ref: w }), g = t.name("valid"), p = e.subschema({
        schema: w,
        dataTypes: [],
        schemaPath: ze.nil,
        topSchemaRef: _,
        errSchemaPath: r
      }, g);
      e.mergeEvaluated(p), e.ok(g);
    }
  }
};
function Kd(e, t) {
  const { gen: r } = e;
  return t.validate ? r.scopeValue("validate", { ref: t.validate }) : (0, ze._)`${r.scopeValue("wrapper", { ref: t })}.validate`;
}
Pr.getValidate = Kd;
function $s(e, t, r, n) {
  const { gen: s, it: o } = e, { allErrors: a, schemaEnv: l, opts: c } = o, d = c.passContext ? Ir.default.this : ze.nil;
  n ? u() : h();
  function u() {
    if (!l.$async)
      throw new Error("async schema referenced by sync schema");
    const w = s.let("valid");
    s.try(() => {
      s.code((0, ze._)`await ${(0, nl.callValidateCode)(e, t, d)}`), y(t), a || s.assign(w, !0);
    }, (_) => {
      s.if((0, ze._)`!(${_} instanceof ${o.ValidationError})`, () => s.throw(_)), E(_), a || s.assign(w, !1);
    }), e.ok(w);
  }
  function h() {
    e.result((0, nl.callValidateCode)(e, t, d), () => y(t), () => E(t));
  }
  function E(w) {
    const _ = (0, ze._)`${w}.errors`;
    s.assign(Ir.default.vErrors, (0, ze._)`${Ir.default.vErrors} === null ? ${_} : ${Ir.default.vErrors}.concat(${_})`), s.assign(Ir.default.errors, (0, ze._)`${Ir.default.vErrors}.length`);
  }
  function y(w) {
    var _;
    if (!o.opts.unevaluated)
      return;
    const g = (_ = r == null ? void 0 : r.validate) === null || _ === void 0 ? void 0 : _.evaluated;
    if (o.props !== !0)
      if (g && !g.dynamicProps)
        g.props !== void 0 && (o.props = Zn.mergeEvaluated.props(s, g.props, o.props));
      else {
        const p = s.var("props", (0, ze._)`${w}.evaluated.props`);
        o.props = Zn.mergeEvaluated.props(s, p, o.props, ze.Name);
      }
    if (o.items !== !0)
      if (g && !g.dynamicItems)
        g.items !== void 0 && (o.items = Zn.mergeEvaluated.items(s, g.items, o.items));
      else {
        const p = s.var("items", (0, ze._)`${w}.evaluated.items`);
        o.items = Zn.mergeEvaluated.items(s, p, o.items, ze.Name);
      }
  }
}
Pr.callRef = $s;
Pr.default = yw;
Object.defineProperty(wi, "__esModule", { value: !0 });
const gw = Ei, _w = Pr, vw = [
  "$schema",
  "$id",
  "$defs",
  "$vocabulary",
  { keyword: "$comment" },
  "definitions",
  gw.default,
  _w.default
];
wi.default = vw;
var bi = {}, Si = {};
Object.defineProperty(Si, "__esModule", { value: !0 });
const Rs = te, Ct = Rs.operators, Os = {
  maximum: { okStr: "<=", ok: Ct.LTE, fail: Ct.GT },
  minimum: { okStr: ">=", ok: Ct.GTE, fail: Ct.LT },
  exclusiveMaximum: { okStr: "<", ok: Ct.LT, fail: Ct.GTE },
  exclusiveMinimum: { okStr: ">", ok: Ct.GT, fail: Ct.LTE }
}, ww = {
  message: ({ keyword: e, schemaCode: t }) => (0, Rs.str)`must be ${Os[e].okStr} ${t}`,
  params: ({ keyword: e, schemaCode: t }) => (0, Rs._)`{comparison: ${Os[e].okStr}, limit: ${t}}`
}, Ew = {
  keyword: Object.keys(Os),
  type: "number",
  schemaType: "number",
  $data: !0,
  error: ww,
  code(e) {
    const { keyword: t, data: r, schemaCode: n } = e;
    e.fail$data((0, Rs._)`${r} ${Os[t].fail} ${n} || isNaN(${r})`);
  }
};
Si.default = Ew;
var Pi = {};
Object.defineProperty(Pi, "__esModule", { value: !0 });
const Nn = te, bw = {
  message: ({ schemaCode: e }) => (0, Nn.str)`must be multiple of ${e}`,
  params: ({ schemaCode: e }) => (0, Nn._)`{multipleOf: ${e}}`
}, Sw = {
  keyword: "multipleOf",
  type: "number",
  schemaType: "number",
  $data: !0,
  error: bw,
  code(e) {
    const { gen: t, data: r, schemaCode: n, it: s } = e, o = s.opts.multipleOfPrecision, a = t.let("res"), l = o ? (0, Nn._)`Math.abs(Math.round(${a}) - ${a}) > 1e-${o}` : (0, Nn._)`${a} !== parseInt(${a})`;
    e.fail$data((0, Nn._)`(${n} === 0 || (${a} = ${r}/${n}, ${l}))`);
  }
};
Pi.default = Sw;
var Ni = {}, Ti = {};
Object.defineProperty(Ti, "__esModule", { value: !0 });
function Gd(e) {
  const t = e.length;
  let r = 0, n = 0, s;
  for (; n < t; )
    r++, s = e.charCodeAt(n++), s >= 55296 && s <= 56319 && n < t && (s = e.charCodeAt(n), (s & 64512) === 56320 && n++);
  return r;
}
Ti.default = Gd;
Gd.code = 'require("ajv/dist/runtime/ucs2length").default';
Object.defineProperty(Ni, "__esModule", { value: !0 });
const hr = te, Pw = D, Nw = Ti, Tw = {
  message({ keyword: e, schemaCode: t }) {
    const r = e === "maxLength" ? "more" : "fewer";
    return (0, hr.str)`must NOT have ${r} than ${t} characters`;
  },
  params: ({ schemaCode: e }) => (0, hr._)`{limit: ${e}}`
}, Rw = {
  keyword: ["maxLength", "minLength"],
  type: "string",
  schemaType: "number",
  $data: !0,
  error: Tw,
  code(e) {
    const { keyword: t, data: r, schemaCode: n, it: s } = e, o = t === "maxLength" ? hr.operators.GT : hr.operators.LT, a = s.opts.unicode === !1 ? (0, hr._)`${r}.length` : (0, hr._)`${(0, Pw.useFunc)(e.gen, Nw.default)}(${r})`;
    e.fail$data((0, hr._)`${a} ${o} ${n}`);
  }
};
Ni.default = Rw;
var Ri = {};
Object.defineProperty(Ri, "__esModule", { value: !0 });
const Ow = se, Iw = D, Lr = te, jw = {
  message: ({ schemaCode: e }) => (0, Lr.str)`must match pattern "${e}"`,
  params: ({ schemaCode: e }) => (0, Lr._)`{pattern: ${e}}`
}, Aw = {
  keyword: "pattern",
  type: "string",
  schemaType: "string",
  $data: !0,
  error: jw,
  code(e) {
    const { gen: t, data: r, $data: n, schema: s, schemaCode: o, it: a } = e, l = a.opts.unicodeRegExp ? "u" : "";
    if (n) {
      const { regExp: c } = a.opts.code, d = c.code === "new RegExp" ? (0, Lr._)`new RegExp` : (0, Iw.useFunc)(t, c), u = t.let("valid");
      t.try(() => t.assign(u, (0, Lr._)`${d}(${o}, ${l}).test(${r})`), () => t.assign(u, !1)), e.fail$data((0, Lr._)`!${u}`);
    } else {
      const c = (0, Ow.usePattern)(e, s);
      e.fail$data((0, Lr._)`!${c}.test(${r})`);
    }
  }
};
Ri.default = Aw;
var Oi = {};
Object.defineProperty(Oi, "__esModule", { value: !0 });
const Tn = te, kw = {
  message({ keyword: e, schemaCode: t }) {
    const r = e === "maxProperties" ? "more" : "fewer";
    return (0, Tn.str)`must NOT have ${r} than ${t} properties`;
  },
  params: ({ schemaCode: e }) => (0, Tn._)`{limit: ${e}}`
}, Cw = {
  keyword: ["maxProperties", "minProperties"],
  type: "object",
  schemaType: "number",
  $data: !0,
  error: kw,
  code(e) {
    const { keyword: t, data: r, schemaCode: n } = e, s = t === "maxProperties" ? Tn.operators.GT : Tn.operators.LT;
    e.fail$data((0, Tn._)`Object.keys(${r}).length ${s} ${n}`);
  }
};
Oi.default = Cw;
var Ii = {};
Object.defineProperty(Ii, "__esModule", { value: !0 });
const $n = se, Rn = te, Dw = D, Mw = {
  message: ({ params: { missingProperty: e } }) => (0, Rn.str)`must have required property '${e}'`,
  params: ({ params: { missingProperty: e } }) => (0, Rn._)`{missingProperty: ${e}}`
}, Lw = {
  keyword: "required",
  type: "object",
  schemaType: "array",
  $data: !0,
  error: Mw,
  code(e) {
    const { gen: t, schema: r, schemaCode: n, data: s, $data: o, it: a } = e, { opts: l } = a;
    if (!o && r.length === 0)
      return;
    const c = r.length >= l.loopRequired;
    if (a.allErrors ? d() : u(), l.strictRequired) {
      const y = e.parentSchema.properties, { definedProperties: w } = e.it;
      for (const _ of r)
        if ((y == null ? void 0 : y[_]) === void 0 && !w.has(_)) {
          const g = a.schemaEnv.baseId + a.errSchemaPath, p = `required property "${_}" is not defined at "${g}" (strictRequired)`;
          (0, Dw.checkStrictMode)(a, p, a.opts.strictRequired);
        }
    }
    function d() {
      if (c || o)
        e.block$data(Rn.nil, h);
      else
        for (const y of r)
          (0, $n.checkReportMissingProp)(e, y);
    }
    function u() {
      const y = t.let("missing");
      if (c || o) {
        const w = t.let("valid", !0);
        e.block$data(w, () => E(y, w)), e.ok(w);
      } else
        t.if((0, $n.checkMissingProp)(e, r, y)), (0, $n.reportMissingProp)(e, y), t.else();
    }
    function h() {
      t.forOf("prop", n, (y) => {
        e.setParams({ missingProperty: y }), t.if((0, $n.noPropertyInData)(t, s, y, l.ownProperties), () => e.error());
      });
    }
    function E(y, w) {
      e.setParams({ missingProperty: y }), t.forOf(y, n, () => {
        t.assign(w, (0, $n.propertyInData)(t, s, y, l.ownProperties)), t.if((0, Rn.not)(w), () => {
          e.error(), t.break();
        });
      }, Rn.nil);
    }
  }
};
Ii.default = Lw;
var ji = {};
Object.defineProperty(ji, "__esModule", { value: !0 });
const On = te, Vw = {
  message({ keyword: e, schemaCode: t }) {
    const r = e === "maxItems" ? "more" : "fewer";
    return (0, On.str)`must NOT have ${r} than ${t} items`;
  },
  params: ({ schemaCode: e }) => (0, On._)`{limit: ${e}}`
}, Fw = {
  keyword: ["maxItems", "minItems"],
  type: "array",
  schemaType: "number",
  $data: !0,
  error: Vw,
  code(e) {
    const { keyword: t, data: r, schemaCode: n } = e, s = t === "maxItems" ? On.operators.GT : On.operators.LT;
    e.fail$data((0, On._)`${r}.length ${s} ${n}`);
  }
};
ji.default = Fw;
var Ai = {}, Un = {};
Object.defineProperty(Un, "__esModule", { value: !0 });
const Hd = Vs;
Hd.code = 'require("ajv/dist/runtime/equal").default';
Un.default = Hd;
Object.defineProperty(Ai, "__esModule", { value: !0 });
const yo = ve, Se = te, zw = D, Uw = Un, qw = {
  message: ({ params: { i: e, j: t } }) => (0, Se.str)`must NOT have duplicate items (items ## ${t} and ${e} are identical)`,
  params: ({ params: { i: e, j: t } }) => (0, Se._)`{i: ${e}, j: ${t}}`
}, Kw = {
  keyword: "uniqueItems",
  type: "array",
  schemaType: "boolean",
  $data: !0,
  error: qw,
  code(e) {
    const { gen: t, data: r, $data: n, schema: s, parentSchema: o, schemaCode: a, it: l } = e;
    if (!n && !s)
      return;
    const c = t.let("valid"), d = o.items ? (0, yo.getSchemaTypes)(o.items) : [];
    e.block$data(c, u, (0, Se._)`${a} === false`), e.ok(c);
    function u() {
      const w = t.let("i", (0, Se._)`${r}.length`), _ = t.let("j");
      e.setParams({ i: w, j: _ }), t.assign(c, !0), t.if((0, Se._)`${w} > 1`, () => (h() ? E : y)(w, _));
    }
    function h() {
      return d.length > 0 && !d.some((w) => w === "object" || w === "array");
    }
    function E(w, _) {
      const g = t.name("item"), p = (0, yo.checkDataTypes)(d, g, l.opts.strictNumbers, yo.DataType.Wrong), v = t.const("indices", (0, Se._)`{}`);
      t.for((0, Se._)`;${w}--;`, () => {
        t.let(g, (0, Se._)`${r}[${w}]`), t.if(p, (0, Se._)`continue`), d.length > 1 && t.if((0, Se._)`typeof ${g} == "string"`, (0, Se._)`${g} += "_"`), t.if((0, Se._)`typeof ${v}[${g}] == "number"`, () => {
          t.assign(_, (0, Se._)`${v}[${g}]`), e.error(), t.assign(c, !1).break();
        }).code((0, Se._)`${v}[${g}] = ${w}`);
      });
    }
    function y(w, _) {
      const g = (0, zw.useFunc)(t, Uw.default), p = t.name("outer");
      t.label(p).for((0, Se._)`;${w}--;`, () => t.for((0, Se._)`${_} = ${w}; ${_}--;`, () => t.if((0, Se._)`${g}(${r}[${w}], ${r}[${_}])`, () => {
        e.error(), t.assign(c, !1).break(p);
      })));
    }
  }
};
Ai.default = Kw;
var ki = {};
Object.defineProperty(ki, "__esModule", { value: !0 });
const Jo = te, Gw = D, Hw = Un, Bw = {
  message: "must be equal to constant",
  params: ({ schemaCode: e }) => (0, Jo._)`{allowedValue: ${e}}`
}, Ww = {
  keyword: "const",
  $data: !0,
  error: Bw,
  code(e) {
    const { gen: t, data: r, $data: n, schemaCode: s, schema: o } = e;
    n || o && typeof o == "object" ? e.fail$data((0, Jo._)`!${(0, Gw.useFunc)(t, Hw.default)}(${r}, ${s})`) : e.fail((0, Jo._)`${o} !== ${r}`);
  }
};
ki.default = Ww;
var Ci = {};
Object.defineProperty(Ci, "__esModule", { value: !0 });
const _n = te, Jw = D, Xw = Un, Yw = {
  message: "must be equal to one of the allowed values",
  params: ({ schemaCode: e }) => (0, _n._)`{allowedValues: ${e}}`
}, Zw = {
  keyword: "enum",
  schemaType: "array",
  $data: !0,
  error: Yw,
  code(e) {
    const { gen: t, data: r, $data: n, schema: s, schemaCode: o, it: a } = e;
    if (!n && s.length === 0)
      throw new Error("enum must have non-empty array");
    const l = s.length >= a.opts.loopEnum;
    let c;
    const d = () => c ?? (c = (0, Jw.useFunc)(t, Xw.default));
    let u;
    if (l || n)
      u = t.let("valid"), e.block$data(u, h);
    else {
      if (!Array.isArray(s))
        throw new Error("ajv implementation error");
      const y = t.const("vSchema", o);
      u = (0, _n.or)(...s.map((w, _) => E(y, _)));
    }
    e.pass(u);
    function h() {
      t.assign(u, !1), t.forOf("v", o, (y) => t.if((0, _n._)`${d()}(${r}, ${y})`, () => t.assign(u, !0).break()));
    }
    function E(y, w) {
      const _ = s[w];
      return typeof _ == "object" && _ !== null ? (0, _n._)`${d()}(${r}, ${y}[${w}])` : (0, _n._)`${r} === ${_}`;
    }
  }
};
Ci.default = Zw;
Object.defineProperty(bi, "__esModule", { value: !0 });
const Qw = Si, xw = Pi, eE = Ni, tE = Ri, rE = Oi, nE = Ii, sE = ji, oE = Ai, aE = ki, iE = Ci, cE = [
  // number
  Qw.default,
  xw.default,
  // string
  eE.default,
  tE.default,
  // object
  rE.default,
  nE.default,
  // array
  sE.default,
  oE.default,
  // any
  { keyword: "type", schemaType: ["string", "array"] },
  { keyword: "nullable", schemaType: "boolean" },
  aE.default,
  iE.default
];
bi.default = cE;
var Di = {}, an = {};
Object.defineProperty(an, "__esModule", { value: !0 });
an.validateAdditionalItems = void 0;
const pr = te, Xo = D, lE = {
  message: ({ params: { len: e } }) => (0, pr.str)`must NOT have more than ${e} items`,
  params: ({ params: { len: e } }) => (0, pr._)`{limit: ${e}}`
}, uE = {
  keyword: "additionalItems",
  type: "array",
  schemaType: ["boolean", "object"],
  before: "uniqueItems",
  error: lE,
  code(e) {
    const { parentSchema: t, it: r } = e, { items: n } = t;
    if (!Array.isArray(n)) {
      (0, Xo.checkStrictMode)(r, '"additionalItems" is ignored when "items" is not an array of schemas');
      return;
    }
    Bd(e, n);
  }
};
function Bd(e, t) {
  const { gen: r, schema: n, data: s, keyword: o, it: a } = e;
  a.items = !0;
  const l = r.const("len", (0, pr._)`${s}.length`);
  if (n === !1)
    e.setParams({ len: t.length }), e.pass((0, pr._)`${l} <= ${t.length}`);
  else if (typeof n == "object" && !(0, Xo.alwaysValidSchema)(a, n)) {
    const d = r.var("valid", (0, pr._)`${l} <= ${t.length}`);
    r.if((0, pr.not)(d), () => c(d)), e.ok(d);
  }
  function c(d) {
    r.forRange("i", t.length, l, (u) => {
      e.subschema({ keyword: o, dataProp: u, dataPropType: Xo.Type.Num }, d), a.allErrors || r.if((0, pr.not)(d), () => r.break());
    });
  }
}
an.validateAdditionalItems = Bd;
an.default = uE;
var Mi = {}, cn = {};
Object.defineProperty(cn, "__esModule", { value: !0 });
cn.validateTuple = void 0;
const ol = te, ys = D, dE = se, fE = {
  keyword: "items",
  type: "array",
  schemaType: ["object", "array", "boolean"],
  before: "uniqueItems",
  code(e) {
    const { schema: t, it: r } = e;
    if (Array.isArray(t))
      return Wd(e, "additionalItems", t);
    r.items = !0, !(0, ys.alwaysValidSchema)(r, t) && e.ok((0, dE.validateArray)(e));
  }
};
function Wd(e, t, r = e.schema) {
  const { gen: n, parentSchema: s, data: o, keyword: a, it: l } = e;
  u(s), l.opts.unevaluated && r.length && l.items !== !0 && (l.items = ys.mergeEvaluated.items(n, r.length, l.items));
  const c = n.name("valid"), d = n.const("len", (0, ol._)`${o}.length`);
  r.forEach((h, E) => {
    (0, ys.alwaysValidSchema)(l, h) || (n.if((0, ol._)`${d} > ${E}`, () => e.subschema({
      keyword: a,
      schemaProp: E,
      dataProp: E
    }, c)), e.ok(c));
  });
  function u(h) {
    const { opts: E, errSchemaPath: y } = l, w = r.length, _ = w === h.minItems && (w === h.maxItems || h[t] === !1);
    if (E.strictTuples && !_) {
      const g = `"${a}" is ${w}-tuple, but minItems or maxItems/${t} are not specified or different at path "${y}"`;
      (0, ys.checkStrictMode)(l, g, E.strictTuples);
    }
  }
}
cn.validateTuple = Wd;
cn.default = fE;
Object.defineProperty(Mi, "__esModule", { value: !0 });
const hE = cn, pE = {
  keyword: "prefixItems",
  type: "array",
  schemaType: ["array"],
  before: "uniqueItems",
  code: (e) => (0, hE.validateTuple)(e, "items")
};
Mi.default = pE;
var Li = {};
Object.defineProperty(Li, "__esModule", { value: !0 });
const al = te, mE = D, $E = se, yE = an, gE = {
  message: ({ params: { len: e } }) => (0, al.str)`must NOT have more than ${e} items`,
  params: ({ params: { len: e } }) => (0, al._)`{limit: ${e}}`
}, _E = {
  keyword: "items",
  type: "array",
  schemaType: ["object", "boolean"],
  before: "uniqueItems",
  error: gE,
  code(e) {
    const { schema: t, parentSchema: r, it: n } = e, { prefixItems: s } = r;
    n.items = !0, !(0, mE.alwaysValidSchema)(n, t) && (s ? (0, yE.validateAdditionalItems)(e, s) : e.ok((0, $E.validateArray)(e)));
  }
};
Li.default = _E;
var Vi = {};
Object.defineProperty(Vi, "__esModule", { value: !0 });
const We = te, Qn = D, vE = {
  message: ({ params: { min: e, max: t } }) => t === void 0 ? (0, We.str)`must contain at least ${e} valid item(s)` : (0, We.str)`must contain at least ${e} and no more than ${t} valid item(s)`,
  params: ({ params: { min: e, max: t } }) => t === void 0 ? (0, We._)`{minContains: ${e}}` : (0, We._)`{minContains: ${e}, maxContains: ${t}}`
}, wE = {
  keyword: "contains",
  type: "array",
  schemaType: ["object", "boolean"],
  before: "uniqueItems",
  trackErrors: !0,
  error: vE,
  code(e) {
    const { gen: t, schema: r, parentSchema: n, data: s, it: o } = e;
    let a, l;
    const { minContains: c, maxContains: d } = n;
    o.opts.next ? (a = c === void 0 ? 1 : c, l = d) : a = 1;
    const u = t.const("len", (0, We._)`${s}.length`);
    if (e.setParams({ min: a, max: l }), l === void 0 && a === 0) {
      (0, Qn.checkStrictMode)(o, '"minContains" == 0 without "maxContains": "contains" keyword ignored');
      return;
    }
    if (l !== void 0 && a > l) {
      (0, Qn.checkStrictMode)(o, '"minContains" > "maxContains" is always invalid'), e.fail();
      return;
    }
    if ((0, Qn.alwaysValidSchema)(o, r)) {
      let _ = (0, We._)`${u} >= ${a}`;
      l !== void 0 && (_ = (0, We._)`${_} && ${u} <= ${l}`), e.pass(_);
      return;
    }
    o.items = !0;
    const h = t.name("valid");
    l === void 0 && a === 1 ? y(h, () => t.if(h, () => t.break())) : a === 0 ? (t.let(h, !0), l !== void 0 && t.if((0, We._)`${s}.length > 0`, E)) : (t.let(h, !1), E()), e.result(h, () => e.reset());
    function E() {
      const _ = t.name("_valid"), g = t.let("count", 0);
      y(_, () => t.if(_, () => w(g)));
    }
    function y(_, g) {
      t.forRange("i", 0, u, (p) => {
        e.subschema({
          keyword: "contains",
          dataProp: p,
          dataPropType: Qn.Type.Num,
          compositeRule: !0
        }, _), g();
      });
    }
    function w(_) {
      t.code((0, We._)`${_}++`), l === void 0 ? t.if((0, We._)`${_} >= ${a}`, () => t.assign(h, !0).break()) : (t.if((0, We._)`${_} > ${l}`, () => t.assign(h, !1).break()), a === 1 ? t.assign(h, !0) : t.if((0, We._)`${_} >= ${a}`, () => t.assign(h, !0)));
    }
  }
};
Vi.default = wE;
var Jd = {};
(function(e) {
  Object.defineProperty(e, "__esModule", { value: !0 }), e.validateSchemaDeps = e.validatePropertyDeps = e.error = void 0;
  const t = te, r = D, n = se;
  e.error = {
    message: ({ params: { property: c, depsCount: d, deps: u } }) => {
      const h = d === 1 ? "property" : "properties";
      return (0, t.str)`must have ${h} ${u} when property ${c} is present`;
    },
    params: ({ params: { property: c, depsCount: d, deps: u, missingProperty: h } }) => (0, t._)`{property: ${c},
    missingProperty: ${h},
    depsCount: ${d},
    deps: ${u}}`
    // TODO change to reference
  };
  const s = {
    keyword: "dependencies",
    type: "object",
    schemaType: "object",
    error: e.error,
    code(c) {
      const [d, u] = o(c);
      a(c, d), l(c, u);
    }
  };
  function o({ schema: c }) {
    const d = {}, u = {};
    for (const h in c) {
      if (h === "__proto__")
        continue;
      const E = Array.isArray(c[h]) ? d : u;
      E[h] = c[h];
    }
    return [d, u];
  }
  function a(c, d = c.schema) {
    const { gen: u, data: h, it: E } = c;
    if (Object.keys(d).length === 0)
      return;
    const y = u.let("missing");
    for (const w in d) {
      const _ = d[w];
      if (_.length === 0)
        continue;
      const g = (0, n.propertyInData)(u, h, w, E.opts.ownProperties);
      c.setParams({
        property: w,
        depsCount: _.length,
        deps: _.join(", ")
      }), E.allErrors ? u.if(g, () => {
        for (const p of _)
          (0, n.checkReportMissingProp)(c, p);
      }) : (u.if((0, t._)`${g} && (${(0, n.checkMissingProp)(c, _, y)})`), (0, n.reportMissingProp)(c, y), u.else());
    }
  }
  e.validatePropertyDeps = a;
  function l(c, d = c.schema) {
    const { gen: u, data: h, keyword: E, it: y } = c, w = u.name("valid");
    for (const _ in d)
      (0, r.alwaysValidSchema)(y, d[_]) || (u.if(
        (0, n.propertyInData)(u, h, _, y.opts.ownProperties),
        () => {
          const g = c.subschema({ keyword: E, schemaProp: _ }, w);
          c.mergeValidEvaluated(g, w);
        },
        () => u.var(w, !0)
        // TODO var
      ), c.ok(w));
  }
  e.validateSchemaDeps = l, e.default = s;
})(Jd);
var Fi = {};
Object.defineProperty(Fi, "__esModule", { value: !0 });
const Xd = te, EE = D, bE = {
  message: "property name must be valid",
  params: ({ params: e }) => (0, Xd._)`{propertyName: ${e.propertyName}}`
}, SE = {
  keyword: "propertyNames",
  type: "object",
  schemaType: ["object", "boolean"],
  error: bE,
  code(e) {
    const { gen: t, schema: r, data: n, it: s } = e;
    if ((0, EE.alwaysValidSchema)(s, r))
      return;
    const o = t.name("valid");
    t.forIn("key", n, (a) => {
      e.setParams({ propertyName: a }), e.subschema({
        keyword: "propertyNames",
        data: a,
        dataTypes: ["string"],
        propertyName: a,
        compositeRule: !0
      }, o), t.if((0, Xd.not)(o), () => {
        e.error(!0), s.allErrors || t.break();
      });
    }), e.ok(o);
  }
};
Fi.default = SE;
var Js = {};
Object.defineProperty(Js, "__esModule", { value: !0 });
const xn = se, xe = te, PE = gt, es = D, NE = {
  message: "must NOT have additional properties",
  params: ({ params: e }) => (0, xe._)`{additionalProperty: ${e.additionalProperty}}`
}, TE = {
  keyword: "additionalProperties",
  type: ["object"],
  schemaType: ["boolean", "object"],
  allowUndefined: !0,
  trackErrors: !0,
  error: NE,
  code(e) {
    const { gen: t, schema: r, parentSchema: n, data: s, errsCount: o, it: a } = e;
    if (!o)
      throw new Error("ajv implementation error");
    const { allErrors: l, opts: c } = a;
    if (a.props = !0, c.removeAdditional !== "all" && (0, es.alwaysValidSchema)(a, r))
      return;
    const d = (0, xn.allSchemaProperties)(n.properties), u = (0, xn.allSchemaProperties)(n.patternProperties);
    h(), e.ok((0, xe._)`${o} === ${PE.default.errors}`);
    function h() {
      t.forIn("key", s, (g) => {
        !d.length && !u.length ? w(g) : t.if(E(g), () => w(g));
      });
    }
    function E(g) {
      let p;
      if (d.length > 8) {
        const v = (0, es.schemaRefOrVal)(a, n.properties, "properties");
        p = (0, xn.isOwnProperty)(t, v, g);
      } else d.length ? p = (0, xe.or)(...d.map((v) => (0, xe._)`${g} === ${v}`)) : p = xe.nil;
      return u.length && (p = (0, xe.or)(p, ...u.map((v) => (0, xe._)`${(0, xn.usePattern)(e, v)}.test(${g})`))), (0, xe.not)(p);
    }
    function y(g) {
      t.code((0, xe._)`delete ${s}[${g}]`);
    }
    function w(g) {
      if (c.removeAdditional === "all" || c.removeAdditional && r === !1) {
        y(g);
        return;
      }
      if (r === !1) {
        e.setParams({ additionalProperty: g }), e.error(), l || t.break();
        return;
      }
      if (typeof r == "object" && !(0, es.alwaysValidSchema)(a, r)) {
        const p = t.name("valid");
        c.removeAdditional === "failing" ? (_(g, p, !1), t.if((0, xe.not)(p), () => {
          e.reset(), y(g);
        })) : (_(g, p), l || t.if((0, xe.not)(p), () => t.break()));
      }
    }
    function _(g, p, v) {
      const P = {
        keyword: "additionalProperties",
        dataProp: g,
        dataPropType: es.Type.Str
      };
      v === !1 && Object.assign(P, {
        compositeRule: !0,
        createErrors: !1,
        allErrors: !1
      }), e.subschema(P, p);
    }
  }
};
Js.default = TE;
var zi = {};
Object.defineProperty(zi, "__esModule", { value: !0 });
const RE = ot, il = se, go = D, cl = Js, OE = {
  keyword: "properties",
  type: "object",
  schemaType: "object",
  code(e) {
    const { gen: t, schema: r, parentSchema: n, data: s, it: o } = e;
    o.opts.removeAdditional === "all" && n.additionalProperties === void 0 && cl.default.code(new RE.KeywordCxt(o, cl.default, "additionalProperties"));
    const a = (0, il.allSchemaProperties)(r);
    for (const h of a)
      o.definedProperties.add(h);
    o.opts.unevaluated && a.length && o.props !== !0 && (o.props = go.mergeEvaluated.props(t, (0, go.toHash)(a), o.props));
    const l = a.filter((h) => !(0, go.alwaysValidSchema)(o, r[h]));
    if (l.length === 0)
      return;
    const c = t.name("valid");
    for (const h of l)
      d(h) ? u(h) : (t.if((0, il.propertyInData)(t, s, h, o.opts.ownProperties)), u(h), o.allErrors || t.else().var(c, !0), t.endIf()), e.it.definedProperties.add(h), e.ok(c);
    function d(h) {
      return o.opts.useDefaults && !o.compositeRule && r[h].default !== void 0;
    }
    function u(h) {
      e.subschema({
        keyword: "properties",
        schemaProp: h,
        dataProp: h
      }, c);
    }
  }
};
zi.default = OE;
var Ui = {};
Object.defineProperty(Ui, "__esModule", { value: !0 });
const ll = se, ts = te, ul = D, dl = D, IE = {
  keyword: "patternProperties",
  type: "object",
  schemaType: "object",
  code(e) {
    const { gen: t, schema: r, data: n, parentSchema: s, it: o } = e, { opts: a } = o, l = (0, ll.allSchemaProperties)(r), c = l.filter((_) => (0, ul.alwaysValidSchema)(o, r[_]));
    if (l.length === 0 || c.length === l.length && (!o.opts.unevaluated || o.props === !0))
      return;
    const d = a.strictSchema && !a.allowMatchingProperties && s.properties, u = t.name("valid");
    o.props !== !0 && !(o.props instanceof ts.Name) && (o.props = (0, dl.evaluatedPropsToName)(t, o.props));
    const { props: h } = o;
    E();
    function E() {
      for (const _ of l)
        d && y(_), o.allErrors ? w(_) : (t.var(u, !0), w(_), t.if(u));
    }
    function y(_) {
      for (const g in d)
        new RegExp(_).test(g) && (0, ul.checkStrictMode)(o, `property ${g} matches pattern ${_} (use allowMatchingProperties)`);
    }
    function w(_) {
      t.forIn("key", n, (g) => {
        t.if((0, ts._)`${(0, ll.usePattern)(e, _)}.test(${g})`, () => {
          const p = c.includes(_);
          p || e.subschema({
            keyword: "patternProperties",
            schemaProp: _,
            dataProp: g,
            dataPropType: dl.Type.Str
          }, u), o.opts.unevaluated && h !== !0 ? t.assign((0, ts._)`${h}[${g}]`, !0) : !p && !o.allErrors && t.if((0, ts.not)(u), () => t.break());
        });
      });
    }
  }
};
Ui.default = IE;
var qi = {};
Object.defineProperty(qi, "__esModule", { value: !0 });
const jE = D, AE = {
  keyword: "not",
  schemaType: ["object", "boolean"],
  trackErrors: !0,
  code(e) {
    const { gen: t, schema: r, it: n } = e;
    if ((0, jE.alwaysValidSchema)(n, r)) {
      e.fail();
      return;
    }
    const s = t.name("valid");
    e.subschema({
      keyword: "not",
      compositeRule: !0,
      createErrors: !1,
      allErrors: !1
    }, s), e.failResult(s, () => e.reset(), () => e.error());
  },
  error: { message: "must NOT be valid" }
};
qi.default = AE;
var Ki = {};
Object.defineProperty(Ki, "__esModule", { value: !0 });
const kE = se, CE = {
  keyword: "anyOf",
  schemaType: "array",
  trackErrors: !0,
  code: kE.validateUnion,
  error: { message: "must match a schema in anyOf" }
};
Ki.default = CE;
var Gi = {};
Object.defineProperty(Gi, "__esModule", { value: !0 });
const gs = te, DE = D, ME = {
  message: "must match exactly one schema in oneOf",
  params: ({ params: e }) => (0, gs._)`{passingSchemas: ${e.passing}}`
}, LE = {
  keyword: "oneOf",
  schemaType: "array",
  trackErrors: !0,
  error: ME,
  code(e) {
    const { gen: t, schema: r, parentSchema: n, it: s } = e;
    if (!Array.isArray(r))
      throw new Error("ajv implementation error");
    if (s.opts.discriminator && n.discriminator)
      return;
    const o = r, a = t.let("valid", !1), l = t.let("passing", null), c = t.name("_valid");
    e.setParams({ passing: l }), t.block(d), e.result(a, () => e.reset(), () => e.error(!0));
    function d() {
      o.forEach((u, h) => {
        let E;
        (0, DE.alwaysValidSchema)(s, u) ? t.var(c, !0) : E = e.subschema({
          keyword: "oneOf",
          schemaProp: h,
          compositeRule: !0
        }, c), h > 0 && t.if((0, gs._)`${c} && ${a}`).assign(a, !1).assign(l, (0, gs._)`[${l}, ${h}]`).else(), t.if(c, () => {
          t.assign(a, !0), t.assign(l, h), E && e.mergeEvaluated(E, gs.Name);
        });
      });
    }
  }
};
Gi.default = LE;
var Hi = {};
Object.defineProperty(Hi, "__esModule", { value: !0 });
const VE = D, FE = {
  keyword: "allOf",
  schemaType: "array",
  code(e) {
    const { gen: t, schema: r, it: n } = e;
    if (!Array.isArray(r))
      throw new Error("ajv implementation error");
    const s = t.name("valid");
    r.forEach((o, a) => {
      if ((0, VE.alwaysValidSchema)(n, o))
        return;
      const l = e.subschema({ keyword: "allOf", schemaProp: a }, s);
      e.ok(s), e.mergeEvaluated(l);
    });
  }
};
Hi.default = FE;
var Bi = {};
Object.defineProperty(Bi, "__esModule", { value: !0 });
const Is = te, Yd = D, zE = {
  message: ({ params: e }) => (0, Is.str)`must match "${e.ifClause}" schema`,
  params: ({ params: e }) => (0, Is._)`{failingKeyword: ${e.ifClause}}`
}, UE = {
  keyword: "if",
  schemaType: ["object", "boolean"],
  trackErrors: !0,
  error: zE,
  code(e) {
    const { gen: t, parentSchema: r, it: n } = e;
    r.then === void 0 && r.else === void 0 && (0, Yd.checkStrictMode)(n, '"if" without "then" and "else" is ignored');
    const s = fl(n, "then"), o = fl(n, "else");
    if (!s && !o)
      return;
    const a = t.let("valid", !0), l = t.name("_valid");
    if (c(), e.reset(), s && o) {
      const u = t.let("ifClause");
      e.setParams({ ifClause: u }), t.if(l, d("then", u), d("else", u));
    } else s ? t.if(l, d("then")) : t.if((0, Is.not)(l), d("else"));
    e.pass(a, () => e.error(!0));
    function c() {
      const u = e.subschema({
        keyword: "if",
        compositeRule: !0,
        createErrors: !1,
        allErrors: !1
      }, l);
      e.mergeEvaluated(u);
    }
    function d(u, h) {
      return () => {
        const E = e.subschema({ keyword: u }, l);
        t.assign(a, l), e.mergeValidEvaluated(E, a), h ? t.assign(h, (0, Is._)`${u}`) : e.setParams({ ifClause: u });
      };
    }
  }
};
function fl(e, t) {
  const r = e.schema[t];
  return r !== void 0 && !(0, Yd.alwaysValidSchema)(e, r);
}
Bi.default = UE;
var Wi = {};
Object.defineProperty(Wi, "__esModule", { value: !0 });
const qE = D, KE = {
  keyword: ["then", "else"],
  schemaType: ["object", "boolean"],
  code({ keyword: e, parentSchema: t, it: r }) {
    t.if === void 0 && (0, qE.checkStrictMode)(r, `"${e}" without "if" is ignored`);
  }
};
Wi.default = KE;
Object.defineProperty(Di, "__esModule", { value: !0 });
const GE = an, HE = Mi, BE = cn, WE = Li, JE = Vi, XE = Jd, YE = Fi, ZE = Js, QE = zi, xE = Ui, eb = qi, tb = Ki, rb = Gi, nb = Hi, sb = Bi, ob = Wi;
function ab(e = !1) {
  const t = [
    // any
    eb.default,
    tb.default,
    rb.default,
    nb.default,
    sb.default,
    ob.default,
    // object
    YE.default,
    ZE.default,
    XE.default,
    QE.default,
    xE.default
  ];
  return e ? t.push(HE.default, WE.default) : t.push(GE.default, BE.default), t.push(JE.default), t;
}
Di.default = ab;
var Ji = {}, Xi = {};
Object.defineProperty(Xi, "__esModule", { value: !0 });
const ye = te, ib = {
  message: ({ schemaCode: e }) => (0, ye.str)`must match format "${e}"`,
  params: ({ schemaCode: e }) => (0, ye._)`{format: ${e}}`
}, cb = {
  keyword: "format",
  type: ["number", "string"],
  schemaType: "string",
  $data: !0,
  error: ib,
  code(e, t) {
    const { gen: r, data: n, $data: s, schema: o, schemaCode: a, it: l } = e, { opts: c, errSchemaPath: d, schemaEnv: u, self: h } = l;
    if (!c.validateFormats)
      return;
    s ? E() : y();
    function E() {
      const w = r.scopeValue("formats", {
        ref: h.formats,
        code: c.code.formats
      }), _ = r.const("fDef", (0, ye._)`${w}[${a}]`), g = r.let("fType"), p = r.let("format");
      r.if((0, ye._)`typeof ${_} == "object" && !(${_} instanceof RegExp)`, () => r.assign(g, (0, ye._)`${_}.type || "string"`).assign(p, (0, ye._)`${_}.validate`), () => r.assign(g, (0, ye._)`"string"`).assign(p, _)), e.fail$data((0, ye.or)(v(), P()));
      function v() {
        return c.strictSchema === !1 ? ye.nil : (0, ye._)`${a} && !${p}`;
      }
      function P() {
        const T = u.$async ? (0, ye._)`(${_}.async ? await ${p}(${n}) : ${p}(${n}))` : (0, ye._)`${p}(${n})`, R = (0, ye._)`(typeof ${p} == "function" ? ${T} : ${p}.test(${n}))`;
        return (0, ye._)`${p} && ${p} !== true && ${g} === ${t} && !${R}`;
      }
    }
    function y() {
      const w = h.formats[o];
      if (!w) {
        v();
        return;
      }
      if (w === !0)
        return;
      const [_, g, p] = P(w);
      _ === t && e.pass(T());
      function v() {
        if (c.strictSchema === !1) {
          h.logger.warn(R());
          return;
        }
        throw new Error(R());
        function R() {
          return `unknown format "${o}" ignored in schema at path "${d}"`;
        }
      }
      function P(R) {
        const V = R instanceof RegExp ? (0, ye.regexpCode)(R) : c.code.formats ? (0, ye._)`${c.code.formats}${(0, ye.getProperty)(o)}` : void 0, J = r.scopeValue("formats", { key: o, ref: R, code: V });
        return typeof R == "object" && !(R instanceof RegExp) ? [R.type || "string", R.validate, (0, ye._)`${J}.validate`] : ["string", R, J];
      }
      function T() {
        if (typeof w == "object" && !(w instanceof RegExp) && w.async) {
          if (!u.$async)
            throw new Error("async format in sync schema");
          return (0, ye._)`await ${p}(${n})`;
        }
        return typeof g == "function" ? (0, ye._)`${p}(${n})` : (0, ye._)`${p}.test(${n})`;
      }
    }
  }
};
Xi.default = cb;
Object.defineProperty(Ji, "__esModule", { value: !0 });
const lb = Xi, ub = [lb.default];
Ji.default = ub;
var Zr = {};
Object.defineProperty(Zr, "__esModule", { value: !0 });
Zr.contentVocabulary = Zr.metadataVocabulary = void 0;
Zr.metadataVocabulary = [
  "title",
  "description",
  "default",
  "deprecated",
  "readOnly",
  "writeOnly",
  "examples"
];
Zr.contentVocabulary = [
  "contentMediaType",
  "contentEncoding",
  "contentSchema"
];
Object.defineProperty(vi, "__esModule", { value: !0 });
const db = wi, fb = bi, hb = Di, pb = Ji, hl = Zr, mb = [
  db.default,
  fb.default,
  (0, hb.default)(),
  pb.default,
  hl.metadataVocabulary,
  hl.contentVocabulary
];
vi.default = mb;
var Yi = {}, Xs = {};
Object.defineProperty(Xs, "__esModule", { value: !0 });
Xs.DiscrError = void 0;
var pl;
(function(e) {
  e.Tag = "tag", e.Mapping = "mapping";
})(pl || (Xs.DiscrError = pl = {}));
Object.defineProperty(Yi, "__esModule", { value: !0 });
const kr = te, Yo = Xs, ml = Ue, $b = on, yb = D, gb = {
  message: ({ params: { discrError: e, tagName: t } }) => e === Yo.DiscrError.Tag ? `tag "${t}" must be string` : `value of tag "${t}" must be in oneOf`,
  params: ({ params: { discrError: e, tag: t, tagName: r } }) => (0, kr._)`{error: ${e}, tag: ${r}, tagValue: ${t}}`
}, _b = {
  keyword: "discriminator",
  type: "object",
  schemaType: "object",
  error: gb,
  code(e) {
    const { gen: t, data: r, schema: n, parentSchema: s, it: o } = e, { oneOf: a } = s;
    if (!o.opts.discriminator)
      throw new Error("discriminator: requires discriminator option");
    const l = n.propertyName;
    if (typeof l != "string")
      throw new Error("discriminator: requires propertyName");
    if (n.mapping)
      throw new Error("discriminator: mapping is not supported");
    if (!a)
      throw new Error("discriminator: requires oneOf keyword");
    const c = t.let("valid", !1), d = t.const("tag", (0, kr._)`${r}${(0, kr.getProperty)(l)}`);
    t.if((0, kr._)`typeof ${d} == "string"`, () => u(), () => e.error(!1, { discrError: Yo.DiscrError.Tag, tag: d, tagName: l })), e.ok(c);
    function u() {
      const y = E();
      t.if(!1);
      for (const w in y)
        t.elseIf((0, kr._)`${d} === ${w}`), t.assign(c, h(y[w]));
      t.else(), e.error(!1, { discrError: Yo.DiscrError.Mapping, tag: d, tagName: l }), t.endIf();
    }
    function h(y) {
      const w = t.name("valid"), _ = e.subschema({ keyword: "oneOf", schemaProp: y }, w);
      return e.mergeEvaluated(_, kr.Name), w;
    }
    function E() {
      var y;
      const w = {}, _ = p(s);
      let g = !0;
      for (let T = 0; T < a.length; T++) {
        let R = a[T];
        if (R != null && R.$ref && !(0, yb.schemaHasRulesButRef)(R, o.self.RULES)) {
          const J = R.$ref;
          if (R = ml.resolveRef.call(o.self, o.schemaEnv.root, o.baseId, J), R instanceof ml.SchemaEnv && (R = R.schema), R === void 0)
            throw new $b.default(o.opts.uriResolver, o.baseId, J);
        }
        const V = (y = R == null ? void 0 : R.properties) === null || y === void 0 ? void 0 : y[l];
        if (typeof V != "object")
          throw new Error(`discriminator: oneOf subschemas (or referenced schemas) must have "properties/${l}"`);
        g = g && (_ || p(R)), v(V, T);
      }
      if (!g)
        throw new Error(`discriminator: "${l}" must be required`);
      return w;
      function p({ required: T }) {
        return Array.isArray(T) && T.includes(l);
      }
      function v(T, R) {
        if (T.const)
          P(T.const, R);
        else if (T.enum)
          for (const V of T.enum)
            P(V, R);
        else
          throw new Error(`discriminator: "properties/${l}" must have "const" or "enum"`);
      }
      function P(T, R) {
        if (typeof T != "string" || T in w)
          throw new Error(`discriminator: "${l}" values must be unique strings`);
        w[T] = R;
      }
    }
  }
};
Yi.default = _b;
const vb = "http://json-schema.org/draft-07/schema#", wb = "http://json-schema.org/draft-07/schema#", Eb = "Core schema meta-schema", bb = {
  schemaArray: {
    type: "array",
    minItems: 1,
    items: {
      $ref: "#"
    }
  },
  nonNegativeInteger: {
    type: "integer",
    minimum: 0
  },
  nonNegativeIntegerDefault0: {
    allOf: [
      {
        $ref: "#/definitions/nonNegativeInteger"
      },
      {
        default: 0
      }
    ]
  },
  simpleTypes: {
    enum: [
      "array",
      "boolean",
      "integer",
      "null",
      "number",
      "object",
      "string"
    ]
  },
  stringArray: {
    type: "array",
    items: {
      type: "string"
    },
    uniqueItems: !0,
    default: []
  }
}, Sb = [
  "object",
  "boolean"
], Pb = {
  $id: {
    type: "string",
    format: "uri-reference"
  },
  $schema: {
    type: "string",
    format: "uri"
  },
  $ref: {
    type: "string",
    format: "uri-reference"
  },
  $comment: {
    type: "string"
  },
  title: {
    type: "string"
  },
  description: {
    type: "string"
  },
  default: !0,
  readOnly: {
    type: "boolean",
    default: !1
  },
  examples: {
    type: "array",
    items: !0
  },
  multipleOf: {
    type: "number",
    exclusiveMinimum: 0
  },
  maximum: {
    type: "number"
  },
  exclusiveMaximum: {
    type: "number"
  },
  minimum: {
    type: "number"
  },
  exclusiveMinimum: {
    type: "number"
  },
  maxLength: {
    $ref: "#/definitions/nonNegativeInteger"
  },
  minLength: {
    $ref: "#/definitions/nonNegativeIntegerDefault0"
  },
  pattern: {
    type: "string",
    format: "regex"
  },
  additionalItems: {
    $ref: "#"
  },
  items: {
    anyOf: [
      {
        $ref: "#"
      },
      {
        $ref: "#/definitions/schemaArray"
      }
    ],
    default: !0
  },
  maxItems: {
    $ref: "#/definitions/nonNegativeInteger"
  },
  minItems: {
    $ref: "#/definitions/nonNegativeIntegerDefault0"
  },
  uniqueItems: {
    type: "boolean",
    default: !1
  },
  contains: {
    $ref: "#"
  },
  maxProperties: {
    $ref: "#/definitions/nonNegativeInteger"
  },
  minProperties: {
    $ref: "#/definitions/nonNegativeIntegerDefault0"
  },
  required: {
    $ref: "#/definitions/stringArray"
  },
  additionalProperties: {
    $ref: "#"
  },
  definitions: {
    type: "object",
    additionalProperties: {
      $ref: "#"
    },
    default: {}
  },
  properties: {
    type: "object",
    additionalProperties: {
      $ref: "#"
    },
    default: {}
  },
  patternProperties: {
    type: "object",
    additionalProperties: {
      $ref: "#"
    },
    propertyNames: {
      format: "regex"
    },
    default: {}
  },
  dependencies: {
    type: "object",
    additionalProperties: {
      anyOf: [
        {
          $ref: "#"
        },
        {
          $ref: "#/definitions/stringArray"
        }
      ]
    }
  },
  propertyNames: {
    $ref: "#"
  },
  const: !0,
  enum: {
    type: "array",
    items: !0,
    minItems: 1,
    uniqueItems: !0
  },
  type: {
    anyOf: [
      {
        $ref: "#/definitions/simpleTypes"
      },
      {
        type: "array",
        items: {
          $ref: "#/definitions/simpleTypes"
        },
        minItems: 1,
        uniqueItems: !0
      }
    ]
  },
  format: {
    type: "string"
  },
  contentMediaType: {
    type: "string"
  },
  contentEncoding: {
    type: "string"
  },
  if: {
    $ref: "#"
  },
  then: {
    $ref: "#"
  },
  else: {
    $ref: "#"
  },
  allOf: {
    $ref: "#/definitions/schemaArray"
  },
  anyOf: {
    $ref: "#/definitions/schemaArray"
  },
  oneOf: {
    $ref: "#/definitions/schemaArray"
  },
  not: {
    $ref: "#"
  }
}, Nb = {
  $schema: vb,
  $id: wb,
  title: Eb,
  definitions: bb,
  type: Sb,
  properties: Pb,
  default: !0
};
(function(e, t) {
  Object.defineProperty(t, "__esModule", { value: !0 }), t.MissingRefError = t.ValidationError = t.CodeGen = t.Name = t.nil = t.stringify = t.str = t._ = t.KeywordCxt = t.Ajv = void 0;
  const r = ud, n = vi, s = Yi, o = Nb, a = ["/properties"], l = "http://json-schema.org/draft-07/schema";
  class c extends r.default {
    _addVocabularies() {
      super._addVocabularies(), n.default.forEach((w) => this.addVocabulary(w)), this.opts.discriminator && this.addKeyword(s.default);
    }
    _addDefaultMetaSchema() {
      if (super._addDefaultMetaSchema(), !this.opts.meta)
        return;
      const w = this.opts.$data ? this.$dataMetaSchema(o, a) : o;
      this.addMetaSchema(w, l, !1), this.refs["http://json-schema.org/schema"] = l;
    }
    defaultMeta() {
      return this.opts.defaultMeta = super.defaultMeta() || (this.getSchema(l) ? l : void 0);
    }
  }
  t.Ajv = c, e.exports = t = c, e.exports.Ajv = c, Object.defineProperty(t, "__esModule", { value: !0 }), t.default = c;
  var d = ot;
  Object.defineProperty(t, "KeywordCxt", { enumerable: !0, get: function() {
    return d.KeywordCxt;
  } });
  var u = te;
  Object.defineProperty(t, "_", { enumerable: !0, get: function() {
    return u._;
  } }), Object.defineProperty(t, "str", { enumerable: !0, get: function() {
    return u.str;
  } }), Object.defineProperty(t, "stringify", { enumerable: !0, get: function() {
    return u.stringify;
  } }), Object.defineProperty(t, "nil", { enumerable: !0, get: function() {
    return u.nil;
  } }), Object.defineProperty(t, "Name", { enumerable: !0, get: function() {
    return u.Name;
  } }), Object.defineProperty(t, "CodeGen", { enumerable: !0, get: function() {
    return u.CodeGen;
  } });
  var h = zn;
  Object.defineProperty(t, "ValidationError", { enumerable: !0, get: function() {
    return h.default;
  } });
  var E = on;
  Object.defineProperty(t, "MissingRefError", { enumerable: !0, get: function() {
    return E.default;
  } });
})(Ko, Ko.exports);
var Tb = Ko.exports;
(function(e) {
  Object.defineProperty(e, "__esModule", { value: !0 }), e.formatLimitDefinition = void 0;
  const t = Tb, r = te, n = r.operators, s = {
    formatMaximum: { okStr: "<=", ok: n.LTE, fail: n.GT },
    formatMinimum: { okStr: ">=", ok: n.GTE, fail: n.LT },
    formatExclusiveMaximum: { okStr: "<", ok: n.LT, fail: n.GTE },
    formatExclusiveMinimum: { okStr: ">", ok: n.GT, fail: n.LTE }
  }, o = {
    message: ({ keyword: l, schemaCode: c }) => (0, r.str)`should be ${s[l].okStr} ${c}`,
    params: ({ keyword: l, schemaCode: c }) => (0, r._)`{comparison: ${s[l].okStr}, limit: ${c}}`
  };
  e.formatLimitDefinition = {
    keyword: Object.keys(s),
    type: "string",
    schemaType: "string",
    $data: !0,
    error: o,
    code(l) {
      const { gen: c, data: d, schemaCode: u, keyword: h, it: E } = l, { opts: y, self: w } = E;
      if (!y.validateFormats)
        return;
      const _ = new t.KeywordCxt(E, w.RULES.all.format.definition, "format");
      _.$data ? g() : p();
      function g() {
        const P = c.scopeValue("formats", {
          ref: w.formats,
          code: y.code.formats
        }), T = c.const("fmt", (0, r._)`${P}[${_.schemaCode}]`);
        l.fail$data((0, r.or)((0, r._)`typeof ${T} != "object"`, (0, r._)`${T} instanceof RegExp`, (0, r._)`typeof ${T}.compare != "function"`, v(T)));
      }
      function p() {
        const P = _.schema, T = w.formats[P];
        if (!T || T === !0)
          return;
        if (typeof T != "object" || T instanceof RegExp || typeof T.compare != "function")
          throw new Error(`"${h}": format "${P}" does not define "compare" function`);
        const R = c.scopeValue("formats", {
          key: P,
          ref: T,
          code: y.code.formats ? (0, r._)`${y.code.formats}${(0, r.getProperty)(P)}` : void 0
        });
        l.fail$data(v(R));
      }
      function v(P) {
        return (0, r._)`${P}.compare(${d}, ${u}) ${s[h].fail} 0`;
      }
    },
    dependencies: ["format"]
  };
  const a = (l) => (l.addKeyword(e.formatLimitDefinition), l);
  e.default = a;
})(ld);
(function(e, t) {
  Object.defineProperty(t, "__esModule", { value: !0 });
  const r = cd, n = ld, s = te, o = new s.Name("fullFormats"), a = new s.Name("fastFormats"), l = (d, u = { keywords: !0 }) => {
    if (Array.isArray(u))
      return c(d, u, r.fullFormats, o), d;
    const [h, E] = u.mode === "fast" ? [r.fastFormats, a] : [r.fullFormats, o], y = u.formats || r.formatNames;
    return c(d, y, h, E), u.keywords && (0, n.default)(d), d;
  };
  l.get = (d, u = "full") => {
    const E = (u === "fast" ? r.fastFormats : r.fullFormats)[d];
    if (!E)
      throw new Error(`Unknown format "${d}"`);
    return E;
  };
  function c(d, u, h, E) {
    var y, w;
    (y = (w = d.opts.code).formats) !== null && y !== void 0 || (w.formats = (0, s._)`require("ajv-formats/dist/formats").${E}`);
    for (const _ of u)
      d.addFormat(_, h[_]);
  }
  e.exports = t = l, Object.defineProperty(t, "__esModule", { value: !0 }), t.default = l;
})(qo, qo.exports);
var Rb = qo.exports;
const Ob = /* @__PURE__ */ su(Rb), Ib = (e, t, r, n) => {
  if (r === "length" || r === "prototype" || r === "arguments" || r === "caller")
    return;
  const s = Object.getOwnPropertyDescriptor(e, r), o = Object.getOwnPropertyDescriptor(t, r);
  !jb(s, o) && n || Object.defineProperty(e, r, o);
}, jb = function(e, t) {
  return e === void 0 || e.configurable || e.writable === t.writable && e.enumerable === t.enumerable && e.configurable === t.configurable && (e.writable || e.value === t.value);
}, Ab = (e, t) => {
  const r = Object.getPrototypeOf(t);
  r !== Object.getPrototypeOf(e) && Object.setPrototypeOf(e, r);
}, kb = (e, t) => `/* Wrapped ${e}*/
${t}`, Cb = Object.getOwnPropertyDescriptor(Function.prototype, "toString"), Db = Object.getOwnPropertyDescriptor(Function.prototype.toString, "name"), Mb = (e, t, r) => {
  const n = r === "" ? "" : `with ${r.trim()}() `, s = kb.bind(null, n, t.toString());
  Object.defineProperty(s, "name", Db);
  const { writable: o, enumerable: a, configurable: l } = Cb;
  Object.defineProperty(e, "toString", { value: s, writable: o, enumerable: a, configurable: l });
};
function Lb(e, t, { ignoreNonConfigurable: r = !1 } = {}) {
  const { name: n } = e;
  for (const s of Reflect.ownKeys(t))
    Ib(e, t, s, r);
  return Ab(e, t), Mb(e, t, n), e;
}
const $l = (e, t = {}) => {
  if (typeof e != "function")
    throw new TypeError(`Expected the first argument to be a function, got \`${typeof e}\``);
  const {
    wait: r = 0,
    maxWait: n = Number.POSITIVE_INFINITY,
    before: s = !1,
    after: o = !0
  } = t;
  if (r < 0 || n < 0)
    throw new RangeError("`wait` and `maxWait` must not be negative.");
  if (!s && !o)
    throw new Error("Both `before` and `after` are false, function wouldn't be called.");
  let a, l, c;
  const d = function(...u) {
    const h = this, E = () => {
      a = void 0, l && (clearTimeout(l), l = void 0), o && (c = e.apply(h, u));
    }, y = () => {
      l = void 0, a && (clearTimeout(a), a = void 0), o && (c = e.apply(h, u));
    }, w = s && !a;
    return clearTimeout(a), a = setTimeout(E, r), n > 0 && n !== Number.POSITIVE_INFINITY && !l && (l = setTimeout(y, n)), w && (c = e.apply(h, u)), c;
  };
  return Lb(d, e), d.cancel = () => {
    a && (clearTimeout(a), a = void 0), l && (clearTimeout(l), l = void 0);
  }, d;
};
var Zo = { exports: {} };
const Vb = "2.0.0", Zd = 256, Fb = Number.MAX_SAFE_INTEGER || /* istanbul ignore next */
9007199254740991, zb = 16, Ub = Zd - 6, qb = [
  "major",
  "premajor",
  "minor",
  "preminor",
  "patch",
  "prepatch",
  "prerelease"
];
var qn = {
  MAX_LENGTH: Zd,
  MAX_SAFE_COMPONENT_LENGTH: zb,
  MAX_SAFE_BUILD_LENGTH: Ub,
  MAX_SAFE_INTEGER: Fb,
  RELEASE_TYPES: qb,
  SEMVER_SPEC_VERSION: Vb,
  FLAG_INCLUDE_PRERELEASE: 1,
  FLAG_LOOSE: 2
};
const Kb = typeof process == "object" && process.env && process.env.NODE_DEBUG && /\bsemver\b/i.test(process.env.NODE_DEBUG) ? (...e) => console.error("SEMVER", ...e) : () => {
};
var Ys = Kb;
(function(e, t) {
  const {
    MAX_SAFE_COMPONENT_LENGTH: r,
    MAX_SAFE_BUILD_LENGTH: n,
    MAX_LENGTH: s
  } = qn, o = Ys;
  t = e.exports = {};
  const a = t.re = [], l = t.safeRe = [], c = t.src = [], d = t.safeSrc = [], u = t.t = {};
  let h = 0;
  const E = "[a-zA-Z0-9-]", y = [
    ["\\s", 1],
    ["\\d", s],
    [E, n]
  ], w = (g) => {
    for (const [p, v] of y)
      g = g.split(`${p}*`).join(`${p}{0,${v}}`).split(`${p}+`).join(`${p}{1,${v}}`);
    return g;
  }, _ = (g, p, v) => {
    const P = w(p), T = h++;
    o(g, T, p), u[g] = T, c[T] = p, d[T] = P, a[T] = new RegExp(p, v ? "g" : void 0), l[T] = new RegExp(P, v ? "g" : void 0);
  };
  _("NUMERICIDENTIFIER", "0|[1-9]\\d*"), _("NUMERICIDENTIFIERLOOSE", "\\d+"), _("NONNUMERICIDENTIFIER", `\\d*[a-zA-Z-]${E}*`), _("MAINVERSION", `(${c[u.NUMERICIDENTIFIER]})\\.(${c[u.NUMERICIDENTIFIER]})\\.(${c[u.NUMERICIDENTIFIER]})`), _("MAINVERSIONLOOSE", `(${c[u.NUMERICIDENTIFIERLOOSE]})\\.(${c[u.NUMERICIDENTIFIERLOOSE]})\\.(${c[u.NUMERICIDENTIFIERLOOSE]})`), _("PRERELEASEIDENTIFIER", `(?:${c[u.NONNUMERICIDENTIFIER]}|${c[u.NUMERICIDENTIFIER]})`), _("PRERELEASEIDENTIFIERLOOSE", `(?:${c[u.NONNUMERICIDENTIFIER]}|${c[u.NUMERICIDENTIFIERLOOSE]})`), _("PRERELEASE", `(?:-(${c[u.PRERELEASEIDENTIFIER]}(?:\\.${c[u.PRERELEASEIDENTIFIER]})*))`), _("PRERELEASELOOSE", `(?:-?(${c[u.PRERELEASEIDENTIFIERLOOSE]}(?:\\.${c[u.PRERELEASEIDENTIFIERLOOSE]})*))`), _("BUILDIDENTIFIER", `${E}+`), _("BUILD", `(?:\\+(${c[u.BUILDIDENTIFIER]}(?:\\.${c[u.BUILDIDENTIFIER]})*))`), _("FULLPLAIN", `v?${c[u.MAINVERSION]}${c[u.PRERELEASE]}?${c[u.BUILD]}?`), _("FULL", `^${c[u.FULLPLAIN]}$`), _("LOOSEPLAIN", `[v=\\s]*${c[u.MAINVERSIONLOOSE]}${c[u.PRERELEASELOOSE]}?${c[u.BUILD]}?`), _("LOOSE", `^${c[u.LOOSEPLAIN]}$`), _("GTLT", "((?:<|>)?=?)"), _("XRANGEIDENTIFIERLOOSE", `${c[u.NUMERICIDENTIFIERLOOSE]}|x|X|\\*`), _("XRANGEIDENTIFIER", `${c[u.NUMERICIDENTIFIER]}|x|X|\\*`), _("XRANGEPLAIN", `[v=\\s]*(${c[u.XRANGEIDENTIFIER]})(?:\\.(${c[u.XRANGEIDENTIFIER]})(?:\\.(${c[u.XRANGEIDENTIFIER]})(?:${c[u.PRERELEASE]})?${c[u.BUILD]}?)?)?`), _("XRANGEPLAINLOOSE", `[v=\\s]*(${c[u.XRANGEIDENTIFIERLOOSE]})(?:\\.(${c[u.XRANGEIDENTIFIERLOOSE]})(?:\\.(${c[u.XRANGEIDENTIFIERLOOSE]})(?:${c[u.PRERELEASELOOSE]})?${c[u.BUILD]}?)?)?`), _("XRANGE", `^${c[u.GTLT]}\\s*${c[u.XRANGEPLAIN]}$`), _("XRANGELOOSE", `^${c[u.GTLT]}\\s*${c[u.XRANGEPLAINLOOSE]}$`), _("COERCEPLAIN", `(^|[^\\d])(\\d{1,${r}})(?:\\.(\\d{1,${r}}))?(?:\\.(\\d{1,${r}}))?`), _("COERCE", `${c[u.COERCEPLAIN]}(?:$|[^\\d])`), _("COERCEFULL", c[u.COERCEPLAIN] + `(?:${c[u.PRERELEASE]})?(?:${c[u.BUILD]})?(?:$|[^\\d])`), _("COERCERTL", c[u.COERCE], !0), _("COERCERTLFULL", c[u.COERCEFULL], !0), _("LONETILDE", "(?:~>?)"), _("TILDETRIM", `(\\s*)${c[u.LONETILDE]}\\s+`, !0), t.tildeTrimReplace = "$1~", _("TILDE", `^${c[u.LONETILDE]}${c[u.XRANGEPLAIN]}$`), _("TILDELOOSE", `^${c[u.LONETILDE]}${c[u.XRANGEPLAINLOOSE]}$`), _("LONECARET", "(?:\\^)"), _("CARETTRIM", `(\\s*)${c[u.LONECARET]}\\s+`, !0), t.caretTrimReplace = "$1^", _("CARET", `^${c[u.LONECARET]}${c[u.XRANGEPLAIN]}$`), _("CARETLOOSE", `^${c[u.LONECARET]}${c[u.XRANGEPLAINLOOSE]}$`), _("COMPARATORLOOSE", `^${c[u.GTLT]}\\s*(${c[u.LOOSEPLAIN]})$|^$`), _("COMPARATOR", `^${c[u.GTLT]}\\s*(${c[u.FULLPLAIN]})$|^$`), _("COMPARATORTRIM", `(\\s*)${c[u.GTLT]}\\s*(${c[u.LOOSEPLAIN]}|${c[u.XRANGEPLAIN]})`, !0), t.comparatorTrimReplace = "$1$2$3", _("HYPHENRANGE", `^\\s*(${c[u.XRANGEPLAIN]})\\s+-\\s+(${c[u.XRANGEPLAIN]})\\s*$`), _("HYPHENRANGELOOSE", `^\\s*(${c[u.XRANGEPLAINLOOSE]})\\s+-\\s+(${c[u.XRANGEPLAINLOOSE]})\\s*$`), _("STAR", "(<|>)?=?\\s*\\*"), _("GTE0", "^\\s*>=\\s*0\\.0\\.0\\s*$"), _("GTE0PRE", "^\\s*>=\\s*0\\.0\\.0-0\\s*$");
})(Zo, Zo.exports);
var Kn = Zo.exports;
const Gb = Object.freeze({ loose: !0 }), Hb = Object.freeze({}), Bb = (e) => e ? typeof e != "object" ? Gb : e : Hb;
var Zi = Bb;
const yl = /^[0-9]+$/, Qd = (e, t) => {
  if (typeof e == "number" && typeof t == "number")
    return e === t ? 0 : e < t ? -1 : 1;
  const r = yl.test(e), n = yl.test(t);
  return r && n && (e = +e, t = +t), e === t ? 0 : r && !n ? -1 : n && !r ? 1 : e < t ? -1 : 1;
}, Wb = (e, t) => Qd(t, e);
var xd = {
  compareIdentifiers: Qd,
  rcompareIdentifiers: Wb
};
const rs = Ys, { MAX_LENGTH: gl, MAX_SAFE_INTEGER: ns } = qn, { safeRe: ss, t: os } = Kn, Jb = Zi, { compareIdentifiers: _o } = xd;
let Xb = class ut {
  constructor(t, r) {
    if (r = Jb(r), t instanceof ut) {
      if (t.loose === !!r.loose && t.includePrerelease === !!r.includePrerelease)
        return t;
      t = t.version;
    } else if (typeof t != "string")
      throw new TypeError(`Invalid version. Must be a string. Got type "${typeof t}".`);
    if (t.length > gl)
      throw new TypeError(
        `version is longer than ${gl} characters`
      );
    rs("SemVer", t, r), this.options = r, this.loose = !!r.loose, this.includePrerelease = !!r.includePrerelease;
    const n = t.trim().match(r.loose ? ss[os.LOOSE] : ss[os.FULL]);
    if (!n)
      throw new TypeError(`Invalid Version: ${t}`);
    if (this.raw = t, this.major = +n[1], this.minor = +n[2], this.patch = +n[3], this.major > ns || this.major < 0)
      throw new TypeError("Invalid major version");
    if (this.minor > ns || this.minor < 0)
      throw new TypeError("Invalid minor version");
    if (this.patch > ns || this.patch < 0)
      throw new TypeError("Invalid patch version");
    n[4] ? this.prerelease = n[4].split(".").map((s) => {
      if (/^[0-9]+$/.test(s)) {
        const o = +s;
        if (o >= 0 && o < ns)
          return o;
      }
      return s;
    }) : this.prerelease = [], this.build = n[5] ? n[5].split(".") : [], this.format();
  }
  format() {
    return this.version = `${this.major}.${this.minor}.${this.patch}`, this.prerelease.length && (this.version += `-${this.prerelease.join(".")}`), this.version;
  }
  toString() {
    return this.version;
  }
  compare(t) {
    if (rs("SemVer.compare", this.version, this.options, t), !(t instanceof ut)) {
      if (typeof t == "string" && t === this.version)
        return 0;
      t = new ut(t, this.options);
    }
    return t.version === this.version ? 0 : this.compareMain(t) || this.comparePre(t);
  }
  compareMain(t) {
    return t instanceof ut || (t = new ut(t, this.options)), this.major < t.major ? -1 : this.major > t.major ? 1 : this.minor < t.minor ? -1 : this.minor > t.minor ? 1 : this.patch < t.patch ? -1 : this.patch > t.patch ? 1 : 0;
  }
  comparePre(t) {
    if (t instanceof ut || (t = new ut(t, this.options)), this.prerelease.length && !t.prerelease.length)
      return -1;
    if (!this.prerelease.length && t.prerelease.length)
      return 1;
    if (!this.prerelease.length && !t.prerelease.length)
      return 0;
    let r = 0;
    do {
      const n = this.prerelease[r], s = t.prerelease[r];
      if (rs("prerelease compare", r, n, s), n === void 0 && s === void 0)
        return 0;
      if (s === void 0)
        return 1;
      if (n === void 0)
        return -1;
      if (n === s)
        continue;
      return _o(n, s);
    } while (++r);
  }
  compareBuild(t) {
    t instanceof ut || (t = new ut(t, this.options));
    let r = 0;
    do {
      const n = this.build[r], s = t.build[r];
      if (rs("build compare", r, n, s), n === void 0 && s === void 0)
        return 0;
      if (s === void 0)
        return 1;
      if (n === void 0)
        return -1;
      if (n === s)
        continue;
      return _o(n, s);
    } while (++r);
  }
  // preminor will bump the version up to the next minor release, and immediately
  // down to pre-release. premajor and prepatch work the same way.
  inc(t, r, n) {
    if (t.startsWith("pre")) {
      if (!r && n === !1)
        throw new Error("invalid increment argument: identifier is empty");
      if (r) {
        const s = `-${r}`.match(this.options.loose ? ss[os.PRERELEASELOOSE] : ss[os.PRERELEASE]);
        if (!s || s[1] !== r)
          throw new Error(`invalid identifier: ${r}`);
      }
    }
    switch (t) {
      case "premajor":
        this.prerelease.length = 0, this.patch = 0, this.minor = 0, this.major++, this.inc("pre", r, n);
        break;
      case "preminor":
        this.prerelease.length = 0, this.patch = 0, this.minor++, this.inc("pre", r, n);
        break;
      case "prepatch":
        this.prerelease.length = 0, this.inc("patch", r, n), this.inc("pre", r, n);
        break;
      case "prerelease":
        this.prerelease.length === 0 && this.inc("patch", r, n), this.inc("pre", r, n);
        break;
      case "release":
        if (this.prerelease.length === 0)
          throw new Error(`version ${this.raw} is not a prerelease`);
        this.prerelease.length = 0;
        break;
      case "major":
        (this.minor !== 0 || this.patch !== 0 || this.prerelease.length === 0) && this.major++, this.minor = 0, this.patch = 0, this.prerelease = [];
        break;
      case "minor":
        (this.patch !== 0 || this.prerelease.length === 0) && this.minor++, this.patch = 0, this.prerelease = [];
        break;
      case "patch":
        this.prerelease.length === 0 && this.patch++, this.prerelease = [];
        break;
      case "pre": {
        const s = Number(n) ? 1 : 0;
        if (this.prerelease.length === 0)
          this.prerelease = [s];
        else {
          let o = this.prerelease.length;
          for (; --o >= 0; )
            typeof this.prerelease[o] == "number" && (this.prerelease[o]++, o = -2);
          if (o === -1) {
            if (r === this.prerelease.join(".") && n === !1)
              throw new Error("invalid increment argument: identifier already exists");
            this.prerelease.push(s);
          }
        }
        if (r) {
          let o = [r, s];
          n === !1 && (o = [r]), _o(this.prerelease[0], r) === 0 ? isNaN(this.prerelease[1]) && (this.prerelease = o) : this.prerelease = o;
        }
        break;
      }
      default:
        throw new Error(`invalid increment argument: ${t}`);
    }
    return this.raw = this.format(), this.build.length && (this.raw += `+${this.build.join(".")}`), this;
  }
};
var ke = Xb;
const _l = ke, Yb = (e, t, r = !1) => {
  if (e instanceof _l)
    return e;
  try {
    return new _l(e, t);
  } catch (n) {
    if (!r)
      return null;
    throw n;
  }
};
var Nr = Yb;
const Zb = Nr, Qb = (e, t) => {
  const r = Zb(e, t);
  return r ? r.version : null;
};
var xb = Qb;
const e1 = Nr, t1 = (e, t) => {
  const r = e1(e.trim().replace(/^[=v]+/, ""), t);
  return r ? r.version : null;
};
var r1 = t1;
const vl = ke, n1 = (e, t, r, n, s) => {
  typeof r == "string" && (s = n, n = r, r = void 0);
  try {
    return new vl(
      e instanceof vl ? e.version : e,
      r
    ).inc(t, n, s).version;
  } catch {
    return null;
  }
};
var s1 = n1;
const wl = Nr, o1 = (e, t) => {
  const r = wl(e, null, !0), n = wl(t, null, !0), s = r.compare(n);
  if (s === 0)
    return null;
  const o = s > 0, a = o ? r : n, l = o ? n : r, c = !!a.prerelease.length;
  if (!!l.prerelease.length && !c) {
    if (!l.patch && !l.minor)
      return "major";
    if (l.compareMain(a) === 0)
      return l.minor && !l.patch ? "minor" : "patch";
  }
  const u = c ? "pre" : "";
  return r.major !== n.major ? u + "major" : r.minor !== n.minor ? u + "minor" : r.patch !== n.patch ? u + "patch" : "prerelease";
};
var a1 = o1;
const i1 = ke, c1 = (e, t) => new i1(e, t).major;
var l1 = c1;
const u1 = ke, d1 = (e, t) => new u1(e, t).minor;
var f1 = d1;
const h1 = ke, p1 = (e, t) => new h1(e, t).patch;
var m1 = p1;
const $1 = Nr, y1 = (e, t) => {
  const r = $1(e, t);
  return r && r.prerelease.length ? r.prerelease : null;
};
var g1 = y1;
const El = ke, _1 = (e, t, r) => new El(e, r).compare(new El(t, r));
var at = _1;
const v1 = at, w1 = (e, t, r) => v1(t, e, r);
var E1 = w1;
const b1 = at, S1 = (e, t) => b1(e, t, !0);
var P1 = S1;
const bl = ke, N1 = (e, t, r) => {
  const n = new bl(e, r), s = new bl(t, r);
  return n.compare(s) || n.compareBuild(s);
};
var Qi = N1;
const T1 = Qi, R1 = (e, t) => e.sort((r, n) => T1(r, n, t));
var O1 = R1;
const I1 = Qi, j1 = (e, t) => e.sort((r, n) => I1(n, r, t));
var A1 = j1;
const k1 = at, C1 = (e, t, r) => k1(e, t, r) > 0;
var Zs = C1;
const D1 = at, M1 = (e, t, r) => D1(e, t, r) < 0;
var xi = M1;
const L1 = at, V1 = (e, t, r) => L1(e, t, r) === 0;
var ef = V1;
const F1 = at, z1 = (e, t, r) => F1(e, t, r) !== 0;
var tf = z1;
const U1 = at, q1 = (e, t, r) => U1(e, t, r) >= 0;
var ec = q1;
const K1 = at, G1 = (e, t, r) => K1(e, t, r) <= 0;
var tc = G1;
const H1 = ef, B1 = tf, W1 = Zs, J1 = ec, X1 = xi, Y1 = tc, Z1 = (e, t, r, n) => {
  switch (t) {
    case "===":
      return typeof e == "object" && (e = e.version), typeof r == "object" && (r = r.version), e === r;
    case "!==":
      return typeof e == "object" && (e = e.version), typeof r == "object" && (r = r.version), e !== r;
    case "":
    case "=":
    case "==":
      return H1(e, r, n);
    case "!=":
      return B1(e, r, n);
    case ">":
      return W1(e, r, n);
    case ">=":
      return J1(e, r, n);
    case "<":
      return X1(e, r, n);
    case "<=":
      return Y1(e, r, n);
    default:
      throw new TypeError(`Invalid operator: ${t}`);
  }
};
var rf = Z1;
const Q1 = ke, x1 = Nr, { safeRe: as, t: is } = Kn, eS = (e, t) => {
  if (e instanceof Q1)
    return e;
  if (typeof e == "number" && (e = String(e)), typeof e != "string")
    return null;
  t = t || {};
  let r = null;
  if (!t.rtl)
    r = e.match(t.includePrerelease ? as[is.COERCEFULL] : as[is.COERCE]);
  else {
    const c = t.includePrerelease ? as[is.COERCERTLFULL] : as[is.COERCERTL];
    let d;
    for (; (d = c.exec(e)) && (!r || r.index + r[0].length !== e.length); )
      (!r || d.index + d[0].length !== r.index + r[0].length) && (r = d), c.lastIndex = d.index + d[1].length + d[2].length;
    c.lastIndex = -1;
  }
  if (r === null)
    return null;
  const n = r[2], s = r[3] || "0", o = r[4] || "0", a = t.includePrerelease && r[5] ? `-${r[5]}` : "", l = t.includePrerelease && r[6] ? `+${r[6]}` : "";
  return x1(`${n}.${s}.${o}${a}${l}`, t);
};
var tS = eS;
const rS = Nr, nS = qn, sS = ke, oS = (e, t, r) => {
  if (!nS.RELEASE_TYPES.includes(t))
    return null;
  const n = aS(e, r);
  return n && iS(n, t);
}, aS = (e, t) => {
  const r = e instanceof sS ? e.version : e;
  return rS(r, t);
}, iS = (e, t) => {
  if (cS(t))
    return e.version;
  switch (e.prerelease = [], t) {
    case "major":
      e.minor = 0, e.patch = 0;
      break;
    case "minor":
      e.patch = 0;
      break;
  }
  return e.format();
}, cS = (e) => e.startsWith("pre");
var lS = oS;
class uS {
  constructor() {
    this.max = 1e3, this.map = /* @__PURE__ */ new Map();
  }
  get(t) {
    const r = this.map.get(t);
    if (r !== void 0)
      return this.map.delete(t), this.map.set(t, r), r;
  }
  delete(t) {
    return this.map.delete(t);
  }
  set(t, r) {
    if (!this.delete(t) && r !== void 0) {
      if (this.map.size >= this.max) {
        const s = this.map.keys().next().value;
        this.delete(s);
      }
      this.map.set(t, r);
    }
    return this;
  }
}
var dS = uS, vo, Sl;
function it() {
  if (Sl) return vo;
  Sl = 1;
  const e = /\s+/g;
  class t {
    constructor(A, U) {
      if (U = s(U), A instanceof t)
        return A.loose === !!U.loose && A.includePrerelease === !!U.includePrerelease ? A : new t(A.raw, U);
      if (A instanceof o)
        return this.raw = A.value, this.set = [[A]], this.formatted = void 0, this;
      if (this.options = U, this.loose = !!U.loose, this.includePrerelease = !!U.includePrerelease, this.raw = A.trim().replace(e, " "), this.set = this.raw.split("||").map((M) => this.parseRange(M.trim())).filter((M) => M.length), !this.set.length)
        throw new TypeError(`Invalid SemVer Range: ${this.raw}`);
      if (this.set.length > 1) {
        const M = this.set[0];
        if (this.set = this.set.filter((N) => !p(N[0])), this.set.length === 0)
          this.set = [M];
        else if (this.set.length > 1) {
          for (const N of this.set)
            if (N.length === 1 && v(N[0])) {
              this.set = [N];
              break;
            }
        }
      }
      this.formatted = void 0;
    }
    get range() {
      if (this.formatted === void 0) {
        this.formatted = "";
        for (let A = 0; A < this.set.length; A++) {
          A > 0 && (this.formatted += "||");
          const U = this.set[A];
          for (let M = 0; M < U.length; M++)
            M > 0 && (this.formatted += " "), this.formatted += U[M].toString().trim();
        }
      }
      return this.formatted;
    }
    format() {
      return this.range;
    }
    toString() {
      return this.range;
    }
    parseRange(A) {
      A = A.replace(g, "");
      const M = ((this.options.includePrerelease && w) | (this.options.loose && _)) + ":" + A, N = n.get(M);
      if (N)
        return N;
      const m = this.options.loose, S = m ? c[u.HYPHENRANGELOOSE] : c[u.HYPHENRANGE];
      A = A.replace(S, H(this.options.includePrerelease)), a("hyphen replace", A), A = A.replace(c[u.COMPARATORTRIM], h), a("comparator trim", A), A = A.replace(c[u.TILDETRIM], E), a("tilde trim", A), A = A.replace(c[u.CARETTRIM], y), a("caret trim", A);
      let $ = A.split(" ").map((O) => T(O, this.options)).join(" ").split(/\s+/).map((O) => ae(O, this.options));
      m && ($ = $.filter((O) => (a("loose invalid filter", O, this.options), !!O.match(c[u.COMPARATORLOOSE])))), a("range list", $);
      const i = /* @__PURE__ */ new Map(), f = $.map((O) => new o(O, this.options));
      for (const O of f) {
        if (p(O))
          return [O];
        i.set(O.value, O);
      }
      i.size > 1 && i.has("") && i.delete("");
      const b = [...i.values()];
      return n.set(M, b), b;
    }
    intersects(A, U) {
      if (!(A instanceof t))
        throw new TypeError("a Range is required");
      return this.set.some((M) => P(M, U) && A.set.some((N) => P(N, U) && M.every((m) => N.every((S) => m.intersects(S, U)))));
    }
    // if ANY of the sets match ALL of its comparators, then pass
    test(A) {
      if (!A)
        return !1;
      if (typeof A == "string")
        try {
          A = new l(A, this.options);
        } catch {
          return !1;
        }
      for (let U = 0; U < this.set.length; U++)
        if (fe(this.set[U], A, this.options))
          return !0;
      return !1;
    }
  }
  vo = t;
  const r = dS, n = new r(), s = Zi, o = Qs(), a = Ys, l = ke, {
    safeRe: c,
    src: d,
    t: u,
    comparatorTrimReplace: h,
    tildeTrimReplace: E,
    caretTrimReplace: y
  } = Kn, { FLAG_INCLUDE_PRERELEASE: w, FLAG_LOOSE: _ } = qn, g = new RegExp(d[u.BUILD], "g"), p = (k) => k.value === "<0.0.0-0", v = (k) => k.value === "", P = (k, A) => {
    let U = !0;
    const M = k.slice();
    let N = M.pop();
    for (; U && M.length; )
      U = M.every((m) => N.intersects(m, A)), N = M.pop();
    return U;
  }, T = (k, A) => (k = k.replace(c[u.BUILD], ""), a("comp", k, A), k = re(k, A), a("caret", k), k = V(k, A), a("tildes", k), k = ie(k, A), a("xrange", k), k = G(k, A), a("stars", k), k), R = (k) => !k || k.toLowerCase() === "x" || k === "*", V = (k, A) => k.trim().split(/\s+/).map((U) => J(U, A)).join(" "), J = (k, A) => {
    const U = A.loose ? c[u.TILDELOOSE] : c[u.TILDE];
    return k.replace(U, (M, N, m, S, $) => {
      a("tilde", k, M, N, m, S, $);
      let i;
      return R(N) ? i = "" : R(m) ? i = `>=${N}.0.0 <${+N + 1}.0.0-0` : R(S) ? i = `>=${N}.${m}.0 <${N}.${+m + 1}.0-0` : $ ? (a("replaceTilde pr", $), i = `>=${N}.${m}.${S}-${$} <${N}.${+m + 1}.0-0`) : i = `>=${N}.${m}.${S} <${N}.${+m + 1}.0-0`, a("tilde return", i), i;
    });
  }, re = (k, A) => k.trim().split(/\s+/).map((U) => le(U, A)).join(" "), le = (k, A) => {
    a("caret", k, A);
    const U = A.loose ? c[u.CARETLOOSE] : c[u.CARET], M = A.includePrerelease ? "-0" : "";
    return k.replace(U, (N, m, S, $, i) => {
      a("caret", k, N, m, S, $, i);
      let f;
      return R(m) ? f = "" : R(S) ? f = `>=${m}.0.0${M} <${+m + 1}.0.0-0` : R($) ? m === "0" ? f = `>=${m}.${S}.0${M} <${m}.${+S + 1}.0-0` : f = `>=${m}.${S}.0${M} <${+m + 1}.0.0-0` : i ? (a("replaceCaret pr", i), m === "0" ? S === "0" ? f = `>=${m}.${S}.${$}-${i} <${m}.${S}.${+$ + 1}-0` : f = `>=${m}.${S}.${$}-${i} <${m}.${+S + 1}.0-0` : f = `>=${m}.${S}.${$}-${i} <${+m + 1}.0.0-0`) : (a("no pr"), m === "0" ? S === "0" ? f = `>=${m}.${S}.${$}${M} <${m}.${S}.${+$ + 1}-0` : f = `>=${m}.${S}.${$}${M} <${m}.${+S + 1}.0-0` : f = `>=${m}.${S}.${$} <${+m + 1}.0.0-0`), a("caret return", f), f;
    });
  }, ie = (k, A) => (a("replaceXRanges", k, A), k.split(/\s+/).map((U) => z(U, A)).join(" ")), z = (k, A) => {
    k = k.trim();
    const U = A.loose ? c[u.XRANGELOOSE] : c[u.XRANGE];
    return k.replace(U, (M, N, m, S, $, i) => {
      a("xRange", k, M, N, m, S, $, i);
      const f = R(m), b = f || R(S), O = b || R($), I = O;
      return N === "=" && I && (N = ""), i = A.includePrerelease ? "-0" : "", f ? N === ">" || N === "<" ? M = "<0.0.0-0" : M = "*" : N && I ? (b && (S = 0), $ = 0, N === ">" ? (N = ">=", b ? (m = +m + 1, S = 0, $ = 0) : (S = +S + 1, $ = 0)) : N === "<=" && (N = "<", b ? m = +m + 1 : S = +S + 1), N === "<" && (i = "-0"), M = `${N + m}.${S}.${$}${i}`) : b ? M = `>=${m}.0.0${i} <${+m + 1}.0.0-0` : O && (M = `>=${m}.${S}.0${i} <${m}.${+S + 1}.0-0`), a("xRange return", M), M;
    });
  }, G = (k, A) => (a("replaceStars", k, A), k.trim().replace(c[u.STAR], "")), ae = (k, A) => (a("replaceGTE0", k, A), k.trim().replace(c[A.includePrerelease ? u.GTE0PRE : u.GTE0], "")), H = (k) => (A, U, M, N, m, S, $, i, f, b, O, I) => (R(M) ? U = "" : R(N) ? U = `>=${M}.0.0${k ? "-0" : ""}` : R(m) ? U = `>=${M}.${N}.0${k ? "-0" : ""}` : S ? U = `>=${U}` : U = `>=${U}${k ? "-0" : ""}`, R(f) ? i = "" : R(b) ? i = `<${+f + 1}.0.0-0` : R(O) ? i = `<${f}.${+b + 1}.0-0` : I ? i = `<=${f}.${b}.${O}-${I}` : k ? i = `<${f}.${b}.${+O + 1}-0` : i = `<=${i}`, `${U} ${i}`.trim()), fe = (k, A, U) => {
    for (let M = 0; M < k.length; M++)
      if (!k[M].test(A))
        return !1;
    if (A.prerelease.length && !U.includePrerelease) {
      for (let M = 0; M < k.length; M++)
        if (a(k[M].semver), k[M].semver !== o.ANY && k[M].semver.prerelease.length > 0) {
          const N = k[M].semver;
          if (N.major === A.major && N.minor === A.minor && N.patch === A.patch)
            return !0;
        }
      return !1;
    }
    return !0;
  };
  return vo;
}
var wo, Pl;
function Qs() {
  if (Pl) return wo;
  Pl = 1;
  const e = Symbol("SemVer ANY");
  class t {
    static get ANY() {
      return e;
    }
    constructor(u, h) {
      if (h = r(h), u instanceof t) {
        if (u.loose === !!h.loose)
          return u;
        u = u.value;
      }
      u = u.trim().split(/\s+/).join(" "), a("comparator", u, h), this.options = h, this.loose = !!h.loose, this.parse(u), this.semver === e ? this.value = "" : this.value = this.operator + this.semver.version, a("comp", this);
    }
    parse(u) {
      const h = this.options.loose ? n[s.COMPARATORLOOSE] : n[s.COMPARATOR], E = u.match(h);
      if (!E)
        throw new TypeError(`Invalid comparator: ${u}`);
      this.operator = E[1] !== void 0 ? E[1] : "", this.operator === "=" && (this.operator = ""), E[2] ? this.semver = new l(E[2], this.options.loose) : this.semver = e;
    }
    toString() {
      return this.value;
    }
    test(u) {
      if (a("Comparator.test", u, this.options.loose), this.semver === e || u === e)
        return !0;
      if (typeof u == "string")
        try {
          u = new l(u, this.options);
        } catch {
          return !1;
        }
      return o(u, this.operator, this.semver, this.options);
    }
    intersects(u, h) {
      if (!(u instanceof t))
        throw new TypeError("a Comparator is required");
      return this.operator === "" ? this.value === "" ? !0 : new c(u.value, h).test(this.value) : u.operator === "" ? u.value === "" ? !0 : new c(this.value, h).test(u.semver) : (h = r(h), h.includePrerelease && (this.value === "<0.0.0-0" || u.value === "<0.0.0-0") || !h.includePrerelease && (this.value.startsWith("<0.0.0") || u.value.startsWith("<0.0.0")) ? !1 : !!(this.operator.startsWith(">") && u.operator.startsWith(">") || this.operator.startsWith("<") && u.operator.startsWith("<") || this.semver.version === u.semver.version && this.operator.includes("=") && u.operator.includes("=") || o(this.semver, "<", u.semver, h) && this.operator.startsWith(">") && u.operator.startsWith("<") || o(this.semver, ">", u.semver, h) && this.operator.startsWith("<") && u.operator.startsWith(">")));
    }
  }
  wo = t;
  const r = Zi, { safeRe: n, t: s } = Kn, o = rf, a = Ys, l = ke, c = it();
  return wo;
}
const fS = it(), hS = (e, t, r) => {
  try {
    t = new fS(t, r);
  } catch {
    return !1;
  }
  return t.test(e);
};
var xs = hS;
const pS = it(), mS = (e, t) => new pS(e, t).set.map((r) => r.map((n) => n.value).join(" ").trim().split(" "));
var $S = mS;
const yS = ke, gS = it(), _S = (e, t, r) => {
  let n = null, s = null, o = null;
  try {
    o = new gS(t, r);
  } catch {
    return null;
  }
  return e.forEach((a) => {
    o.test(a) && (!n || s.compare(a) === -1) && (n = a, s = new yS(n, r));
  }), n;
};
var vS = _S;
const wS = ke, ES = it(), bS = (e, t, r) => {
  let n = null, s = null, o = null;
  try {
    o = new ES(t, r);
  } catch {
    return null;
  }
  return e.forEach((a) => {
    o.test(a) && (!n || s.compare(a) === 1) && (n = a, s = new wS(n, r));
  }), n;
};
var SS = bS;
const Eo = ke, PS = it(), Nl = Zs, NS = (e, t) => {
  e = new PS(e, t);
  let r = new Eo("0.0.0");
  if (e.test(r) || (r = new Eo("0.0.0-0"), e.test(r)))
    return r;
  r = null;
  for (let n = 0; n < e.set.length; ++n) {
    const s = e.set[n];
    let o = null;
    s.forEach((a) => {
      const l = new Eo(a.semver.version);
      switch (a.operator) {
        case ">":
          l.prerelease.length === 0 ? l.patch++ : l.prerelease.push(0), l.raw = l.format();
        case "":
        case ">=":
          (!o || Nl(l, o)) && (o = l);
          break;
        case "<":
        case "<=":
          break;
        default:
          throw new Error(`Unexpected operation: ${a.operator}`);
      }
    }), o && (!r || Nl(r, o)) && (r = o);
  }
  return r && e.test(r) ? r : null;
};
var TS = NS;
const RS = it(), OS = (e, t) => {
  try {
    return new RS(e, t).range || "*";
  } catch {
    return null;
  }
};
var IS = OS;
const jS = ke, nf = Qs(), { ANY: AS } = nf, kS = it(), CS = xs, Tl = Zs, Rl = xi, DS = tc, MS = ec, LS = (e, t, r, n) => {
  e = new jS(e, n), t = new kS(t, n);
  let s, o, a, l, c;
  switch (r) {
    case ">":
      s = Tl, o = DS, a = Rl, l = ">", c = ">=";
      break;
    case "<":
      s = Rl, o = MS, a = Tl, l = "<", c = "<=";
      break;
    default:
      throw new TypeError('Must provide a hilo val of "<" or ">"');
  }
  if (CS(e, t, n))
    return !1;
  for (let d = 0; d < t.set.length; ++d) {
    const u = t.set[d];
    let h = null, E = null;
    if (u.forEach((y) => {
      y.semver === AS && (y = new nf(">=0.0.0")), h = h || y, E = E || y, s(y.semver, h.semver, n) ? h = y : a(y.semver, E.semver, n) && (E = y);
    }), h.operator === l || h.operator === c || (!E.operator || E.operator === l) && o(e, E.semver))
      return !1;
    if (E.operator === c && a(e, E.semver))
      return !1;
  }
  return !0;
};
var rc = LS;
const VS = rc, FS = (e, t, r) => VS(e, t, ">", r);
var zS = FS;
const US = rc, qS = (e, t, r) => US(e, t, "<", r);
var KS = qS;
const Ol = it(), GS = (e, t, r) => (e = new Ol(e, r), t = new Ol(t, r), e.intersects(t, r));
var HS = GS;
const BS = xs, WS = at;
var JS = (e, t, r) => {
  const n = [];
  let s = null, o = null;
  const a = e.sort((u, h) => WS(u, h, r));
  for (const u of a)
    BS(u, t, r) ? (o = u, s || (s = u)) : (o && n.push([s, o]), o = null, s = null);
  s && n.push([s, null]);
  const l = [];
  for (const [u, h] of n)
    u === h ? l.push(u) : !h && u === a[0] ? l.push("*") : h ? u === a[0] ? l.push(`<=${h}`) : l.push(`${u} - ${h}`) : l.push(`>=${u}`);
  const c = l.join(" || "), d = typeof t.raw == "string" ? t.raw : String(t);
  return c.length < d.length ? c : t;
};
const Il = it(), nc = Qs(), { ANY: bo } = nc, So = xs, sc = at, XS = (e, t, r = {}) => {
  if (e === t)
    return !0;
  e = new Il(e, r), t = new Il(t, r);
  let n = !1;
  e: for (const s of e.set) {
    for (const o of t.set) {
      const a = ZS(s, o, r);
      if (n = n || a !== null, a)
        continue e;
    }
    if (n)
      return !1;
  }
  return !0;
}, YS = [new nc(">=0.0.0-0")], jl = [new nc(">=0.0.0")], ZS = (e, t, r) => {
  if (e === t)
    return !0;
  if (e.length === 1 && e[0].semver === bo) {
    if (t.length === 1 && t[0].semver === bo)
      return !0;
    r.includePrerelease ? e = YS : e = jl;
  }
  if (t.length === 1 && t[0].semver === bo) {
    if (r.includePrerelease)
      return !0;
    t = jl;
  }
  const n = /* @__PURE__ */ new Set();
  let s, o;
  for (const y of e)
    y.operator === ">" || y.operator === ">=" ? s = Al(s, y, r) : y.operator === "<" || y.operator === "<=" ? o = kl(o, y, r) : n.add(y.semver);
  if (n.size > 1)
    return null;
  let a;
  if (s && o) {
    if (a = sc(s.semver, o.semver, r), a > 0)
      return null;
    if (a === 0 && (s.operator !== ">=" || o.operator !== "<="))
      return null;
  }
  for (const y of n) {
    if (s && !So(y, String(s), r) || o && !So(y, String(o), r))
      return null;
    for (const w of t)
      if (!So(y, String(w), r))
        return !1;
    return !0;
  }
  let l, c, d, u, h = o && !r.includePrerelease && o.semver.prerelease.length ? o.semver : !1, E = s && !r.includePrerelease && s.semver.prerelease.length ? s.semver : !1;
  h && h.prerelease.length === 1 && o.operator === "<" && h.prerelease[0] === 0 && (h = !1);
  for (const y of t) {
    if (u = u || y.operator === ">" || y.operator === ">=", d = d || y.operator === "<" || y.operator === "<=", s) {
      if (E && y.semver.prerelease && y.semver.prerelease.length && y.semver.major === E.major && y.semver.minor === E.minor && y.semver.patch === E.patch && (E = !1), y.operator === ">" || y.operator === ">=") {
        if (l = Al(s, y, r), l === y && l !== s)
          return !1;
      } else if (s.operator === ">=" && !y.test(s.semver))
        return !1;
    }
    if (o) {
      if (h && y.semver.prerelease && y.semver.prerelease.length && y.semver.major === h.major && y.semver.minor === h.minor && y.semver.patch === h.patch && (h = !1), y.operator === "<" || y.operator === "<=") {
        if (c = kl(o, y, r), c === y && c !== o)
          return !1;
      } else if (o.operator === "<=" && !y.test(o.semver))
        return !1;
    }
    if (!y.operator && (o || s) && a !== 0)
      return !1;
  }
  return !(s && d && !o && a !== 0 || o && u && !s && a !== 0 || E || h);
}, Al = (e, t, r) => {
  if (!e)
    return t;
  const n = sc(e.semver, t.semver, r);
  return n > 0 ? e : n < 0 || t.operator === ">" && e.operator === ">=" ? t : e;
}, kl = (e, t, r) => {
  if (!e)
    return t;
  const n = sc(e.semver, t.semver, r);
  return n < 0 ? e : n > 0 || t.operator === "<" && e.operator === "<=" ? t : e;
};
var QS = XS;
const Po = Kn, Cl = qn, xS = ke, Dl = xd, eP = Nr, tP = xb, rP = r1, nP = s1, sP = a1, oP = l1, aP = f1, iP = m1, cP = g1, lP = at, uP = E1, dP = P1, fP = Qi, hP = O1, pP = A1, mP = Zs, $P = xi, yP = ef, gP = tf, _P = ec, vP = tc, wP = rf, EP = tS, bP = lS, SP = Qs(), PP = it(), NP = xs, TP = $S, RP = vS, OP = SS, IP = TS, jP = IS, AP = rc, kP = zS, CP = KS, DP = HS, MP = JS, LP = QS;
var VP = {
  parse: eP,
  valid: tP,
  clean: rP,
  inc: nP,
  diff: sP,
  major: oP,
  minor: aP,
  patch: iP,
  prerelease: cP,
  compare: lP,
  rcompare: uP,
  compareLoose: dP,
  compareBuild: fP,
  sort: hP,
  rsort: pP,
  gt: mP,
  lt: $P,
  eq: yP,
  neq: gP,
  gte: _P,
  lte: vP,
  cmp: wP,
  coerce: EP,
  truncate: bP,
  Comparator: SP,
  Range: PP,
  satisfies: NP,
  toComparators: TP,
  maxSatisfying: RP,
  minSatisfying: OP,
  minVersion: IP,
  validRange: jP,
  outside: AP,
  gtr: kP,
  ltr: CP,
  intersects: DP,
  simplifyRange: MP,
  subset: LP,
  SemVer: xS,
  re: Po.re,
  src: Po.src,
  tokens: Po.t,
  SEMVER_SPEC_VERSION: Cl.SEMVER_SPEC_VERSION,
  RELEASE_TYPES: Cl.RELEASE_TYPES,
  compareIdentifiers: Dl.compareIdentifiers,
  rcompareIdentifiers: Dl.rcompareIdentifiers
};
const jr = /* @__PURE__ */ su(VP), FP = Object.prototype.toString, zP = "[object Uint8Array]", UP = "[object ArrayBuffer]";
function sf(e, t, r) {
  return e ? e.constructor === t ? !0 : FP.call(e) === r : !1;
}
function of(e) {
  return sf(e, Uint8Array, zP);
}
function qP(e) {
  return sf(e, ArrayBuffer, UP);
}
function KP(e) {
  return of(e) || qP(e);
}
function GP(e) {
  if (!of(e))
    throw new TypeError(`Expected \`Uint8Array\`, got \`${typeof e}\``);
}
function HP(e) {
  if (!KP(e))
    throw new TypeError(`Expected \`Uint8Array\` or \`ArrayBuffer\`, got \`${typeof e}\``);
}
function No(e, t) {
  if (e.length === 0)
    return new Uint8Array(0);
  t ?? (t = e.reduce((s, o) => s + o.length, 0));
  const r = new Uint8Array(t);
  let n = 0;
  for (const s of e)
    GP(s), r.set(s, n), n += s.length;
  return r;
}
const cs = {
  utf8: new globalThis.TextDecoder("utf8")
};
function ls(e, t = "utf8") {
  return HP(e), cs[t] ?? (cs[t] = new globalThis.TextDecoder(t)), cs[t].decode(e);
}
function BP(e) {
  if (typeof e != "string")
    throw new TypeError(`Expected \`string\`, got \`${typeof e}\``);
}
const WP = new globalThis.TextEncoder();
function To(e) {
  return BP(e), WP.encode(e);
}
Array.from({ length: 256 }, (e, t) => t.toString(16).padStart(2, "0"));
const Ml = "aes-256-cbc", af = /* @__PURE__ */ new Set([
  "aes-256-cbc",
  "aes-256-gcm",
  "aes-256-ctr"
]), JP = (e) => typeof e == "string" && af.has(e), wt = () => /* @__PURE__ */ Object.create(null), Ll = (e) => e !== void 0, Ro = (e, t) => {
  const r = /* @__PURE__ */ new Set([
    "undefined",
    "symbol",
    "function"
  ]), n = typeof t;
  if (r.has(n))
    throw new TypeError(`Setting a value of type \`${n}\` for key \`${e}\` is not allowed as it's not supported by JSON`);
}, Mt = "__internal__", Oo = `${Mt}.migrations.version`;
var Ft, zt, $r, Ve, He, yr, gr, Br, dt, we, cf, lf, uf, df, ff, hf, pf, mf;
class XP {
  constructor(t = {}) {
    Xe(this, we);
    dn(this, "path");
    dn(this, "events");
    Xe(this, Ft);
    Xe(this, zt);
    Xe(this, $r);
    Xe(this, Ve);
    Xe(this, He, {});
    Xe(this, yr, !1);
    Xe(this, gr);
    Xe(this, Br);
    Xe(this, dt);
    dn(this, "_deserialize", (t) => JSON.parse(t));
    dn(this, "_serialize", (t) => JSON.stringify(t, void 0, "	"));
    const r = _t(this, we, cf).call(this, t);
    Le(this, Ve, r), _t(this, we, lf).call(this, r), _t(this, we, df).call(this, r), _t(this, we, ff).call(this, r), this.events = new EventTarget(), Le(this, zt, r.encryptionKey), Le(this, $r, r.encryptionAlgorithm ?? Ml), this.path = _t(this, we, hf).call(this, r), _t(this, we, pf).call(this, r), r.watch && this._watch();
  }
  get(t, r) {
    if (Y(this, Ve).accessPropertiesByDotNotation)
      return this._get(t, r);
    const { store: n } = this;
    return t in n ? n[t] : r;
  }
  set(t, r) {
    if (typeof t != "string" && typeof t != "object")
      throw new TypeError(`Expected \`key\` to be of type \`string\` or \`object\`, got ${typeof t}`);
    if (typeof t != "object" && r === void 0)
      throw new TypeError("Use `delete()` to clear values");
    if (this._containsReservedKey(t))
      throw new TypeError(`Please don't use the ${Mt} key, as it's used to manage this module internal operations.`);
    const { store: n } = this, s = (o, a) => {
      if (Ro(o, a), Y(this, Ve).accessPropertiesByDotNotation)
        Gn(n, o, a);
      else {
        if (o === "__proto__" || o === "constructor" || o === "prototype")
          return;
        n[o] = a;
      }
    };
    if (typeof t == "object") {
      const o = t;
      for (const [a, l] of Object.entries(o))
        s(a, l);
    } else
      s(t, r);
    this.store = n;
  }
  has(t) {
    return Y(this, Ve).accessPropertiesByDotNotation ? oo(this.store, t) : t in this.store;
  }
  appendToArray(t, r) {
    Ro(t, r);
    const n = Y(this, Ve).accessPropertiesByDotNotation ? this._get(t, []) : t in this.store ? this.store[t] : [];
    if (!Array.isArray(n))
      throw new TypeError(`The key \`${t}\` is already set to a non-array value`);
    this.set(t, [...n, r]);
  }
  /**
      Reset items to their default values, as defined by the `defaults` or `schema` option.
  
      @see `clear()` to reset all items.
  
      @param keys - The keys of the items to reset.
      */
  reset(...t) {
    for (const r of t)
      Ll(Y(this, He)[r]) && this.set(r, Y(this, He)[r]);
  }
  delete(t) {
    const { store: r } = this;
    Y(this, Ve).accessPropertiesByDotNotation ? Zf(r, t) : delete r[t], this.store = r;
  }
  /**
      Delete all items.
  
      This resets known items to their default values, if defined by the `defaults` or `schema` option.
      */
  clear() {
    const t = wt();
    for (const r of Object.keys(Y(this, He)))
      Ll(Y(this, He)[r]) && (Ro(r, Y(this, He)[r]), Y(this, Ve).accessPropertiesByDotNotation ? Gn(t, r, Y(this, He)[r]) : t[r] = Y(this, He)[r]);
    this.store = t;
  }
  onDidChange(t, r) {
    if (typeof t != "string")
      throw new TypeError(`Expected \`key\` to be of type \`string\`, got ${typeof t}`);
    if (typeof r != "function")
      throw new TypeError(`Expected \`callback\` to be of type \`function\`, got ${typeof r}`);
    return this._handleValueChange(() => this.get(t), r);
  }
  /**
      Watches the whole config object, calling `callback` on any changes.
  
      @param callback - A callback function that is called on any changes. When a `key` is first set `oldValue` will be `undefined`, and when a key is deleted `newValue` will be `undefined`.
      @returns A function, that when called, will unsubscribe.
      */
  onDidAnyChange(t) {
    if (typeof t != "function")
      throw new TypeError(`Expected \`callback\` to be of type \`function\`, got ${typeof t}`);
    return this._handleStoreChange(t);
  }
  get size() {
    return Object.keys(this.store).filter((r) => !this._isReservedKeyPath(r)).length;
  }
  /**
      Get all the config as an object or replace the current config with an object.
  
      @example
      ```
      console.log(config.store);
      //=> {name: 'John', age: 30}
      ```
  
      @example
      ```
      config.store = {
          hello: 'world'
      };
      ```
      */
  get store() {
    var t;
    try {
      const r = Z.readFileSync(this.path, Y(this, zt) ? null : "utf8"), n = this._decryptData(r);
      return ((o) => {
        const a = this._deserialize(o);
        return Y(this, yr) || this._validate(a), Object.assign(wt(), a);
      })(n);
    } catch (r) {
      if ((r == null ? void 0 : r.code) === "ENOENT")
        return this._ensureDirectory(), wt();
      if (Y(this, Ve).clearInvalidConfig) {
        const n = r;
        if (n.name === "SyntaxError" || (t = n.message) != null && t.startsWith("Config schema violation:") || n.message === "Failed to decrypt config data.")
          return wt();
      }
      throw r;
    }
  }
  set store(t) {
    if (this._ensureDirectory(), !oo(t, Mt))
      try {
        const r = Z.readFileSync(this.path, Y(this, zt) ? null : "utf8"), n = this._decryptData(r), s = this._deserialize(n);
        oo(s, Mt) && Gn(t, Mt, pc(s, Mt));
      } catch {
      }
    Y(this, yr) || this._validate(t), this._write(t), this.events.dispatchEvent(new Event("change"));
  }
  *[Symbol.iterator]() {
    for (const [t, r] of Object.entries(this.store))
      this._isReservedKeyPath(t) || (yield [t, r]);
  }
  /**
  Close the file watcher if one exists. This is useful in tests to prevent the process from hanging.
  */
  _closeWatcher() {
    Y(this, gr) && (Y(this, gr).close(), Le(this, gr, void 0)), Y(this, Br) && (Z.unwatchFile(this.path), Le(this, Br, !1)), Le(this, dt, void 0);
  }
  _decryptData(t) {
    const r = Y(this, zt);
    if (!r)
      return typeof t == "string" ? t : ls(t);
    const n = Y(this, $r), s = n === "aes-256-gcm" ? 16 : 0, o = ":".codePointAt(0), a = typeof t == "string" ? t.codePointAt(16) : t[16];
    if (!(o !== void 0 && a === o)) {
      if (n === "aes-256-cbc")
        return typeof t == "string" ? t : ls(t);
      throw new Error("Failed to decrypt config data.");
    }
    const c = (y) => {
      if (s === 0)
        return { ciphertext: y };
      const w = y.length - s;
      if (w < 0)
        throw new Error("Invalid authentication tag length.");
      return {
        ciphertext: y.slice(0, w),
        authenticationTag: y.slice(w)
      };
    }, d = t.slice(0, 16), u = t.slice(17), h = typeof u == "string" ? To(u) : u, E = (y) => {
      const { ciphertext: w, authenticationTag: _ } = c(h), g = fn.pbkdf2Sync(r, y, 1e4, 32, "sha512"), p = fn.createDecipheriv(n, g, d);
      return _ && p.setAuthTag(_), ls(No([p.update(w), p.final()]));
    };
    try {
      return E(d);
    } catch {
      try {
        return E(d.toString());
      } catch {
      }
    }
    if (n === "aes-256-cbc")
      return typeof t == "string" ? t : ls(t);
    throw new Error("Failed to decrypt config data.");
  }
  _handleStoreChange(t) {
    let r = this.store;
    const n = () => {
      const s = r, o = this.store;
      ws(o, s) || (r = o, t.call(this, o, s));
    };
    return this.events.addEventListener("change", n), () => {
      this.events.removeEventListener("change", n);
    };
  }
  _handleValueChange(t, r) {
    let n = t();
    const s = () => {
      const o = n, a = t();
      ws(a, o) || (n = a, r.call(this, a, o));
    };
    return this.events.addEventListener("change", s), () => {
      this.events.removeEventListener("change", s);
    };
  }
  _validate(t) {
    if (!Y(this, Ft) || Y(this, Ft).call(this, t) || !Y(this, Ft).errors)
      return;
    const n = Y(this, Ft).errors.map(({ instancePath: s, message: o = "" }) => `\`${s.slice(1)}\` ${o}`);
    throw new Error("Config schema violation: " + n.join("; "));
  }
  _ensureDirectory() {
    Z.mkdirSync(X.dirname(this.path), { recursive: !0 });
  }
  _write(t) {
    let r = this._serialize(t);
    const n = Y(this, zt);
    if (n) {
      const s = fn.randomBytes(16), o = fn.pbkdf2Sync(n, s, 1e4, 32, "sha512"), a = fn.createCipheriv(Y(this, $r), o, s), l = No([a.update(To(r)), a.final()]), c = [s, To(":"), l];
      Y(this, $r) === "aes-256-gcm" && c.push(a.getAuthTag()), r = No(c);
    }
    if (me.env.SNAP)
      Z.writeFileSync(this.path, r, { mode: Y(this, Ve).configFileMode });
    else
      try {
        nu(this.path, r, { mode: Y(this, Ve).configFileMode });
      } catch (s) {
        if ((s == null ? void 0 : s.code) === "EXDEV") {
          Z.writeFileSync(this.path, r, { mode: Y(this, Ve).configFileMode });
          return;
        }
        throw s;
      }
  }
  _watch() {
    if (this._ensureDirectory(), Z.existsSync(this.path) || this._write(wt()), me.platform === "win32" || me.platform === "darwin") {
      Y(this, dt) ?? Le(this, dt, $l(() => {
        this.events.dispatchEvent(new Event("change"));
      }, { wait: 100 }));
      const t = X.dirname(this.path), r = X.basename(this.path);
      Le(this, gr, Z.watch(t, { persistent: !1, encoding: "utf8" }, (n, s) => {
        s && s !== r || typeof Y(this, dt) == "function" && Y(this, dt).call(this);
      }));
    } else
      Y(this, dt) ?? Le(this, dt, $l(() => {
        this.events.dispatchEvent(new Event("change"));
      }, { wait: 1e3 })), Z.watchFile(this.path, { persistent: !1 }, (t, r) => {
        typeof Y(this, dt) == "function" && Y(this, dt).call(this);
      }), Le(this, Br, !0);
  }
  _migrate(t, r, n) {
    let s = this._get(Oo, "0.0.0");
    const o = Object.keys(t).filter((l) => this._shouldPerformMigration(l, s, r));
    let a = structuredClone(this.store);
    for (const l of o)
      try {
        n && n(this, {
          fromVersion: s,
          toVersion: l,
          finalVersion: r,
          versions: o
        });
        const c = t[l];
        c == null || c(this), this._set(Oo, l), s = l, a = structuredClone(this.store);
      } catch (c) {
        this.store = a;
        const d = c instanceof Error ? c.message : String(c);
        throw new Error(`Something went wrong during the migration! Changes applied to the store until this failed migration will be restored. ${d}`);
      }
    (this._isVersionInRangeFormat(s) || !jr.eq(s, r)) && this._set(Oo, r);
  }
  _containsReservedKey(t) {
    return typeof t == "string" ? this._isReservedKeyPath(t) : !t || typeof t != "object" ? !1 : this._objectContainsReservedKey(t);
  }
  _objectContainsReservedKey(t) {
    if (!t || typeof t != "object")
      return !1;
    for (const [r, n] of Object.entries(t))
      if (this._isReservedKeyPath(r) || this._objectContainsReservedKey(n))
        return !0;
    return !1;
  }
  _isReservedKeyPath(t) {
    return t === Mt || t.startsWith(`${Mt}.`);
  }
  _isVersionInRangeFormat(t) {
    return jr.clean(t) === null;
  }
  _shouldPerformMigration(t, r, n) {
    return this._isVersionInRangeFormat(t) ? r !== "0.0.0" && jr.satisfies(r, t) ? !1 : jr.satisfies(n, t) : !(jr.lte(t, r) || jr.gt(t, n));
  }
  _get(t, r) {
    return pc(this.store, t, r);
  }
  _set(t, r) {
    const { store: n } = this;
    Gn(n, t, r), this.store = n;
  }
}
Ft = new WeakMap(), zt = new WeakMap(), $r = new WeakMap(), Ve = new WeakMap(), He = new WeakMap(), yr = new WeakMap(), gr = new WeakMap(), Br = new WeakMap(), dt = new WeakMap(), we = new WeakSet(), cf = function(t) {
  const r = {
    configName: "config",
    fileExtension: "json",
    projectSuffix: "nodejs",
    clearInvalidConfig: !1,
    accessPropertiesByDotNotation: !0,
    configFileMode: 438,
    ...t
  };
  if (r.encryptionAlgorithm ?? (r.encryptionAlgorithm = Ml), !JP(r.encryptionAlgorithm))
    throw new TypeError(`The \`encryptionAlgorithm\` option must be one of: ${[...af].join(", ")}`);
  if (!r.cwd) {
    if (!r.projectName)
      throw new Error("Please specify the `projectName` option.");
    r.cwd = th(r.projectName, { suffix: r.projectSuffix }).config;
  }
  return typeof r.fileExtension == "string" && (r.fileExtension = r.fileExtension.replace(/^\.+/, "")), r;
}, lf = function(t) {
  if (!(t.schema ?? t.ajvOptions ?? t.rootSchema))
    return;
  if (t.schema && typeof t.schema != "object")
    throw new TypeError("The `schema` option must be an object.");
  const r = Ob.default, n = new m_.Ajv2020({
    allErrors: !0,
    useDefaults: !0,
    ...t.ajvOptions
  });
  r(n);
  const s = {
    ...t.rootSchema,
    type: "object",
    properties: t.schema
  };
  Le(this, Ft, n.compile(s)), _t(this, we, uf).call(this, t.schema);
}, uf = function(t) {
  const r = Object.entries(t ?? {});
  for (const [n, s] of r) {
    if (!s || typeof s != "object" || !Object.hasOwn(s, "default"))
      continue;
    const { default: o } = s;
    o !== void 0 && (Y(this, He)[n] = o);
  }
}, df = function(t) {
  t.defaults && Object.assign(Y(this, He), t.defaults);
}, ff = function(t) {
  t.serialize && (this._serialize = t.serialize), t.deserialize && (this._deserialize = t.deserialize);
}, hf = function(t) {
  const r = typeof t.fileExtension == "string" ? t.fileExtension : void 0, n = r ? `.${r}` : "";
  return X.resolve(t.cwd, `${t.configName ?? "config"}${n}`);
}, pf = function(t) {
  if (t.migrations) {
    _t(this, we, mf).call(this, t), this._validate(this.store);
    return;
  }
  const r = this.store, n = Object.assign(wt(), t.defaults ?? {}, r);
  this._validate(n);
  try {
    hc.deepEqual(r, n);
  } catch {
    this.store = n;
  }
}, mf = function(t) {
  const { migrations: r, projectVersion: n } = t;
  if (r) {
    if (!n)
      throw new Error("Please specify the `projectVersion` option.");
    Le(this, yr, !0);
    try {
      const s = this.store, o = Object.assign(wt(), t.defaults ?? {}, s);
      try {
        hc.deepEqual(s, o);
      } catch {
        this._write(o);
      }
      this._migrate(r, n, t.beforeEachMigration);
    } finally {
      Le(this, yr, !1);
    }
  }
};
const { app: _s, ipcMain: Qo, shell: YP } = Jl;
let Vl = !1;
const Fl = () => {
  if (!Qo || !_s)
    throw new Error("Electron Store: You need to call `.initRenderer()` from the main process.");
  const e = {
    defaultCwd: _s.getPath("userData"),
    appVersion: _s.getVersion()
  };
  return Vl || (Qo.on("electron-store-get-data", (t) => {
    t.returnValue = e;
  }), Vl = !0), e;
};
class $f extends XP {
  constructor(t) {
    let r, n;
    if (me.type === "renderer") {
      const s = Jl.ipcRenderer.sendSync("electron-store-get-data");
      if (!s)
        throw new Error("Electron Store: You need to call `.initRenderer()` from the main process.");
      ({ defaultCwd: r, appVersion: n } = s);
    } else Qo && _s && ({ defaultCwd: r, appVersion: n } = Fl());
    t = {
      name: "config",
      ...t
    }, t.projectVersion || (t.projectVersion = n), t.cwd ? t.cwd = X.isAbsolute(t.cwd) ? t.cwd : X.join(r, t.cwd) : t.cwd = r, t.configName = t.name, delete t.name, super(t);
  }
  static initRenderer() {
    Fl();
  }
  async openInEditor() {
    const t = await YP.openPath(this.path);
    if (t)
      throw new Error(t);
  }
}
const Et = {
  theme: "light",
  opacity: 86,
  adaptToDisplay: !0,
  followWallpaper: !0,
  liveRefraction: !1,
  fontFamily: "system",
  fontSize: 14,
  accentColor: "#3866dc",
  textColor: "#192a45",
  glassTint: "#ffffff",
  motto: "把今天的行动，放进长期的节奏里"
};
function _r(e) {
  if (!e || typeof e != "object") return { ...Et };
  const t = e, r = (s, o) => typeof s == "string" && /^#[0-9a-f]{6}$/i.test(s) ? s.toLowerCase() : o, n = (s, o, a, l) => typeof s == "number" && Number.isFinite(s) ? Math.max(o, Math.min(a, Math.round(s))) : l;
  return {
    theme: t.theme === "dark" ? "dark" : "light",
    opacity: n(t.opacity, 45, 100, Et.opacity),
    adaptToDisplay: t.adaptToDisplay !== !1,
    followWallpaper: t.followWallpaper !== !1,
    liveRefraction: t.liveRefraction === !0,
    fontFamily: t.fontFamily && ["system", "rounded", "serif", "mono"].includes(t.fontFamily) ? t.fontFamily : Et.fontFamily,
    fontSize: n(t.fontSize, 12, 18, Et.fontSize),
    accentColor: r(t.accentColor, Et.accentColor),
    textColor: r(t.textColor, Et.textColor),
    glassTint: r(t.glassTint, Et.glassTint),
    motto: typeof t.motto == "string" && t.motto.trim().slice(0, 120) || Et.motto
  };
}
const yf = { width: 360, height: 440 }, ZP = { width: 320, height: 340 }, zl = { width: 320, height: 72 };
function QP(e, t) {
  return { x: e.x + Math.max(0, e.width - t), y: e.y };
}
function xP(e, t, r, n) {
  const s = Math.max(1, t.width), o = Math.max(1, t.height), a = n ? zl : e, l = n ? zl : ZP, c = r ? Math.min(1, s / l.width, o / l.height) : 1;
  return {
    width: r ? Math.min(s, Math.ceil(a.width * c)) : a.width,
    height: r ? Math.min(o, Math.ceil(a.height * c)) : a.height,
    minWidth: Math.ceil(l.width * c),
    minHeight: Math.ceil(l.height * c),
    zoom: c
  };
}
function Ul(e) {
  const t = Array.from({ length: 13 }, () => ({ weight: 0, r: 0, g: 0, b: 0 }));
  for (let n = 0; n + 3 < e.length; n += 4) {
    if (e[n + 3] < 220) continue;
    const s = e[n], o = e[n + 1], a = e[n + 2], l = Math.max(a, o, s), c = l - Math.min(a, o, s);
    let d = t[12];
    if (c >= 16) {
      const h = l === a ? (o - s) / c : l === o ? 2 + (s - a) / c : 4 + (a - o) / c;
      d = t[(Math.round(h * 2) + 12) % 12];
    }
    const u = c + 8;
    d.weight += u, d.r += a * u, d.g += o * u, d.b += s * u;
  }
  const r = t.reduce((n, s) => n.weight >= s.weight ? n : s);
  return r.weight ? "#" + [r.r, r.g, r.b].map((n) => Math.round(n / r.weight).toString(16).padStart(2, "0")).join("") : null;
}
const gf = { shortPlans: 500, shortTasks: 5e3, longTasks: 1e3 }, js = Object.keys(gf), oc = () => ({ version: 1, rows: [] });
function eN(e) {
  const t = (n, s = 128) => typeof n == "string" && !!n.trim() && n.length <= s;
  if (!e || !js.includes(e.kind) || !t(e.id) || !t(e.author) || !Number.isSafeInteger(e.stamp) || e.stamp < 0 || e.stamp > Date.now() + 864e5) return !1;
  const r = e.value;
  return r === null ? !0 : !r || r.id !== e.id ? !1 : e.kind === "longTasks" ? "start" in r && t(r.name, 240) && [r.start, r.end].every((n) => /^\d{4}-\d{2}-\d{2}$/.test(n) && Number.isFinite(Date.parse(n))) && r.start <= r.end : !("planDate" in r) || !/^\d{8}$/.test(r.planDate) || !Number.isFinite(Date.parse(r.createdAt)) ? !1 : e.kind === "shortPlans" ? "name" in r && t(r.name, 160) : "title" in r && t(r.title, 240) && t(r.planId) && [1, 2, 3, 4].includes(r.priority) && Number.isFinite(Date.parse(r.dueAt));
}
function ac(e, t) {
  const r = /* @__PURE__ */ new Map();
  for (const s of [e, t]) {
    if ((s == null ? void 0 : s.version) !== 1 || !Array.isArray(s.rows)) throw Error("同步格式不支持");
    for (const o of s.rows) {
      if (!eN(o)) throw Error("同步记录无效");
      const a = o.kind + "/" + o.id, l = r.get(a);
      (!l || o.stamp > l.stamp || o.stamp === l.stamp && o.author > l.author) && r.set(a, o);
    }
  }
  const n = [...r.keys()].sort().map((s) => r.get(s));
  if (js.some((s) => n.filter((o) => o.kind === s && o.value).length > gf[s])) throw Error("超出同步容量");
  return { version: 1, rows: n };
}
function ql(e) {
  if (!e) return null;
  if ("start" in e) return { ...e, delayedAt: e.delayedAt ?? null, completed: !!e.completed };
  const t = Date.parse(e.createdAt);
  return "title" in e ? { ...e, pinned: !!e.pinned, longTaskId: e.longTaskId ?? null, createdAt: t, dueAt: Date.parse(e.dueAt) } : { ...e, createdAt: t };
}
function tN(e, t, r, n, s = Date.now()) {
  const o = e.rows.reduce((c, d) => Math.max(c, d.stamp + 1), s), a = new Map(r.map((c) => [c.id, c])), l = e.rows.map((c) => {
    if (c.kind !== t) return c;
    const d = a.get(c.id) ?? null;
    return a.delete(c.id), ws(ql(c.value), ql(d)) ? c : { kind: t, id: c.id, author: n, stamp: o, value: d };
  });
  for (const c of a.values()) l.push({ kind: t, id: c.id, author: n, stamp: o, value: c });
  return { version: 1, rows: l };
}
const xo = 12 * 1024 * 1024;
function rN(e, t) {
  const r = Buffer.from(e, "hex");
  return Jf({ requestTimeout: 15e3 }, async (n, s) => {
    const o = n.socket.remoteAddress ?? "";
    if (n.method !== "POST" || n.url !== "/sync" || !/^(127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(o)) {
      s.writeHead(403).end();
      return;
    }
    try {
      const a = [];
      let l = 0;
      for await (const _ of n) {
        if (l += _.length, l > xo) throw Error("size");
        a.push(_);
      }
      const c = Buffer.concat(a), d = c.subarray(0, 12), u = Hf("aes-128-gcm", r, d);
      u.setAAD(Buffer.from("request")), u.setAuthTag(c.subarray(-16));
      const h = JSON.parse(Buffer.concat([u.update(c.subarray(12, -16)), u.final()]).toString()), E = t(ac(oc(), h)), y = Ql(12), w = Bf("aes-128-gcm", r, y);
      w.setAAD(d), s.end(Buffer.concat([y, w.update(JSON.stringify(E)), w.final(), w.getAuthTag()]));
    } catch {
      s.writeHead(403).end();
    }
  });
}
function _f(e) {
  const t = new URL(e);
  if (t.protocol !== "https:" && !(t.protocol === "http:" && t.hostname === "127.0.0.1") || t.username || t.password || t.search || t.hash) throw Error("请使用 HTTPS 目录地址");
  return t.pathname = t.pathname.replace(/\/*$/, "/") + "yingcheng-v1.json", t;
}
async function nN(e, t) {
  var s, o;
  const r = _f(e.url), n = "Basic " + Buffer.from(e.user + ":" + e.password).toString("base64");
  for (let a = 0; a < 3; a++) {
    const l = await fetch(r, { headers: { Authorization: n }, redirect: "error", signal: AbortSignal.timeout(15e3) }), c = l.status === 404;
    if (!c && l.status !== 200) throw Error("WebDAV " + l.status);
    const d = [];
    let u = 0;
    if (!c && l.body) {
      const g = l.body.getReader();
      for (; ; ) {
        const { done: p, value: v } = await g.read();
        if (p) break;
        if (u += v.length, u > xo)
          throw await g.cancel(), Error("文件过大");
        d.push(v);
      }
    } else await ((s = l.body) == null ? void 0 : s.cancel());
    const h = c ? oc() : JSON.parse(Buffer.concat(d).toString()), E = ac(t, h);
    if (!c && ws(E, h)) return E;
    const y = l.headers.get("etag");
    if (!c && (!y || y.startsWith("W/"))) throw Error("服务器不支持强 ETag，已停止覆盖");
    const w = JSON.stringify(E);
    if (Buffer.byteLength(w) > xo) throw Error("文件过大");
    const _ = await fetch(r, {
      method: "PUT",
      body: w,
      redirect: "error",
      signal: AbortSignal.timeout(15e3),
      headers: { Authorization: n, "Content-Type": "application/json", [c ? "If-None-Match" : "If-Match"]: c ? "*" : y }
    });
    if (await ((o = _.body) == null ? void 0 : o.cancel()), _.ok) return E;
    if (_.status !== 412) throw Error("WebDAV " + _.status);
  }
  throw Error("多端同时写入，稍后重试");
}
function sN(e) {
  return e.url ? "dav" : "lan";
}
const Io = { url: "", user: "", password: "", code: "" }, oN = 38421;
function aN(e, t, r) {
  const n = e, s = new $f({ name: "devices", defaults: { secret: "", id: Wf() } }), o = s.get("id");
  let a = Io, l, c = "未配对", d = !1, u;
  function h() {
    const v = t();
    return js.reduce((P, T) => tN(P, T, v[T], o), n.get("ledger") ?? oc());
  }
  function E(v) {
    const P = h(), T = ac(P, v), R = T.rows.filter((re) => re.value), V = Object.fromEntries(js.map((re) => [re, R.filter((le) => le.kind === re).map((le) => le.value)])), J = new Map(P.rows.map((re) => [re.kind + "/" + re.id, re]));
    if (T.rows.some((re) => re !== J.get(re.kind + "/" + re.id))) {
      const re = new Map(t().shortTasks.map((ie) => [ie.id, ie.dueAt])), le = new Set(V.shortTasks.filter((ie) => !ie.completed && re.get(ie.id) === ie.dueAt).map((ie) => ie.id));
      n.set({ ...V, ledger: T, notifiedTaskIds: n.get("notifiedTaskIds").filter((ie) => le.has(ie)) }), r(t());
    }
    return c = "上次同步 " + (/* @__PURE__ */ new Date()).toLocaleTimeString("zh-CN"), T;
  }
  async function y() {
    if (!a.url || d) return;
    const v = a;
    d = !0;
    try {
      const P = await nN(v, h());
      v === a && E(P);
    } catch (P) {
      if (v === a) {
        const T = P instanceof Error ? P.message : "";
        c = /^(WebDAV \d+|服务器不支持|多端同时|同步记录|同步格式|文件过大|超出同步)/.test(T) ? T : "无法同步，请检查网络、目录和证书";
      }
    } finally {
      d = !1;
    }
  }
  function w() {
    if (l == null || l.close(), l == null || l.closeAllConnections(), l = void 0, c = "未配对", a.url) {
      y();
      return;
    }
    if (!a.code) return;
    const v = rN(a.code, (P) => {
      if (l !== v) throw Error();
      return E(P);
    });
    l = v, v.on("error", () => {
      l === v && (c = "监听失败，请检查端口 38421");
    }), v.listen(oN, "0.0.0.0"), c = "等待手机连接";
  }
  function _() {
    const v = Object.values(Uf()).flat().filter((P) => P && P.family === "IPv4" && !P.internal && /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(P.address)).map((P) => P.address);
    return {
      mode: sN(a),
      url: a.url,
      user: a.user,
      code: a.code,
      addresses: v,
      message: d ? "正在同步…" : c
    };
  }
  async function g(v, P) {
    if (v === "run" && await y(), v === "pair" || v === "off" || v === "dav") {
      if (d) throw Error("请稍候");
      let T = Io;
      if (v === "pair" && (T = { ...Io, code: Ql(16).toString("hex") }), v === "dav") {
        if (!(P != null && P.user) || !P.password || !P.url) throw Error("检查账户和目录");
        _f(P.url), T = { url: P.url, user: P.user, password: P.password, code: "" };
      }
      s.set("secret", v === "off" ? "" : fc.encryptString(JSON.stringify(T)).toString("base64")), a = T, w();
    }
    return _();
  }
  try {
    const v = s.get("secret");
    v && (a = JSON.parse(fc.decryptString(Buffer.from(v, "base64")))), n.set("ledger", h()), w();
  } catch {
    c = "请重新配置同步";
  }
  const p = setInterval(y, 6e4);
  return { command: g, saved() {
    n.set("ledger", h()), a.url && (clearTimeout(u), u = setTimeout(y, 1200));
  }, stop() {
    clearTimeout(u), clearInterval(p), l == null || l.close(), l == null || l.closeAllConnections();
  } };
}
const vf = X.dirname(zf(import.meta.url));
process.env.APP_ROOT = X.join(vf, "../..");
const VN = X.join(process.env.APP_ROOT, "dist-electron"), wf = X.join(process.env.APP_ROOT, "dist"), Cn = process.env.VITE_DEV_SERVER_URL;
process.env.VITE_PUBLIC = Cn ? X.join(process.env.APP_ROOT, "public") : wf;
sa.release().startsWith("6.1") && Te.disableHardwareAcceleration();
process.platform === "win32" && Te.setAppUserModelId(Te.getName());
Te.requestSingleInstanceLock() || (Te.quit(), process.exit(0));
const Ef = 20;
let bf = yf, Qr = !1;
const iN = 500, Sf = 5e3, cN = 1e3;
function ic(e) {
  return typeof e == "object" && e !== null && !Array.isArray(e);
}
function Kt(e, t) {
  return typeof e == "string" ? e.trim().slice(0, t) : "";
}
function As(e, t = (/* @__PURE__ */ new Date()).toISOString()) {
  if (typeof e != "string") return t;
  const r = new Date(e);
  return Number.isNaN(r.getTime()) ? t : r.toISOString();
}
function Kl(e) {
  if (typeof e != "string" || !/^\d{4}-\d{2}-\d{2}$/.test(e)) return "";
  const t = /* @__PURE__ */ new Date(`${e}T00:00:00`);
  return Number.isNaN(t.getTime()) ? "" : e;
}
function Pf(e) {
  return typeof e == "string" && /^\d{8}$/.test(e) ? e : "";
}
function Nf(e) {
  return Array.isArray(e) ? e.slice(0, iN).flatMap((t) => {
    if (!ic(t)) return [];
    const r = Kt(t.id, 128), n = Kt(t.name, 160), s = Pf(t.planDate);
    return !r || !n || !s ? [] : [{ id: r, name: n, planDate: s, createdAt: As(t.createdAt) }];
  }) : [];
}
function Tf(e) {
  return Array.isArray(e) ? e.slice(0, Sf).flatMap((t) => {
    if (!ic(t)) return [];
    const r = Kt(t.id, 128), n = Kt(t.title, 240), s = Kt(t.planId, 128), o = Pf(t.planDate), a = Number(t.priority);
    if (!r || !n || !s || !o || ![1, 2, 3, 4].includes(a)) return [];
    const l = t.longTaskId == null ? null : Kt(t.longTaskId, 128) || null;
    return [{
      id: r,
      title: n,
      pinned: t.pinned === !0,
      planId: s,
      planDate: o,
      longTaskId: l,
      priority: a,
      dueAt: As(t.dueAt),
      completed: t.completed === !0,
      createdAt: As(t.createdAt)
    }];
  }) : [];
}
function Rf(e) {
  return Array.isArray(e) ? e.slice(0, cN).flatMap((t) => {
    if (!ic(t)) return [];
    const r = Kt(t.id, 128), n = Kt(t.name, 240), s = Kl(t.start), o = Kl(t.end);
    if (!r || !n || !s || !o) return [];
    const a = typeof t.progress == "number" && Number.isFinite(t.progress) ? t.progress : 0, l = t.progressMode === "manual" || t.progressMode === "time" ? t.progressMode : "linked";
    return [{
      id: r,
      name: n,
      start: s,
      end: o < s ? s : o,
      progress: Math.max(0, Math.min(100, a)),
      progressMode: l,
      completed: t.completed === !0,
      delayedAt: t.delayedAt == null ? null : As(t.delayedAt, "")
    }];
  }) : [];
}
let Vt;
const Of = new $f({
  name: "planner-data",
  defaults: {
    shortPlans: [],
    shortTasks: [],
    longTasks: [],
    notifiedTaskIds: [],
    preferences: Et
  }
}), ge = Of;
let j = null, rt = null, lt = null, In = null, ce = null, cc = 0, lc = _r(ge.get("preferences")).liveRefraction, eo = !1, Vr = null, Fr = null, zr = null, Ur = null, ea = null, ks = !1;
const If = X.join(vf, "../preload/index.mjs"), jf = X.join(wf, "index.html");
function lN(e, t, r) {
  const n = Math.max(0, Math.min(r, Math.floor(Math.min(e, t) / 2))), s = [];
  let o = 0, a = -1;
  for (let l = 0; l < t; l += 1) {
    const c = l < n ? n - l - 0.5 : l >= t - n ? l - (t - n) + 0.5 : 0, d = c > 0 ? Math.ceil(n - Math.sqrt(Math.max(0, n * n - c * c))) : 0;
    a !== -1 && d !== a && (s.push({ x: a, y: o, width: e - a * 2, height: l - o }), o = l), a = d;
  }
  return s.push({ x: a, y: o, width: e - a * 2, height: t - o }), s.filter((l) => l.width > 0 && l.height > 0);
}
function ta(e) {
  if (process.platform !== "win32" || e.isDestroyed()) return;
  const { width: t, height: r } = e.getContentBounds(), n = Math.round(Ef * e.webContents.getZoomFactor());
  e.setShape(lN(t, r, n));
}
function uc(e) {
  return nt.dipToScreenRect(e, e.getBounds());
}
function to() {
  ce == null || ce.destroy(), ce = null, cc = 0;
}
function Cs(e) {
  if (!(process.platform !== "win32" || ce || e.isDestroyed() || !e.isVisible())) {
    try {
      if (lc && ko.isSupported()) {
        const t = uc(e), r = nt.getDisplayMatching(e.getBounds()).scaleFactor;
        e.setContentProtection(!0), ce = ko.createPanel({
          ...t,
          dpr: r,
          cornerRadius: Ef * e.webContents.getZoomFactor() * r,
          blurSigma: 0.35 * r,
          displacementScale: 72 * r,
          aberrationIntensity: 0.35,
          saturation: 1,
          excludeFromCapture: !0,
          anchorWindow: e
        }), cc = ce ? r : 0;
      }
    } catch {
      ce = null;
    }
    ce || e.setContentProtection(!1);
  }
}
function jn(e = j) {
  if (!lc || !e || e.isDestroyed()) return;
  if (!ce) {
    Cs(e);
    return;
  }
  const t = nt.getDisplayMatching(e.getBounds()).scaleFactor;
  if (Math.abs(t - cc) > 0.01) {
    to(), Cs(e);
    return;
  }
  ce.setBounds(uc(e)), ce.anchor(e);
}
function xr(e = j) {
  if (!e || e.isDestroyed()) return;
  const t = nt.getDisplayMatching(e.getBounds()), { workArea: r } = t;
  ea !== t.id && vr(), ea = t.id;
  const n = _r(ge.get("preferences")).adaptToDisplay, s = xP(bf, r, n, Qr);
  e.setResizable(!Qr), e.setMinimumSize(s.minWidth, s.minHeight), e.webContents.setZoomFactor(s.zoom), e.setContentSize(s.width, s.height, !1), ta(e), Dn(e), to(), e.isVisible() && (jn(e), ce == null || ce.show(0));
}
function jo() {
  Ur && clearTimeout(Ur), Ur = setTimeout(() => {
    Ur = null, xr();
  }, 180);
}
function Dn(e) {
  const t = e.getBounds(), { workArea: r } = nt.getDisplayMatching(t), { x: n, y: s } = QP(r, t.width);
  t.x === n && t.y === s || (zr && clearTimeout(zr), ks = !0, e.setPosition(n, s, !1), zr = setTimeout(() => {
    ks = !1, zr = null;
  }, 160));
}
function uN(e) {
  ks || (Vr && clearTimeout(Vr), Vr = setTimeout(() => {
    Vr = null, e.isDestroyed() || (nt.getDisplayMatching(e.getBounds()).id !== ea ? xr(e) : Dn(e));
  }, 520));
}
function dN(e) {
  const t = e.getNativeWindowHandle();
  return process.arch === "x64" ? t.readBigUInt64LE(0).toString() : t.readUInt32LE(0).toString();
}
function Af() {
  const e = "zorder-helper.exe";
  return Te.isPackaged ? X.join(process.resourcesPath, e) : X.join(process.env.APP_ROOT, "build", e);
}
const Ds = X.join(Te.getPath("appData"), "Microsoft", "Windows", "Themes", "TranscodedWallpaper");
let ra, Gl = 0;
async function fN(e) {
  try {
    const { x: r, y: n, width: s, height: o } = uc(e), a = ["--wallpaper", String(r + Math.floor(s / 2)), String(n + Math.floor(o / 2))], { stdout: l } = await Ee(Zl)(Af(), a, { windowsHide: !0, timeout: 3500 });
    if (/^#[0-9a-f]{6}$/i.test(l)) return l;
    const c = await Ao.createThumbnailFromPath(l, { width: 96, height: 96 });
    if (!c.isEmpty()) return Ul(c.toBitmap());
  } catch {
  }
  const t = Ao.createFromBuffer(await Gf(Ds));
  return t.isEmpty() ? null : Ul(t.resize({ width: 64 }).toBitmap());
}
function vr() {
  clearTimeout(ra);
  const e = ++Gl;
  process.platform !== "win32" || !_r(ge.get("preferences")).followWallpaper || (ra = setTimeout(async () => {
    const t = j;
    if (!t || t.isDestroyed()) return;
    const r = await fN(t).catch(() => null);
    e === Gl && !t.isDestroyed() && t.webContents.send("planner:wallpaper", r);
  }, 350));
}
function kf(e) {
  Yl(Ds, vr), e && process.platform === "win32" && qf(Ds, { interval: 4e3, persistent: !1 }, vr), vr();
}
function hN(e = j) {
  if (!e || e.isDestroyed() || (e.setAlwaysOnTop(!1), e.setSkipTaskbar(!0), process.platform !== "win32") || !e.isVisible()) return;
  const t = Af();
  if (!Kf(t)) return;
  const r = dN(e);
  Zl(t, [r], { windowsHide: !0, timeout: 1e3 }, () => {
    ce && e === j && ce.anchor(e);
  });
}
function mr(e = 80) {
  Fr && clearTimeout(Fr), Fr = setTimeout(() => {
    Fr = null, hN();
  }, e);
}
function yt(e = !1) {
  !j || j.isDestroyed() || (j.setSkipTaskbar(!0), j.setFocusable(!0), j.setIgnoreMouseEvents(!1), Dn(j), j.showInactive(), jn(j), ce == null || ce.show(e ? 120 : 60), j.setSkipTaskbar(!0), mr(e ? 260 : 40));
}
function Hl() {
  !j || j.isDestroyed() || (yt(!1), mr(120));
}
function pt() {
  if (!rt) return;
  const e = !!(j && !j.isDestroyed() && j.isVisible()), t = Ff.buildFromTemplate([
    {
      label: e ? "隐藏窗口" : "显示窗口",
      click: () => {
        !j || j.isDestroyed() || (j.isVisible() ? j.hide() : yt(!0), pt());
      }
    },
    { type: "separator" },
    {
      label: "退出",
      click: () => {
        eo = !0, Te.quit();
      }
    }
  ]);
  rt.setToolTip("映程"), rt.setContextMenu(t);
}
function pN() {
  if (rt) return;
  const e = X.join(process.env.VITE_PUBLIC, "favicon.ico"), t = Ao.createFromPath(e);
  rt = new Lf(t.isEmpty() ? e : t), rt.on("click", () => {
    !j || j.isDestroyed() || (j.isVisible() ? j.hide() : yt(!0), pt());
  }), rt.on("double-click", () => {
    !j || j.isDestroyed() || (yt(!0), pt());
  }), pt();
}
function mN() {
  if (lt && !lt.isDestroyed()) return;
  const { bounds: e } = nt.getDisplayNearestPoint(nt.getCursorScreenPoint());
  lt = new na({
    x: e.x,
    y: e.y,
    width: e.width,
    height: e.height,
    frame: !1,
    transparent: !0,
    resizable: !1,
    skipTaskbar: !0,
    focusable: !1,
    alwaysOnTop: !0,
    backgroundColor: "#00000000",
    webPreferences: {
      preload: If,
      contextIsolation: !0,
      nodeIntegration: !1,
      sandbox: !0
    }
  }), lt.setIgnoreMouseEvents(!0, { forward: !0 }), Cn ? lt.loadURL(`${Cn}#celebrate`) : lt.loadFile(jf, { hash: "celebrate" }), setTimeout(() => {
    lt && !lt.isDestroyed() && lt.close(), lt = null;
  }, 2200);
}
function Bl() {
  if (!vs.isSupported()) return;
  const e = Date.now(), t = 5 * 60 * 1e3, r = ge.get("shortTasks"), n = new Set(ge.get("notifiedTaskIds"));
  for (const s of r) {
    if (s.completed) continue;
    const o = new Date(s.dueAt).getTime();
    if (Number.isNaN(o)) continue;
    const a = o - e;
    a >= 0 && a <= t && !n.has(s.id) && (new vs({
      title: "任务提醒",
      body: `${s.title} 将在 5 分钟内到期`,
      silent: !1
    }).show(), n.add(s.id));
  }
  ge.set("notifiedTaskIds", [...n]);
}
function $N() {
  In && clearInterval(In), Bl(), In = setInterval(Bl, 60 * 1e3);
}
function yN() {
  process.platform === "win32" && Te.isPackaged && Te.setLoginItemSettings({
    openAtLogin: !0,
    openAsHidden: !0,
    path: process.execPath,
    args: ["--hidden"]
  });
}
function Wl() {
  return {
    shortPlans: Nf(ge.get("shortPlans")),
    shortTasks: Tf(ge.get("shortTasks")),
    longTasks: Rf(ge.get("longTasks"))
  };
}
function gN() {
  Vt = aN(Of, Wl, (e) => j == null ? void 0 : j.webContents.send("planner:changed", e)), ct.handle("planner:sync", (e, t, r) => {
    if (e.sender !== (j == null ? void 0 : j.webContents)) throw Error("无效窗口");
    return Vt.command(t, r);
  }), ct.handle("planner:get-data", () => ({
    ...Wl(),
    notifiedTaskIds: Array.isArray(ge.get("notifiedTaskIds")) ? ge.get("notifiedTaskIds").filter((e) => typeof e == "string").slice(0, Sf) : [],
    preferences: _r(ge.get("preferences"))
  })), ct.handle("planner:save-short-plans", (e, t) => {
    const r = Nf(t);
    return ge.set("shortPlans", r), Vt.saved(), r;
  }), ct.handle("planner:save-short-tasks", (e, t) => {
    const r = Tf(t), n = new Map(ge.get("shortTasks").map((a) => [a.id, a.dueAt]));
    ge.set("shortTasks", r), Vt.saved();
    const s = new Set(r.filter((a) => !a.completed && n.get(a.id) === a.dueAt).map((a) => a.id)), o = ge.get("notifiedTaskIds").filter((a) => s.has(a));
    return ge.set("notifiedTaskIds", o), r;
  }), ct.handle("planner:save-long-tasks", (e, t) => {
    const r = Rf(t);
    return ge.set("longTasks", r), Vt.saved(), r;
  }), ct.handle("planner:save-preferences", (e, t) => {
    const r = _r(t), n = _r(ge.get("preferences"));
    return ge.set("preferences", r), n.liveRefraction !== r.liveRefraction && j && !j.isDestroyed() && (lc = r.liveRefraction, to(), Cs(j), ce == null || ce.show(0)), n.adaptToDisplay !== r.adaptToDisplay && xr(), n.followWallpaper !== r.followWallpaper && kf(r.followWallpaper), r;
  }), ct.on("planner:request-wallpaper", (e) => {
    e.sender === (j == null ? void 0 : j.webContents) && vr();
  }), ct.on("planner:set-mini", (e, t) => {
    !j || e.sender !== j.webContents || typeof t != "boolean" || Qr === t || (Qr = t, xr(j));
  }), ct.on("planner:focus-finished", (e, t) => {
    e.sender !== (j == null ? void 0 : j.webContents) || !vs.isSupported() || new vs({
      title: t === !0 ? "休息结束" : "本轮专注完成",
      body: t === !0 ? "准备好后，开始下一轮专注。" : "休息 5 分钟，放松一下。"
    }).show();
  }), ct.on("planner:celebrate", () => {
    mN();
  });
}
async function Cf() {
  const e = process.argv.includes("--hidden") && !process.argv.includes("--show");
  j = new na({
    title: "映程",
    ...yf,
    useContentSize: !0,
    show: !1,
    frame: !1,
    transparent: !0,
    skipTaskbar: !0,
    resizable: !0,
    maximizable: !1,
    fullscreenable: !1,
    focusable: !0,
    alwaysOnTop: !1,
    hasShadow: !1,
    backgroundColor: "#00000000",
    backgroundMaterial: "none",
    icon: X.join(process.env.VITE_PUBLIC, "favicon.ico"),
    webPreferences: {
      preload: If,
      contextIsolation: !0,
      nodeIntegration: !1,
      sandbox: !0,
      backgroundThrottling: !1
    }
  }), j.setSkipTaskbar(!0), ta(j), j.webContents.setZoomFactor(1), j.webContents.setVisualZoomLevelLimits(1, 1), Dn(j), Cn ? j.loadURL(Cn) : j.loadFile(jf), j.once("ready-to-show", () => {
    e ? pt() : (yt(!0), Hl());
  }), setTimeout(() => {
    j && !j.isDestroyed() && !e && (yt(!0), Hl());
  }, 1200), j.webContents.on("did-finish-load", () => {
    Qr = !1, xr(j), e || yt(!0), pt();
  }), j.on("show", () => {
    j && (j.setAlwaysOnTop(!1), j.setSkipTaskbar(!0), Dn(j), Cs(j), jn(j), ce == null || ce.show(80), mr(40), pt());
  }), j.on("hide", () => {
    ce == null || ce.hide(80), pt();
  }), j.on("focus", () => mr(80)), j.on("blur", () => mr(40)), j.on("resized", () => {
    if (!j || Qr) return;
    const [t, r] = j.getContentSize(), n = j.webContents.getZoomFactor();
    bf = { width: Math.round(t / n), height: Math.round(r / n) }, xr(j);
  }), j.on("resize", () => {
    j && (ta(j), jn(j), mr(120));
  }), j.on("move", () => {
    j && !j.isDestroyed() && !ks && uN(j), jn(j), mr(180), pt();
  }), j.on("close", (t) => {
    eo || (t.preventDefault(), j == null || j.hide());
  }), j.webContents.setWindowOpenHandler(({ url: t }) => {
    try {
      const r = new URL(t);
      r.protocol === "https:" && Vf.openExternal(r.toString());
    } catch {
    }
    return { action: "deny" };
  }), j.webContents.on("will-navigate", (t) => {
    t.preventDefault();
  });
}
Te.whenReady().then(() => {
  yN(), gN(), pN(), Cf(), $N(), kf(_r(ge.get("preferences")).followWallpaper), process.platform === "win32" && (j == null || j.hookWindowMessage(26, vr)), nt.on("display-metrics-changed", () => jo()), nt.on("display-added", () => jo()), nt.on("display-removed", () => jo()), Xl.register("CommandOrControl+Shift+T", () => {
    !j || j.isDestroyed() || (j.isVisible() ? (j.hide(), pt()) : yt(!0));
  });
});
Te.on("before-quit", () => {
  eo = !0;
});
Te.on("window-all-closed", () => {
  process.platform !== "darwin" && eo && Te.quit();
});
Te.on("will-quit", () => {
  Vt == null || Vt.stop(), In && clearInterval(In), Yl(Ds, vr), clearTimeout(ra), Vr && clearTimeout(Vr), Fr && clearTimeout(Fr), zr && clearTimeout(zr), Ur && clearTimeout(Ur), Xl.unregisterAll(), to(), ko.shutdown(), rt == null || rt.destroy(), rt = null;
});
Te.on("second-instance", () => {
  j && !j.isDestroyed() && (j.isMinimized() && j.restore(), yt(!0));
});
Te.on("activate", () => {
  na.getAllWindows().length ? yt(!0) : Cf();
});
export {
  VN as MAIN_DIST,
  wf as RENDERER_DIST,
  Cn as VITE_DEV_SERVER_URL
};
