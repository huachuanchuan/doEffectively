var wf = Object.defineProperty;
var sc = (e) => {
  throw TypeError(e);
};
var Ef = (e, t, r) => t in e ? wf(e, t, { enumerable: !0, configurable: !0, writable: !0, value: r }) : e[t] = r;
var un = (e, t, r) => Ef(e, typeof t != "symbol" ? t + "" : t, r), eo = (e, t, r) => t.has(e) || sc("Cannot " + r);
var Y = (e, t, r) => (eo(e, t, "read from private field"), r ? r.call(e) : t.get(e)), Je = (e, t, r) => t.has(e) ? sc("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, r), Le = (e, t, r, n) => (eo(e, t, "write to private field"), n ? n.call(e, r) : t.set(e, r), r), gt = (e, t, r) => (eo(e, t, "access private method"), r);
import ql, { app as Te, screen as nt, globalShortcut as Kl, BrowserWindow as Qo, ipcMain as _t, Notification as _s, nativeImage as Ro, Tray as bf, shell as Sf, Menu as Pf } from "electron";
import { fileURLToPath as Nf } from "node:url";
import J from "node:path";
import xo from "node:os";
import Z, { unwatchFile as Gl, watchFile as Tf, existsSync as Rf } from "node:fs";
import { readFile as Of } from "node:fs/promises";
import { promisify as Ee, isDeepStrictEqual as oc } from "node:util";
import { execFile as Hl } from "node:child_process";
import he from "node:process";
import dn from "node:crypto";
import ac from "node:assert";
import "node:events";
import "node:stream";
import * as Oo from "@hicccc77/electron-liquid-glass";
const vr = (e) => {
  const t = typeof e;
  return e !== null && (t === "object" || t === "function");
}, Wl = /* @__PURE__ */ new Set([
  "__proto__",
  "prototype",
  "constructor"
]), Bl = 1e6, If = (e) => e >= "0" && e <= "9";
function Xl(e) {
  if (e === "0")
    return !0;
  if (/^[1-9]\d*$/.test(e)) {
    const t = Number.parseInt(e, 10);
    return t <= Number.MAX_SAFE_INTEGER && t <= Bl;
  }
  return !1;
}
function to(e, t) {
  return Wl.has(e) ? !1 : (e && Xl(e) ? t.push(Number.parseInt(e, 10)) : t.push(e), !0);
}
function jf(e) {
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
        if (!to(r, t))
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
          if ((r || n === "property") && !to(r, t))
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
            !Number.isNaN(l) && Number.isFinite(l) && l >= 0 && l <= Number.MAX_SAFE_INTEGER && l <= Bl && r === String(l) ? t.push(l) : t.push(r), r = "", n = "indexEnd";
          }
          break;
        }
        if (n === "indexEnd")
          throw new Error(`Invalid character '${a}' after an index at position ${o}`);
        r += a;
        break;
      }
      default: {
        if (n === "index" && !If(a))
          throw new Error(`Invalid character '${a}' in an index at position ${o}`);
        if (n === "indexEnd")
          throw new Error(`Invalid character '${a}' after an index at position ${o}`);
        n === "start" && (n = "property"), r += a;
      }
    }
  }
  switch (s && (r += "\\"), n) {
    case "property": {
      if (!to(r, t))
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
function ks(e) {
  if (typeof e == "string")
    return jf(e);
  if (Array.isArray(e)) {
    const t = [];
    for (const [r, n] of e.entries()) {
      if (typeof n != "string" && typeof n != "number")
        throw new TypeError(`Expected a string or number for path segment at index ${r}, got ${typeof n}`);
      if (typeof n == "number" && !Number.isFinite(n))
        throw new TypeError(`Path segment at index ${r} must be a finite number, got ${n}`);
      if (Wl.has(n))
        return [];
      typeof n == "string" && Xl(n) ? t.push(Number.parseInt(n, 10)) : t.push(n);
    }
    return t;
  }
  return [];
}
function ic(e, t, r) {
  if (!vr(e) || typeof t != "string" && !Array.isArray(t))
    return r === void 0 ? e : r;
  const n = ks(t);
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
function Kn(e, t, r) {
  if (!vr(e) || typeof t != "string" && !Array.isArray(t))
    return e;
  const n = e, s = ks(t);
  if (s.length === 0)
    return e;
  for (let o = 0; o < s.length; o++) {
    const a = s[o];
    if (o === s.length - 1)
      e[a] = r;
    else if (!vr(e[a])) {
      const c = typeof s[o + 1] == "number";
      e[a] = c ? [] : {};
    }
    e = e[a];
  }
  return n;
}
function Af(e, t) {
  if (!vr(e) || typeof t != "string" && !Array.isArray(t))
    return !1;
  const r = ks(t);
  if (r.length === 0)
    return !1;
  for (let n = 0; n < r.length; n++) {
    const s = r[n];
    if (n === r.length - 1)
      return Object.hasOwn(e, s) ? (delete e[s], !0) : !1;
    if (e = e[s], !vr(e))
      return !1;
  }
}
function ro(e, t) {
  if (!vr(e) || typeof t != "string" && !Array.isArray(t))
    return !1;
  const r = ks(t);
  if (r.length === 0)
    return !1;
  for (const n of r) {
    if (!vr(e) || !(n in e))
      return !1;
    e = e[n];
  }
  return !0;
}
const Lt = xo.homedir(), ea = xo.tmpdir(), { env: kr } = he, kf = (e) => {
  const t = J.join(Lt, "Library");
  return {
    data: J.join(t, "Application Support", e),
    config: J.join(t, "Preferences", e),
    cache: J.join(t, "Caches", e),
    log: J.join(t, "Logs", e),
    temp: J.join(ea, e)
  };
}, Cf = (e) => {
  const t = kr.APPDATA || J.join(Lt, "AppData", "Roaming"), r = kr.LOCALAPPDATA || J.join(Lt, "AppData", "Local");
  return {
    // Data/config/cache/log are invented by me as Windows isn't opinionated about this
    data: J.join(r, e, "Data"),
    config: J.join(t, e, "Config"),
    cache: J.join(r, e, "Cache"),
    log: J.join(r, e, "Log"),
    temp: J.join(ea, e)
  };
}, Df = (e) => {
  const t = J.basename(Lt);
  return {
    data: J.join(kr.XDG_DATA_HOME || J.join(Lt, ".local", "share"), e),
    config: J.join(kr.XDG_CONFIG_HOME || J.join(Lt, ".config"), e),
    cache: J.join(kr.XDG_CACHE_HOME || J.join(Lt, ".cache"), e),
    // https://wiki.debian.org/XDGBaseDirectorySpecification#state
    log: J.join(kr.XDG_STATE_HOME || J.join(Lt, ".local", "state"), e),
    temp: J.join(ea, t, e)
  };
};
function Mf(e, { suffix: t = "nodejs" } = {}) {
  if (typeof e != "string")
    throw new TypeError(`Expected a string, got ${typeof e}`);
  return t && (e += `-${t}`), he.platform === "darwin" ? kf(e) : he.platform === "win32" ? Cf(e) : Df(e);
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
}, Lf = 250, Ot = (e, t) => {
  const { isRetriable: r } = t;
  return function(s) {
    const { timeout: o } = s, a = s.interval ?? Lf, l = Date.now() + o;
    return function c(...d) {
      return e.apply(void 0, d).catch((u) => {
        if (!r(u) || Date.now() >= l)
          throw u;
        const h = Math.round(a * Math.random());
        return h > 0 ? new Promise((g) => setTimeout(g, h)).then(() => c.apply(void 0, d)) : c.apply(void 0, d);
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
}, Cr = {
  /* API */
  isChangeErrorOk: (e) => {
    if (!Cr.isNodeError(e))
      return !1;
    const { code: t } = e;
    return t === "ENOSYS" || !Vf && (t === "EINVAL" || t === "EPERM");
  },
  isNodeError: (e) => e instanceof Error,
  isRetriableError: (e) => {
    if (!Cr.isNodeError(e))
      return !1;
    const { code: t } = e;
    return t === "EMFILE" || t === "ENFILE" || t === "EAGAIN" || t === "EBUSY" || t === "EACCESS" || t === "EACCES" || t === "EACCS" || t === "EPERM";
  },
  onChangeError: (e) => {
    if (!Cr.isNodeError(e))
      throw e;
    if (!Cr.isChangeErrorOk(e))
      throw e;
  }
}, Gn = {
  onError: Cr.onChangeError
}, Ke = {
  onError: () => {
  }
}, Vf = he.getuid ? !he.getuid() : !1, Re = {
  isRetriable: Cr.isRetriableError
}, je = {
  attempt: {
    /* ASYNC */
    chmod: Rt(Ee(Z.chmod), Gn),
    chown: Rt(Ee(Z.chown), Gn),
    close: Rt(Ee(Z.close), Ke),
    fsync: Rt(Ee(Z.fsync), Ke),
    mkdir: Rt(Ee(Z.mkdir), Ke),
    realpath: Rt(Ee(Z.realpath), Ke),
    stat: Rt(Ee(Z.stat), Ke),
    unlink: Rt(Ee(Z.unlink), Ke),
    /* SYNC */
    chmodSync: vt(Z.chmodSync, Gn),
    chownSync: vt(Z.chownSync, Gn),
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
}, Ff = "utf8", cc = 438, zf = 511, Uf = {}, qf = he.geteuid ? he.geteuid() : -1, Kf = he.getegid ? he.getegid() : -1, Gf = 1e3, Hf = !!he.getuid;
he.getuid && he.getuid();
const lc = 128, Wf = (e) => e instanceof Error && "code" in e, uc = (e) => typeof e == "string", no = (e) => e === void 0, Bf = he.platform === "linux", Jl = he.platform === "win32", ta = ["SIGHUP", "SIGINT", "SIGTERM"];
Jl || ta.push("SIGALRM", "SIGABRT", "SIGVTALRM", "SIGXCPU", "SIGXFSZ", "SIGUSR2", "SIGTRAP", "SIGSYS", "SIGQUIT", "SIGIOT");
Bf && ta.push("SIGIO", "SIGPOLL", "SIGPWR", "SIGSTKFLT");
class Xf {
  /* CONSTRUCTOR */
  constructor() {
    this.callbacks = /* @__PURE__ */ new Set(), this.exited = !1, this.exit = (t) => {
      if (!this.exited) {
        this.exited = !0;
        for (const r of this.callbacks)
          r();
        t && (Jl && t !== "SIGINT" && t !== "SIGTERM" && t !== "SIGKILL" ? he.kill(he.pid, "SIGTERM") : he.kill(he.pid, t));
      }
    }, this.hook = () => {
      he.once("exit", () => this.exit());
      for (const t of ta)
        try {
          he.once(t, () => this.exit(t));
        } catch {
        }
    }, this.register = (t) => (this.callbacks.add(t), () => {
      this.callbacks.delete(t);
    }), this.hook();
  }
}
const Jf = new Xf(), Yf = Jf.register, Ae = {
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
    const t = J.basename(e);
    if (t.length <= lc)
      return e;
    const r = /^(\.?)(.*?)((?:\.[^.]+)?(?:\.tmp-\d{10}[a-f0-9]{6})?)$/.exec(t);
    if (!r)
      return e;
    const n = t.length - lc;
    return `${e.slice(0, -t.length)}${r[1]}${r[2].slice(0, -n)}${r[3]}`;
  }
};
Yf(Ae.purgeSyncAll);
function Yl(e, t, r = Uf) {
  if (uc(r))
    return Yl(e, t, { encoding: r });
  const s = { timeout: r.timeout ?? Gf };
  let o = null, a = null, l = null;
  try {
    const c = je.attempt.realpathSync(e), d = !!c;
    e = c || e, [a, o] = Ae.get(e, r.tmpCreate || Ae.create, r.tmpPurge !== !1);
    const u = Hf && no(r.chown), h = no(r.mode);
    if (d && (u || h)) {
      const E = je.attempt.statSync(e);
      E && (r = { ...r }, u && (r.chown = { uid: E.uid, gid: E.gid }), h && (r.mode = E.mode));
    }
    if (!d) {
      const E = J.dirname(e);
      je.attempt.mkdirSync(E, {
        mode: zf,
        recursive: !0
      });
    }
    l = je.retry.openSync(s)(a, "w", r.mode || cc), r.tmpCreated && r.tmpCreated(a), uc(t) ? je.retry.writeSync(s)(l, t, 0, r.encoding || Ff) : no(t) || je.retry.writeSync(s)(l, t, 0, t.length, 0), r.fsync !== !1 && (r.fsyncWait !== !1 ? je.retry.fsyncSync(s)(l) : je.attempt.fsync(l)), je.retry.closeSync(s)(l), l = null, r.chown && (r.chown.uid !== qf || r.chown.gid !== Kf) && je.attempt.chownSync(a, r.chown.uid, r.chown.gid), r.mode && r.mode !== cc && je.attempt.chmodSync(a, r.mode);
    try {
      je.retry.renameSync(s)(a, e);
    } catch (E) {
      if (!Wf(E) || E.code !== "ENAMETOOLONG")
        throw E;
      je.retry.renameSync(s)(a, Ae.truncate(e));
    }
    o(), a = null;
  } finally {
    l && je.attempt.closeSync(l), a && Ae.purge(a);
  }
}
function Zl(e) {
  return e && e.__esModule && Object.prototype.hasOwnProperty.call(e, "default") ? e.default : e;
}
var Io = { exports: {} }, Ql = {}, st = {}, Wr = {}, Dn = {}, Q = {}, jn = {};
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
      return (v = this._str) !== null && v !== void 0 ? v : this._str = this._items.reduce((N, T) => `${N}${T}`, "");
    }
    get names() {
      var v;
      return (v = this._names) !== null && v !== void 0 ? v : this._names = this._items.reduce((N, T) => (T instanceof r && (N[T.str] = (N[T.str] || 0) + 1), N), {});
    }
  }
  e._Code = n, e.nil = new n("");
  function s(p, ...v) {
    const N = [p[0]];
    let T = 0;
    for (; T < v.length; )
      l(N, v[T]), N.push(p[++T]);
    return new n(N);
  }
  e._ = s;
  const o = new n("+");
  function a(p, ...v) {
    const N = [g(p[0])];
    let T = 0;
    for (; T < v.length; )
      N.push(o), l(N, v[T]), N.push(o, g(p[++T]));
    return c(N), new n(N);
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
        const N = d(p[v - 1], p[v + 1]);
        if (N !== void 0) {
          p.splice(v - 1, 3, N);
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
    return typeof p == "number" || typeof p == "boolean" || p === null ? p : g(Array.isArray(p) ? p.join(",") : p);
  }
  function E(p) {
    return new n(g(p));
  }
  e.stringify = E;
  function g(p) {
    return JSON.stringify(p).replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
  }
  e.safeStringify = g;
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
  function y(p) {
    return new n(p.toString());
  }
  e.regexpCode = y;
})(jn);
var jo = {};
(function(e) {
  Object.defineProperty(e, "__esModule", { value: !0 }), e.ValueScope = e.ValueScopeName = e.Scope = e.varKinds = e.UsedValueState = void 0;
  const t = jn;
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
      const E = this.toName(d), { prefix: g } = E, w = (h = u.key) !== null && h !== void 0 ? h : u.ref;
      let _ = this._values[g];
      if (_) {
        const v = _.get(w);
        if (v)
          return v;
      } else
        _ = this._values[g] = /* @__PURE__ */ new Map();
      _.set(w, E);
      const y = this._scope[g] || (this._scope[g] = []), p = y.length;
      return y[p] = u.ref, E.setValue(u, { property: g, itemIndex: p }), E;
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
      let g = t.nil;
      for (const w in d) {
        const _ = d[w];
        if (!_)
          continue;
        const y = h[w] = h[w] || /* @__PURE__ */ new Map();
        _.forEach((p) => {
          if (y.has(p))
            return;
          y.set(p, n.Started);
          let v = u(p);
          if (v) {
            const N = this.opts.es5 ? e.varKinds.var : e.varKinds.const;
            g = (0, t._)`${g}${N} ${p} = ${v};${this.opts._n}`;
          } else if (v = E == null ? void 0 : E(p))
            g = (0, t._)`${g}${v}${this.opts._n}`;
          else
            throw new r(p);
          y.set(p, n.Completed);
        });
      }
      return g;
    }
  }
  e.ValueScope = l;
})(jo);
(function(e) {
  Object.defineProperty(e, "__esModule", { value: !0 }), e.or = e.and = e.not = e.CodeGen = e.operators = e.varKinds = e.ValueScopeName = e.ValueScope = e.Scope = e.Name = e.regexpCode = e.stringify = e.getProperty = e.nil = e.strConcat = e.str = e._ = void 0;
  const t = jn, r = jo;
  var n = jn;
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
  var s = jo;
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
      return oe(i, this.rhs);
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
  class g extends o {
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
        I.optimizeNames(i, f) || (le(i, I.names), b.splice(O, 1));
      }
      return b.length > 0 ? this : void 0;
    }
    get names() {
      return this.nodes.reduce((i, f) => G(i, f.names), {});
    }
  }
  class w extends g {
    render(i) {
      return "{" + i._n + super.render(i) + "}" + i._n;
    }
  }
  class _ extends g {
  }
  class y extends w {
  }
  y.kind = "else";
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
        f = this.else = Array.isArray(b) ? new y(b) : b;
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
      return oe(i, this.condition), this.else && G(i, this.else.names), i;
    }
  }
  p.kind = "if";
  class v extends w {
  }
  v.kind = "for";
  class N extends v {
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
      const i = oe(super.names, this.from);
      return oe(i, this.to);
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
  class K extends w {
    constructor(i, f, b) {
      super(), this.name = i, this.args = f, this.async = b;
    }
    render(i) {
      return `${this.async ? "async " : ""}function ${this.name}(${this.args})` + super.render(i);
    }
  }
  K.kind = "func";
  class X extends g {
    render(i) {
      return "return " + super.render(i);
    }
  }
  X.kind = "return";
  class fe extends w {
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
  class pe extends w {
    constructor(i) {
      super(), this.error = i;
    }
    render(i) {
      return `catch(${this.error})` + super.render(i);
    }
  }
  pe.kind = "catch";
  class ge extends w {
    render(i) {
      return "finally" + super.render(i);
    }
  }
  ge.kind = "finally";
  class F {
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
      return this._elseNode(new y());
    }
    // end `if` statement (needed if gen.if was used only with condition)
    endIf() {
      return this._endBlockNode(p, y);
    }
    _for(i, f) {
      return this._blockNode(i), f && this.code(f).endFor(), this;
    }
    // a generic `for` clause (or statement if `forBody` is passed)
    for(i, f) {
      return this._for(new N(i), f);
    }
    // `for` statement for a range of values
    forRange(i, f, b, O, I = this.opts.es5 ? r.varKinds.var : r.varKinds.let) {
      const V = this._scope.toName(i);
      return this._for(new T(I, V, f, b), () => O(V));
    }
    // `for-of` statement (in es5 mode replace with a normal for loop)
    forOf(i, f, b, O = r.varKinds.const) {
      const I = this._scope.toName(i);
      if (this.opts.es5) {
        const V = f instanceof t.Name ? f : this.var("_arr", f);
        return this.forRange("_i", 0, (0, t._)`${V}.length`, (L) => {
          this.var(I, (0, t._)`${V}[${L}]`), b(I);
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
      const f = new X();
      if (this._blockNode(f), this.code(i), f.nodes.length !== 1)
        throw new Error('CodeGen: "return" should have one node');
      return this._endBlockNode(X);
    }
    // `try` statement
    try(i, f, b) {
      if (!f && !b)
        throw new Error('CodeGen: "try" without "catch" and "finally"');
      const O = new fe();
      if (this._blockNode(O), this.code(i), f) {
        const I = this.name("e");
        this._currNode = O.catch = new pe(I), f(I);
      }
      return b && (this._currNode = O.finally = new ge(), this.code(b)), this._endBlockNode(pe, ge);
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
      return this._blockNode(new K(i, f, b)), O && this.code(O).endFunc(), this;
    }
    // end function definition
    endFunc() {
      return this._endBlockNode(K);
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
  e.CodeGen = F;
  function G($, i) {
    for (const f in i)
      $[f] = ($[f] || 0) + (i[f] || 0);
    return $;
  }
  function oe($, i) {
    return i instanceof t._CodeOrName ? G($, i.names) : $;
  }
  function H($, i, f) {
    if ($ instanceof t.Name)
      return b($);
    if (!O($))
      return $;
    return new t._Code($._items.reduce((I, V) => (V instanceof t.Name && (V = b(V)), V instanceof t._Code ? I.push(...V._items) : I.push(V), I), []));
    function b(I) {
      const V = f[I.str];
      return V === void 0 || i[I.str] !== 1 ? I : (delete i[I.str], V);
    }
    function O(I) {
      return I instanceof t._Code && I._items.some((V) => V instanceof t.Name && i[V.str] === 1 && f[V.str] !== void 0);
    }
  }
  function le($, i) {
    for (const f in i)
      $[f] = ($[f] || 0) - (i[f] || 0);
  }
  function k($) {
    return typeof $ == "boolean" || typeof $ == "number" || $ === null ? !$ : (0, t._)`!${S($)}`;
  }
  e.not = k;
  const A = m(e.operators.AND);
  function z(...$) {
    return $.reduce(A);
  }
  e.and = z;
  const M = m(e.operators.OR);
  function P(...$) {
    return $.reduce(M);
  }
  e.or = P;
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
const ie = Q, Zf = jn;
function Qf(e) {
  const t = {};
  for (const r of e)
    t[r] = !0;
  return t;
}
C.toHash = Qf;
function xf(e, t) {
  return typeof t == "boolean" ? t : Object.keys(t).length === 0 ? !0 : (xl(e, t), !eu(t, e.self.RULES.all));
}
C.alwaysValidSchema = xf;
function xl(e, t = e.schema) {
  const { opts: r, self: n } = e;
  if (!r.strictSchema || typeof t == "boolean")
    return;
  const s = n.RULES.keywords;
  for (const o in t)
    s[o] || nu(e, `unknown keyword: "${o}"`);
}
C.checkUnknownRules = xl;
function eu(e, t) {
  if (typeof e == "boolean")
    return !e;
  for (const r in e)
    if (t[r])
      return !0;
  return !1;
}
C.schemaHasRules = eu;
function eh(e, t) {
  if (typeof e == "boolean")
    return !e;
  for (const r in e)
    if (r !== "$ref" && t.all[r])
      return !0;
  return !1;
}
C.schemaHasRulesButRef = eh;
function th({ topSchemaRef: e, schemaPath: t }, r, n, s) {
  if (!s) {
    if (typeof r == "number" || typeof r == "boolean")
      return r;
    if (typeof r == "string")
      return (0, ie._)`${r}`;
  }
  return (0, ie._)`${e}${t}${(0, ie.getProperty)(n)}`;
}
C.schemaRefOrVal = th;
function rh(e) {
  return tu(decodeURIComponent(e));
}
C.unescapeFragment = rh;
function nh(e) {
  return encodeURIComponent(ra(e));
}
C.escapeFragment = nh;
function ra(e) {
  return typeof e == "number" ? `${e}` : e.replace(/~/g, "~0").replace(/\//g, "~1");
}
C.escapeJsonPointer = ra;
function tu(e) {
  return e.replace(/~1/g, "/").replace(/~0/g, "~");
}
C.unescapeJsonPointer = tu;
function sh(e, t) {
  if (Array.isArray(e))
    for (const r of e)
      t(r);
  else
    t(e);
}
C.eachItem = sh;
function dc({ mergeNames: e, mergeToName: t, mergeValues: r, resultToName: n }) {
  return (s, o, a, l) => {
    const c = a === void 0 ? o : a instanceof ie.Name ? (o instanceof ie.Name ? e(s, o, a) : t(s, o, a), a) : o instanceof ie.Name ? (t(s, a, o), o) : r(o, a);
    return l === ie.Name && !(c instanceof ie.Name) ? n(s, c) : c;
  };
}
C.mergeEvaluated = {
  props: dc({
    mergeNames: (e, t, r) => e.if((0, ie._)`${r} !== true && ${t} !== undefined`, () => {
      e.if((0, ie._)`${t} === true`, () => e.assign(r, !0), () => e.assign(r, (0, ie._)`${r} || {}`).code((0, ie._)`Object.assign(${r}, ${t})`));
    }),
    mergeToName: (e, t, r) => e.if((0, ie._)`${r} !== true`, () => {
      t === !0 ? e.assign(r, !0) : (e.assign(r, (0, ie._)`${r} || {}`), na(e, r, t));
    }),
    mergeValues: (e, t) => e === !0 ? !0 : { ...e, ...t },
    resultToName: ru
  }),
  items: dc({
    mergeNames: (e, t, r) => e.if((0, ie._)`${r} !== true && ${t} !== undefined`, () => e.assign(r, (0, ie._)`${t} === true ? true : ${r} > ${t} ? ${r} : ${t}`)),
    mergeToName: (e, t, r) => e.if((0, ie._)`${r} !== true`, () => e.assign(r, t === !0 ? !0 : (0, ie._)`${r} > ${t} ? ${r} : ${t}`)),
    mergeValues: (e, t) => e === !0 ? !0 : Math.max(e, t),
    resultToName: (e, t) => e.var("items", t)
  })
};
function ru(e, t) {
  if (t === !0)
    return e.var("props", !0);
  const r = e.var("props", (0, ie._)`{}`);
  return t !== void 0 && na(e, r, t), r;
}
C.evaluatedPropsToName = ru;
function na(e, t, r) {
  Object.keys(r).forEach((n) => e.assign((0, ie._)`${t}${(0, ie.getProperty)(n)}`, !0));
}
C.setEvaluated = na;
const fc = {};
function oh(e, t) {
  return e.scopeValue("func", {
    ref: t,
    code: fc[t.code] || (fc[t.code] = new Zf._Code(t.code))
  });
}
C.useFunc = oh;
var Ao;
(function(e) {
  e[e.Num = 0] = "Num", e[e.Str = 1] = "Str";
})(Ao || (C.Type = Ao = {}));
function ah(e, t, r) {
  if (e instanceof ie.Name) {
    const n = t === Ao.Num;
    return r ? n ? (0, ie._)`"[" + ${e} + "]"` : (0, ie._)`"['" + ${e} + "']"` : n ? (0, ie._)`"/" + ${e}` : (0, ie._)`"/" + ${e}.replace(/~/g, "~0").replace(/\\//g, "~1")`;
  }
  return r ? (0, ie.getProperty)(e).toString() : "/" + ra(e);
}
C.getErrorPath = ah;
function nu(e, t, r = e.opts.strictSchema) {
  if (r) {
    if (t = `strict mode: ${t}`, r === !0)
      throw new Error(t);
    e.self.logger.warn(t);
  }
}
C.checkStrictMode = nu;
var Ge = {};
Object.defineProperty(Ge, "__esModule", { value: !0 });
const Oe = Q, ih = {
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
Ge.default = ih;
(function(e) {
  Object.defineProperty(e, "__esModule", { value: !0 }), e.extendErrors = e.resetErrorsCount = e.reportExtraError = e.reportError = e.keyword$DataError = e.keywordError = void 0;
  const t = Q, r = C, n = Ge;
  e.keywordError = {
    message: ({ keyword: y }) => (0, t.str)`must pass "${y}" keyword validation`
  }, e.keyword$DataError = {
    message: ({ keyword: y, schemaType: p }) => p ? (0, t.str)`"${y}" keyword must be ${p} ($data)` : (0, t.str)`"${y}" keyword is invalid ($data)`
  };
  function s(y, p = e.keywordError, v, N) {
    const { it: T } = y, { gen: R, compositeRule: K, allErrors: X } = T, fe = h(y, p, v);
    N ?? (K || X) ? c(R, fe) : d(T, (0, t._)`[${fe}]`);
  }
  e.reportError = s;
  function o(y, p = e.keywordError, v) {
    const { it: N } = y, { gen: T, compositeRule: R, allErrors: K } = N, X = h(y, p, v);
    c(T, X), R || K || d(N, n.default.vErrors);
  }
  e.reportExtraError = o;
  function a(y, p) {
    y.assign(n.default.errors, p), y.if((0, t._)`${n.default.vErrors} !== null`, () => y.if(p, () => y.assign((0, t._)`${n.default.vErrors}.length`, p), () => y.assign(n.default.vErrors, null)));
  }
  e.resetErrorsCount = a;
  function l({ gen: y, keyword: p, schemaValue: v, data: N, errsCount: T, it: R }) {
    if (T === void 0)
      throw new Error("ajv implementation error");
    const K = y.name("err");
    y.forRange("i", T, n.default.errors, (X) => {
      y.const(K, (0, t._)`${n.default.vErrors}[${X}]`), y.if((0, t._)`${K}.instancePath === undefined`, () => y.assign((0, t._)`${K}.instancePath`, (0, t.strConcat)(n.default.instancePath, R.errorPath))), y.assign((0, t._)`${K}.schemaPath`, (0, t.str)`${R.errSchemaPath}/${p}`), R.opts.verbose && (y.assign((0, t._)`${K}.schema`, v), y.assign((0, t._)`${K}.data`, N));
    });
  }
  e.extendErrors = l;
  function c(y, p) {
    const v = y.const("err", p);
    y.if((0, t._)`${n.default.vErrors} === null`, () => y.assign(n.default.vErrors, (0, t._)`[${v}]`), (0, t._)`${n.default.vErrors}.push(${v})`), y.code((0, t._)`${n.default.errors}++`);
  }
  function d(y, p) {
    const { gen: v, validateName: N, schemaEnv: T } = y;
    T.$async ? v.throw((0, t._)`new ${y.ValidationError}(${p})`) : (v.assign((0, t._)`${N}.errors`, p), v.return(!1));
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
  function h(y, p, v) {
    const { createErrors: N } = y.it;
    return N === !1 ? (0, t._)`{}` : E(y, p, v);
  }
  function E(y, p, v = {}) {
    const { gen: N, it: T } = y, R = [
      g(T, v),
      w(y, v)
    ];
    return _(y, p, R), N.object(...R);
  }
  function g({ errorPath: y }, { instancePath: p }) {
    const v = p ? (0, t.str)`${y}${(0, r.getErrorPath)(p, r.Type.Str)}` : y;
    return [n.default.instancePath, (0, t.strConcat)(n.default.instancePath, v)];
  }
  function w({ keyword: y, it: { errSchemaPath: p } }, { schemaPath: v, parentSchema: N }) {
    let T = N ? p : (0, t.str)`${p}/${y}`;
    return v && (T = (0, t.str)`${T}${(0, r.getErrorPath)(v, r.Type.Str)}`), [u.schemaPath, T];
  }
  function _(y, { params: p, message: v }, N) {
    const { keyword: T, data: R, schemaValue: K, it: X } = y, { opts: fe, propertyName: pe, topSchemaRef: ge, schemaPath: F } = X;
    N.push([u.keyword, T], [u.params, typeof p == "function" ? p(y) : p || (0, t._)`{}`]), fe.messages && N.push([u.message, typeof v == "function" ? v(y) : v]), fe.verbose && N.push([u.schema, K], [u.parentSchema, (0, t._)`${ge}${F}`], [n.default.data, R]), pe && N.push([u.propertyName, pe]);
  }
})(Dn);
Object.defineProperty(Wr, "__esModule", { value: !0 });
Wr.boolOrEmptySchema = Wr.topBoolOrEmptySchema = void 0;
const ch = Dn, lh = Q, uh = Ge, dh = {
  message: "boolean schema is false"
};
function fh(e) {
  const { gen: t, schema: r, validateName: n } = e;
  r === !1 ? su(e, !1) : typeof r == "object" && r.$async === !0 ? t.return(uh.default.data) : (t.assign((0, lh._)`${n}.errors`, null), t.return(!0));
}
Wr.topBoolOrEmptySchema = fh;
function hh(e, t) {
  const { gen: r, schema: n } = e;
  n === !1 ? (r.var(t, !1), su(e)) : r.var(t, !0);
}
Wr.boolOrEmptySchema = hh;
function su(e, t) {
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
  (0, ch.reportError)(s, dh, void 0, t);
}
var _e = {}, wr = {};
Object.defineProperty(wr, "__esModule", { value: !0 });
wr.getRules = wr.isJSONType = void 0;
const ph = ["string", "number", "integer", "boolean", "null", "object", "array"], mh = new Set(ph);
function $h(e) {
  return typeof e == "string" && mh.has(e);
}
wr.isJSONType = $h;
function yh() {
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
wr.getRules = yh;
var bt = {};
Object.defineProperty(bt, "__esModule", { value: !0 });
bt.shouldUseRule = bt.shouldUseGroup = bt.schemaHasRulesForType = void 0;
function gh({ schema: e, self: t }, r) {
  const n = t.RULES.types[r];
  return n && n !== !0 && ou(e, n);
}
bt.schemaHasRulesForType = gh;
function ou(e, t) {
  return t.rules.some((r) => au(e, r));
}
bt.shouldUseGroup = ou;
function au(e, t) {
  var r;
  return e[t.keyword] !== void 0 || ((r = t.definition.implements) === null || r === void 0 ? void 0 : r.some((n) => e[n] !== void 0));
}
bt.shouldUseRule = au;
Object.defineProperty(_e, "__esModule", { value: !0 });
_e.reportTypeError = _e.checkDataTypes = _e.checkDataType = _e.coerceAndCheckDataType = _e.getJSONTypes = _e.getSchemaTypes = _e.DataType = void 0;
const _h = wr, vh = bt, wh = Dn, x = Q, iu = C;
var Ur;
(function(e) {
  e[e.Correct = 0] = "Correct", e[e.Wrong = 1] = "Wrong";
})(Ur || (_e.DataType = Ur = {}));
function Eh(e) {
  const t = cu(e.type);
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
_e.getSchemaTypes = Eh;
function cu(e) {
  const t = Array.isArray(e) ? e : e ? [e] : [];
  if (t.every(_h.isJSONType))
    return t;
  throw new Error("type must be JSONType or JSONType[]: " + t.join(","));
}
_e.getJSONTypes = cu;
function bh(e, t) {
  const { gen: r, data: n, opts: s } = e, o = Sh(t, s.coerceTypes), a = t.length > 0 && !(o.length === 0 && t.length === 1 && (0, vh.schemaHasRulesForType)(e, t[0]));
  if (a) {
    const l = sa(t, n, s.strictNumbers, Ur.Wrong);
    r.if(l, () => {
      o.length ? Ph(e, t, o) : oa(e);
    });
  }
  return a;
}
_e.coerceAndCheckDataType = bh;
const lu = /* @__PURE__ */ new Set(["string", "number", "integer", "boolean", "null"]);
function Sh(e, t) {
  return t ? e.filter((r) => lu.has(r) || t === "array" && r === "array") : [];
}
function Ph(e, t, r) {
  const { gen: n, data: s, opts: o } = e, a = n.let("dataType", (0, x._)`typeof ${s}`), l = n.let("coerced", (0, x._)`undefined`);
  o.coerceTypes === "array" && n.if((0, x._)`${a} == 'object' && Array.isArray(${s}) && ${s}.length == 1`, () => n.assign(s, (0, x._)`${s}[0]`).assign(a, (0, x._)`typeof ${s}`).if(sa(t, s, o.strictNumbers), () => n.assign(l, s))), n.if((0, x._)`${l} !== undefined`);
  for (const d of r)
    (lu.has(d) || d === "array" && o.coerceTypes === "array") && c(d);
  n.else(), oa(e), n.endIf(), n.if((0, x._)`${l} !== undefined`, () => {
    n.assign(s, l), Nh(e, l);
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
function Nh({ gen: e, parentData: t, parentDataProperty: r }, n) {
  e.if((0, x._)`${t} !== undefined`, () => e.assign((0, x._)`${t}[${r}]`, n));
}
function ko(e, t, r, n = Ur.Correct) {
  const s = n === Ur.Correct ? x.operators.EQ : x.operators.NEQ;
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
  return n === Ur.Correct ? o : (0, x.not)(o);
  function a(l = x.nil) {
    return (0, x.and)((0, x._)`typeof ${t} == "number"`, l, r ? (0, x._)`isFinite(${t})` : x.nil);
  }
}
_e.checkDataType = ko;
function sa(e, t, r, n) {
  if (e.length === 1)
    return ko(e[0], t, r, n);
  let s;
  const o = (0, iu.toHash)(e);
  if (o.array && o.object) {
    const a = (0, x._)`typeof ${t} != "object"`;
    s = o.null ? a : (0, x._)`!${t} || ${a}`, delete o.null, delete o.array, delete o.object;
  } else
    s = x.nil;
  o.number && delete o.integer;
  for (const a in o)
    s = (0, x.and)(s, ko(a, t, r, n));
  return s;
}
_e.checkDataTypes = sa;
const Th = {
  message: ({ schema: e }) => `must be ${e}`,
  params: ({ schema: e, schemaValue: t }) => typeof e == "string" ? (0, x._)`{type: ${e}}` : (0, x._)`{type: ${t}}`
};
function oa(e) {
  const t = Rh(e);
  (0, wh.reportError)(t, Th);
}
_e.reportTypeError = oa;
function Rh(e) {
  const { gen: t, data: r, schema: n } = e, s = (0, iu.schemaRefOrVal)(e, n, "type");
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
var Cs = {};
Object.defineProperty(Cs, "__esModule", { value: !0 });
Cs.assignDefaults = void 0;
const Nr = Q, Oh = C;
function Ih(e, t) {
  const { properties: r, items: n } = e.schema;
  if (t === "object" && r)
    for (const s in r)
      hc(e, s, r[s].default);
  else t === "array" && Array.isArray(n) && n.forEach((s, o) => hc(e, o, s.default));
}
Cs.assignDefaults = Ih;
function hc(e, t, r) {
  const { gen: n, compositeRule: s, data: o, opts: a } = e;
  if (r === void 0)
    return;
  const l = (0, Nr._)`${o}${(0, Nr.getProperty)(t)}`;
  if (s) {
    (0, Oh.checkStrictMode)(e, `default is ignored for: ${l}`);
    return;
  }
  let c = (0, Nr._)`${l} === undefined`;
  a.useDefaults === "empty" && (c = (0, Nr._)`${c} || ${l} === null || ${l} === ""`), n.if(c, (0, Nr._)`${l} = ${(0, Nr.stringify)(r)}`);
}
var pt = {}, re = {};
Object.defineProperty(re, "__esModule", { value: !0 });
re.validateUnion = re.validateArray = re.usePattern = re.callValidateCode = re.schemaProperties = re.allSchemaProperties = re.noPropertyInData = re.propertyInData = re.isOwnProperty = re.hasPropFunc = re.reportMissingProp = re.checkMissingProp = re.checkReportMissingProp = void 0;
const ue = Q, aa = C, jt = Ge, jh = C;
function Ah(e, t) {
  const { gen: r, data: n, it: s } = e;
  r.if(ca(r, n, t, s.opts.ownProperties), () => {
    e.setParams({ missingProperty: (0, ue._)`${t}` }, !0), e.error();
  });
}
re.checkReportMissingProp = Ah;
function kh({ gen: e, data: t, it: { opts: r } }, n, s) {
  return (0, ue.or)(...n.map((o) => (0, ue.and)(ca(e, t, o, r.ownProperties), (0, ue._)`${s} = ${o}`)));
}
re.checkMissingProp = kh;
function Ch(e, t) {
  e.setParams({ missingProperty: t }, !0), e.error();
}
re.reportMissingProp = Ch;
function uu(e) {
  return e.scopeValue("func", {
    // eslint-disable-next-line @typescript-eslint/unbound-method
    ref: Object.prototype.hasOwnProperty,
    code: (0, ue._)`Object.prototype.hasOwnProperty`
  });
}
re.hasPropFunc = uu;
function ia(e, t, r) {
  return (0, ue._)`${uu(e)}.call(${t}, ${r})`;
}
re.isOwnProperty = ia;
function Dh(e, t, r, n) {
  const s = (0, ue._)`${t}${(0, ue.getProperty)(r)} !== undefined`;
  return n ? (0, ue._)`${s} && ${ia(e, t, r)}` : s;
}
re.propertyInData = Dh;
function ca(e, t, r, n) {
  const s = (0, ue._)`${t}${(0, ue.getProperty)(r)} === undefined`;
  return n ? (0, ue.or)(s, (0, ue.not)(ia(e, t, r))) : s;
}
re.noPropertyInData = ca;
function du(e) {
  return e ? Object.keys(e).filter((t) => t !== "__proto__") : [];
}
re.allSchemaProperties = du;
function Mh(e, t) {
  return du(t).filter((r) => !(0, aa.alwaysValidSchema)(e, t[r]));
}
re.schemaProperties = Mh;
function Lh({ schemaCode: e, data: t, it: { gen: r, topSchemaRef: n, schemaPath: s, errorPath: o }, it: a }, l, c, d) {
  const u = d ? (0, ue._)`${e}, ${t}, ${n}${s}` : t, h = [
    [jt.default.instancePath, (0, ue.strConcat)(jt.default.instancePath, o)],
    [jt.default.parentData, a.parentData],
    [jt.default.parentDataProperty, a.parentDataProperty],
    [jt.default.rootData, jt.default.rootData]
  ];
  a.opts.dynamicRef && h.push([jt.default.dynamicAnchors, jt.default.dynamicAnchors]);
  const E = (0, ue._)`${u}, ${r.object(...h)}`;
  return c !== ue.nil ? (0, ue._)`${l}.call(${c}, ${E})` : (0, ue._)`${l}(${E})`;
}
re.callValidateCode = Lh;
const Vh = (0, ue._)`new RegExp`;
function Fh({ gen: e, it: { opts: t } }, r) {
  const n = t.unicodeRegExp ? "u" : "", { regExp: s } = t.code, o = s(r, n);
  return e.scopeValue("pattern", {
    key: o.toString(),
    ref: o,
    code: (0, ue._)`${s.code === "new RegExp" ? Vh : (0, jh.useFunc)(e, s)}(${r}, ${n})`
  });
}
re.usePattern = Fh;
function zh(e) {
  const { gen: t, data: r, keyword: n, it: s } = e, o = t.name("valid");
  if (s.allErrors) {
    const l = t.let("valid", !0);
    return a(() => t.assign(l, !1)), l;
  }
  return t.var(o, !0), a(() => t.break()), o;
  function a(l) {
    const c = t.const("len", (0, ue._)`${r}.length`);
    t.forRange("i", 0, c, (d) => {
      e.subschema({
        keyword: n,
        dataProp: d,
        dataPropType: aa.Type.Num
      }, o), t.if((0, ue.not)(o), l);
    });
  }
}
re.validateArray = zh;
function Uh(e) {
  const { gen: t, schema: r, keyword: n, it: s } = e;
  if (!Array.isArray(r))
    throw new Error("ajv implementation error");
  if (r.some((c) => (0, aa.alwaysValidSchema)(s, c)) && !s.opts.unevaluated)
    return;
  const a = t.let("valid", !1), l = t.name("_valid");
  t.block(() => r.forEach((c, d) => {
    const u = e.subschema({
      keyword: n,
      schemaProp: d,
      compositeRule: !0
    }, l);
    t.assign(a, (0, ue._)`${a} || ${l}`), e.mergeValidEvaluated(u, l) || t.if((0, ue.not)(a));
  })), e.result(a, () => e.reset(), () => e.error(!0));
}
re.validateUnion = Uh;
Object.defineProperty(pt, "__esModule", { value: !0 });
pt.validateKeywordUsage = pt.validSchemaType = pt.funcKeywordCode = pt.macroKeywordCode = void 0;
const Ce = Q, ir = Ge, qh = re, Kh = Dn;
function Gh(e, t) {
  const { gen: r, keyword: n, schema: s, parentSchema: o, it: a } = e, l = t.macro.call(a.self, s, o, a), c = fu(r, n, l);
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
pt.macroKeywordCode = Gh;
function Hh(e, t) {
  var r;
  const { gen: n, keyword: s, schema: o, parentSchema: a, $data: l, it: c } = e;
  Bh(c, t);
  const d = !l && t.compile ? t.compile.call(c.self, o, a, c) : t.validate, u = fu(n, s, d), h = n.let("valid");
  e.block$data(h, E), e.ok((r = t.valid) !== null && r !== void 0 ? r : h);
  function E() {
    if (t.errors === !1)
      _(), t.modifying && pc(e), y(() => e.error());
    else {
      const p = t.async ? g() : w();
      t.modifying && pc(e), y(() => Wh(e, p));
    }
  }
  function g() {
    const p = n.let("ruleErrs", null);
    return n.try(() => _((0, Ce._)`await `), (v) => n.assign(h, !1).if((0, Ce._)`${v} instanceof ${c.ValidationError}`, () => n.assign(p, (0, Ce._)`${v}.errors`), () => n.throw(v))), p;
  }
  function w() {
    const p = (0, Ce._)`${u}.errors`;
    return n.assign(p, null), _(Ce.nil), p;
  }
  function _(p = t.async ? (0, Ce._)`await ` : Ce.nil) {
    const v = c.opts.passContext ? ir.default.this : ir.default.self, N = !("compile" in t && !l || t.schema === !1);
    n.assign(h, (0, Ce._)`${p}${(0, qh.callValidateCode)(e, u, v, N)}`, t.modifying);
  }
  function y(p) {
    var v;
    n.if((0, Ce.not)((v = t.valid) !== null && v !== void 0 ? v : h), p);
  }
}
pt.funcKeywordCode = Hh;
function pc(e) {
  const { gen: t, data: r, it: n } = e;
  t.if(n.parentData, () => t.assign(r, (0, Ce._)`${n.parentData}[${n.parentDataProperty}]`));
}
function Wh(e, t) {
  const { gen: r } = e;
  r.if((0, Ce._)`Array.isArray(${t})`, () => {
    r.assign(ir.default.vErrors, (0, Ce._)`${ir.default.vErrors} === null ? ${t} : ${ir.default.vErrors}.concat(${t})`).assign(ir.default.errors, (0, Ce._)`${ir.default.vErrors}.length`), (0, Kh.extendErrors)(e);
  }, () => e.error());
}
function Bh({ schemaEnv: e }, t) {
  if (t.async && !e.$async)
    throw new Error("async keyword in sync schema");
}
function fu(e, t, r) {
  if (r === void 0)
    throw new Error(`keyword "${t}" failed to compile`);
  return e.scopeValue("keyword", typeof r == "function" ? { ref: r } : { ref: r, code: (0, Ce.stringify)(r) });
}
function Xh(e, t, r = !1) {
  return !t.length || t.some((n) => n === "array" ? Array.isArray(e) : n === "object" ? e && typeof e == "object" && !Array.isArray(e) : typeof e == n || r && typeof e > "u");
}
pt.validSchemaType = Xh;
function Jh({ schema: e, opts: t, self: r, errSchemaPath: n }, s, o) {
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
pt.validateKeywordUsage = Jh;
var Kt = {};
Object.defineProperty(Kt, "__esModule", { value: !0 });
Kt.extendSubschemaMode = Kt.extendSubschemaData = Kt.getSubschema = void 0;
const dt = Q, hu = C;
function Yh(e, { keyword: t, schemaProp: r, schema: n, schemaPath: s, errSchemaPath: o, topSchemaRef: a }) {
  if (t !== void 0 && n !== void 0)
    throw new Error('both "keyword" and "schema" passed, only one allowed');
  if (t !== void 0) {
    const l = e.schema[t];
    return r === void 0 ? {
      schema: l,
      schemaPath: (0, dt._)`${e.schemaPath}${(0, dt.getProperty)(t)}`,
      errSchemaPath: `${e.errSchemaPath}/${t}`
    } : {
      schema: l[r],
      schemaPath: (0, dt._)`${e.schemaPath}${(0, dt.getProperty)(t)}${(0, dt.getProperty)(r)}`,
      errSchemaPath: `${e.errSchemaPath}/${t}/${(0, hu.escapeFragment)(r)}`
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
Kt.getSubschema = Yh;
function Zh(e, t, { dataProp: r, dataPropType: n, data: s, dataTypes: o, propertyName: a }) {
  if (s !== void 0 && r !== void 0)
    throw new Error('both "data" and "dataProp" passed, only one allowed');
  const { gen: l } = t;
  if (r !== void 0) {
    const { errorPath: d, dataPathArr: u, opts: h } = t, E = l.let("data", (0, dt._)`${t.data}${(0, dt.getProperty)(r)}`, !0);
    c(E), e.errorPath = (0, dt.str)`${d}${(0, hu.getErrorPath)(r, n, h.jsPropertySyntax)}`, e.parentDataProperty = (0, dt._)`${r}`, e.dataPathArr = [...u, e.parentDataProperty];
  }
  if (s !== void 0) {
    const d = s instanceof dt.Name ? s : l.let("data", s, !0);
    c(d), a !== void 0 && (e.propertyName = a);
  }
  o && (e.dataTypes = o);
  function c(d) {
    e.data = d, e.dataLevel = t.dataLevel + 1, e.dataTypes = [], t.definedProperties = /* @__PURE__ */ new Set(), e.parentData = t.data, e.dataNames = [...t.dataNames, d];
  }
}
Kt.extendSubschemaData = Zh;
function Qh(e, { jtdDiscriminator: t, jtdMetadata: r, compositeRule: n, createErrors: s, allErrors: o }) {
  n !== void 0 && (e.compositeRule = n), s !== void 0 && (e.createErrors = s), o !== void 0 && (e.allErrors = o), e.jtdDiscriminator = t, e.jtdMetadata = r;
}
Kt.extendSubschemaMode = Qh;
var Pe = {}, Ds = function e(t, r) {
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
}, pu = { exports: {} }, zt = pu.exports = function(e, t, r) {
  typeof t == "function" && (r = t, t = {}), r = t.cb || r;
  var n = typeof r == "function" ? r : r.pre || function() {
  }, s = r.post || function() {
  };
  ls(t, n, s, e, "", e);
};
zt.keywords = {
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
zt.arrayKeywords = {
  items: !0,
  allOf: !0,
  anyOf: !0,
  oneOf: !0
};
zt.propsKeywords = {
  $defs: !0,
  definitions: !0,
  properties: !0,
  patternProperties: !0,
  dependencies: !0
};
zt.skipKeywords = {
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
function ls(e, t, r, n, s, o, a, l, c, d) {
  if (n && typeof n == "object" && !Array.isArray(n)) {
    t(n, s, o, a, l, c, d);
    for (var u in n) {
      var h = n[u];
      if (Array.isArray(h)) {
        if (u in zt.arrayKeywords)
          for (var E = 0; E < h.length; E++)
            ls(e, t, r, h[E], s + "/" + u + "/" + E, o, s, u, n, E);
      } else if (u in zt.propsKeywords) {
        if (h && typeof h == "object")
          for (var g in h)
            ls(e, t, r, h[g], s + "/" + u + "/" + xh(g), o, s, u, n, g);
      } else (u in zt.keywords || e.allKeys && !(u in zt.skipKeywords)) && ls(e, t, r, h, s + "/" + u, o, s, u, n);
    }
    r(n, s, o, a, l, c, d);
  }
}
function xh(e) {
  return e.replace(/~/g, "~0").replace(/\//g, "~1");
}
var ep = pu.exports;
Object.defineProperty(Pe, "__esModule", { value: !0 });
Pe.getSchemaRefs = Pe.resolveUrl = Pe.normalizeId = Pe._getFullPath = Pe.getFullPath = Pe.inlineRef = void 0;
const tp = C, rp = Ds, np = ep, sp = /* @__PURE__ */ new Set([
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
function op(e, t = !0) {
  return typeof e == "boolean" ? !0 : t === !0 ? !Co(e) : t ? mu(e) <= t : !1;
}
Pe.inlineRef = op;
const ap = /* @__PURE__ */ new Set([
  "$ref",
  "$recursiveRef",
  "$recursiveAnchor",
  "$dynamicRef",
  "$dynamicAnchor"
]);
function Co(e) {
  for (const t in e) {
    if (ap.has(t))
      return !0;
    const r = e[t];
    if (Array.isArray(r) && r.some(Co) || typeof r == "object" && Co(r))
      return !0;
  }
  return !1;
}
function mu(e) {
  let t = 0;
  for (const r in e) {
    if (r === "$ref")
      return 1 / 0;
    if (t++, !sp.has(r) && (typeof e[r] == "object" && (0, tp.eachItem)(e[r], (n) => t += mu(n)), t === 1 / 0))
      return 1 / 0;
  }
  return t;
}
function $u(e, t = "", r) {
  r !== !1 && (t = qr(t));
  const n = e.parse(t);
  return yu(e, n);
}
Pe.getFullPath = $u;
function yu(e, t) {
  return e.serialize(t).split("#")[0] + "#";
}
Pe._getFullPath = yu;
const ip = /#\/?$/;
function qr(e) {
  return e ? e.replace(ip, "") : "";
}
Pe.normalizeId = qr;
function cp(e, t, r) {
  return r = qr(r), e.resolve(t, r);
}
Pe.resolveUrl = cp;
const lp = /^[a-z_][-a-z0-9._]*$/i;
function up(e, t) {
  if (typeof e == "boolean")
    return {};
  const { schemaId: r, uriResolver: n } = this.opts, s = qr(e[r] || t), o = { "": s }, a = $u(n, s, !1), l = {}, c = /* @__PURE__ */ new Set();
  return np(e, { allKeys: !0 }, (h, E, g, w) => {
    if (w === void 0)
      return;
    const _ = a + E;
    let y = o[w];
    typeof h[r] == "string" && (y = p.call(this, h[r])), v.call(this, h.$anchor), v.call(this, h.$dynamicAnchor), o[E] = y;
    function p(N) {
      const T = this.opts.uriResolver.resolve;
      if (N = qr(y ? T(y, N) : N), c.has(N))
        throw u(N);
      c.add(N);
      let R = this.refs[N];
      return typeof R == "string" && (R = this.refs[R]), typeof R == "object" ? d(h, R.schema, N) : N !== qr(_) && (N[0] === "#" ? (d(h, l[N], N), l[N] = h) : this.refs[N] = _), N;
    }
    function v(N) {
      if (typeof N == "string") {
        if (!lp.test(N))
          throw new Error(`invalid anchor "${N}"`);
        p.call(this, `#${N}`);
      }
    }
  }), l;
  function d(h, E, g) {
    if (E !== void 0 && !rp(h, E))
      throw u(g);
  }
  function u(h) {
    return new Error(`reference "${h}" resolves to more than one schema`);
  }
}
Pe.getSchemaRefs = up;
Object.defineProperty(st, "__esModule", { value: !0 });
st.getData = st.KeywordCxt = st.validateFunctionCode = void 0;
const gu = Wr, mc = _e, la = bt, vs = _e, dp = Cs, _n = pt, so = Kt, U = Q, W = Ge, fp = Pe, St = C, fn = Dn;
function hp(e) {
  if (wu(e) && (Eu(e), vu(e))) {
    $p(e);
    return;
  }
  _u(e, () => (0, gu.topBoolOrEmptySchema)(e));
}
st.validateFunctionCode = hp;
function _u({ gen: e, validateName: t, schema: r, schemaEnv: n, opts: s }, o) {
  s.code.es5 ? e.func(t, (0, U._)`${W.default.data}, ${W.default.valCxt}`, n.$async, () => {
    e.code((0, U._)`"use strict"; ${$c(r, s)}`), mp(e, s), e.code(o);
  }) : e.func(t, (0, U._)`${W.default.data}, ${pp(s)}`, n.$async, () => e.code($c(r, s)).code(o));
}
function pp(e) {
  return (0, U._)`{${W.default.instancePath}="", ${W.default.parentData}, ${W.default.parentDataProperty}, ${W.default.rootData}=${W.default.data}${e.dynamicRef ? (0, U._)`, ${W.default.dynamicAnchors}={}` : U.nil}}={}`;
}
function mp(e, t) {
  e.if(W.default.valCxt, () => {
    e.var(W.default.instancePath, (0, U._)`${W.default.valCxt}.${W.default.instancePath}`), e.var(W.default.parentData, (0, U._)`${W.default.valCxt}.${W.default.parentData}`), e.var(W.default.parentDataProperty, (0, U._)`${W.default.valCxt}.${W.default.parentDataProperty}`), e.var(W.default.rootData, (0, U._)`${W.default.valCxt}.${W.default.rootData}`), t.dynamicRef && e.var(W.default.dynamicAnchors, (0, U._)`${W.default.valCxt}.${W.default.dynamicAnchors}`);
  }, () => {
    e.var(W.default.instancePath, (0, U._)`""`), e.var(W.default.parentData, (0, U._)`undefined`), e.var(W.default.parentDataProperty, (0, U._)`undefined`), e.var(W.default.rootData, W.default.data), t.dynamicRef && e.var(W.default.dynamicAnchors, (0, U._)`{}`);
  });
}
function $p(e) {
  const { schema: t, opts: r, gen: n } = e;
  _u(e, () => {
    r.$comment && t.$comment && Su(e), wp(e), n.let(W.default.vErrors, null), n.let(W.default.errors, 0), r.unevaluated && yp(e), bu(e), Sp(e);
  });
}
function yp(e) {
  const { gen: t, validateName: r } = e;
  e.evaluated = t.const("evaluated", (0, U._)`${r}.evaluated`), t.if((0, U._)`${e.evaluated}.dynamicProps`, () => t.assign((0, U._)`${e.evaluated}.props`, (0, U._)`undefined`)), t.if((0, U._)`${e.evaluated}.dynamicItems`, () => t.assign((0, U._)`${e.evaluated}.items`, (0, U._)`undefined`));
}
function $c(e, t) {
  const r = typeof e == "object" && e[t.schemaId];
  return r && (t.code.source || t.code.process) ? (0, U._)`/*# sourceURL=${r} */` : U.nil;
}
function gp(e, t) {
  if (wu(e) && (Eu(e), vu(e))) {
    _p(e, t);
    return;
  }
  (0, gu.boolOrEmptySchema)(e, t);
}
function vu({ schema: e, self: t }) {
  if (typeof e == "boolean")
    return !e;
  for (const r in e)
    if (t.RULES.all[r])
      return !0;
  return !1;
}
function wu(e) {
  return typeof e.schema != "boolean";
}
function _p(e, t) {
  const { schema: r, gen: n, opts: s } = e;
  s.$comment && r.$comment && Su(e), Ep(e), bp(e);
  const o = n.const("_errs", W.default.errors);
  bu(e, o), n.var(t, (0, U._)`${o} === ${W.default.errors}`);
}
function Eu(e) {
  (0, St.checkUnknownRules)(e), vp(e);
}
function bu(e, t) {
  if (e.opts.jtd)
    return yc(e, [], !1, t);
  const r = (0, mc.getSchemaTypes)(e.schema), n = (0, mc.coerceAndCheckDataType)(e, r);
  yc(e, r, !n, t);
}
function vp(e) {
  const { schema: t, errSchemaPath: r, opts: n, self: s } = e;
  t.$ref && n.ignoreKeywordsWithRef && (0, St.schemaHasRulesButRef)(t, s.RULES) && s.logger.warn(`$ref: keywords ignored in schema at path "${r}"`);
}
function wp(e) {
  const { schema: t, opts: r } = e;
  t.default !== void 0 && r.useDefaults && r.strictSchema && (0, St.checkStrictMode)(e, "default is ignored in the schema root");
}
function Ep(e) {
  const t = e.schema[e.opts.schemaId];
  t && (e.baseId = (0, fp.resolveUrl)(e.opts.uriResolver, e.baseId, t));
}
function bp(e) {
  if (e.schema.$async && !e.schemaEnv.$async)
    throw new Error("async schema in sync schema");
}
function Su({ gen: e, schemaEnv: t, schema: r, errSchemaPath: n, opts: s }) {
  const o = r.$comment;
  if (s.$comment === !0)
    e.code((0, U._)`${W.default.self}.logger.log(${o})`);
  else if (typeof s.$comment == "function") {
    const a = (0, U.str)`${n}/$comment`, l = e.scopeValue("root", { ref: t.root });
    e.code((0, U._)`${W.default.self}.opts.$comment(${o}, ${a}, ${l}.schema)`);
  }
}
function Sp(e) {
  const { gen: t, schemaEnv: r, validateName: n, ValidationError: s, opts: o } = e;
  r.$async ? t.if((0, U._)`${W.default.errors} === 0`, () => t.return(W.default.data), () => t.throw((0, U._)`new ${s}(${W.default.vErrors})`)) : (t.assign((0, U._)`${n}.errors`, W.default.vErrors), o.unevaluated && Pp(e), t.return((0, U._)`${W.default.errors} === 0`));
}
function Pp({ gen: e, evaluated: t, props: r, items: n }) {
  r instanceof U.Name && e.assign((0, U._)`${t}.props`, r), n instanceof U.Name && e.assign((0, U._)`${t}.items`, n);
}
function yc(e, t, r, n) {
  const { gen: s, schema: o, data: a, allErrors: l, opts: c, self: d } = e, { RULES: u } = d;
  if (o.$ref && (c.ignoreKeywordsWithRef || !(0, St.schemaHasRulesButRef)(o, u))) {
    s.block(() => Tu(e, "$ref", u.all.$ref.definition));
    return;
  }
  c.jtd || Np(e, t), s.block(() => {
    for (const E of u.rules)
      h(E);
    h(u.post);
  });
  function h(E) {
    (0, la.shouldUseGroup)(o, E) && (E.type ? (s.if((0, vs.checkDataType)(E.type, a, c.strictNumbers)), gc(e, E), t.length === 1 && t[0] === E.type && r && (s.else(), (0, vs.reportTypeError)(e)), s.endIf()) : gc(e, E), l || s.if((0, U._)`${W.default.errors} === ${n || 0}`));
  }
}
function gc(e, t) {
  const { gen: r, schema: n, opts: { useDefaults: s } } = e;
  s && (0, dp.assignDefaults)(e, t.type), r.block(() => {
    for (const o of t.rules)
      (0, la.shouldUseRule)(n, o) && Tu(e, o.keyword, o.definition, t.type);
  });
}
function Np(e, t) {
  e.schemaEnv.meta || !e.opts.strictTypes || (Tp(e, t), e.opts.allowUnionTypes || Rp(e, t), Op(e, e.dataTypes));
}
function Tp(e, t) {
  if (t.length) {
    if (!e.dataTypes.length) {
      e.dataTypes = t;
      return;
    }
    t.forEach((r) => {
      Pu(e.dataTypes, r) || ua(e, `type "${r}" not allowed by context "${e.dataTypes.join(",")}"`);
    }), jp(e, t);
  }
}
function Rp(e, t) {
  t.length > 1 && !(t.length === 2 && t.includes("null")) && ua(e, "use allowUnionTypes to allow union type keyword");
}
function Op(e, t) {
  const r = e.self.RULES.all;
  for (const n in r) {
    const s = r[n];
    if (typeof s == "object" && (0, la.shouldUseRule)(e.schema, s)) {
      const { type: o } = s.definition;
      o.length && !o.some((a) => Ip(t, a)) && ua(e, `missing type "${o.join(",")}" for keyword "${n}"`);
    }
  }
}
function Ip(e, t) {
  return e.includes(t) || t === "number" && e.includes("integer");
}
function Pu(e, t) {
  return e.includes(t) || t === "integer" && e.includes("number");
}
function jp(e, t) {
  const r = [];
  for (const n of e.dataTypes)
    Pu(t, n) ? r.push(n) : t.includes("integer") && n === "number" && r.push("integer");
  e.dataTypes = r;
}
function ua(e, t) {
  const r = e.schemaEnv.baseId + e.errSchemaPath;
  t += ` at "${r}" (strictTypes)`, (0, St.checkStrictMode)(e, t, e.opts.strictTypes);
}
let Nu = class {
  constructor(t, r, n) {
    if ((0, _n.validateKeywordUsage)(t, r, n), this.gen = t.gen, this.allErrors = t.allErrors, this.keyword = n, this.data = t.data, this.schema = t.schema[n], this.$data = r.$data && t.opts.$data && this.schema && this.schema.$data, this.schemaValue = (0, St.schemaRefOrVal)(t, this.schema, n, this.$data), this.schemaType = r.schemaType, this.parentSchema = t.schema, this.params = {}, this.it = t, this.def = r, this.$data)
      this.schemaCode = t.gen.const("vSchema", Ru(this.$data, t));
    else if (this.schemaCode = this.schemaValue, !(0, _n.validSchemaType)(this.schema, r.schemaType, r.allowUndefined))
      throw new Error(`${n} value must be ${JSON.stringify(r.schemaType)}`);
    ("code" in r ? r.trackErrors : r.errors !== !1) && (this.errsCount = t.gen.const("_errs", W.default.errors));
  }
  result(t, r, n) {
    this.failResult((0, U.not)(t), r, n);
  }
  failResult(t, r, n) {
    this.gen.if(t), n ? n() : this.error(), r ? (this.gen.else(), r(), this.allErrors && this.gen.endIf()) : this.allErrors ? this.gen.endIf() : this.gen.else();
  }
  pass(t, r) {
    this.failResult((0, U.not)(t), void 0, r);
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
    this.fail((0, U._)`${r} !== undefined && (${(0, U.or)(this.invalid$data(), t)})`);
  }
  error(t, r, n) {
    if (r) {
      this.setParams(r), this._error(t, n), this.setParams({});
      return;
    }
    this._error(t, n);
  }
  _error(t, r) {
    (t ? fn.reportExtraError : fn.reportError)(this, this.def.error, r);
  }
  $dataError() {
    (0, fn.reportError)(this, this.def.$dataError || fn.keyword$DataError);
  }
  reset() {
    if (this.errsCount === void 0)
      throw new Error('add "trackErrors" to keyword definition');
    (0, fn.resetErrorsCount)(this.gen, this.errsCount);
  }
  ok(t) {
    this.allErrors || this.gen.if(t);
  }
  setParams(t, r) {
    r ? Object.assign(this.params, t) : this.params = t;
  }
  block$data(t, r, n = U.nil) {
    this.gen.block(() => {
      this.check$data(t, n), r();
    });
  }
  check$data(t = U.nil, r = U.nil) {
    if (!this.$data)
      return;
    const { gen: n, schemaCode: s, schemaType: o, def: a } = this;
    n.if((0, U.or)((0, U._)`${s} === undefined`, r)), t !== U.nil && n.assign(t, !0), (o.length || a.validateSchema) && (n.elseIf(this.invalid$data()), this.$dataError(), t !== U.nil && n.assign(t, !1)), n.else();
  }
  invalid$data() {
    const { gen: t, schemaCode: r, schemaType: n, def: s, it: o } = this;
    return (0, U.or)(a(), l());
    function a() {
      if (n.length) {
        if (!(r instanceof U.Name))
          throw new Error("ajv implementation error");
        const c = Array.isArray(n) ? n : [n];
        return (0, U._)`${(0, vs.checkDataTypes)(c, r, o.opts.strictNumbers, vs.DataType.Wrong)}`;
      }
      return U.nil;
    }
    function l() {
      if (s.validateSchema) {
        const c = t.scopeValue("validate$data", { ref: s.validateSchema });
        return (0, U._)`!${c}(${r})`;
      }
      return U.nil;
    }
  }
  subschema(t, r) {
    const n = (0, so.getSubschema)(this.it, t);
    (0, so.extendSubschemaData)(n, this.it, t), (0, so.extendSubschemaMode)(n, t);
    const s = { ...this.it, ...n, items: void 0, props: void 0 };
    return gp(s, r), s;
  }
  mergeEvaluated(t, r) {
    const { it: n, gen: s } = this;
    n.opts.unevaluated && (n.props !== !0 && t.props !== void 0 && (n.props = St.mergeEvaluated.props(s, t.props, n.props, r)), n.items !== !0 && t.items !== void 0 && (n.items = St.mergeEvaluated.items(s, t.items, n.items, r)));
  }
  mergeValidEvaluated(t, r) {
    const { it: n, gen: s } = this;
    if (n.opts.unevaluated && (n.props !== !0 || n.items !== !0))
      return s.if(r, () => this.mergeEvaluated(t, U.Name)), !0;
  }
};
st.KeywordCxt = Nu;
function Tu(e, t, r, n) {
  const s = new Nu(e, r, t);
  "code" in r ? r.code(s, n) : s.$data && r.validate ? (0, _n.funcKeywordCode)(s, r) : "macro" in r ? (0, _n.macroKeywordCode)(s, r) : (r.compile || r.validate) && (0, _n.funcKeywordCode)(s, r);
}
const Ap = /^\/(?:[^~]|~0|~1)*$/, kp = /^([0-9]+)(#|\/(?:[^~]|~0|~1)*)?$/;
function Ru(e, { dataLevel: t, dataNames: r, dataPathArr: n }) {
  let s, o;
  if (e === "")
    return W.default.rootData;
  if (e[0] === "/") {
    if (!Ap.test(e))
      throw new Error(`Invalid JSON-pointer: ${e}`);
    s = e, o = W.default.rootData;
  } else {
    const d = kp.exec(e);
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
    d && (o = (0, U._)`${o}${(0, U.getProperty)((0, St.unescapeJsonPointer)(d))}`, a = (0, U._)`${a} && ${o}`);
  return a;
  function c(d, u) {
    return `Cannot access ${d} ${u} levels up, current level is ${t}`;
  }
}
st.getData = Ru;
var Mn = {};
Object.defineProperty(Mn, "__esModule", { value: !0 });
let Cp = class extends Error {
  constructor(t) {
    super("validation failed"), this.errors = t, this.ajv = this.validation = !0;
  }
};
Mn.default = Cp;
var xr = {};
Object.defineProperty(xr, "__esModule", { value: !0 });
const oo = Pe;
let Dp = class extends Error {
  constructor(t, r, n, s) {
    super(s || `can't resolve reference ${n} from id ${r}`), this.missingRef = (0, oo.resolveUrl)(t, r, n), this.missingSchema = (0, oo.normalizeId)((0, oo.getFullPath)(t, this.missingRef));
  }
};
xr.default = Dp;
var Me = {};
Object.defineProperty(Me, "__esModule", { value: !0 });
Me.resolveSchema = Me.getCompilingSchema = Me.resolveRef = Me.compileSchema = Me.SchemaEnv = void 0;
const Ye = Q, Mp = Mn, or = Ge, et = Pe, _c = C, Lp = st;
let Ms = class {
  constructor(t) {
    var r;
    this.refs = {}, this.dynamicAnchors = {};
    let n;
    typeof t.schema == "object" && (n = t.schema), this.schema = t.schema, this.schemaId = t.schemaId, this.root = t.root || this, this.baseId = (r = t.baseId) !== null && r !== void 0 ? r : (0, et.normalizeId)(n == null ? void 0 : n[t.schemaId || "$id"]), this.schemaPath = t.schemaPath, this.localRefs = t.localRefs, this.meta = t.meta, this.$async = n == null ? void 0 : n.$async, this.refs = {};
  }
};
Me.SchemaEnv = Ms;
function da(e) {
  const t = Ou.call(this, e);
  if (t)
    return t;
  const r = (0, et.getFullPath)(this.opts.uriResolver, e.root.baseId), { es5: n, lines: s } = this.opts.code, { ownProperties: o } = this.opts, a = new Ye.CodeGen(this.scope, { es5: n, lines: s, ownProperties: o });
  let l;
  e.$async && (l = a.scopeValue("Error", {
    ref: Mp.default,
    code: (0, Ye._)`require("ajv/dist/runtime/validation_error").default`
  }));
  const c = a.scopeName("validate");
  e.validateName = c;
  const d = {
    gen: a,
    allErrors: this.opts.allErrors,
    data: or.default.data,
    parentData: or.default.parentData,
    parentDataProperty: or.default.parentDataProperty,
    dataNames: [or.default.data],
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
    this._compilations.add(e), (0, Lp.validateFunctionCode)(d), a.optimize(this.opts.code.optimize);
    const h = a.toString();
    u = `${a.scopeRefs(or.default.scope)}return ${h}`, this.opts.code.process && (u = this.opts.code.process(u, e));
    const g = new Function(`${or.default.self}`, `${or.default.scope}`, u)(this, this.scope.get());
    if (this.scope.value(c, { ref: g }), g.errors = null, g.schema = e.schema, g.schemaEnv = e, e.$async && (g.$async = !0), this.opts.code.source === !0 && (g.source = { validateName: c, validateCode: h, scopeValues: a._values }), this.opts.unevaluated) {
      const { props: w, items: _ } = d;
      g.evaluated = {
        props: w instanceof Ye.Name ? void 0 : w,
        items: _ instanceof Ye.Name ? void 0 : _,
        dynamicProps: w instanceof Ye.Name,
        dynamicItems: _ instanceof Ye.Name
      }, g.source && (g.source.evaluated = (0, Ye.stringify)(g.evaluated));
    }
    return e.validate = g, e;
  } catch (h) {
    throw delete e.validate, delete e.validateName, u && this.logger.error("Error compiling schema, function code:", u), h;
  } finally {
    this._compilations.delete(e);
  }
}
Me.compileSchema = da;
function Vp(e, t, r) {
  var n;
  r = (0, et.resolveUrl)(this.opts.uriResolver, t, r);
  const s = e.refs[r];
  if (s)
    return s;
  let o = Up.call(this, e, r);
  if (o === void 0) {
    const a = (n = e.localRefs) === null || n === void 0 ? void 0 : n[r], { schemaId: l } = this.opts;
    a && (o = new Ms({ schema: a, schemaId: l, root: e, baseId: t }));
  }
  if (o !== void 0)
    return e.refs[r] = Fp.call(this, o);
}
Me.resolveRef = Vp;
function Fp(e) {
  return (0, et.inlineRef)(e.schema, this.opts.inlineRefs) ? e.schema : e.validate ? e : da.call(this, e);
}
function Ou(e) {
  for (const t of this._compilations)
    if (zp(t, e))
      return t;
}
Me.getCompilingSchema = Ou;
function zp(e, t) {
  return e.schema === t.schema && e.root === t.root && e.baseId === t.baseId;
}
function Up(e, t) {
  let r;
  for (; typeof (r = this.refs[t]) == "string"; )
    t = r;
  return r || this.schemas[t] || Ls.call(this, e, t);
}
function Ls(e, t) {
  const r = this.opts.uriResolver.parse(t), n = (0, et._getFullPath)(this.opts.uriResolver, r);
  let s = (0, et.getFullPath)(this.opts.uriResolver, e.baseId, void 0);
  if (Object.keys(e.schema).length > 0 && n === s)
    return ao.call(this, r, e);
  const o = (0, et.normalizeId)(n), a = this.refs[o] || this.schemas[o];
  if (typeof a == "string") {
    const l = Ls.call(this, e, a);
    return typeof (l == null ? void 0 : l.schema) != "object" ? void 0 : ao.call(this, r, l);
  }
  if (typeof (a == null ? void 0 : a.schema) == "object") {
    if (a.validate || da.call(this, a), o === (0, et.normalizeId)(t)) {
      const { schema: l } = a, { schemaId: c } = this.opts, d = l[c];
      return d && (s = (0, et.resolveUrl)(this.opts.uriResolver, s, d)), new Ms({ schema: l, schemaId: c, root: e, baseId: s });
    }
    return ao.call(this, r, a);
  }
}
Me.resolveSchema = Ls;
const qp = /* @__PURE__ */ new Set([
  "properties",
  "patternProperties",
  "enum",
  "dependencies",
  "definitions"
]);
function ao(e, { baseId: t, schema: r, root: n }) {
  var s;
  if (((s = e.fragment) === null || s === void 0 ? void 0 : s[0]) !== "/")
    return;
  for (const l of e.fragment.slice(1).split("/")) {
    if (typeof r == "boolean")
      return;
    const c = r[(0, _c.unescapeFragment)(l)];
    if (c === void 0)
      return;
    r = c;
    const d = typeof r == "object" && r[this.opts.schemaId];
    !qp.has(l) && d && (t = (0, et.resolveUrl)(this.opts.uriResolver, t, d));
  }
  let o;
  if (typeof r != "boolean" && r.$ref && !(0, _c.schemaHasRulesButRef)(r, this.RULES)) {
    const l = (0, et.resolveUrl)(this.opts.uriResolver, t, r.$ref);
    o = Ls.call(this, n, l);
  }
  const { schemaId: a } = this.opts;
  if (o = o || new Ms({ schema: r, schemaId: a, root: n, baseId: t }), o.schema !== o.root.schema)
    return o;
}
const Kp = "https://raw.githubusercontent.com/ajv-validator/ajv/master/lib/refs/data.json#", Gp = "Meta-schema for $data reference (JSON AnySchema extension proposal)", Hp = "object", Wp = [
  "$data"
], Bp = {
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
}, Xp = !1, Jp = {
  $id: Kp,
  description: Gp,
  type: Hp,
  required: Wp,
  properties: Bp,
  additionalProperties: Xp
};
var fa = {}, Vs = { exports: {} };
const Yp = RegExp.prototype.test.bind(/^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/iu), Iu = RegExp.prototype.test.bind(/^(?:(?:25[0-5]|2[0-4]\d|1\d{2}|[1-9]\d|\d)\.){3}(?:25[0-5]|2[0-4]\d|1\d{2}|[1-9]\d|\d)$/u), ha = RegExp.prototype.test.bind(/^[\da-f]{2}$/iu), ju = RegExp.prototype.test.bind(/^[\da-z\-._~]$/iu), Zp = RegExp.prototype.test.bind(/^[\da-z\-._~!$&'()*+,;=:@/]$/iu);
function Au(e) {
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
const Qp = RegExp.prototype.test.bind(/[^!"$&'()*+,\-.;=_`a-z{}~]/u);
function vc(e) {
  return e.length = 0, !0;
}
function xp(e, t, r) {
  if (e.length) {
    const n = Au(e);
    if (n !== "")
      t.push(n);
    else
      return r.error = !0, !1;
    e.length = 0;
  }
  return !0;
}
function em(e) {
  let t = 0;
  const r = { error: !1, address: "", zone: "" }, n = [], s = [];
  let o = !1, a = !1, l = xp;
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
        l = vc;
      } else {
        s.push(d);
        continue;
      }
  }
  return s.length && (l === vc ? r.zone = s.join("") : a ? n.push(s.join("")) : n.push(Au(s))), r.address = n.join(""), r;
}
function ku(e) {
  if (tm(e, ":") < 2)
    return { host: e, isIPV6: !1 };
  const t = em(e);
  if (t.error)
    return { host: e, isIPV6: !1 };
  {
    let r = t.address, n = t.address;
    return t.zone && (r += "%" + t.zone, n += "%25" + t.zone), { host: r, isIPV6: !0, escapedHost: n };
  }
}
function tm(e, t) {
  let r = 0;
  for (let n = 0; n < e.length; n++)
    e[n] === t && r++;
  return r;
}
function rm(e) {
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
const nm = { "@": "%40", "/": "%2F", "?": "%3F", "#": "%23", ":": "%3A" }, sm = /[@/?#:]/g, om = /[@/?#]/g;
function Cu(e, t) {
  const r = t ? om : sm;
  return r.lastIndex = 0, e.replace(r, (n) => nm[n]);
}
function am(e, t = !1) {
  if (e.indexOf("%") === -1)
    return e;
  let r = "";
  for (let n = 0; n < e.length; n++) {
    if (e[n] === "%" && n + 2 < e.length) {
      const s = e.slice(n + 1, n + 3);
      if (ha(s)) {
        const o = s.toUpperCase(), a = String.fromCharCode(parseInt(o, 16));
        t && ju(a) ? r += a : r += "%" + o, n += 2;
        continue;
      }
    }
    r += e[n];
  }
  return r;
}
function im(e) {
  let t = "";
  for (let r = 0; r < e.length; r++) {
    if (e[r] === "%" && r + 2 < e.length) {
      const n = e.slice(r + 1, r + 3);
      if (ha(n)) {
        const s = n.toUpperCase(), o = String.fromCharCode(parseInt(s, 16));
        o !== "." && ju(o) ? t += o : t += "%" + s, r += 2;
        continue;
      }
    }
    Zp(e[r]) ? t += e[r] : t += escape(e[r]);
  }
  return t;
}
function cm(e) {
  let t = "";
  for (let r = 0; r < e.length; r++) {
    if (e[r] === "%" && r + 2 < e.length) {
      const n = e.slice(r + 1, r + 3);
      if (ha(n)) {
        t += "%" + n.toUpperCase(), r += 2;
        continue;
      }
    }
    t += escape(e[r]);
  }
  return t;
}
function lm(e) {
  const t = [];
  if (e.userinfo !== void 0 && (t.push(e.userinfo), t.push("@")), e.host !== void 0) {
    let r = unescape(e.host);
    if (!Iu(r)) {
      const n = ku(r);
      n.isIPV6 === !0 ? r = `[${n.escapedHost}]` : r = Cu(r, !1);
    }
    t.push(r);
  }
  return (typeof e.port == "number" || typeof e.port == "string") && (t.push(":"), t.push(String(e.port))), t.length ? t.join("") : void 0;
}
var Du = {
  nonSimpleDomain: Qp,
  recomposeAuthority: lm,
  reescapeHostDelimiters: Cu,
  normalizePercentEncoding: am,
  normalizePathEncoding: im,
  escapePreservingEscapes: cm,
  removeDotSegments: rm,
  isIPv4: Iu,
  isUUID: Yp,
  normalizeIPv6: ku
};
const { isUUID: um } = Du, dm = /([\da-z][\d\-a-z]{0,31}):((?:[\w!$'()*+,\-.:;=@]|%[\da-f]{2})+)/iu;
function Mu(e) {
  return e.secure === !0 ? !0 : e.secure === !1 ? !1 : e.scheme ? e.scheme.length === 3 && (e.scheme[0] === "w" || e.scheme[0] === "W") && (e.scheme[1] === "s" || e.scheme[1] === "S") && (e.scheme[2] === "s" || e.scheme[2] === "S") : !1;
}
function Lu(e) {
  return e.host || (e.error = e.error || "HTTP URIs must have a host."), e;
}
function Vu(e) {
  const t = String(e.scheme).toLowerCase() === "https";
  return (e.port === (t ? 443 : 80) || e.port === "") && (e.port = void 0), e.path || (e.path = "/"), e;
}
function fm(e) {
  return e.secure = Mu(e), e.resourceName = (e.path || "/") + (e.query ? "?" + e.query : ""), e.path = void 0, e.query = void 0, e;
}
function hm(e) {
  if ((e.port === (Mu(e) ? 443 : 80) || e.port === "") && (e.port = void 0), typeof e.secure == "boolean" && (e.scheme = e.secure ? "wss" : "ws", e.secure = void 0), e.resourceName) {
    const [t, r] = e.resourceName.split("?");
    e.path = t && t !== "/" ? t : void 0, e.query = r, e.resourceName = void 0;
  }
  return e.fragment = void 0, e;
}
function pm(e, t) {
  if (!e.path)
    return e.error = "URN can not be parsed", e;
  const r = e.path.match(dm);
  if (r) {
    const n = t.scheme || e.scheme || "urn";
    e.nid = r[1].toLowerCase(), e.nss = r[2];
    const s = `${n}:${t.nid || e.nid}`, o = pa(s);
    e.path = void 0, o && (e = o.parse(e, t));
  } else
    e.error = e.error || "URN can not be parsed.";
  return e;
}
function mm(e, t) {
  if (e.nid === void 0)
    throw new Error("URN without nid cannot be serialized");
  const r = t.scheme || e.scheme || "urn", n = e.nid.toLowerCase(), s = `${r}:${t.nid || n}`, o = pa(s);
  o && (e = o.serialize(e, t));
  const a = e, l = e.nss;
  return a.path = `${n || t.nid}:${l}`, t.skipEscape = !0, a;
}
function $m(e, t) {
  const r = e;
  return r.uuid = r.nss, r.nss = void 0, !t.tolerant && (!r.uuid || !um(r.uuid)) && (r.error = r.error || "UUID is not valid."), r;
}
function ym(e) {
  const t = e;
  return t.nss = (e.uuid || "").toLowerCase(), t;
}
const Fu = (
  /** @type {SchemeHandler} */
  {
    scheme: "http",
    domainHost: !0,
    parse: Lu,
    serialize: Vu
  }
), gm = (
  /** @type {SchemeHandler} */
  {
    scheme: "https",
    domainHost: Fu.domainHost,
    parse: Lu,
    serialize: Vu
  }
), us = (
  /** @type {SchemeHandler} */
  {
    scheme: "ws",
    domainHost: !0,
    parse: fm,
    serialize: hm
  }
), _m = (
  /** @type {SchemeHandler} */
  {
    scheme: "wss",
    domainHost: us.domainHost,
    parse: us.parse,
    serialize: us.serialize
  }
), vm = (
  /** @type {SchemeHandler} */
  {
    scheme: "urn",
    parse: pm,
    serialize: mm,
    skipNormalize: !0
  }
), wm = (
  /** @type {SchemeHandler} */
  {
    scheme: "urn:uuid",
    parse: $m,
    serialize: ym,
    skipNormalize: !0
  }
), ws = (
  /** @type {Record<SchemeName, SchemeHandler>} */
  {
    http: Fu,
    https: gm,
    ws: us,
    wss: _m,
    urn: vm,
    "urn:uuid": wm
  }
);
Object.setPrototypeOf(ws, null);
function pa(e) {
  return e && (ws[
    /** @type {SchemeName} */
    e
  ] || ws[
    /** @type {SchemeName} */
    e.toLowerCase()
  ]) || void 0;
}
var Em = {
  SCHEMES: ws,
  getSchemeHandler: pa
};
const { normalizeIPv6: bm, removeDotSegments: $n, recomposeAuthority: Sm, normalizePercentEncoding: Pm, normalizePathEncoding: Nm, escapePreservingEscapes: Tm, reescapeHostDelimiters: Rm, isIPv4: Om, nonSimpleDomain: Im } = Du, { SCHEMES: jm, getSchemeHandler: zu } = Em;
function Am(e, t) {
  return typeof e == "string" ? e = /** @type {T} */
  Lm(e, t) : typeof e == "object" && (e = /** @type {T} */
  Br(Er(e, t), t)), e;
}
function km(e, t, r) {
  const n = r ? Object.assign({ scheme: "null" }, r) : { scheme: "null" }, s = Uu(Br(e, n), Br(t, n), n, !0);
  return n.skipEscape = !0, Er(s, n);
}
function Uu(e, t, r, n) {
  const s = {};
  return n || (e = Br(Er(e, r), r), t = Br(Er(t, r), r)), r = r || {}, !r.tolerant && t.scheme ? (s.scheme = t.scheme, s.userinfo = t.userinfo, s.host = t.host, s.port = t.port, s.path = $n(t.path || ""), s.query = t.query) : (t.userinfo !== void 0 || t.host !== void 0 || t.port !== void 0 ? (s.userinfo = t.userinfo, s.host = t.host, s.port = t.port, s.path = $n(t.path || ""), s.query = t.query) : (t.path ? (t.path[0] === "/" ? s.path = $n(t.path) : ((e.userinfo !== void 0 || e.host !== void 0 || e.port !== void 0) && !e.path ? s.path = "/" + t.path : e.path ? s.path = e.path.slice(0, e.path.lastIndexOf("/") + 1) + t.path : s.path = t.path, s.path = $n(s.path)), s.query = t.query) : (s.path = e.path, t.query !== void 0 ? s.query = t.query : s.query = e.query), s.userinfo = e.userinfo, s.host = e.host, s.port = e.port), s.scheme = e.scheme), s.fragment = t.fragment, s;
}
function Cm(e, t, r) {
  const n = wc(e, r), s = wc(t, r);
  return n !== void 0 && s !== void 0 && n.toLowerCase() === s.toLowerCase();
}
function Er(e, t) {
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
  }, n = Object.assign({}, t), s = [], o = zu(n.scheme || r.scheme);
  o && o.serialize && o.serialize(r, n), r.path !== void 0 && (n.skipEscape ? r.path = Pm(r.path) : (r.path = Tm(r.path), r.scheme !== void 0 && (r.path = r.path.split("%3A").join(":")))), n.reference !== "suffix" && r.scheme && s.push(r.scheme, ":");
  const a = Sm(r);
  if (a !== void 0 && (n.reference !== "suffix" && s.push("//"), s.push(a), r.path && r.path[0] !== "/" && s.push("/")), r.path !== void 0) {
    let l = r.path;
    !n.absolutePath && (!o || !o.absolutePath) && (l = $n(l)), a === void 0 && l[0] === "/" && l[1] === "/" && (l = "/%2F" + l.slice(2)), s.push(l);
  }
  return r.query !== void 0 && s.push("?", r.query), r.fragment !== void 0 && s.push("#", r.fragment), s.join("");
}
const Dm = /^(?:([^#/:?]+):)?(?:\/\/((?:([^#/?@]*)@)?(\[[^#/?\]]+\]|[^#/:?]*)(?::(\d*))?))?([^#?]*)(?:\?([^#]*))?(?:#((?:.|[\n\r])*))?/u;
function Mm(e, t) {
  if (t[2] !== void 0 && e.path && e.path[0] !== "/")
    return 'URI path must start with "/" when authority is present.';
  if (typeof e.port == "number" && (e.port < 0 || e.port > 65535))
    return "URI port is malformed.";
}
function qu(e, t) {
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
  const a = e.match(Dm);
  if (a) {
    n.scheme = a[1], n.userinfo = a[3], n.host = a[4], n.port = parseInt(a[5], 10), n.path = a[6] || "", n.query = a[7], n.fragment = a[8], isNaN(n.port) && (n.port = a[5]);
    const l = Mm(n, a);
    if (l !== void 0 && (n.error = n.error || l, s = !0), n.host)
      if (Om(n.host) === !1) {
        const u = bm(n.host);
        n.host = u.host.toLowerCase(), o = u.isIPV6;
      } else
        o = !0;
    n.scheme === void 0 && n.userinfo === void 0 && n.host === void 0 && n.port === void 0 && n.query === void 0 && !n.path ? n.reference = "same-document" : n.scheme === void 0 ? n.reference = "relative" : n.fragment === void 0 ? n.reference = "absolute" : n.reference = "uri", r.reference && r.reference !== "suffix" && r.reference !== n.reference && (n.error = n.error || "URI is not a " + r.reference + " reference.");
    const c = zu(r.scheme || n.scheme);
    if (!r.unicodeSupport && (!c || !c.unicodeSupport) && n.host && (r.domainHost || c && c.domainHost) && o === !1 && Im(n.host))
      try {
        n.host = URL.domainToASCII(n.host.toLowerCase());
      } catch (d) {
        n.error = n.error || "Host's domain name can not be converted to ASCII: " + d;
      }
    if ((!c || c && !c.skipNormalize) && (e.indexOf("%") !== -1 && (n.scheme !== void 0 && (n.scheme = unescape(n.scheme)), n.host !== void 0 && (n.host = Rm(unescape(n.host), o))), n.path && (n.path = Nm(n.path)), n.fragment))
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
function Br(e, t) {
  return qu(e, t).parsed;
}
function Lm(e, t) {
  return Ku(e, t).normalized;
}
function Ku(e, t) {
  const { parsed: r, malformedAuthorityOrPort: n } = qu(e, t);
  return {
    normalized: n ? e : Er(r, t),
    malformedAuthorityOrPort: n
  };
}
function wc(e, t) {
  if (typeof e == "string") {
    const { normalized: r, malformedAuthorityOrPort: n } = Ku(e, t);
    return n ? void 0 : r;
  }
  if (typeof e == "object")
    return Er(e, t);
}
const ma = {
  SCHEMES: jm,
  normalize: Am,
  resolve: km,
  resolveComponent: Uu,
  equal: Cm,
  serialize: Er,
  parse: Br
};
Vs.exports = ma;
Vs.exports.default = ma;
Vs.exports.fastUri = ma;
var Gu = Vs.exports;
Object.defineProperty(fa, "__esModule", { value: !0 });
const Hu = Gu;
Hu.code = 'require("ajv/dist/runtime/uri").default';
fa.default = Hu;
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
  const n = Mn, s = xr, o = wr, a = Me, l = Q, c = Pe, d = _e, u = C, h = Jp, E = fa, g = (P, m) => new RegExp(P, m);
  g.code = "new RegExp";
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
  ]), y = {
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
  function N(P) {
    var m, S, $, i, f, b, O, I, V, L, se, qe, Ht, Wt, Bt, Xt, Jt, Yt, Zt, Qt, xt, er, tr, rr, nr;
    const Xe = P.strict, sr = (m = P.code) === null || m === void 0 ? void 0 : m.optimize, cn = sr === !0 || sr === void 0 ? 1 : sr || 0, ln = ($ = (S = P.code) === null || S === void 0 ? void 0 : S.regExp) !== null && $ !== void 0 ? $ : g, xs = (i = P.uriResolver) !== null && i !== void 0 ? i : E.default;
    return {
      strictSchema: (b = (f = P.strictSchema) !== null && f !== void 0 ? f : Xe) !== null && b !== void 0 ? b : !0,
      strictNumbers: (I = (O = P.strictNumbers) !== null && O !== void 0 ? O : Xe) !== null && I !== void 0 ? I : !0,
      strictTypes: (L = (V = P.strictTypes) !== null && V !== void 0 ? V : Xe) !== null && L !== void 0 ? L : "log",
      strictTuples: (qe = (se = P.strictTuples) !== null && se !== void 0 ? se : Xe) !== null && qe !== void 0 ? qe : "log",
      strictRequired: (Wt = (Ht = P.strictRequired) !== null && Ht !== void 0 ? Ht : Xe) !== null && Wt !== void 0 ? Wt : !1,
      code: P.code ? { ...P.code, optimize: cn, regExp: ln } : { optimize: cn, regExp: ln },
      loopRequired: (Bt = P.loopRequired) !== null && Bt !== void 0 ? Bt : v,
      loopEnum: (Xt = P.loopEnum) !== null && Xt !== void 0 ? Xt : v,
      meta: (Jt = P.meta) !== null && Jt !== void 0 ? Jt : !0,
      messages: (Yt = P.messages) !== null && Yt !== void 0 ? Yt : !0,
      inlineRefs: (Zt = P.inlineRefs) !== null && Zt !== void 0 ? Zt : !0,
      schemaId: (Qt = P.schemaId) !== null && Qt !== void 0 ? Qt : "$id",
      addUsedSchema: (xt = P.addUsedSchema) !== null && xt !== void 0 ? xt : !0,
      validateSchema: (er = P.validateSchema) !== null && er !== void 0 ? er : !0,
      validateFormats: (tr = P.validateFormats) !== null && tr !== void 0 ? tr : !0,
      unicodeRegExp: (rr = P.unicodeRegExp) !== null && rr !== void 0 ? rr : !0,
      int32range: (nr = P.int32range) !== null && nr !== void 0 ? nr : !0,
      uriResolver: xs
    };
  }
  class T {
    constructor(m = {}) {
      this.schemas = {}, this.refs = {}, this.formats = /* @__PURE__ */ Object.create(null), this._compilations = /* @__PURE__ */ new Set(), this._loading = {}, this._cache = /* @__PURE__ */ new Map(), m = this.opts = { ...m, ...N(m) };
      const { es5: S, lines: $ } = this.opts.code;
      this.scope = new l.ValueScope({ scope: {}, prefixes: _, es5: S, lines: $ }), this.logger = G(m.logger);
      const i = m.validateFormats;
      m.validateFormats = !1, this.RULES = (0, o.getRules)(), R.call(this, y, m, "NOT SUPPORTED"), R.call(this, p, m, "DEPRECATED", "warn"), this._metaOpts = ge.call(this), m.formats && fe.call(this), this._addVocabularies(), this._addDefaultMetaSchema(), m.keywords && pe.call(this, m.keywords), typeof m.meta == "object" && this.addMetaSchema(m.meta), X.call(this), m.validateFormats = i;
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
      async function i(L, se) {
        await f.call(this, L.$schema);
        const qe = this._addSchema(L, se);
        return qe.validate || b.call(this, qe);
      }
      async function f(L) {
        L && !this.getSchema(L) && await i.call(this, { $ref: L }, !0);
      }
      async function b(L) {
        try {
          return this._compileSchemaEnv(L);
        } catch (se) {
          if (!(se instanceof s.default))
            throw se;
          return O.call(this, se), await I.call(this, se.missingSchema), b.call(this, L);
        }
      }
      function O({ missingSchema: L, missingRef: se }) {
        if (this.refs[L])
          throw new Error(`AnySchema ${L} is loaded but ${se} cannot be resolved`);
      }
      async function I(L) {
        const se = await V.call(this, L);
        this.refs[L] || await f.call(this, se.$schema), this.refs[L] || this.addSchema(se, L, S);
      }
      async function V(L) {
        const se = this._loading[L];
        if (se)
          return se;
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
      for (; typeof (S = K.call(this, m)) == "string"; )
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
          const S = K.call(this, m);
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
        return (0, u.eachItem)($, (f) => le.call(this, f)), this;
      A.call(this, S);
      const i = {
        ...S,
        type: (0, d.getJSONTypes)(S.type),
        schemaType: (0, d.getJSONTypes)(S.schemaType)
      };
      return (0, u.eachItem)($, i.type.length === 0 ? (f) => le.call(this, f, i) : (f) => i.type.forEach((b) => le.call(this, f, i, b))), this;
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
          const { $data: V } = I.definition, L = b[O];
          V && L && (b[O] = M(L));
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
      const V = c.getSchemaRefs.call(this, m, $);
      return I = new a.SchemaEnv({ schema: m, schemaId: O, meta: S, baseId: $, localRefs: V }), this._cache.set(I.schema, I), f && !$.startsWith("#") && ($ && this._checkUnique($), this.refs[$] = I), i && this.validateSchema(m, !0), I;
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
  function R(P, m, S, $ = "error") {
    for (const i in P) {
      const f = i;
      f in m && this.logger[$](`${S}: option ${i}. ${P[f]}`);
    }
  }
  function K(P) {
    return P = (0, c.normalizeId)(P), this.schemas[P] || this.refs[P];
  }
  function X() {
    const P = this.opts.schemas;
    if (P)
      if (Array.isArray(P))
        this.addSchema(P);
      else
        for (const m in P)
          this.addSchema(P[m], m);
  }
  function fe() {
    for (const P in this.opts.formats) {
      const m = this.opts.formats[P];
      m && this.addFormat(P, m);
    }
  }
  function pe(P) {
    if (Array.isArray(P)) {
      this.addVocabulary(P);
      return;
    }
    this.logger.warn("keywords option as map is deprecated, pass array");
    for (const m in P) {
      const S = P[m];
      S.keyword || (S.keyword = m), this.addKeyword(S);
    }
  }
  function ge() {
    const P = { ...this.opts };
    for (const m of w)
      delete P[m];
    return P;
  }
  const F = { log() {
  }, warn() {
  }, error() {
  } };
  function G(P) {
    if (P === !1)
      return F;
    if (P === void 0)
      return console;
    if (P.log && P.warn && P.error)
      return P;
    throw new Error("logger must implement log, warn and error methods");
  }
  const oe = /^[a-z_$][a-z0-9_$:-]*$/i;
  function H(P, m) {
    const { RULES: S } = this;
    if ((0, u.eachItem)(P, ($) => {
      if (S.keywords[$])
        throw new Error(`Keyword ${$} is already defined`);
      if (!oe.test($))
        throw new Error(`Keyword ${$} has invalid name`);
    }), !!m && m.$data && !("code" in m || "validate" in m))
      throw new Error('$data keyword must have "code" or "validate" function');
  }
  function le(P, m, S) {
    var $;
    const i = m == null ? void 0 : m.post;
    if (S && i)
      throw new Error('keyword with "post" flag cannot have "type"');
    const { RULES: f } = this;
    let b = i ? f.post : f.rules.find(({ type: I }) => I === S);
    if (b || (b = { type: S, rules: [] }, f.rules.push(b)), f.keywords[P] = !0, !m)
      return;
    const O = {
      keyword: P,
      definition: {
        ...m,
        type: (0, d.getJSONTypes)(m.type),
        schemaType: (0, d.getJSONTypes)(m.schemaType)
      }
    };
    m.before ? k.call(this, b, O, m.before) : b.rules.push(O), f.all[P] = O, ($ = m.implements) === null || $ === void 0 || $.forEach((I) => this.addKeyword(I));
  }
  function k(P, m, S) {
    const $ = P.rules.findIndex((i) => i.keyword === S);
    $ >= 0 ? P.rules.splice($, 0, m) : (P.rules.push(m), this.logger.warn(`rule ${S} is not defined`));
  }
  function A(P) {
    let { metaSchema: m } = P;
    m !== void 0 && (P.$data && this.opts.$data && (m = M(m)), P.validateSchema = this.compile(m, !0));
  }
  const z = {
    $ref: "https://raw.githubusercontent.com/ajv-validator/ajv/master/lib/refs/data.json#"
  };
  function M(P) {
    return { anyOf: [P, z] };
  }
})(Ql);
var $a = {}, ya = {}, ga = {};
Object.defineProperty(ga, "__esModule", { value: !0 });
const Vm = {
  keyword: "id",
  code() {
    throw new Error('NOT SUPPORTED: keyword "id", use "$id" for schema ID');
  }
};
ga.default = Vm;
var Tt = {};
Object.defineProperty(Tt, "__esModule", { value: !0 });
Tt.callRef = Tt.getValidate = void 0;
const Fm = xr, Ec = re, Fe = Q, Tr = Ge, bc = Me, Hn = C, zm = {
  keyword: "$ref",
  schemaType: "string",
  code(e) {
    const { gen: t, schema: r, it: n } = e, { baseId: s, schemaEnv: o, validateName: a, opts: l, self: c } = n, { root: d } = o;
    if ((r === "#" || r === "#/") && s === d.baseId)
      return h();
    const u = bc.resolveRef.call(c, d, s, r);
    if (u === void 0)
      throw new Fm.default(n.opts.uriResolver, s, r);
    if (u instanceof bc.SchemaEnv)
      return E(u);
    return g(u);
    function h() {
      if (o === d)
        return ds(e, a, o, o.$async);
      const w = t.scopeValue("root", { ref: d });
      return ds(e, (0, Fe._)`${w}.validate`, d, d.$async);
    }
    function E(w) {
      const _ = Wu(e, w);
      ds(e, _, w, w.$async);
    }
    function g(w) {
      const _ = t.scopeValue("schema", l.code.source === !0 ? { ref: w, code: (0, Fe.stringify)(w) } : { ref: w }), y = t.name("valid"), p = e.subschema({
        schema: w,
        dataTypes: [],
        schemaPath: Fe.nil,
        topSchemaRef: _,
        errSchemaPath: r
      }, y);
      e.mergeEvaluated(p), e.ok(y);
    }
  }
};
function Wu(e, t) {
  const { gen: r } = e;
  return t.validate ? r.scopeValue("validate", { ref: t.validate }) : (0, Fe._)`${r.scopeValue("wrapper", { ref: t })}.validate`;
}
Tt.getValidate = Wu;
function ds(e, t, r, n) {
  const { gen: s, it: o } = e, { allErrors: a, schemaEnv: l, opts: c } = o, d = c.passContext ? Tr.default.this : Fe.nil;
  n ? u() : h();
  function u() {
    if (!l.$async)
      throw new Error("async schema referenced by sync schema");
    const w = s.let("valid");
    s.try(() => {
      s.code((0, Fe._)`await ${(0, Ec.callValidateCode)(e, t, d)}`), g(t), a || s.assign(w, !0);
    }, (_) => {
      s.if((0, Fe._)`!(${_} instanceof ${o.ValidationError})`, () => s.throw(_)), E(_), a || s.assign(w, !1);
    }), e.ok(w);
  }
  function h() {
    e.result((0, Ec.callValidateCode)(e, t, d), () => g(t), () => E(t));
  }
  function E(w) {
    const _ = (0, Fe._)`${w}.errors`;
    s.assign(Tr.default.vErrors, (0, Fe._)`${Tr.default.vErrors} === null ? ${_} : ${Tr.default.vErrors}.concat(${_})`), s.assign(Tr.default.errors, (0, Fe._)`${Tr.default.vErrors}.length`);
  }
  function g(w) {
    var _;
    if (!o.opts.unevaluated)
      return;
    const y = (_ = r == null ? void 0 : r.validate) === null || _ === void 0 ? void 0 : _.evaluated;
    if (o.props !== !0)
      if (y && !y.dynamicProps)
        y.props !== void 0 && (o.props = Hn.mergeEvaluated.props(s, y.props, o.props));
      else {
        const p = s.var("props", (0, Fe._)`${w}.evaluated.props`);
        o.props = Hn.mergeEvaluated.props(s, p, o.props, Fe.Name);
      }
    if (o.items !== !0)
      if (y && !y.dynamicItems)
        y.items !== void 0 && (o.items = Hn.mergeEvaluated.items(s, y.items, o.items));
      else {
        const p = s.var("items", (0, Fe._)`${w}.evaluated.items`);
        o.items = Hn.mergeEvaluated.items(s, p, o.items, Fe.Name);
      }
  }
}
Tt.callRef = ds;
Tt.default = zm;
Object.defineProperty(ya, "__esModule", { value: !0 });
const Um = ga, qm = Tt, Km = [
  "$schema",
  "$id",
  "$defs",
  "$vocabulary",
  { keyword: "$comment" },
  "definitions",
  Um.default,
  qm.default
];
ya.default = Km;
var _a = {}, va = {};
Object.defineProperty(va, "__esModule", { value: !0 });
const Es = Q, At = Es.operators, bs = {
  maximum: { okStr: "<=", ok: At.LTE, fail: At.GT },
  minimum: { okStr: ">=", ok: At.GTE, fail: At.LT },
  exclusiveMaximum: { okStr: "<", ok: At.LT, fail: At.GTE },
  exclusiveMinimum: { okStr: ">", ok: At.GT, fail: At.LTE }
}, Gm = {
  message: ({ keyword: e, schemaCode: t }) => (0, Es.str)`must be ${bs[e].okStr} ${t}`,
  params: ({ keyword: e, schemaCode: t }) => (0, Es._)`{comparison: ${bs[e].okStr}, limit: ${t}}`
}, Hm = {
  keyword: Object.keys(bs),
  type: "number",
  schemaType: "number",
  $data: !0,
  error: Gm,
  code(e) {
    const { keyword: t, data: r, schemaCode: n } = e;
    e.fail$data((0, Es._)`${r} ${bs[t].fail} ${n} || isNaN(${r})`);
  }
};
va.default = Hm;
var wa = {};
Object.defineProperty(wa, "__esModule", { value: !0 });
const vn = Q, Wm = {
  message: ({ schemaCode: e }) => (0, vn.str)`must be multiple of ${e}`,
  params: ({ schemaCode: e }) => (0, vn._)`{multipleOf: ${e}}`
}, Bm = {
  keyword: "multipleOf",
  type: "number",
  schemaType: "number",
  $data: !0,
  error: Wm,
  code(e) {
    const { gen: t, data: r, schemaCode: n, it: s } = e, o = s.opts.multipleOfPrecision, a = t.let("res"), l = o ? (0, vn._)`Math.abs(Math.round(${a}) - ${a}) > 1e-${o}` : (0, vn._)`${a} !== parseInt(${a})`;
    e.fail$data((0, vn._)`(${n} === 0 || (${a} = ${r}/${n}, ${l}))`);
  }
};
wa.default = Bm;
var Ea = {}, ba = {};
Object.defineProperty(ba, "__esModule", { value: !0 });
function Bu(e) {
  const t = e.length;
  let r = 0, n = 0, s;
  for (; n < t; )
    r++, s = e.charCodeAt(n++), s >= 55296 && s <= 56319 && n < t && (s = e.charCodeAt(n), (s & 64512) === 56320 && n++);
  return r;
}
ba.default = Bu;
Bu.code = 'require("ajv/dist/runtime/ucs2length").default';
Object.defineProperty(Ea, "__esModule", { value: !0 });
const cr = Q, Xm = C, Jm = ba, Ym = {
  message({ keyword: e, schemaCode: t }) {
    const r = e === "maxLength" ? "more" : "fewer";
    return (0, cr.str)`must NOT have ${r} than ${t} characters`;
  },
  params: ({ schemaCode: e }) => (0, cr._)`{limit: ${e}}`
}, Zm = {
  keyword: ["maxLength", "minLength"],
  type: "string",
  schemaType: "number",
  $data: !0,
  error: Ym,
  code(e) {
    const { keyword: t, data: r, schemaCode: n, it: s } = e, o = t === "maxLength" ? cr.operators.GT : cr.operators.LT, a = s.opts.unicode === !1 ? (0, cr._)`${r}.length` : (0, cr._)`${(0, Xm.useFunc)(e.gen, Jm.default)}(${r})`;
    e.fail$data((0, cr._)`${a} ${o} ${n}`);
  }
};
Ea.default = Zm;
var Sa = {};
Object.defineProperty(Sa, "__esModule", { value: !0 });
const Qm = re, xm = C, Dr = Q, e$ = {
  message: ({ schemaCode: e }) => (0, Dr.str)`must match pattern "${e}"`,
  params: ({ schemaCode: e }) => (0, Dr._)`{pattern: ${e}}`
}, t$ = {
  keyword: "pattern",
  type: "string",
  schemaType: "string",
  $data: !0,
  error: e$,
  code(e) {
    const { gen: t, data: r, $data: n, schema: s, schemaCode: o, it: a } = e, l = a.opts.unicodeRegExp ? "u" : "";
    if (n) {
      const { regExp: c } = a.opts.code, d = c.code === "new RegExp" ? (0, Dr._)`new RegExp` : (0, xm.useFunc)(t, c), u = t.let("valid");
      t.try(() => t.assign(u, (0, Dr._)`${d}(${o}, ${l}).test(${r})`), () => t.assign(u, !1)), e.fail$data((0, Dr._)`!${u}`);
    } else {
      const c = (0, Qm.usePattern)(e, s);
      e.fail$data((0, Dr._)`!${c}.test(${r})`);
    }
  }
};
Sa.default = t$;
var Pa = {};
Object.defineProperty(Pa, "__esModule", { value: !0 });
const wn = Q, r$ = {
  message({ keyword: e, schemaCode: t }) {
    const r = e === "maxProperties" ? "more" : "fewer";
    return (0, wn.str)`must NOT have ${r} than ${t} properties`;
  },
  params: ({ schemaCode: e }) => (0, wn._)`{limit: ${e}}`
}, n$ = {
  keyword: ["maxProperties", "minProperties"],
  type: "object",
  schemaType: "number",
  $data: !0,
  error: r$,
  code(e) {
    const { keyword: t, data: r, schemaCode: n } = e, s = t === "maxProperties" ? wn.operators.GT : wn.operators.LT;
    e.fail$data((0, wn._)`Object.keys(${r}).length ${s} ${n}`);
  }
};
Pa.default = n$;
var Na = {};
Object.defineProperty(Na, "__esModule", { value: !0 });
const hn = re, En = Q, s$ = C, o$ = {
  message: ({ params: { missingProperty: e } }) => (0, En.str)`must have required property '${e}'`,
  params: ({ params: { missingProperty: e } }) => (0, En._)`{missingProperty: ${e}}`
}, a$ = {
  keyword: "required",
  type: "object",
  schemaType: "array",
  $data: !0,
  error: o$,
  code(e) {
    const { gen: t, schema: r, schemaCode: n, data: s, $data: o, it: a } = e, { opts: l } = a;
    if (!o && r.length === 0)
      return;
    const c = r.length >= l.loopRequired;
    if (a.allErrors ? d() : u(), l.strictRequired) {
      const g = e.parentSchema.properties, { definedProperties: w } = e.it;
      for (const _ of r)
        if ((g == null ? void 0 : g[_]) === void 0 && !w.has(_)) {
          const y = a.schemaEnv.baseId + a.errSchemaPath, p = `required property "${_}" is not defined at "${y}" (strictRequired)`;
          (0, s$.checkStrictMode)(a, p, a.opts.strictRequired);
        }
    }
    function d() {
      if (c || o)
        e.block$data(En.nil, h);
      else
        for (const g of r)
          (0, hn.checkReportMissingProp)(e, g);
    }
    function u() {
      const g = t.let("missing");
      if (c || o) {
        const w = t.let("valid", !0);
        e.block$data(w, () => E(g, w)), e.ok(w);
      } else
        t.if((0, hn.checkMissingProp)(e, r, g)), (0, hn.reportMissingProp)(e, g), t.else();
    }
    function h() {
      t.forOf("prop", n, (g) => {
        e.setParams({ missingProperty: g }), t.if((0, hn.noPropertyInData)(t, s, g, l.ownProperties), () => e.error());
      });
    }
    function E(g, w) {
      e.setParams({ missingProperty: g }), t.forOf(g, n, () => {
        t.assign(w, (0, hn.propertyInData)(t, s, g, l.ownProperties)), t.if((0, En.not)(w), () => {
          e.error(), t.break();
        });
      }, En.nil);
    }
  }
};
Na.default = a$;
var Ta = {};
Object.defineProperty(Ta, "__esModule", { value: !0 });
const bn = Q, i$ = {
  message({ keyword: e, schemaCode: t }) {
    const r = e === "maxItems" ? "more" : "fewer";
    return (0, bn.str)`must NOT have ${r} than ${t} items`;
  },
  params: ({ schemaCode: e }) => (0, bn._)`{limit: ${e}}`
}, c$ = {
  keyword: ["maxItems", "minItems"],
  type: "array",
  schemaType: "number",
  $data: !0,
  error: i$,
  code(e) {
    const { keyword: t, data: r, schemaCode: n } = e, s = t === "maxItems" ? bn.operators.GT : bn.operators.LT;
    e.fail$data((0, bn._)`${r}.length ${s} ${n}`);
  }
};
Ta.default = c$;
var Ra = {}, Ln = {};
Object.defineProperty(Ln, "__esModule", { value: !0 });
const Xu = Ds;
Xu.code = 'require("ajv/dist/runtime/equal").default';
Ln.default = Xu;
Object.defineProperty(Ra, "__esModule", { value: !0 });
const io = _e, be = Q, l$ = C, u$ = Ln, d$ = {
  message: ({ params: { i: e, j: t } }) => (0, be.str)`must NOT have duplicate items (items ## ${t} and ${e} are identical)`,
  params: ({ params: { i: e, j: t } }) => (0, be._)`{i: ${e}, j: ${t}}`
}, f$ = {
  keyword: "uniqueItems",
  type: "array",
  schemaType: "boolean",
  $data: !0,
  error: d$,
  code(e) {
    const { gen: t, data: r, $data: n, schema: s, parentSchema: o, schemaCode: a, it: l } = e;
    if (!n && !s)
      return;
    const c = t.let("valid"), d = o.items ? (0, io.getSchemaTypes)(o.items) : [];
    e.block$data(c, u, (0, be._)`${a} === false`), e.ok(c);
    function u() {
      const w = t.let("i", (0, be._)`${r}.length`), _ = t.let("j");
      e.setParams({ i: w, j: _ }), t.assign(c, !0), t.if((0, be._)`${w} > 1`, () => (h() ? E : g)(w, _));
    }
    function h() {
      return d.length > 0 && !d.some((w) => w === "object" || w === "array");
    }
    function E(w, _) {
      const y = t.name("item"), p = (0, io.checkDataTypes)(d, y, l.opts.strictNumbers, io.DataType.Wrong), v = t.const("indices", (0, be._)`{}`);
      t.for((0, be._)`;${w}--;`, () => {
        t.let(y, (0, be._)`${r}[${w}]`), t.if(p, (0, be._)`continue`), d.length > 1 && t.if((0, be._)`typeof ${y} == "string"`, (0, be._)`${y} += "_"`), t.if((0, be._)`typeof ${v}[${y}] == "number"`, () => {
          t.assign(_, (0, be._)`${v}[${y}]`), e.error(), t.assign(c, !1).break();
        }).code((0, be._)`${v}[${y}] = ${w}`);
      });
    }
    function g(w, _) {
      const y = (0, l$.useFunc)(t, u$.default), p = t.name("outer");
      t.label(p).for((0, be._)`;${w}--;`, () => t.for((0, be._)`${_} = ${w}; ${_}--;`, () => t.if((0, be._)`${y}(${r}[${w}], ${r}[${_}])`, () => {
        e.error(), t.assign(c, !1).break(p);
      })));
    }
  }
};
Ra.default = f$;
var Oa = {};
Object.defineProperty(Oa, "__esModule", { value: !0 });
const Do = Q, h$ = C, p$ = Ln, m$ = {
  message: "must be equal to constant",
  params: ({ schemaCode: e }) => (0, Do._)`{allowedValue: ${e}}`
}, $$ = {
  keyword: "const",
  $data: !0,
  error: m$,
  code(e) {
    const { gen: t, data: r, $data: n, schemaCode: s, schema: o } = e;
    n || o && typeof o == "object" ? e.fail$data((0, Do._)`!${(0, h$.useFunc)(t, p$.default)}(${r}, ${s})`) : e.fail((0, Do._)`${o} !== ${r}`);
  }
};
Oa.default = $$;
var Ia = {};
Object.defineProperty(Ia, "__esModule", { value: !0 });
const yn = Q, y$ = C, g$ = Ln, _$ = {
  message: "must be equal to one of the allowed values",
  params: ({ schemaCode: e }) => (0, yn._)`{allowedValues: ${e}}`
}, v$ = {
  keyword: "enum",
  schemaType: "array",
  $data: !0,
  error: _$,
  code(e) {
    const { gen: t, data: r, $data: n, schema: s, schemaCode: o, it: a } = e;
    if (!n && s.length === 0)
      throw new Error("enum must have non-empty array");
    const l = s.length >= a.opts.loopEnum;
    let c;
    const d = () => c ?? (c = (0, y$.useFunc)(t, g$.default));
    let u;
    if (l || n)
      u = t.let("valid"), e.block$data(u, h);
    else {
      if (!Array.isArray(s))
        throw new Error("ajv implementation error");
      const g = t.const("vSchema", o);
      u = (0, yn.or)(...s.map((w, _) => E(g, _)));
    }
    e.pass(u);
    function h() {
      t.assign(u, !1), t.forOf("v", o, (g) => t.if((0, yn._)`${d()}(${r}, ${g})`, () => t.assign(u, !0).break()));
    }
    function E(g, w) {
      const _ = s[w];
      return typeof _ == "object" && _ !== null ? (0, yn._)`${d()}(${r}, ${g}[${w}])` : (0, yn._)`${r} === ${_}`;
    }
  }
};
Ia.default = v$;
Object.defineProperty(_a, "__esModule", { value: !0 });
const w$ = va, E$ = wa, b$ = Ea, S$ = Sa, P$ = Pa, N$ = Na, T$ = Ta, R$ = Ra, O$ = Oa, I$ = Ia, j$ = [
  // number
  w$.default,
  E$.default,
  // string
  b$.default,
  S$.default,
  // object
  P$.default,
  N$.default,
  // array
  T$.default,
  R$.default,
  // any
  { keyword: "type", schemaType: ["string", "array"] },
  { keyword: "nullable", schemaType: "boolean" },
  O$.default,
  I$.default
];
_a.default = j$;
var ja = {}, en = {};
Object.defineProperty(en, "__esModule", { value: !0 });
en.validateAdditionalItems = void 0;
const lr = Q, Mo = C, A$ = {
  message: ({ params: { len: e } }) => (0, lr.str)`must NOT have more than ${e} items`,
  params: ({ params: { len: e } }) => (0, lr._)`{limit: ${e}}`
}, k$ = {
  keyword: "additionalItems",
  type: "array",
  schemaType: ["boolean", "object"],
  before: "uniqueItems",
  error: A$,
  code(e) {
    const { parentSchema: t, it: r } = e, { items: n } = t;
    if (!Array.isArray(n)) {
      (0, Mo.checkStrictMode)(r, '"additionalItems" is ignored when "items" is not an array of schemas');
      return;
    }
    Ju(e, n);
  }
};
function Ju(e, t) {
  const { gen: r, schema: n, data: s, keyword: o, it: a } = e;
  a.items = !0;
  const l = r.const("len", (0, lr._)`${s}.length`);
  if (n === !1)
    e.setParams({ len: t.length }), e.pass((0, lr._)`${l} <= ${t.length}`);
  else if (typeof n == "object" && !(0, Mo.alwaysValidSchema)(a, n)) {
    const d = r.var("valid", (0, lr._)`${l} <= ${t.length}`);
    r.if((0, lr.not)(d), () => c(d)), e.ok(d);
  }
  function c(d) {
    r.forRange("i", t.length, l, (u) => {
      e.subschema({ keyword: o, dataProp: u, dataPropType: Mo.Type.Num }, d), a.allErrors || r.if((0, lr.not)(d), () => r.break());
    });
  }
}
en.validateAdditionalItems = Ju;
en.default = k$;
var Aa = {}, tn = {};
Object.defineProperty(tn, "__esModule", { value: !0 });
tn.validateTuple = void 0;
const Sc = Q, fs = C, C$ = re, D$ = {
  keyword: "items",
  type: "array",
  schemaType: ["object", "array", "boolean"],
  before: "uniqueItems",
  code(e) {
    const { schema: t, it: r } = e;
    if (Array.isArray(t))
      return Yu(e, "additionalItems", t);
    r.items = !0, !(0, fs.alwaysValidSchema)(r, t) && e.ok((0, C$.validateArray)(e));
  }
};
function Yu(e, t, r = e.schema) {
  const { gen: n, parentSchema: s, data: o, keyword: a, it: l } = e;
  u(s), l.opts.unevaluated && r.length && l.items !== !0 && (l.items = fs.mergeEvaluated.items(n, r.length, l.items));
  const c = n.name("valid"), d = n.const("len", (0, Sc._)`${o}.length`);
  r.forEach((h, E) => {
    (0, fs.alwaysValidSchema)(l, h) || (n.if((0, Sc._)`${d} > ${E}`, () => e.subschema({
      keyword: a,
      schemaProp: E,
      dataProp: E
    }, c)), e.ok(c));
  });
  function u(h) {
    const { opts: E, errSchemaPath: g } = l, w = r.length, _ = w === h.minItems && (w === h.maxItems || h[t] === !1);
    if (E.strictTuples && !_) {
      const y = `"${a}" is ${w}-tuple, but minItems or maxItems/${t} are not specified or different at path "${g}"`;
      (0, fs.checkStrictMode)(l, y, E.strictTuples);
    }
  }
}
tn.validateTuple = Yu;
tn.default = D$;
Object.defineProperty(Aa, "__esModule", { value: !0 });
const M$ = tn, L$ = {
  keyword: "prefixItems",
  type: "array",
  schemaType: ["array"],
  before: "uniqueItems",
  code: (e) => (0, M$.validateTuple)(e, "items")
};
Aa.default = L$;
var ka = {};
Object.defineProperty(ka, "__esModule", { value: !0 });
const Pc = Q, V$ = C, F$ = re, z$ = en, U$ = {
  message: ({ params: { len: e } }) => (0, Pc.str)`must NOT have more than ${e} items`,
  params: ({ params: { len: e } }) => (0, Pc._)`{limit: ${e}}`
}, q$ = {
  keyword: "items",
  type: "array",
  schemaType: ["object", "boolean"],
  before: "uniqueItems",
  error: U$,
  code(e) {
    const { schema: t, parentSchema: r, it: n } = e, { prefixItems: s } = r;
    n.items = !0, !(0, V$.alwaysValidSchema)(n, t) && (s ? (0, z$.validateAdditionalItems)(e, s) : e.ok((0, F$.validateArray)(e)));
  }
};
ka.default = q$;
var Ca = {};
Object.defineProperty(Ca, "__esModule", { value: !0 });
const We = Q, Wn = C, K$ = {
  message: ({ params: { min: e, max: t } }) => t === void 0 ? (0, We.str)`must contain at least ${e} valid item(s)` : (0, We.str)`must contain at least ${e} and no more than ${t} valid item(s)`,
  params: ({ params: { min: e, max: t } }) => t === void 0 ? (0, We._)`{minContains: ${e}}` : (0, We._)`{minContains: ${e}, maxContains: ${t}}`
}, G$ = {
  keyword: "contains",
  type: "array",
  schemaType: ["object", "boolean"],
  before: "uniqueItems",
  trackErrors: !0,
  error: K$,
  code(e) {
    const { gen: t, schema: r, parentSchema: n, data: s, it: o } = e;
    let a, l;
    const { minContains: c, maxContains: d } = n;
    o.opts.next ? (a = c === void 0 ? 1 : c, l = d) : a = 1;
    const u = t.const("len", (0, We._)`${s}.length`);
    if (e.setParams({ min: a, max: l }), l === void 0 && a === 0) {
      (0, Wn.checkStrictMode)(o, '"minContains" == 0 without "maxContains": "contains" keyword ignored');
      return;
    }
    if (l !== void 0 && a > l) {
      (0, Wn.checkStrictMode)(o, '"minContains" > "maxContains" is always invalid'), e.fail();
      return;
    }
    if ((0, Wn.alwaysValidSchema)(o, r)) {
      let _ = (0, We._)`${u} >= ${a}`;
      l !== void 0 && (_ = (0, We._)`${_} && ${u} <= ${l}`), e.pass(_);
      return;
    }
    o.items = !0;
    const h = t.name("valid");
    l === void 0 && a === 1 ? g(h, () => t.if(h, () => t.break())) : a === 0 ? (t.let(h, !0), l !== void 0 && t.if((0, We._)`${s}.length > 0`, E)) : (t.let(h, !1), E()), e.result(h, () => e.reset());
    function E() {
      const _ = t.name("_valid"), y = t.let("count", 0);
      g(_, () => t.if(_, () => w(y)));
    }
    function g(_, y) {
      t.forRange("i", 0, u, (p) => {
        e.subschema({
          keyword: "contains",
          dataProp: p,
          dataPropType: Wn.Type.Num,
          compositeRule: !0
        }, _), y();
      });
    }
    function w(_) {
      t.code((0, We._)`${_}++`), l === void 0 ? t.if((0, We._)`${_} >= ${a}`, () => t.assign(h, !0).break()) : (t.if((0, We._)`${_} > ${l}`, () => t.assign(h, !1).break()), a === 1 ? t.assign(h, !0) : t.if((0, We._)`${_} >= ${a}`, () => t.assign(h, !0)));
    }
  }
};
Ca.default = G$;
var Fs = {};
(function(e) {
  Object.defineProperty(e, "__esModule", { value: !0 }), e.validateSchemaDeps = e.validatePropertyDeps = e.error = void 0;
  const t = Q, r = C, n = re;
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
    const g = u.let("missing");
    for (const w in d) {
      const _ = d[w];
      if (_.length === 0)
        continue;
      const y = (0, n.propertyInData)(u, h, w, E.opts.ownProperties);
      c.setParams({
        property: w,
        depsCount: _.length,
        deps: _.join(", ")
      }), E.allErrors ? u.if(y, () => {
        for (const p of _)
          (0, n.checkReportMissingProp)(c, p);
      }) : (u.if((0, t._)`${y} && (${(0, n.checkMissingProp)(c, _, g)})`), (0, n.reportMissingProp)(c, g), u.else());
    }
  }
  e.validatePropertyDeps = a;
  function l(c, d = c.schema) {
    const { gen: u, data: h, keyword: E, it: g } = c, w = u.name("valid");
    for (const _ in d)
      (0, r.alwaysValidSchema)(g, d[_]) || (u.if(
        (0, n.propertyInData)(u, h, _, g.opts.ownProperties),
        () => {
          const y = c.subschema({ keyword: E, schemaProp: _ }, w);
          c.mergeValidEvaluated(y, w);
        },
        () => u.var(w, !0)
        // TODO var
      ), c.ok(w));
  }
  e.validateSchemaDeps = l, e.default = s;
})(Fs);
var Da = {};
Object.defineProperty(Da, "__esModule", { value: !0 });
const Zu = Q, H$ = C, W$ = {
  message: "property name must be valid",
  params: ({ params: e }) => (0, Zu._)`{propertyName: ${e.propertyName}}`
}, B$ = {
  keyword: "propertyNames",
  type: "object",
  schemaType: ["object", "boolean"],
  error: W$,
  code(e) {
    const { gen: t, schema: r, data: n, it: s } = e;
    if ((0, H$.alwaysValidSchema)(s, r))
      return;
    const o = t.name("valid");
    t.forIn("key", n, (a) => {
      e.setParams({ propertyName: a }), e.subschema({
        keyword: "propertyNames",
        data: a,
        dataTypes: ["string"],
        propertyName: a,
        compositeRule: !0
      }, o), t.if((0, Zu.not)(o), () => {
        e.error(!0), s.allErrors || t.break();
      });
    }), e.ok(o);
  }
};
Da.default = B$;
var zs = {};
Object.defineProperty(zs, "__esModule", { value: !0 });
const Bn = re, Qe = Q, X$ = Ge, Xn = C, J$ = {
  message: "must NOT have additional properties",
  params: ({ params: e }) => (0, Qe._)`{additionalProperty: ${e.additionalProperty}}`
}, Y$ = {
  keyword: "additionalProperties",
  type: ["object"],
  schemaType: ["boolean", "object"],
  allowUndefined: !0,
  trackErrors: !0,
  error: J$,
  code(e) {
    const { gen: t, schema: r, parentSchema: n, data: s, errsCount: o, it: a } = e;
    if (!o)
      throw new Error("ajv implementation error");
    const { allErrors: l, opts: c } = a;
    if (a.props = !0, c.removeAdditional !== "all" && (0, Xn.alwaysValidSchema)(a, r))
      return;
    const d = (0, Bn.allSchemaProperties)(n.properties), u = (0, Bn.allSchemaProperties)(n.patternProperties);
    h(), e.ok((0, Qe._)`${o} === ${X$.default.errors}`);
    function h() {
      t.forIn("key", s, (y) => {
        !d.length && !u.length ? w(y) : t.if(E(y), () => w(y));
      });
    }
    function E(y) {
      let p;
      if (d.length > 8) {
        const v = (0, Xn.schemaRefOrVal)(a, n.properties, "properties");
        p = (0, Bn.isOwnProperty)(t, v, y);
      } else d.length ? p = (0, Qe.or)(...d.map((v) => (0, Qe._)`${y} === ${v}`)) : p = Qe.nil;
      return u.length && (p = (0, Qe.or)(p, ...u.map((v) => (0, Qe._)`${(0, Bn.usePattern)(e, v)}.test(${y})`))), (0, Qe.not)(p);
    }
    function g(y) {
      t.code((0, Qe._)`delete ${s}[${y}]`);
    }
    function w(y) {
      if (c.removeAdditional === "all" || c.removeAdditional && r === !1) {
        g(y);
        return;
      }
      if (r === !1) {
        e.setParams({ additionalProperty: y }), e.error(), l || t.break();
        return;
      }
      if (typeof r == "object" && !(0, Xn.alwaysValidSchema)(a, r)) {
        const p = t.name("valid");
        c.removeAdditional === "failing" ? (_(y, p, !1), t.if((0, Qe.not)(p), () => {
          e.reset(), g(y);
        })) : (_(y, p), l || t.if((0, Qe.not)(p), () => t.break()));
      }
    }
    function _(y, p, v) {
      const N = {
        keyword: "additionalProperties",
        dataProp: y,
        dataPropType: Xn.Type.Str
      };
      v === !1 && Object.assign(N, {
        compositeRule: !0,
        createErrors: !1,
        allErrors: !1
      }), e.subschema(N, p);
    }
  }
};
zs.default = Y$;
var Ma = {};
Object.defineProperty(Ma, "__esModule", { value: !0 });
const Z$ = st, Nc = re, co = C, Tc = zs, Q$ = {
  keyword: "properties",
  type: "object",
  schemaType: "object",
  code(e) {
    const { gen: t, schema: r, parentSchema: n, data: s, it: o } = e;
    o.opts.removeAdditional === "all" && n.additionalProperties === void 0 && Tc.default.code(new Z$.KeywordCxt(o, Tc.default, "additionalProperties"));
    const a = (0, Nc.allSchemaProperties)(r);
    for (const h of a)
      o.definedProperties.add(h);
    o.opts.unevaluated && a.length && o.props !== !0 && (o.props = co.mergeEvaluated.props(t, (0, co.toHash)(a), o.props));
    const l = a.filter((h) => !(0, co.alwaysValidSchema)(o, r[h]));
    if (l.length === 0)
      return;
    const c = t.name("valid");
    for (const h of l)
      d(h) ? u(h) : (t.if((0, Nc.propertyInData)(t, s, h, o.opts.ownProperties)), u(h), o.allErrors || t.else().var(c, !0), t.endIf()), e.it.definedProperties.add(h), e.ok(c);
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
Ma.default = Q$;
var La = {};
Object.defineProperty(La, "__esModule", { value: !0 });
const Rc = re, Jn = Q, Oc = C, Ic = C, x$ = {
  keyword: "patternProperties",
  type: "object",
  schemaType: "object",
  code(e) {
    const { gen: t, schema: r, data: n, parentSchema: s, it: o } = e, { opts: a } = o, l = (0, Rc.allSchemaProperties)(r), c = l.filter((_) => (0, Oc.alwaysValidSchema)(o, r[_]));
    if (l.length === 0 || c.length === l.length && (!o.opts.unevaluated || o.props === !0))
      return;
    const d = a.strictSchema && !a.allowMatchingProperties && s.properties, u = t.name("valid");
    o.props !== !0 && !(o.props instanceof Jn.Name) && (o.props = (0, Ic.evaluatedPropsToName)(t, o.props));
    const { props: h } = o;
    E();
    function E() {
      for (const _ of l)
        d && g(_), o.allErrors ? w(_) : (t.var(u, !0), w(_), t.if(u));
    }
    function g(_) {
      for (const y in d)
        new RegExp(_).test(y) && (0, Oc.checkStrictMode)(o, `property ${y} matches pattern ${_} (use allowMatchingProperties)`);
    }
    function w(_) {
      t.forIn("key", n, (y) => {
        t.if((0, Jn._)`${(0, Rc.usePattern)(e, _)}.test(${y})`, () => {
          const p = c.includes(_);
          p || e.subschema({
            keyword: "patternProperties",
            schemaProp: _,
            dataProp: y,
            dataPropType: Ic.Type.Str
          }, u), o.opts.unevaluated && h !== !0 ? t.assign((0, Jn._)`${h}[${y}]`, !0) : !p && !o.allErrors && t.if((0, Jn.not)(u), () => t.break());
        });
      });
    }
  }
};
La.default = x$;
var Va = {};
Object.defineProperty(Va, "__esModule", { value: !0 });
const ey = C, ty = {
  keyword: "not",
  schemaType: ["object", "boolean"],
  trackErrors: !0,
  code(e) {
    const { gen: t, schema: r, it: n } = e;
    if ((0, ey.alwaysValidSchema)(n, r)) {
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
Va.default = ty;
var Fa = {};
Object.defineProperty(Fa, "__esModule", { value: !0 });
const ry = re, ny = {
  keyword: "anyOf",
  schemaType: "array",
  trackErrors: !0,
  code: ry.validateUnion,
  error: { message: "must match a schema in anyOf" }
};
Fa.default = ny;
var za = {};
Object.defineProperty(za, "__esModule", { value: !0 });
const hs = Q, sy = C, oy = {
  message: "must match exactly one schema in oneOf",
  params: ({ params: e }) => (0, hs._)`{passingSchemas: ${e.passing}}`
}, ay = {
  keyword: "oneOf",
  schemaType: "array",
  trackErrors: !0,
  error: oy,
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
        (0, sy.alwaysValidSchema)(s, u) ? t.var(c, !0) : E = e.subschema({
          keyword: "oneOf",
          schemaProp: h,
          compositeRule: !0
        }, c), h > 0 && t.if((0, hs._)`${c} && ${a}`).assign(a, !1).assign(l, (0, hs._)`[${l}, ${h}]`).else(), t.if(c, () => {
          t.assign(a, !0), t.assign(l, h), E && e.mergeEvaluated(E, hs.Name);
        });
      });
    }
  }
};
za.default = ay;
var Ua = {};
Object.defineProperty(Ua, "__esModule", { value: !0 });
const iy = C, cy = {
  keyword: "allOf",
  schemaType: "array",
  code(e) {
    const { gen: t, schema: r, it: n } = e;
    if (!Array.isArray(r))
      throw new Error("ajv implementation error");
    const s = t.name("valid");
    r.forEach((o, a) => {
      if ((0, iy.alwaysValidSchema)(n, o))
        return;
      const l = e.subschema({ keyword: "allOf", schemaProp: a }, s);
      e.ok(s), e.mergeEvaluated(l);
    });
  }
};
Ua.default = cy;
var qa = {};
Object.defineProperty(qa, "__esModule", { value: !0 });
const Ss = Q, Qu = C, ly = {
  message: ({ params: e }) => (0, Ss.str)`must match "${e.ifClause}" schema`,
  params: ({ params: e }) => (0, Ss._)`{failingKeyword: ${e.ifClause}}`
}, uy = {
  keyword: "if",
  schemaType: ["object", "boolean"],
  trackErrors: !0,
  error: ly,
  code(e) {
    const { gen: t, parentSchema: r, it: n } = e;
    r.then === void 0 && r.else === void 0 && (0, Qu.checkStrictMode)(n, '"if" without "then" and "else" is ignored');
    const s = jc(n, "then"), o = jc(n, "else");
    if (!s && !o)
      return;
    const a = t.let("valid", !0), l = t.name("_valid");
    if (c(), e.reset(), s && o) {
      const u = t.let("ifClause");
      e.setParams({ ifClause: u }), t.if(l, d("then", u), d("else", u));
    } else s ? t.if(l, d("then")) : t.if((0, Ss.not)(l), d("else"));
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
        t.assign(a, l), e.mergeValidEvaluated(E, a), h ? t.assign(h, (0, Ss._)`${u}`) : e.setParams({ ifClause: u });
      };
    }
  }
};
function jc(e, t) {
  const r = e.schema[t];
  return r !== void 0 && !(0, Qu.alwaysValidSchema)(e, r);
}
qa.default = uy;
var Ka = {};
Object.defineProperty(Ka, "__esModule", { value: !0 });
const dy = C, fy = {
  keyword: ["then", "else"],
  schemaType: ["object", "boolean"],
  code({ keyword: e, parentSchema: t, it: r }) {
    t.if === void 0 && (0, dy.checkStrictMode)(r, `"${e}" without "if" is ignored`);
  }
};
Ka.default = fy;
Object.defineProperty(ja, "__esModule", { value: !0 });
const hy = en, py = Aa, my = tn, $y = ka, yy = Ca, gy = Fs, _y = Da, vy = zs, wy = Ma, Ey = La, by = Va, Sy = Fa, Py = za, Ny = Ua, Ty = qa, Ry = Ka;
function Oy(e = !1) {
  const t = [
    // any
    by.default,
    Sy.default,
    Py.default,
    Ny.default,
    Ty.default,
    Ry.default,
    // object
    _y.default,
    vy.default,
    gy.default,
    wy.default,
    Ey.default
  ];
  return e ? t.push(py.default, $y.default) : t.push(hy.default, my.default), t.push(yy.default), t;
}
ja.default = Oy;
var Ga = {}, rn = {};
Object.defineProperty(rn, "__esModule", { value: !0 });
rn.dynamicAnchor = void 0;
const lo = Q, Iy = Ge, Ac = Me, jy = Tt, Ay = {
  keyword: "$dynamicAnchor",
  schemaType: "string",
  code: (e) => xu(e, e.schema)
};
function xu(e, t) {
  const { gen: r, it: n } = e;
  n.schemaEnv.root.dynamicAnchors[t] = !0;
  const s = (0, lo._)`${Iy.default.dynamicAnchors}${(0, lo.getProperty)(t)}`, o = n.errSchemaPath === "#" ? n.validateName : ky(e);
  r.if((0, lo._)`!${s}`, () => r.assign(s, o));
}
rn.dynamicAnchor = xu;
function ky(e) {
  const { schemaEnv: t, schema: r, self: n } = e.it, { root: s, baseId: o, localRefs: a, meta: l } = t.root, { schemaId: c } = n.opts, d = new Ac.SchemaEnv({ schema: r, schemaId: c, root: s, baseId: o, localRefs: a, meta: l });
  return Ac.compileSchema.call(n, d), (0, jy.getValidate)(e, d);
}
rn.default = Ay;
var nn = {};
Object.defineProperty(nn, "__esModule", { value: !0 });
nn.dynamicRef = void 0;
const kc = Q, Cy = Ge, Cc = Tt, Dy = {
  keyword: "$dynamicRef",
  schemaType: "string",
  code: (e) => ed(e, e.schema)
};
function ed(e, t) {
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
      const d = r.let("_v", (0, kc._)`${Cy.default.dynamicAnchors}${(0, kc.getProperty)(o)}`);
      r.if(d, l(d, c), l(s.validateName, c));
    } else
      l(s.validateName, c)();
  }
  function l(c, d) {
    return d ? () => r.block(() => {
      (0, Cc.callRef)(e, c), r.let(d, !0);
    }) : () => (0, Cc.callRef)(e, c);
  }
}
nn.dynamicRef = ed;
nn.default = Dy;
var Ha = {};
Object.defineProperty(Ha, "__esModule", { value: !0 });
const My = rn, Ly = C, Vy = {
  keyword: "$recursiveAnchor",
  schemaType: "boolean",
  code(e) {
    e.schema ? (0, My.dynamicAnchor)(e, "") : (0, Ly.checkStrictMode)(e.it, "$recursiveAnchor: false is ignored");
  }
};
Ha.default = Vy;
var Wa = {};
Object.defineProperty(Wa, "__esModule", { value: !0 });
const Fy = nn, zy = {
  keyword: "$recursiveRef",
  schemaType: "string",
  code: (e) => (0, Fy.dynamicRef)(e, e.schema)
};
Wa.default = zy;
Object.defineProperty(Ga, "__esModule", { value: !0 });
const Uy = rn, qy = nn, Ky = Ha, Gy = Wa, Hy = [Uy.default, qy.default, Ky.default, Gy.default];
Ga.default = Hy;
var Ba = {}, Xa = {};
Object.defineProperty(Xa, "__esModule", { value: !0 });
const Dc = Fs, Wy = {
  keyword: "dependentRequired",
  type: "object",
  schemaType: "object",
  error: Dc.error,
  code: (e) => (0, Dc.validatePropertyDeps)(e)
};
Xa.default = Wy;
var Ja = {};
Object.defineProperty(Ja, "__esModule", { value: !0 });
const By = Fs, Xy = {
  keyword: "dependentSchemas",
  type: "object",
  schemaType: "object",
  code: (e) => (0, By.validateSchemaDeps)(e)
};
Ja.default = Xy;
var Ya = {};
Object.defineProperty(Ya, "__esModule", { value: !0 });
const Jy = C, Yy = {
  keyword: ["maxContains", "minContains"],
  type: "array",
  schemaType: "number",
  code({ keyword: e, parentSchema: t, it: r }) {
    t.contains === void 0 && (0, Jy.checkStrictMode)(r, `"${e}" without "contains" is ignored`);
  }
};
Ya.default = Yy;
Object.defineProperty(Ba, "__esModule", { value: !0 });
const Zy = Xa, Qy = Ja, xy = Ya, e0 = [Zy.default, Qy.default, xy.default];
Ba.default = e0;
var Za = {}, Qa = {};
Object.defineProperty(Qa, "__esModule", { value: !0 });
const Dt = Q, Mc = C, t0 = Ge, r0 = {
  message: "must NOT have unevaluated properties",
  params: ({ params: e }) => (0, Dt._)`{unevaluatedProperty: ${e.unevaluatedProperty}}`
}, n0 = {
  keyword: "unevaluatedProperties",
  type: "object",
  schemaType: ["boolean", "object"],
  trackErrors: !0,
  error: r0,
  code(e) {
    const { gen: t, schema: r, data: n, errsCount: s, it: o } = e;
    if (!s)
      throw new Error("ajv implementation error");
    const { allErrors: a, props: l } = o;
    l instanceof Dt.Name ? t.if((0, Dt._)`${l} !== true`, () => t.forIn("key", n, (h) => t.if(d(l, h), () => c(h)))) : l !== !0 && t.forIn("key", n, (h) => l === void 0 ? c(h) : t.if(u(l, h), () => c(h))), o.props = !0, e.ok((0, Dt._)`${s} === ${t0.default.errors}`);
    function c(h) {
      if (r === !1) {
        e.setParams({ unevaluatedProperty: h }), e.error(), a || t.break();
        return;
      }
      if (!(0, Mc.alwaysValidSchema)(o, r)) {
        const E = t.name("valid");
        e.subschema({
          keyword: "unevaluatedProperties",
          dataProp: h,
          dataPropType: Mc.Type.Str
        }, E), a || t.if((0, Dt.not)(E), () => t.break());
      }
    }
    function d(h, E) {
      return (0, Dt._)`!${h} || !${h}[${E}]`;
    }
    function u(h, E) {
      const g = [];
      for (const w in h)
        h[w] === !0 && g.push((0, Dt._)`${E} !== ${w}`);
      return (0, Dt.and)(...g);
    }
  }
};
Qa.default = n0;
var xa = {};
Object.defineProperty(xa, "__esModule", { value: !0 });
const ur = Q, Lc = C, s0 = {
  message: ({ params: { len: e } }) => (0, ur.str)`must NOT have more than ${e} items`,
  params: ({ params: { len: e } }) => (0, ur._)`{limit: ${e}}`
}, o0 = {
  keyword: "unevaluatedItems",
  type: "array",
  schemaType: ["boolean", "object"],
  error: s0,
  code(e) {
    const { gen: t, schema: r, data: n, it: s } = e, o = s.items || 0;
    if (o === !0)
      return;
    const a = t.const("len", (0, ur._)`${n}.length`);
    if (r === !1)
      e.setParams({ len: o }), e.fail((0, ur._)`${a} > ${o}`);
    else if (typeof r == "object" && !(0, Lc.alwaysValidSchema)(s, r)) {
      const c = t.var("valid", (0, ur._)`${a} <= ${o}`);
      t.if((0, ur.not)(c), () => l(c, o)), e.ok(c);
    }
    s.items = !0;
    function l(c, d) {
      t.forRange("i", d, a, (u) => {
        e.subschema({ keyword: "unevaluatedItems", dataProp: u, dataPropType: Lc.Type.Num }, c), s.allErrors || t.if((0, ur.not)(c), () => t.break());
      });
    }
  }
};
xa.default = o0;
Object.defineProperty(Za, "__esModule", { value: !0 });
const a0 = Qa, i0 = xa, c0 = [a0.default, i0.default];
Za.default = c0;
var ei = {}, ti = {};
Object.defineProperty(ti, "__esModule", { value: !0 });
const me = Q, l0 = {
  message: ({ schemaCode: e }) => (0, me.str)`must match format "${e}"`,
  params: ({ schemaCode: e }) => (0, me._)`{format: ${e}}`
}, u0 = {
  keyword: "format",
  type: ["number", "string"],
  schemaType: "string",
  $data: !0,
  error: l0,
  code(e, t) {
    const { gen: r, data: n, $data: s, schema: o, schemaCode: a, it: l } = e, { opts: c, errSchemaPath: d, schemaEnv: u, self: h } = l;
    if (!c.validateFormats)
      return;
    s ? E() : g();
    function E() {
      const w = r.scopeValue("formats", {
        ref: h.formats,
        code: c.code.formats
      }), _ = r.const("fDef", (0, me._)`${w}[${a}]`), y = r.let("fType"), p = r.let("format");
      r.if((0, me._)`typeof ${_} == "object" && !(${_} instanceof RegExp)`, () => r.assign(y, (0, me._)`${_}.type || "string"`).assign(p, (0, me._)`${_}.validate`), () => r.assign(y, (0, me._)`"string"`).assign(p, _)), e.fail$data((0, me.or)(v(), N()));
      function v() {
        return c.strictSchema === !1 ? me.nil : (0, me._)`${a} && !${p}`;
      }
      function N() {
        const T = u.$async ? (0, me._)`(${_}.async ? await ${p}(${n}) : ${p}(${n}))` : (0, me._)`${p}(${n})`, R = (0, me._)`(typeof ${p} == "function" ? ${T} : ${p}.test(${n}))`;
        return (0, me._)`${p} && ${p} !== true && ${y} === ${t} && !${R}`;
      }
    }
    function g() {
      const w = h.formats[o];
      if (!w) {
        v();
        return;
      }
      if (w === !0)
        return;
      const [_, y, p] = N(w);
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
      function N(R) {
        const K = R instanceof RegExp ? (0, me.regexpCode)(R) : c.code.formats ? (0, me._)`${c.code.formats}${(0, me.getProperty)(o)}` : void 0, X = r.scopeValue("formats", { key: o, ref: R, code: K });
        return typeof R == "object" && !(R instanceof RegExp) ? [R.type || "string", R.validate, (0, me._)`${X}.validate`] : ["string", R, X];
      }
      function T() {
        if (typeof w == "object" && !(w instanceof RegExp) && w.async) {
          if (!u.$async)
            throw new Error("async format in sync schema");
          return (0, me._)`await ${p}(${n})`;
        }
        return typeof y == "function" ? (0, me._)`${p}(${n})` : (0, me._)`${p}.test(${n})`;
      }
    }
  }
};
ti.default = u0;
Object.defineProperty(ei, "__esModule", { value: !0 });
const d0 = ti, f0 = [d0.default];
ei.default = f0;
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
Object.defineProperty($a, "__esModule", { value: !0 });
const h0 = ya, p0 = _a, m0 = ja, $0 = Ga, y0 = Ba, g0 = Za, _0 = ei, Vc = Xr, v0 = [
  $0.default,
  h0.default,
  p0.default,
  (0, m0.default)(!0),
  _0.default,
  Vc.metadataVocabulary,
  Vc.contentVocabulary,
  y0.default,
  g0.default
];
$a.default = v0;
var ri = {}, Us = {};
Object.defineProperty(Us, "__esModule", { value: !0 });
Us.DiscrError = void 0;
var Fc;
(function(e) {
  e.Tag = "tag", e.Mapping = "mapping";
})(Fc || (Us.DiscrError = Fc = {}));
Object.defineProperty(ri, "__esModule", { value: !0 });
const jr = Q, Lo = Us, zc = Me, w0 = xr, E0 = C, b0 = {
  message: ({ params: { discrError: e, tagName: t } }) => e === Lo.DiscrError.Tag ? `tag "${t}" must be string` : `value of tag "${t}" must be in oneOf`,
  params: ({ params: { discrError: e, tag: t, tagName: r } }) => (0, jr._)`{error: ${e}, tag: ${r}, tagValue: ${t}}`
}, S0 = {
  keyword: "discriminator",
  type: "object",
  schemaType: "object",
  error: b0,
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
    const c = t.let("valid", !1), d = t.const("tag", (0, jr._)`${r}${(0, jr.getProperty)(l)}`);
    t.if((0, jr._)`typeof ${d} == "string"`, () => u(), () => e.error(!1, { discrError: Lo.DiscrError.Tag, tag: d, tagName: l })), e.ok(c);
    function u() {
      const g = E();
      t.if(!1);
      for (const w in g)
        t.elseIf((0, jr._)`${d} === ${w}`), t.assign(c, h(g[w]));
      t.else(), e.error(!1, { discrError: Lo.DiscrError.Mapping, tag: d, tagName: l }), t.endIf();
    }
    function h(g) {
      const w = t.name("valid"), _ = e.subschema({ keyword: "oneOf", schemaProp: g }, w);
      return e.mergeEvaluated(_, jr.Name), w;
    }
    function E() {
      var g;
      const w = {}, _ = p(s);
      let y = !0;
      for (let T = 0; T < a.length; T++) {
        let R = a[T];
        if (R != null && R.$ref && !(0, E0.schemaHasRulesButRef)(R, o.self.RULES)) {
          const X = R.$ref;
          if (R = zc.resolveRef.call(o.self, o.schemaEnv.root, o.baseId, X), R instanceof zc.SchemaEnv && (R = R.schema), R === void 0)
            throw new w0.default(o.opts.uriResolver, o.baseId, X);
        }
        const K = (g = R == null ? void 0 : R.properties) === null || g === void 0 ? void 0 : g[l];
        if (typeof K != "object")
          throw new Error(`discriminator: oneOf subschemas (or referenced schemas) must have "properties/${l}"`);
        y = y && (_ || p(R)), v(K, T);
      }
      if (!y)
        throw new Error(`discriminator: "${l}" must be required`);
      return w;
      function p({ required: T }) {
        return Array.isArray(T) && T.includes(l);
      }
      function v(T, R) {
        if (T.const)
          N(T.const, R);
        else if (T.enum)
          for (const K of T.enum)
            N(K, R);
        else
          throw new Error(`discriminator: "properties/${l}" must have "const" or "enum"`);
      }
      function N(T, R) {
        if (typeof T != "string" || T in w)
          throw new Error(`discriminator: "${l}" values must be unique strings`);
        w[T] = R;
      }
    }
  }
};
ri.default = S0;
var ni = {};
const P0 = "https://json-schema.org/draft/2020-12/schema", N0 = "https://json-schema.org/draft/2020-12/schema", T0 = {
  "https://json-schema.org/draft/2020-12/vocab/core": !0,
  "https://json-schema.org/draft/2020-12/vocab/applicator": !0,
  "https://json-schema.org/draft/2020-12/vocab/unevaluated": !0,
  "https://json-schema.org/draft/2020-12/vocab/validation": !0,
  "https://json-schema.org/draft/2020-12/vocab/meta-data": !0,
  "https://json-schema.org/draft/2020-12/vocab/format-annotation": !0,
  "https://json-schema.org/draft/2020-12/vocab/content": !0
}, R0 = "meta", O0 = "Core and Validation specifications meta-schema", I0 = [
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
], j0 = [
  "object",
  "boolean"
], A0 = "This meta-schema also defines keywords that have appeared in previous drafts in order to prevent incompatible extensions as they remain in common use.", k0 = {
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
}, C0 = {
  $schema: P0,
  $id: N0,
  $vocabulary: T0,
  $dynamicAnchor: R0,
  title: O0,
  allOf: I0,
  type: j0,
  $comment: A0,
  properties: k0
}, D0 = "https://json-schema.org/draft/2020-12/schema", M0 = "https://json-schema.org/draft/2020-12/meta/applicator", L0 = {
  "https://json-schema.org/draft/2020-12/vocab/applicator": !0
}, V0 = "meta", F0 = "Applicator vocabulary meta-schema", z0 = [
  "object",
  "boolean"
], U0 = {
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
}, q0 = {
  schemaArray: {
    type: "array",
    minItems: 1,
    items: {
      $dynamicRef: "#meta"
    }
  }
}, K0 = {
  $schema: D0,
  $id: M0,
  $vocabulary: L0,
  $dynamicAnchor: V0,
  title: F0,
  type: z0,
  properties: U0,
  $defs: q0
}, G0 = "https://json-schema.org/draft/2020-12/schema", H0 = "https://json-schema.org/draft/2020-12/meta/unevaluated", W0 = {
  "https://json-schema.org/draft/2020-12/vocab/unevaluated": !0
}, B0 = "meta", X0 = "Unevaluated applicator vocabulary meta-schema", J0 = [
  "object",
  "boolean"
], Y0 = {
  unevaluatedItems: {
    $dynamicRef: "#meta"
  },
  unevaluatedProperties: {
    $dynamicRef: "#meta"
  }
}, Z0 = {
  $schema: G0,
  $id: H0,
  $vocabulary: W0,
  $dynamicAnchor: B0,
  title: X0,
  type: J0,
  properties: Y0
}, Q0 = "https://json-schema.org/draft/2020-12/schema", x0 = "https://json-schema.org/draft/2020-12/meta/content", eg = {
  "https://json-schema.org/draft/2020-12/vocab/content": !0
}, tg = "meta", rg = "Content vocabulary meta-schema", ng = [
  "object",
  "boolean"
], sg = {
  contentEncoding: {
    type: "string"
  },
  contentMediaType: {
    type: "string"
  },
  contentSchema: {
    $dynamicRef: "#meta"
  }
}, og = {
  $schema: Q0,
  $id: x0,
  $vocabulary: eg,
  $dynamicAnchor: tg,
  title: rg,
  type: ng,
  properties: sg
}, ag = "https://json-schema.org/draft/2020-12/schema", ig = "https://json-schema.org/draft/2020-12/meta/core", cg = {
  "https://json-schema.org/draft/2020-12/vocab/core": !0
}, lg = "meta", ug = "Core vocabulary meta-schema", dg = [
  "object",
  "boolean"
], fg = {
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
}, hg = {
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
}, pg = {
  $schema: ag,
  $id: ig,
  $vocabulary: cg,
  $dynamicAnchor: lg,
  title: ug,
  type: dg,
  properties: fg,
  $defs: hg
}, mg = "https://json-schema.org/draft/2020-12/schema", $g = "https://json-schema.org/draft/2020-12/meta/format-annotation", yg = {
  "https://json-schema.org/draft/2020-12/vocab/format-annotation": !0
}, gg = "meta", _g = "Format vocabulary meta-schema for annotation results", vg = [
  "object",
  "boolean"
], wg = {
  format: {
    type: "string"
  }
}, Eg = {
  $schema: mg,
  $id: $g,
  $vocabulary: yg,
  $dynamicAnchor: gg,
  title: _g,
  type: vg,
  properties: wg
}, bg = "https://json-schema.org/draft/2020-12/schema", Sg = "https://json-schema.org/draft/2020-12/meta/meta-data", Pg = {
  "https://json-schema.org/draft/2020-12/vocab/meta-data": !0
}, Ng = "meta", Tg = "Meta-data vocabulary meta-schema", Rg = [
  "object",
  "boolean"
], Og = {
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
}, Ig = {
  $schema: bg,
  $id: Sg,
  $vocabulary: Pg,
  $dynamicAnchor: Ng,
  title: Tg,
  type: Rg,
  properties: Og
}, jg = "https://json-schema.org/draft/2020-12/schema", Ag = "https://json-schema.org/draft/2020-12/meta/validation", kg = {
  "https://json-schema.org/draft/2020-12/vocab/validation": !0
}, Cg = "meta", Dg = "Validation vocabulary meta-schema", Mg = [
  "object",
  "boolean"
], Lg = {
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
}, Vg = {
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
}, Fg = {
  $schema: jg,
  $id: Ag,
  $vocabulary: kg,
  $dynamicAnchor: Cg,
  title: Dg,
  type: Mg,
  properties: Lg,
  $defs: Vg
};
Object.defineProperty(ni, "__esModule", { value: !0 });
const zg = C0, Ug = K0, qg = Z0, Kg = og, Gg = pg, Hg = Eg, Wg = Ig, Bg = Fg, Xg = ["/properties"];
function Jg(e) {
  return [
    zg,
    Ug,
    qg,
    Kg,
    Gg,
    t(this, Hg),
    Wg,
    t(this, Bg)
  ].forEach((r) => this.addMetaSchema(r, void 0, !1)), this;
  function t(r, n) {
    return e ? r.$dataMetaSchema(n, Xg) : n;
  }
}
ni.default = Jg;
(function(e, t) {
  Object.defineProperty(t, "__esModule", { value: !0 }), t.MissingRefError = t.ValidationError = t.CodeGen = t.Name = t.nil = t.stringify = t.str = t._ = t.KeywordCxt = t.Ajv2020 = void 0;
  const r = Ql, n = $a, s = ri, o = ni, a = "https://json-schema.org/draft/2020-12/schema";
  class l extends r.default {
    constructor(g = {}) {
      super({
        ...g,
        dynamicRef: !0,
        next: !0,
        unevaluated: !0
      });
    }
    _addVocabularies() {
      super._addVocabularies(), n.default.forEach((g) => this.addVocabulary(g)), this.opts.discriminator && this.addKeyword(s.default);
    }
    _addDefaultMetaSchema() {
      super._addDefaultMetaSchema();
      const { $data: g, meta: w } = this.opts;
      w && (o.default.call(this, g), this.refs["http://json-schema.org/schema"] = a);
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
  var u = Mn;
  Object.defineProperty(t, "ValidationError", { enumerable: !0, get: function() {
    return u.default;
  } });
  var h = xr;
  Object.defineProperty(t, "MissingRefError", { enumerable: !0, get: function() {
    return h.default;
  } });
})(Io, Io.exports);
var Yg = Io.exports, Vo = { exports: {} }, td = {};
(function(e) {
  Object.defineProperty(e, "__esModule", { value: !0 }), e.formatNames = e.fastFormats = e.fullFormats = void 0;
  function t(F, G) {
    return { validate: F, compare: G };
  }
  e.fullFormats = {
    // date: http://tools.ietf.org/html/rfc3339#section-5.6
    date: t(o, a),
    // date-time: http://tools.ietf.org/html/rfc3339#section-5.6
    time: t(c(!0), d),
    "date-time": t(E(!0), g),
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
    regex: ge,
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
    byte: N,
    // signed 32 bit integer
    int32: { type: "number", validate: K },
    // signed 64 bit integer
    int64: { type: "number", validate: X },
    // C-type float
    float: { type: "number", validate: fe },
    // C-type double
    double: { type: "number", validate: fe },
    // hint to the UI to hide input strings
    password: !0,
    // unchecked string payload
    binary: !0
  }, e.fastFormats = {
    ...e.fullFormats,
    date: t(/^\d\d\d\d-[0-1]\d-[0-3]\d$/, a),
    time: t(/^(?:[0-2]\d:[0-5]\d:[0-5]\d|23:59:60)(?:\.\d+)?(?:z|[+-]\d\d(?::?\d\d)?)$/i, d),
    "date-time": t(/^\d\d\d\d-[0-1]\d-[0-3]\dt(?:[0-2]\d:[0-5]\d:[0-5]\d|23:59:60)(?:\.\d+)?(?:z|[+-]\d\d(?::?\d\d)?)$/i, g),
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
  function r(F) {
    return F % 4 === 0 && (F % 100 !== 0 || F % 400 === 0);
  }
  const n = /^(\d\d\d\d)-(\d\d)-(\d\d)$/, s = [0, 31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  function o(F) {
    const G = n.exec(F);
    if (!G)
      return !1;
    const oe = +G[1], H = +G[2], le = +G[3];
    return H >= 1 && H <= 12 && le >= 1 && le <= (H === 2 && r(oe) ? 29 : s[H]);
  }
  function a(F, G) {
    if (F && G)
      return F > G ? 1 : F < G ? -1 : 0;
  }
  const l = /^(\d\d):(\d\d):(\d\d(?:\.\d+)?)(z|([+-])(\d\d)(?::?(\d\d))?)?$/i;
  function c(F) {
    return function(oe) {
      const H = l.exec(oe);
      if (!H)
        return !1;
      const le = +H[1], k = +H[2], A = +H[3], z = H[4], M = H[5] === "-" ? -1 : 1, P = +(H[6] || 0), m = +(H[7] || 0);
      if (P > 23 || m > 59 || F && !z)
        return !1;
      if (le <= 23 && k <= 59 && A < 60)
        return !0;
      const S = k - m * M, $ = le - P * M - (S < 0 ? 1 : 0);
      return ($ === 23 || $ === -1) && (S === 59 || S === -1) && A < 61;
    };
  }
  function d(F, G) {
    if (!(F && G))
      return;
    const oe = (/* @__PURE__ */ new Date("2020-01-01T" + F)).valueOf(), H = (/* @__PURE__ */ new Date("2020-01-01T" + G)).valueOf();
    if (oe && H)
      return oe - H;
  }
  function u(F, G) {
    if (!(F && G))
      return;
    const oe = l.exec(F), H = l.exec(G);
    if (oe && H)
      return F = oe[1] + oe[2] + oe[3], G = H[1] + H[2] + H[3], F > G ? 1 : F < G ? -1 : 0;
  }
  const h = /t|\s/i;
  function E(F) {
    const G = c(F);
    return function(H) {
      const le = H.split(h);
      return le.length === 2 && o(le[0]) && G(le[1]);
    };
  }
  function g(F, G) {
    if (!(F && G))
      return;
    const oe = new Date(F).valueOf(), H = new Date(G).valueOf();
    if (oe && H)
      return oe - H;
  }
  function w(F, G) {
    if (!(F && G))
      return;
    const [oe, H] = F.split(h), [le, k] = G.split(h), A = a(oe, le);
    if (A !== void 0)
      return A || d(H, k);
  }
  const _ = /\/|:/, y = /^(?:[a-z][a-z0-9+\-.]*:)(?:\/?\/(?:(?:[a-z0-9\-._~!$&'()*+,;=:]|%[0-9a-f]{2})*@)?(?:\[(?:(?:(?:(?:[0-9a-f]{1,4}:){6}|::(?:[0-9a-f]{1,4}:){5}|(?:[0-9a-f]{1,4})?::(?:[0-9a-f]{1,4}:){4}|(?:(?:[0-9a-f]{1,4}:){0,1}[0-9a-f]{1,4})?::(?:[0-9a-f]{1,4}:){3}|(?:(?:[0-9a-f]{1,4}:){0,2}[0-9a-f]{1,4})?::(?:[0-9a-f]{1,4}:){2}|(?:(?:[0-9a-f]{1,4}:){0,3}[0-9a-f]{1,4})?::[0-9a-f]{1,4}:|(?:(?:[0-9a-f]{1,4}:){0,4}[0-9a-f]{1,4})?::)(?:[0-9a-f]{1,4}:[0-9a-f]{1,4}|(?:(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\.){3}(?:25[0-5]|2[0-4]\d|[01]?\d\d?))|(?:(?:[0-9a-f]{1,4}:){0,5}[0-9a-f]{1,4})?::[0-9a-f]{1,4}|(?:(?:[0-9a-f]{1,4}:){0,6}[0-9a-f]{1,4})?::)|[Vv][0-9a-f]+\.[a-z0-9\-._~!$&'()*+,;=:]+)\]|(?:(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\.){3}(?:25[0-5]|2[0-4]\d|[01]?\d\d?)|(?:[a-z0-9\-._~!$&'()*+,;=]|%[0-9a-f]{2})*)(?::\d*)?(?:\/(?:[a-z0-9\-._~!$&'()*+,;=:@]|%[0-9a-f]{2})*)*|\/(?:(?:[a-z0-9\-._~!$&'()*+,;=:@]|%[0-9a-f]{2})+(?:\/(?:[a-z0-9\-._~!$&'()*+,;=:@]|%[0-9a-f]{2})*)*)?|(?:[a-z0-9\-._~!$&'()*+,;=:@]|%[0-9a-f]{2})+(?:\/(?:[a-z0-9\-._~!$&'()*+,;=:@]|%[0-9a-f]{2})*)*)(?:\?(?:[a-z0-9\-._~!$&'()*+,;=:@/?]|%[0-9a-f]{2})*)?(?:#(?:[a-z0-9\-._~!$&'()*+,;=:@/?]|%[0-9a-f]{2})*)?$/i;
  function p(F) {
    return _.test(F) && y.test(F);
  }
  const v = /^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/gm;
  function N(F) {
    return v.lastIndex = 0, v.test(F);
  }
  const T = -2147483648, R = 2 ** 31 - 1;
  function K(F) {
    return Number.isInteger(F) && F <= R && F >= T;
  }
  function X(F) {
    return Number.isInteger(F);
  }
  function fe() {
    return !0;
  }
  const pe = /[^\\]\\Z/;
  function ge(F) {
    if (pe.test(F))
      return !1;
    try {
      return new RegExp(F), !0;
    } catch {
      return !1;
    }
  }
})(td);
var rd = {}, Fo = { exports: {} }, nd = {}, ot = {}, Jr = {}, Vn = {}, te = {}, An = {};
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
      return (v = this._str) !== null && v !== void 0 ? v : this._str = this._items.reduce((N, T) => `${N}${T}`, "");
    }
    get names() {
      var v;
      return (v = this._names) !== null && v !== void 0 ? v : this._names = this._items.reduce((N, T) => (T instanceof r && (N[T.str] = (N[T.str] || 0) + 1), N), {});
    }
  }
  e._Code = n, e.nil = new n("");
  function s(p, ...v) {
    const N = [p[0]];
    let T = 0;
    for (; T < v.length; )
      l(N, v[T]), N.push(p[++T]);
    return new n(N);
  }
  e._ = s;
  const o = new n("+");
  function a(p, ...v) {
    const N = [g(p[0])];
    let T = 0;
    for (; T < v.length; )
      N.push(o), l(N, v[T]), N.push(o, g(p[++T]));
    return c(N), new n(N);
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
        const N = d(p[v - 1], p[v + 1]);
        if (N !== void 0) {
          p.splice(v - 1, 3, N);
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
    return typeof p == "number" || typeof p == "boolean" || p === null ? p : g(Array.isArray(p) ? p.join(",") : p);
  }
  function E(p) {
    return new n(g(p));
  }
  e.stringify = E;
  function g(p) {
    return JSON.stringify(p).replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
  }
  e.safeStringify = g;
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
  function y(p) {
    return new n(p.toString());
  }
  e.regexpCode = y;
})(An);
var zo = {};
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
      const E = this.toName(d), { prefix: g } = E, w = (h = u.key) !== null && h !== void 0 ? h : u.ref;
      let _ = this._values[g];
      if (_) {
        const v = _.get(w);
        if (v)
          return v;
      } else
        _ = this._values[g] = /* @__PURE__ */ new Map();
      _.set(w, E);
      const y = this._scope[g] || (this._scope[g] = []), p = y.length;
      return y[p] = u.ref, E.setValue(u, { property: g, itemIndex: p }), E;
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
      let g = t.nil;
      for (const w in d) {
        const _ = d[w];
        if (!_)
          continue;
        const y = h[w] = h[w] || /* @__PURE__ */ new Map();
        _.forEach((p) => {
          if (y.has(p))
            return;
          y.set(p, n.Started);
          let v = u(p);
          if (v) {
            const N = this.opts.es5 ? e.varKinds.var : e.varKinds.const;
            g = (0, t._)`${g}${N} ${p} = ${v};${this.opts._n}`;
          } else if (v = E == null ? void 0 : E(p))
            g = (0, t._)`${g}${v}${this.opts._n}`;
          else
            throw new r(p);
          y.set(p, n.Completed);
        });
      }
      return g;
    }
  }
  e.ValueScope = l;
})(zo);
(function(e) {
  Object.defineProperty(e, "__esModule", { value: !0 }), e.or = e.and = e.not = e.CodeGen = e.operators = e.varKinds = e.ValueScopeName = e.ValueScope = e.Scope = e.Name = e.regexpCode = e.stringify = e.getProperty = e.nil = e.strConcat = e.str = e._ = void 0;
  const t = An, r = zo;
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
  var s = zo;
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
      return oe(i, this.rhs);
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
  class g extends o {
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
        I.optimizeNames(i, f) || (le(i, I.names), b.splice(O, 1));
      }
      return b.length > 0 ? this : void 0;
    }
    get names() {
      return this.nodes.reduce((i, f) => G(i, f.names), {});
    }
  }
  class w extends g {
    render(i) {
      return "{" + i._n + super.render(i) + "}" + i._n;
    }
  }
  class _ extends g {
  }
  class y extends w {
  }
  y.kind = "else";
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
        f = this.else = Array.isArray(b) ? new y(b) : b;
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
      return oe(i, this.condition), this.else && G(i, this.else.names), i;
    }
  }
  p.kind = "if";
  class v extends w {
  }
  v.kind = "for";
  class N extends v {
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
      const i = oe(super.names, this.from);
      return oe(i, this.to);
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
  class K extends w {
    constructor(i, f, b) {
      super(), this.name = i, this.args = f, this.async = b;
    }
    render(i) {
      return `${this.async ? "async " : ""}function ${this.name}(${this.args})` + super.render(i);
    }
  }
  K.kind = "func";
  class X extends g {
    render(i) {
      return "return " + super.render(i);
    }
  }
  X.kind = "return";
  class fe extends w {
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
  class pe extends w {
    constructor(i) {
      super(), this.error = i;
    }
    render(i) {
      return `catch(${this.error})` + super.render(i);
    }
  }
  pe.kind = "catch";
  class ge extends w {
    render(i) {
      return "finally" + super.render(i);
    }
  }
  ge.kind = "finally";
  class F {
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
      return this._elseNode(new y());
    }
    // end `if` statement (needed if gen.if was used only with condition)
    endIf() {
      return this._endBlockNode(p, y);
    }
    _for(i, f) {
      return this._blockNode(i), f && this.code(f).endFor(), this;
    }
    // a generic `for` clause (or statement if `forBody` is passed)
    for(i, f) {
      return this._for(new N(i), f);
    }
    // `for` statement for a range of values
    forRange(i, f, b, O, I = this.opts.es5 ? r.varKinds.var : r.varKinds.let) {
      const V = this._scope.toName(i);
      return this._for(new T(I, V, f, b), () => O(V));
    }
    // `for-of` statement (in es5 mode replace with a normal for loop)
    forOf(i, f, b, O = r.varKinds.const) {
      const I = this._scope.toName(i);
      if (this.opts.es5) {
        const V = f instanceof t.Name ? f : this.var("_arr", f);
        return this.forRange("_i", 0, (0, t._)`${V}.length`, (L) => {
          this.var(I, (0, t._)`${V}[${L}]`), b(I);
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
      const f = new X();
      if (this._blockNode(f), this.code(i), f.nodes.length !== 1)
        throw new Error('CodeGen: "return" should have one node');
      return this._endBlockNode(X);
    }
    // `try` statement
    try(i, f, b) {
      if (!f && !b)
        throw new Error('CodeGen: "try" without "catch" and "finally"');
      const O = new fe();
      if (this._blockNode(O), this.code(i), f) {
        const I = this.name("e");
        this._currNode = O.catch = new pe(I), f(I);
      }
      return b && (this._currNode = O.finally = new ge(), this.code(b)), this._endBlockNode(pe, ge);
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
      return this._blockNode(new K(i, f, b)), O && this.code(O).endFunc(), this;
    }
    // end function definition
    endFunc() {
      return this._endBlockNode(K);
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
  e.CodeGen = F;
  function G($, i) {
    for (const f in i)
      $[f] = ($[f] || 0) + (i[f] || 0);
    return $;
  }
  function oe($, i) {
    return i instanceof t._CodeOrName ? G($, i.names) : $;
  }
  function H($, i, f) {
    if ($ instanceof t.Name)
      return b($);
    if (!O($))
      return $;
    return new t._Code($._items.reduce((I, V) => (V instanceof t.Name && (V = b(V)), V instanceof t._Code ? I.push(...V._items) : I.push(V), I), []));
    function b(I) {
      const V = f[I.str];
      return V === void 0 || i[I.str] !== 1 ? I : (delete i[I.str], V);
    }
    function O(I) {
      return I instanceof t._Code && I._items.some((V) => V instanceof t.Name && i[V.str] === 1 && f[V.str] !== void 0);
    }
  }
  function le($, i) {
    for (const f in i)
      $[f] = ($[f] || 0) - (i[f] || 0);
  }
  function k($) {
    return typeof $ == "boolean" || typeof $ == "number" || $ === null ? !$ : (0, t._)`!${S($)}`;
  }
  e.not = k;
  const A = m(e.operators.AND);
  function z(...$) {
    return $.reduce(A);
  }
  e.and = z;
  const M = m(e.operators.OR);
  function P(...$) {
    return $.reduce(M);
  }
  e.or = P;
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
const ce = te, Zg = An;
function Qg(e) {
  const t = {};
  for (const r of e)
    t[r] = !0;
  return t;
}
D.toHash = Qg;
function xg(e, t) {
  return typeof t == "boolean" ? t : Object.keys(t).length === 0 ? !0 : (sd(e, t), !od(t, e.self.RULES.all));
}
D.alwaysValidSchema = xg;
function sd(e, t = e.schema) {
  const { opts: r, self: n } = e;
  if (!r.strictSchema || typeof t == "boolean")
    return;
  const s = n.RULES.keywords;
  for (const o in t)
    s[o] || cd(e, `unknown keyword: "${o}"`);
}
D.checkUnknownRules = sd;
function od(e, t) {
  if (typeof e == "boolean")
    return !e;
  for (const r in e)
    if (t[r])
      return !0;
  return !1;
}
D.schemaHasRules = od;
function e_(e, t) {
  if (typeof e == "boolean")
    return !e;
  for (const r in e)
    if (r !== "$ref" && t.all[r])
      return !0;
  return !1;
}
D.schemaHasRulesButRef = e_;
function t_({ topSchemaRef: e, schemaPath: t }, r, n, s) {
  if (!s) {
    if (typeof r == "number" || typeof r == "boolean")
      return r;
    if (typeof r == "string")
      return (0, ce._)`${r}`;
  }
  return (0, ce._)`${e}${t}${(0, ce.getProperty)(n)}`;
}
D.schemaRefOrVal = t_;
function r_(e) {
  return ad(decodeURIComponent(e));
}
D.unescapeFragment = r_;
function n_(e) {
  return encodeURIComponent(si(e));
}
D.escapeFragment = n_;
function si(e) {
  return typeof e == "number" ? `${e}` : e.replace(/~/g, "~0").replace(/\//g, "~1");
}
D.escapeJsonPointer = si;
function ad(e) {
  return e.replace(/~1/g, "/").replace(/~0/g, "~");
}
D.unescapeJsonPointer = ad;
function s_(e, t) {
  if (Array.isArray(e))
    for (const r of e)
      t(r);
  else
    t(e);
}
D.eachItem = s_;
function Uc({ mergeNames: e, mergeToName: t, mergeValues: r, resultToName: n }) {
  return (s, o, a, l) => {
    const c = a === void 0 ? o : a instanceof ce.Name ? (o instanceof ce.Name ? e(s, o, a) : t(s, o, a), a) : o instanceof ce.Name ? (t(s, a, o), o) : r(o, a);
    return l === ce.Name && !(c instanceof ce.Name) ? n(s, c) : c;
  };
}
D.mergeEvaluated = {
  props: Uc({
    mergeNames: (e, t, r) => e.if((0, ce._)`${r} !== true && ${t} !== undefined`, () => {
      e.if((0, ce._)`${t} === true`, () => e.assign(r, !0), () => e.assign(r, (0, ce._)`${r} || {}`).code((0, ce._)`Object.assign(${r}, ${t})`));
    }),
    mergeToName: (e, t, r) => e.if((0, ce._)`${r} !== true`, () => {
      t === !0 ? e.assign(r, !0) : (e.assign(r, (0, ce._)`${r} || {}`), oi(e, r, t));
    }),
    mergeValues: (e, t) => e === !0 ? !0 : { ...e, ...t },
    resultToName: id
  }),
  items: Uc({
    mergeNames: (e, t, r) => e.if((0, ce._)`${r} !== true && ${t} !== undefined`, () => e.assign(r, (0, ce._)`${t} === true ? true : ${r} > ${t} ? ${r} : ${t}`)),
    mergeToName: (e, t, r) => e.if((0, ce._)`${r} !== true`, () => e.assign(r, t === !0 ? !0 : (0, ce._)`${r} > ${t} ? ${r} : ${t}`)),
    mergeValues: (e, t) => e === !0 ? !0 : Math.max(e, t),
    resultToName: (e, t) => e.var("items", t)
  })
};
function id(e, t) {
  if (t === !0)
    return e.var("props", !0);
  const r = e.var("props", (0, ce._)`{}`);
  return t !== void 0 && oi(e, r, t), r;
}
D.evaluatedPropsToName = id;
function oi(e, t, r) {
  Object.keys(r).forEach((n) => e.assign((0, ce._)`${t}${(0, ce.getProperty)(n)}`, !0));
}
D.setEvaluated = oi;
const qc = {};
function o_(e, t) {
  return e.scopeValue("func", {
    ref: t,
    code: qc[t.code] || (qc[t.code] = new Zg._Code(t.code))
  });
}
D.useFunc = o_;
var Uo;
(function(e) {
  e[e.Num = 0] = "Num", e[e.Str = 1] = "Str";
})(Uo || (D.Type = Uo = {}));
function a_(e, t, r) {
  if (e instanceof ce.Name) {
    const n = t === Uo.Num;
    return r ? n ? (0, ce._)`"[" + ${e} + "]"` : (0, ce._)`"['" + ${e} + "']"` : n ? (0, ce._)`"/" + ${e}` : (0, ce._)`"/" + ${e}.replace(/~/g, "~0").replace(/\\//g, "~1")`;
  }
  return r ? (0, ce.getProperty)(e).toString() : "/" + si(e);
}
D.getErrorPath = a_;
function cd(e, t, r = e.opts.strictSchema) {
  if (r) {
    if (t = `strict mode: ${t}`, r === !0)
      throw new Error(t);
    e.self.logger.warn(t);
  }
}
D.checkStrictMode = cd;
var yt = {};
Object.defineProperty(yt, "__esModule", { value: !0 });
const Ie = te, i_ = {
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
yt.default = i_;
(function(e) {
  Object.defineProperty(e, "__esModule", { value: !0 }), e.extendErrors = e.resetErrorsCount = e.reportExtraError = e.reportError = e.keyword$DataError = e.keywordError = void 0;
  const t = te, r = D, n = yt;
  e.keywordError = {
    message: ({ keyword: y }) => (0, t.str)`must pass "${y}" keyword validation`
  }, e.keyword$DataError = {
    message: ({ keyword: y, schemaType: p }) => p ? (0, t.str)`"${y}" keyword must be ${p} ($data)` : (0, t.str)`"${y}" keyword is invalid ($data)`
  };
  function s(y, p = e.keywordError, v, N) {
    const { it: T } = y, { gen: R, compositeRule: K, allErrors: X } = T, fe = h(y, p, v);
    N ?? (K || X) ? c(R, fe) : d(T, (0, t._)`[${fe}]`);
  }
  e.reportError = s;
  function o(y, p = e.keywordError, v) {
    const { it: N } = y, { gen: T, compositeRule: R, allErrors: K } = N, X = h(y, p, v);
    c(T, X), R || K || d(N, n.default.vErrors);
  }
  e.reportExtraError = o;
  function a(y, p) {
    y.assign(n.default.errors, p), y.if((0, t._)`${n.default.vErrors} !== null`, () => y.if(p, () => y.assign((0, t._)`${n.default.vErrors}.length`, p), () => y.assign(n.default.vErrors, null)));
  }
  e.resetErrorsCount = a;
  function l({ gen: y, keyword: p, schemaValue: v, data: N, errsCount: T, it: R }) {
    if (T === void 0)
      throw new Error("ajv implementation error");
    const K = y.name("err");
    y.forRange("i", T, n.default.errors, (X) => {
      y.const(K, (0, t._)`${n.default.vErrors}[${X}]`), y.if((0, t._)`${K}.instancePath === undefined`, () => y.assign((0, t._)`${K}.instancePath`, (0, t.strConcat)(n.default.instancePath, R.errorPath))), y.assign((0, t._)`${K}.schemaPath`, (0, t.str)`${R.errSchemaPath}/${p}`), R.opts.verbose && (y.assign((0, t._)`${K}.schema`, v), y.assign((0, t._)`${K}.data`, N));
    });
  }
  e.extendErrors = l;
  function c(y, p) {
    const v = y.const("err", p);
    y.if((0, t._)`${n.default.vErrors} === null`, () => y.assign(n.default.vErrors, (0, t._)`[${v}]`), (0, t._)`${n.default.vErrors}.push(${v})`), y.code((0, t._)`${n.default.errors}++`);
  }
  function d(y, p) {
    const { gen: v, validateName: N, schemaEnv: T } = y;
    T.$async ? v.throw((0, t._)`new ${y.ValidationError}(${p})`) : (v.assign((0, t._)`${N}.errors`, p), v.return(!1));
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
  function h(y, p, v) {
    const { createErrors: N } = y.it;
    return N === !1 ? (0, t._)`{}` : E(y, p, v);
  }
  function E(y, p, v = {}) {
    const { gen: N, it: T } = y, R = [
      g(T, v),
      w(y, v)
    ];
    return _(y, p, R), N.object(...R);
  }
  function g({ errorPath: y }, { instancePath: p }) {
    const v = p ? (0, t.str)`${y}${(0, r.getErrorPath)(p, r.Type.Str)}` : y;
    return [n.default.instancePath, (0, t.strConcat)(n.default.instancePath, v)];
  }
  function w({ keyword: y, it: { errSchemaPath: p } }, { schemaPath: v, parentSchema: N }) {
    let T = N ? p : (0, t.str)`${p}/${y}`;
    return v && (T = (0, t.str)`${T}${(0, r.getErrorPath)(v, r.Type.Str)}`), [u.schemaPath, T];
  }
  function _(y, { params: p, message: v }, N) {
    const { keyword: T, data: R, schemaValue: K, it: X } = y, { opts: fe, propertyName: pe, topSchemaRef: ge, schemaPath: F } = X;
    N.push([u.keyword, T], [u.params, typeof p == "function" ? p(y) : p || (0, t._)`{}`]), fe.messages && N.push([u.message, typeof v == "function" ? v(y) : v]), fe.verbose && N.push([u.schema, K], [u.parentSchema, (0, t._)`${ge}${F}`], [n.default.data, R]), pe && N.push([u.propertyName, pe]);
  }
})(Vn);
Object.defineProperty(Jr, "__esModule", { value: !0 });
Jr.boolOrEmptySchema = Jr.topBoolOrEmptySchema = void 0;
const c_ = Vn, l_ = te, u_ = yt, d_ = {
  message: "boolean schema is false"
};
function f_(e) {
  const { gen: t, schema: r, validateName: n } = e;
  r === !1 ? ld(e, !1) : typeof r == "object" && r.$async === !0 ? t.return(u_.default.data) : (t.assign((0, l_._)`${n}.errors`, null), t.return(!0));
}
Jr.topBoolOrEmptySchema = f_;
function h_(e, t) {
  const { gen: r, schema: n } = e;
  n === !1 ? (r.var(t, !1), ld(e)) : r.var(t, !0);
}
Jr.boolOrEmptySchema = h_;
function ld(e, t) {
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
  (0, c_.reportError)(s, d_, void 0, t);
}
var ve = {}, br = {};
Object.defineProperty(br, "__esModule", { value: !0 });
br.getRules = br.isJSONType = void 0;
const p_ = ["string", "number", "integer", "boolean", "null", "object", "array"], m_ = new Set(p_);
function $_(e) {
  return typeof e == "string" && m_.has(e);
}
br.isJSONType = $_;
function y_() {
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
br.getRules = y_;
var Pt = {};
Object.defineProperty(Pt, "__esModule", { value: !0 });
Pt.shouldUseRule = Pt.shouldUseGroup = Pt.schemaHasRulesForType = void 0;
function g_({ schema: e, self: t }, r) {
  const n = t.RULES.types[r];
  return n && n !== !0 && ud(e, n);
}
Pt.schemaHasRulesForType = g_;
function ud(e, t) {
  return t.rules.some((r) => dd(e, r));
}
Pt.shouldUseGroup = ud;
function dd(e, t) {
  var r;
  return e[t.keyword] !== void 0 || ((r = t.definition.implements) === null || r === void 0 ? void 0 : r.some((n) => e[n] !== void 0));
}
Pt.shouldUseRule = dd;
Object.defineProperty(ve, "__esModule", { value: !0 });
ve.reportTypeError = ve.checkDataTypes = ve.checkDataType = ve.coerceAndCheckDataType = ve.getJSONTypes = ve.getSchemaTypes = ve.DataType = void 0;
const __ = br, v_ = Pt, w_ = Vn, ee = te, fd = D;
var Kr;
(function(e) {
  e[e.Correct = 0] = "Correct", e[e.Wrong = 1] = "Wrong";
})(Kr || (ve.DataType = Kr = {}));
function E_(e) {
  const t = hd(e.type);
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
ve.getSchemaTypes = E_;
function hd(e) {
  const t = Array.isArray(e) ? e : e ? [e] : [];
  if (t.every(__.isJSONType))
    return t;
  throw new Error("type must be JSONType or JSONType[]: " + t.join(","));
}
ve.getJSONTypes = hd;
function b_(e, t) {
  const { gen: r, data: n, opts: s } = e, o = S_(t, s.coerceTypes), a = t.length > 0 && !(o.length === 0 && t.length === 1 && (0, v_.schemaHasRulesForType)(e, t[0]));
  if (a) {
    const l = ai(t, n, s.strictNumbers, Kr.Wrong);
    r.if(l, () => {
      o.length ? P_(e, t, o) : ii(e);
    });
  }
  return a;
}
ve.coerceAndCheckDataType = b_;
const pd = /* @__PURE__ */ new Set(["string", "number", "integer", "boolean", "null"]);
function S_(e, t) {
  return t ? e.filter((r) => pd.has(r) || t === "array" && r === "array") : [];
}
function P_(e, t, r) {
  const { gen: n, data: s, opts: o } = e, a = n.let("dataType", (0, ee._)`typeof ${s}`), l = n.let("coerced", (0, ee._)`undefined`);
  o.coerceTypes === "array" && n.if((0, ee._)`${a} == 'object' && Array.isArray(${s}) && ${s}.length == 1`, () => n.assign(s, (0, ee._)`${s}[0]`).assign(a, (0, ee._)`typeof ${s}`).if(ai(t, s, o.strictNumbers), () => n.assign(l, s))), n.if((0, ee._)`${l} !== undefined`);
  for (const d of r)
    (pd.has(d) || d === "array" && o.coerceTypes === "array") && c(d);
  n.else(), ii(e), n.endIf(), n.if((0, ee._)`${l} !== undefined`, () => {
    n.assign(s, l), N_(e, l);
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
function N_({ gen: e, parentData: t, parentDataProperty: r }, n) {
  e.if((0, ee._)`${t} !== undefined`, () => e.assign((0, ee._)`${t}[${r}]`, n));
}
function qo(e, t, r, n = Kr.Correct) {
  const s = n === Kr.Correct ? ee.operators.EQ : ee.operators.NEQ;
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
  return n === Kr.Correct ? o : (0, ee.not)(o);
  function a(l = ee.nil) {
    return (0, ee.and)((0, ee._)`typeof ${t} == "number"`, l, r ? (0, ee._)`isFinite(${t})` : ee.nil);
  }
}
ve.checkDataType = qo;
function ai(e, t, r, n) {
  if (e.length === 1)
    return qo(e[0], t, r, n);
  let s;
  const o = (0, fd.toHash)(e);
  if (o.array && o.object) {
    const a = (0, ee._)`typeof ${t} != "object"`;
    s = o.null ? a : (0, ee._)`!${t} || ${a}`, delete o.null, delete o.array, delete o.object;
  } else
    s = ee.nil;
  o.number && delete o.integer;
  for (const a in o)
    s = (0, ee.and)(s, qo(a, t, r, n));
  return s;
}
ve.checkDataTypes = ai;
const T_ = {
  message: ({ schema: e }) => `must be ${e}`,
  params: ({ schema: e, schemaValue: t }) => typeof e == "string" ? (0, ee._)`{type: ${e}}` : (0, ee._)`{type: ${t}}`
};
function ii(e) {
  const t = R_(e);
  (0, w_.reportError)(t, T_);
}
ve.reportTypeError = ii;
function R_(e) {
  const { gen: t, data: r, schema: n } = e, s = (0, fd.schemaRefOrVal)(e, n, "type");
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
var qs = {};
Object.defineProperty(qs, "__esModule", { value: !0 });
qs.assignDefaults = void 0;
const Rr = te, O_ = D;
function I_(e, t) {
  const { properties: r, items: n } = e.schema;
  if (t === "object" && r)
    for (const s in r)
      Kc(e, s, r[s].default);
  else t === "array" && Array.isArray(n) && n.forEach((s, o) => Kc(e, o, s.default));
}
qs.assignDefaults = I_;
function Kc(e, t, r) {
  const { gen: n, compositeRule: s, data: o, opts: a } = e;
  if (r === void 0)
    return;
  const l = (0, Rr._)`${o}${(0, Rr.getProperty)(t)}`;
  if (s) {
    (0, O_.checkStrictMode)(e, `default is ignored for: ${l}`);
    return;
  }
  let c = (0, Rr._)`${l} === undefined`;
  a.useDefaults === "empty" && (c = (0, Rr._)`${c} || ${l} === null || ${l} === ""`), n.if(c, (0, Rr._)`${l} = ${(0, Rr.stringify)(r)}`);
}
var mt = {}, ne = {};
Object.defineProperty(ne, "__esModule", { value: !0 });
ne.validateUnion = ne.validateArray = ne.usePattern = ne.callValidateCode = ne.schemaProperties = ne.allSchemaProperties = ne.noPropertyInData = ne.propertyInData = ne.isOwnProperty = ne.hasPropFunc = ne.reportMissingProp = ne.checkMissingProp = ne.checkReportMissingProp = void 0;
const de = te, ci = D, kt = yt, j_ = D;
function A_(e, t) {
  const { gen: r, data: n, it: s } = e;
  r.if(ui(r, n, t, s.opts.ownProperties), () => {
    e.setParams({ missingProperty: (0, de._)`${t}` }, !0), e.error();
  });
}
ne.checkReportMissingProp = A_;
function k_({ gen: e, data: t, it: { opts: r } }, n, s) {
  return (0, de.or)(...n.map((o) => (0, de.and)(ui(e, t, o, r.ownProperties), (0, de._)`${s} = ${o}`)));
}
ne.checkMissingProp = k_;
function C_(e, t) {
  e.setParams({ missingProperty: t }, !0), e.error();
}
ne.reportMissingProp = C_;
function md(e) {
  return e.scopeValue("func", {
    // eslint-disable-next-line @typescript-eslint/unbound-method
    ref: Object.prototype.hasOwnProperty,
    code: (0, de._)`Object.prototype.hasOwnProperty`
  });
}
ne.hasPropFunc = md;
function li(e, t, r) {
  return (0, de._)`${md(e)}.call(${t}, ${r})`;
}
ne.isOwnProperty = li;
function D_(e, t, r, n) {
  const s = (0, de._)`${t}${(0, de.getProperty)(r)} !== undefined`;
  return n ? (0, de._)`${s} && ${li(e, t, r)}` : s;
}
ne.propertyInData = D_;
function ui(e, t, r, n) {
  const s = (0, de._)`${t}${(0, de.getProperty)(r)} === undefined`;
  return n ? (0, de.or)(s, (0, de.not)(li(e, t, r))) : s;
}
ne.noPropertyInData = ui;
function $d(e) {
  return e ? Object.keys(e).filter((t) => t !== "__proto__") : [];
}
ne.allSchemaProperties = $d;
function M_(e, t) {
  return $d(t).filter((r) => !(0, ci.alwaysValidSchema)(e, t[r]));
}
ne.schemaProperties = M_;
function L_({ schemaCode: e, data: t, it: { gen: r, topSchemaRef: n, schemaPath: s, errorPath: o }, it: a }, l, c, d) {
  const u = d ? (0, de._)`${e}, ${t}, ${n}${s}` : t, h = [
    [kt.default.instancePath, (0, de.strConcat)(kt.default.instancePath, o)],
    [kt.default.parentData, a.parentData],
    [kt.default.parentDataProperty, a.parentDataProperty],
    [kt.default.rootData, kt.default.rootData]
  ];
  a.opts.dynamicRef && h.push([kt.default.dynamicAnchors, kt.default.dynamicAnchors]);
  const E = (0, de._)`${u}, ${r.object(...h)}`;
  return c !== de.nil ? (0, de._)`${l}.call(${c}, ${E})` : (0, de._)`${l}(${E})`;
}
ne.callValidateCode = L_;
const V_ = (0, de._)`new RegExp`;
function F_({ gen: e, it: { opts: t } }, r) {
  const n = t.unicodeRegExp ? "u" : "", { regExp: s } = t.code, o = s(r, n);
  return e.scopeValue("pattern", {
    key: o.toString(),
    ref: o,
    code: (0, de._)`${s.code === "new RegExp" ? V_ : (0, j_.useFunc)(e, s)}(${r}, ${n})`
  });
}
ne.usePattern = F_;
function z_(e) {
  const { gen: t, data: r, keyword: n, it: s } = e, o = t.name("valid");
  if (s.allErrors) {
    const l = t.let("valid", !0);
    return a(() => t.assign(l, !1)), l;
  }
  return t.var(o, !0), a(() => t.break()), o;
  function a(l) {
    const c = t.const("len", (0, de._)`${r}.length`);
    t.forRange("i", 0, c, (d) => {
      e.subschema({
        keyword: n,
        dataProp: d,
        dataPropType: ci.Type.Num
      }, o), t.if((0, de.not)(o), l);
    });
  }
}
ne.validateArray = z_;
function U_(e) {
  const { gen: t, schema: r, keyword: n, it: s } = e;
  if (!Array.isArray(r))
    throw new Error("ajv implementation error");
  if (r.some((c) => (0, ci.alwaysValidSchema)(s, c)) && !s.opts.unevaluated)
    return;
  const a = t.let("valid", !1), l = t.name("_valid");
  t.block(() => r.forEach((c, d) => {
    const u = e.subschema({
      keyword: n,
      schemaProp: d,
      compositeRule: !0
    }, l);
    t.assign(a, (0, de._)`${a} || ${l}`), e.mergeValidEvaluated(u, l) || t.if((0, de.not)(a));
  })), e.result(a, () => e.reset(), () => e.error(!0));
}
ne.validateUnion = U_;
Object.defineProperty(mt, "__esModule", { value: !0 });
mt.validateKeywordUsage = mt.validSchemaType = mt.funcKeywordCode = mt.macroKeywordCode = void 0;
const De = te, dr = yt, q_ = ne, K_ = Vn;
function G_(e, t) {
  const { gen: r, keyword: n, schema: s, parentSchema: o, it: a } = e, l = t.macro.call(a.self, s, o, a), c = yd(r, n, l);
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
mt.macroKeywordCode = G_;
function H_(e, t) {
  var r;
  const { gen: n, keyword: s, schema: o, parentSchema: a, $data: l, it: c } = e;
  B_(c, t);
  const d = !l && t.compile ? t.compile.call(c.self, o, a, c) : t.validate, u = yd(n, s, d), h = n.let("valid");
  e.block$data(h, E), e.ok((r = t.valid) !== null && r !== void 0 ? r : h);
  function E() {
    if (t.errors === !1)
      _(), t.modifying && Gc(e), y(() => e.error());
    else {
      const p = t.async ? g() : w();
      t.modifying && Gc(e), y(() => W_(e, p));
    }
  }
  function g() {
    const p = n.let("ruleErrs", null);
    return n.try(() => _((0, De._)`await `), (v) => n.assign(h, !1).if((0, De._)`${v} instanceof ${c.ValidationError}`, () => n.assign(p, (0, De._)`${v}.errors`), () => n.throw(v))), p;
  }
  function w() {
    const p = (0, De._)`${u}.errors`;
    return n.assign(p, null), _(De.nil), p;
  }
  function _(p = t.async ? (0, De._)`await ` : De.nil) {
    const v = c.opts.passContext ? dr.default.this : dr.default.self, N = !("compile" in t && !l || t.schema === !1);
    n.assign(h, (0, De._)`${p}${(0, q_.callValidateCode)(e, u, v, N)}`, t.modifying);
  }
  function y(p) {
    var v;
    n.if((0, De.not)((v = t.valid) !== null && v !== void 0 ? v : h), p);
  }
}
mt.funcKeywordCode = H_;
function Gc(e) {
  const { gen: t, data: r, it: n } = e;
  t.if(n.parentData, () => t.assign(r, (0, De._)`${n.parentData}[${n.parentDataProperty}]`));
}
function W_(e, t) {
  const { gen: r } = e;
  r.if((0, De._)`Array.isArray(${t})`, () => {
    r.assign(dr.default.vErrors, (0, De._)`${dr.default.vErrors} === null ? ${t} : ${dr.default.vErrors}.concat(${t})`).assign(dr.default.errors, (0, De._)`${dr.default.vErrors}.length`), (0, K_.extendErrors)(e);
  }, () => e.error());
}
function B_({ schemaEnv: e }, t) {
  if (t.async && !e.$async)
    throw new Error("async keyword in sync schema");
}
function yd(e, t, r) {
  if (r === void 0)
    throw new Error(`keyword "${t}" failed to compile`);
  return e.scopeValue("keyword", typeof r == "function" ? { ref: r } : { ref: r, code: (0, De.stringify)(r) });
}
function X_(e, t, r = !1) {
  return !t.length || t.some((n) => n === "array" ? Array.isArray(e) : n === "object" ? e && typeof e == "object" && !Array.isArray(e) : typeof e == n || r && typeof e > "u");
}
mt.validSchemaType = X_;
function J_({ schema: e, opts: t, self: r, errSchemaPath: n }, s, o) {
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
mt.validateKeywordUsage = J_;
var Gt = {};
Object.defineProperty(Gt, "__esModule", { value: !0 });
Gt.extendSubschemaMode = Gt.extendSubschemaData = Gt.getSubschema = void 0;
const ft = te, gd = D;
function Y_(e, { keyword: t, schemaProp: r, schema: n, schemaPath: s, errSchemaPath: o, topSchemaRef: a }) {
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
      errSchemaPath: `${e.errSchemaPath}/${t}/${(0, gd.escapeFragment)(r)}`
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
Gt.getSubschema = Y_;
function Z_(e, t, { dataProp: r, dataPropType: n, data: s, dataTypes: o, propertyName: a }) {
  if (s !== void 0 && r !== void 0)
    throw new Error('both "data" and "dataProp" passed, only one allowed');
  const { gen: l } = t;
  if (r !== void 0) {
    const { errorPath: d, dataPathArr: u, opts: h } = t, E = l.let("data", (0, ft._)`${t.data}${(0, ft.getProperty)(r)}`, !0);
    c(E), e.errorPath = (0, ft.str)`${d}${(0, gd.getErrorPath)(r, n, h.jsPropertySyntax)}`, e.parentDataProperty = (0, ft._)`${r}`, e.dataPathArr = [...u, e.parentDataProperty];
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
Gt.extendSubschemaData = Z_;
function Q_(e, { jtdDiscriminator: t, jtdMetadata: r, compositeRule: n, createErrors: s, allErrors: o }) {
  n !== void 0 && (e.compositeRule = n), s !== void 0 && (e.createErrors = s), o !== void 0 && (e.allErrors = o), e.jtdDiscriminator = t, e.jtdMetadata = r;
}
Gt.extendSubschemaMode = Q_;
var Ne = {}, _d = { exports: {} }, Ut = _d.exports = function(e, t, r) {
  typeof t == "function" && (r = t, t = {}), r = t.cb || r;
  var n = typeof r == "function" ? r : r.pre || function() {
  }, s = r.post || function() {
  };
  ps(t, n, s, e, "", e);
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
function ps(e, t, r, n, s, o, a, l, c, d) {
  if (n && typeof n == "object" && !Array.isArray(n)) {
    t(n, s, o, a, l, c, d);
    for (var u in n) {
      var h = n[u];
      if (Array.isArray(h)) {
        if (u in Ut.arrayKeywords)
          for (var E = 0; E < h.length; E++)
            ps(e, t, r, h[E], s + "/" + u + "/" + E, o, s, u, n, E);
      } else if (u in Ut.propsKeywords) {
        if (h && typeof h == "object")
          for (var g in h)
            ps(e, t, r, h[g], s + "/" + u + "/" + x_(g), o, s, u, n, g);
      } else (u in Ut.keywords || e.allKeys && !(u in Ut.skipKeywords)) && ps(e, t, r, h, s + "/" + u, o, s, u, n);
    }
    r(n, s, o, a, l, c, d);
  }
}
function x_(e) {
  return e.replace(/~/g, "~0").replace(/\//g, "~1");
}
var ev = _d.exports;
Object.defineProperty(Ne, "__esModule", { value: !0 });
Ne.getSchemaRefs = Ne.resolveUrl = Ne.normalizeId = Ne._getFullPath = Ne.getFullPath = Ne.inlineRef = void 0;
const tv = D, rv = Ds, nv = ev, sv = /* @__PURE__ */ new Set([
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
function ov(e, t = !0) {
  return typeof e == "boolean" ? !0 : t === !0 ? !Ko(e) : t ? vd(e) <= t : !1;
}
Ne.inlineRef = ov;
const av = /* @__PURE__ */ new Set([
  "$ref",
  "$recursiveRef",
  "$recursiveAnchor",
  "$dynamicRef",
  "$dynamicAnchor"
]);
function Ko(e) {
  for (const t in e) {
    if (av.has(t))
      return !0;
    const r = e[t];
    if (Array.isArray(r) && r.some(Ko) || typeof r == "object" && Ko(r))
      return !0;
  }
  return !1;
}
function vd(e) {
  let t = 0;
  for (const r in e) {
    if (r === "$ref")
      return 1 / 0;
    if (t++, !sv.has(r) && (typeof e[r] == "object" && (0, tv.eachItem)(e[r], (n) => t += vd(n)), t === 1 / 0))
      return 1 / 0;
  }
  return t;
}
function wd(e, t = "", r) {
  r !== !1 && (t = Gr(t));
  const n = e.parse(t);
  return Ed(e, n);
}
Ne.getFullPath = wd;
function Ed(e, t) {
  return e.serialize(t).split("#")[0] + "#";
}
Ne._getFullPath = Ed;
const iv = /#\/?$/;
function Gr(e) {
  return e ? e.replace(iv, "") : "";
}
Ne.normalizeId = Gr;
function cv(e, t, r) {
  return r = Gr(r), e.resolve(t, r);
}
Ne.resolveUrl = cv;
const lv = /^[a-z_][-a-z0-9._]*$/i;
function uv(e, t) {
  if (typeof e == "boolean")
    return {};
  const { schemaId: r, uriResolver: n } = this.opts, s = Gr(e[r] || t), o = { "": s }, a = wd(n, s, !1), l = {}, c = /* @__PURE__ */ new Set();
  return nv(e, { allKeys: !0 }, (h, E, g, w) => {
    if (w === void 0)
      return;
    const _ = a + E;
    let y = o[w];
    typeof h[r] == "string" && (y = p.call(this, h[r])), v.call(this, h.$anchor), v.call(this, h.$dynamicAnchor), o[E] = y;
    function p(N) {
      const T = this.opts.uriResolver.resolve;
      if (N = Gr(y ? T(y, N) : N), c.has(N))
        throw u(N);
      c.add(N);
      let R = this.refs[N];
      return typeof R == "string" && (R = this.refs[R]), typeof R == "object" ? d(h, R.schema, N) : N !== Gr(_) && (N[0] === "#" ? (d(h, l[N], N), l[N] = h) : this.refs[N] = _), N;
    }
    function v(N) {
      if (typeof N == "string") {
        if (!lv.test(N))
          throw new Error(`invalid anchor "${N}"`);
        p.call(this, `#${N}`);
      }
    }
  }), l;
  function d(h, E, g) {
    if (E !== void 0 && !rv(h, E))
      throw u(g);
  }
  function u(h) {
    return new Error(`reference "${h}" resolves to more than one schema`);
  }
}
Ne.getSchemaRefs = uv;
Object.defineProperty(ot, "__esModule", { value: !0 });
ot.getData = ot.KeywordCxt = ot.validateFunctionCode = void 0;
const bd = Jr, Hc = ve, di = Pt, Ps = ve, dv = qs, Sn = mt, uo = Gt, q = te, B = yt, fv = Ne, Nt = D, pn = Vn;
function hv(e) {
  if (Nd(e) && (Td(e), Pd(e))) {
    $v(e);
    return;
  }
  Sd(e, () => (0, bd.topBoolOrEmptySchema)(e));
}
ot.validateFunctionCode = hv;
function Sd({ gen: e, validateName: t, schema: r, schemaEnv: n, opts: s }, o) {
  s.code.es5 ? e.func(t, (0, q._)`${B.default.data}, ${B.default.valCxt}`, n.$async, () => {
    e.code((0, q._)`"use strict"; ${Wc(r, s)}`), mv(e, s), e.code(o);
  }) : e.func(t, (0, q._)`${B.default.data}, ${pv(s)}`, n.$async, () => e.code(Wc(r, s)).code(o));
}
function pv(e) {
  return (0, q._)`{${B.default.instancePath}="", ${B.default.parentData}, ${B.default.parentDataProperty}, ${B.default.rootData}=${B.default.data}${e.dynamicRef ? (0, q._)`, ${B.default.dynamicAnchors}={}` : q.nil}}={}`;
}
function mv(e, t) {
  e.if(B.default.valCxt, () => {
    e.var(B.default.instancePath, (0, q._)`${B.default.valCxt}.${B.default.instancePath}`), e.var(B.default.parentData, (0, q._)`${B.default.valCxt}.${B.default.parentData}`), e.var(B.default.parentDataProperty, (0, q._)`${B.default.valCxt}.${B.default.parentDataProperty}`), e.var(B.default.rootData, (0, q._)`${B.default.valCxt}.${B.default.rootData}`), t.dynamicRef && e.var(B.default.dynamicAnchors, (0, q._)`${B.default.valCxt}.${B.default.dynamicAnchors}`);
  }, () => {
    e.var(B.default.instancePath, (0, q._)`""`), e.var(B.default.parentData, (0, q._)`undefined`), e.var(B.default.parentDataProperty, (0, q._)`undefined`), e.var(B.default.rootData, B.default.data), t.dynamicRef && e.var(B.default.dynamicAnchors, (0, q._)`{}`);
  });
}
function $v(e) {
  const { schema: t, opts: r, gen: n } = e;
  Sd(e, () => {
    r.$comment && t.$comment && Od(e), wv(e), n.let(B.default.vErrors, null), n.let(B.default.errors, 0), r.unevaluated && yv(e), Rd(e), Sv(e);
  });
}
function yv(e) {
  const { gen: t, validateName: r } = e;
  e.evaluated = t.const("evaluated", (0, q._)`${r}.evaluated`), t.if((0, q._)`${e.evaluated}.dynamicProps`, () => t.assign((0, q._)`${e.evaluated}.props`, (0, q._)`undefined`)), t.if((0, q._)`${e.evaluated}.dynamicItems`, () => t.assign((0, q._)`${e.evaluated}.items`, (0, q._)`undefined`));
}
function Wc(e, t) {
  const r = typeof e == "object" && e[t.schemaId];
  return r && (t.code.source || t.code.process) ? (0, q._)`/*# sourceURL=${r} */` : q.nil;
}
function gv(e, t) {
  if (Nd(e) && (Td(e), Pd(e))) {
    _v(e, t);
    return;
  }
  (0, bd.boolOrEmptySchema)(e, t);
}
function Pd({ schema: e, self: t }) {
  if (typeof e == "boolean")
    return !e;
  for (const r in e)
    if (t.RULES.all[r])
      return !0;
  return !1;
}
function Nd(e) {
  return typeof e.schema != "boolean";
}
function _v(e, t) {
  const { schema: r, gen: n, opts: s } = e;
  s.$comment && r.$comment && Od(e), Ev(e), bv(e);
  const o = n.const("_errs", B.default.errors);
  Rd(e, o), n.var(t, (0, q._)`${o} === ${B.default.errors}`);
}
function Td(e) {
  (0, Nt.checkUnknownRules)(e), vv(e);
}
function Rd(e, t) {
  if (e.opts.jtd)
    return Bc(e, [], !1, t);
  const r = (0, Hc.getSchemaTypes)(e.schema), n = (0, Hc.coerceAndCheckDataType)(e, r);
  Bc(e, r, !n, t);
}
function vv(e) {
  const { schema: t, errSchemaPath: r, opts: n, self: s } = e;
  t.$ref && n.ignoreKeywordsWithRef && (0, Nt.schemaHasRulesButRef)(t, s.RULES) && s.logger.warn(`$ref: keywords ignored in schema at path "${r}"`);
}
function wv(e) {
  const { schema: t, opts: r } = e;
  t.default !== void 0 && r.useDefaults && r.strictSchema && (0, Nt.checkStrictMode)(e, "default is ignored in the schema root");
}
function Ev(e) {
  const t = e.schema[e.opts.schemaId];
  t && (e.baseId = (0, fv.resolveUrl)(e.opts.uriResolver, e.baseId, t));
}
function bv(e) {
  if (e.schema.$async && !e.schemaEnv.$async)
    throw new Error("async schema in sync schema");
}
function Od({ gen: e, schemaEnv: t, schema: r, errSchemaPath: n, opts: s }) {
  const o = r.$comment;
  if (s.$comment === !0)
    e.code((0, q._)`${B.default.self}.logger.log(${o})`);
  else if (typeof s.$comment == "function") {
    const a = (0, q.str)`${n}/$comment`, l = e.scopeValue("root", { ref: t.root });
    e.code((0, q._)`${B.default.self}.opts.$comment(${o}, ${a}, ${l}.schema)`);
  }
}
function Sv(e) {
  const { gen: t, schemaEnv: r, validateName: n, ValidationError: s, opts: o } = e;
  r.$async ? t.if((0, q._)`${B.default.errors} === 0`, () => t.return(B.default.data), () => t.throw((0, q._)`new ${s}(${B.default.vErrors})`)) : (t.assign((0, q._)`${n}.errors`, B.default.vErrors), o.unevaluated && Pv(e), t.return((0, q._)`${B.default.errors} === 0`));
}
function Pv({ gen: e, evaluated: t, props: r, items: n }) {
  r instanceof q.Name && e.assign((0, q._)`${t}.props`, r), n instanceof q.Name && e.assign((0, q._)`${t}.items`, n);
}
function Bc(e, t, r, n) {
  const { gen: s, schema: o, data: a, allErrors: l, opts: c, self: d } = e, { RULES: u } = d;
  if (o.$ref && (c.ignoreKeywordsWithRef || !(0, Nt.schemaHasRulesButRef)(o, u))) {
    s.block(() => Ad(e, "$ref", u.all.$ref.definition));
    return;
  }
  c.jtd || Nv(e, t), s.block(() => {
    for (const E of u.rules)
      h(E);
    h(u.post);
  });
  function h(E) {
    (0, di.shouldUseGroup)(o, E) && (E.type ? (s.if((0, Ps.checkDataType)(E.type, a, c.strictNumbers)), Xc(e, E), t.length === 1 && t[0] === E.type && r && (s.else(), (0, Ps.reportTypeError)(e)), s.endIf()) : Xc(e, E), l || s.if((0, q._)`${B.default.errors} === ${n || 0}`));
  }
}
function Xc(e, t) {
  const { gen: r, schema: n, opts: { useDefaults: s } } = e;
  s && (0, dv.assignDefaults)(e, t.type), r.block(() => {
    for (const o of t.rules)
      (0, di.shouldUseRule)(n, o) && Ad(e, o.keyword, o.definition, t.type);
  });
}
function Nv(e, t) {
  e.schemaEnv.meta || !e.opts.strictTypes || (Tv(e, t), e.opts.allowUnionTypes || Rv(e, t), Ov(e, e.dataTypes));
}
function Tv(e, t) {
  if (t.length) {
    if (!e.dataTypes.length) {
      e.dataTypes = t;
      return;
    }
    t.forEach((r) => {
      Id(e.dataTypes, r) || fi(e, `type "${r}" not allowed by context "${e.dataTypes.join(",")}"`);
    }), jv(e, t);
  }
}
function Rv(e, t) {
  t.length > 1 && !(t.length === 2 && t.includes("null")) && fi(e, "use allowUnionTypes to allow union type keyword");
}
function Ov(e, t) {
  const r = e.self.RULES.all;
  for (const n in r) {
    const s = r[n];
    if (typeof s == "object" && (0, di.shouldUseRule)(e.schema, s)) {
      const { type: o } = s.definition;
      o.length && !o.some((a) => Iv(t, a)) && fi(e, `missing type "${o.join(",")}" for keyword "${n}"`);
    }
  }
}
function Iv(e, t) {
  return e.includes(t) || t === "number" && e.includes("integer");
}
function Id(e, t) {
  return e.includes(t) || t === "integer" && e.includes("number");
}
function jv(e, t) {
  const r = [];
  for (const n of e.dataTypes)
    Id(t, n) ? r.push(n) : t.includes("integer") && n === "number" && r.push("integer");
  e.dataTypes = r;
}
function fi(e, t) {
  const r = e.schemaEnv.baseId + e.errSchemaPath;
  t += ` at "${r}" (strictTypes)`, (0, Nt.checkStrictMode)(e, t, e.opts.strictTypes);
}
class jd {
  constructor(t, r, n) {
    if ((0, Sn.validateKeywordUsage)(t, r, n), this.gen = t.gen, this.allErrors = t.allErrors, this.keyword = n, this.data = t.data, this.schema = t.schema[n], this.$data = r.$data && t.opts.$data && this.schema && this.schema.$data, this.schemaValue = (0, Nt.schemaRefOrVal)(t, this.schema, n, this.$data), this.schemaType = r.schemaType, this.parentSchema = t.schema, this.params = {}, this.it = t, this.def = r, this.$data)
      this.schemaCode = t.gen.const("vSchema", kd(this.$data, t));
    else if (this.schemaCode = this.schemaValue, !(0, Sn.validSchemaType)(this.schema, r.schemaType, r.allowUndefined))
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
    (t ? pn.reportExtraError : pn.reportError)(this, this.def.error, r);
  }
  $dataError() {
    (0, pn.reportError)(this, this.def.$dataError || pn.keyword$DataError);
  }
  reset() {
    if (this.errsCount === void 0)
      throw new Error('add "trackErrors" to keyword definition');
    (0, pn.resetErrorsCount)(this.gen, this.errsCount);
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
        return (0, q._)`${(0, Ps.checkDataTypes)(c, r, o.opts.strictNumbers, Ps.DataType.Wrong)}`;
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
    const n = (0, uo.getSubschema)(this.it, t);
    (0, uo.extendSubschemaData)(n, this.it, t), (0, uo.extendSubschemaMode)(n, t);
    const s = { ...this.it, ...n, items: void 0, props: void 0 };
    return gv(s, r), s;
  }
  mergeEvaluated(t, r) {
    const { it: n, gen: s } = this;
    n.opts.unevaluated && (n.props !== !0 && t.props !== void 0 && (n.props = Nt.mergeEvaluated.props(s, t.props, n.props, r)), n.items !== !0 && t.items !== void 0 && (n.items = Nt.mergeEvaluated.items(s, t.items, n.items, r)));
  }
  mergeValidEvaluated(t, r) {
    const { it: n, gen: s } = this;
    if (n.opts.unevaluated && (n.props !== !0 || n.items !== !0))
      return s.if(r, () => this.mergeEvaluated(t, q.Name)), !0;
  }
}
ot.KeywordCxt = jd;
function Ad(e, t, r, n) {
  const s = new jd(e, r, t);
  "code" in r ? r.code(s, n) : s.$data && r.validate ? (0, Sn.funcKeywordCode)(s, r) : "macro" in r ? (0, Sn.macroKeywordCode)(s, r) : (r.compile || r.validate) && (0, Sn.funcKeywordCode)(s, r);
}
const Av = /^\/(?:[^~]|~0|~1)*$/, kv = /^([0-9]+)(#|\/(?:[^~]|~0|~1)*)?$/;
function kd(e, { dataLevel: t, dataNames: r, dataPathArr: n }) {
  let s, o;
  if (e === "")
    return B.default.rootData;
  if (e[0] === "/") {
    if (!Av.test(e))
      throw new Error(`Invalid JSON-pointer: ${e}`);
    s = e, o = B.default.rootData;
  } else {
    const d = kv.exec(e);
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
    d && (o = (0, q._)`${o}${(0, q.getProperty)((0, Nt.unescapeJsonPointer)(d))}`, a = (0, q._)`${a} && ${o}`);
  return a;
  function c(d, u) {
    return `Cannot access ${d} ${u} levels up, current level is ${t}`;
  }
}
ot.getData = kd;
var Fn = {};
Object.defineProperty(Fn, "__esModule", { value: !0 });
class Cv extends Error {
  constructor(t) {
    super("validation failed"), this.errors = t, this.ajv = this.validation = !0;
  }
}
Fn.default = Cv;
var sn = {};
Object.defineProperty(sn, "__esModule", { value: !0 });
const fo = Ne;
class Dv extends Error {
  constructor(t, r, n, s) {
    super(s || `can't resolve reference ${n} from id ${r}`), this.missingRef = (0, fo.resolveUrl)(t, r, n), this.missingSchema = (0, fo.normalizeId)((0, fo.getFullPath)(t, this.missingRef));
  }
}
sn.default = Dv;
var Ue = {};
Object.defineProperty(Ue, "__esModule", { value: !0 });
Ue.resolveSchema = Ue.getCompilingSchema = Ue.resolveRef = Ue.compileSchema = Ue.SchemaEnv = void 0;
const Ze = te, Mv = Fn, ar = yt, tt = Ne, Jc = D, Lv = ot;
class Ks {
  constructor(t) {
    var r;
    this.refs = {}, this.dynamicAnchors = {};
    let n;
    typeof t.schema == "object" && (n = t.schema), this.schema = t.schema, this.schemaId = t.schemaId, this.root = t.root || this, this.baseId = (r = t.baseId) !== null && r !== void 0 ? r : (0, tt.normalizeId)(n == null ? void 0 : n[t.schemaId || "$id"]), this.schemaPath = t.schemaPath, this.localRefs = t.localRefs, this.meta = t.meta, this.$async = n == null ? void 0 : n.$async, this.refs = {};
  }
}
Ue.SchemaEnv = Ks;
function hi(e) {
  const t = Cd.call(this, e);
  if (t)
    return t;
  const r = (0, tt.getFullPath)(this.opts.uriResolver, e.root.baseId), { es5: n, lines: s } = this.opts.code, { ownProperties: o } = this.opts, a = new Ze.CodeGen(this.scope, { es5: n, lines: s, ownProperties: o });
  let l;
  e.$async && (l = a.scopeValue("Error", {
    ref: Mv.default,
    code: (0, Ze._)`require("ajv/dist/runtime/validation_error").default`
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
    this._compilations.add(e), (0, Lv.validateFunctionCode)(d), a.optimize(this.opts.code.optimize);
    const h = a.toString();
    u = `${a.scopeRefs(ar.default.scope)}return ${h}`, this.opts.code.process && (u = this.opts.code.process(u, e));
    const g = new Function(`${ar.default.self}`, `${ar.default.scope}`, u)(this, this.scope.get());
    if (this.scope.value(c, { ref: g }), g.errors = null, g.schema = e.schema, g.schemaEnv = e, e.$async && (g.$async = !0), this.opts.code.source === !0 && (g.source = { validateName: c, validateCode: h, scopeValues: a._values }), this.opts.unevaluated) {
      const { props: w, items: _ } = d;
      g.evaluated = {
        props: w instanceof Ze.Name ? void 0 : w,
        items: _ instanceof Ze.Name ? void 0 : _,
        dynamicProps: w instanceof Ze.Name,
        dynamicItems: _ instanceof Ze.Name
      }, g.source && (g.source.evaluated = (0, Ze.stringify)(g.evaluated));
    }
    return e.validate = g, e;
  } catch (h) {
    throw delete e.validate, delete e.validateName, u && this.logger.error("Error compiling schema, function code:", u), h;
  } finally {
    this._compilations.delete(e);
  }
}
Ue.compileSchema = hi;
function Vv(e, t, r) {
  var n;
  r = (0, tt.resolveUrl)(this.opts.uriResolver, t, r);
  const s = e.refs[r];
  if (s)
    return s;
  let o = Uv.call(this, e, r);
  if (o === void 0) {
    const a = (n = e.localRefs) === null || n === void 0 ? void 0 : n[r], { schemaId: l } = this.opts;
    a && (o = new Ks({ schema: a, schemaId: l, root: e, baseId: t }));
  }
  if (o !== void 0)
    return e.refs[r] = Fv.call(this, o);
}
Ue.resolveRef = Vv;
function Fv(e) {
  return (0, tt.inlineRef)(e.schema, this.opts.inlineRefs) ? e.schema : e.validate ? e : hi.call(this, e);
}
function Cd(e) {
  for (const t of this._compilations)
    if (zv(t, e))
      return t;
}
Ue.getCompilingSchema = Cd;
function zv(e, t) {
  return e.schema === t.schema && e.root === t.root && e.baseId === t.baseId;
}
function Uv(e, t) {
  let r;
  for (; typeof (r = this.refs[t]) == "string"; )
    t = r;
  return r || this.schemas[t] || Gs.call(this, e, t);
}
function Gs(e, t) {
  const r = this.opts.uriResolver.parse(t), n = (0, tt._getFullPath)(this.opts.uriResolver, r);
  let s = (0, tt.getFullPath)(this.opts.uriResolver, e.baseId, void 0);
  if (Object.keys(e.schema).length > 0 && n === s)
    return ho.call(this, r, e);
  const o = (0, tt.normalizeId)(n), a = this.refs[o] || this.schemas[o];
  if (typeof a == "string") {
    const l = Gs.call(this, e, a);
    return typeof (l == null ? void 0 : l.schema) != "object" ? void 0 : ho.call(this, r, l);
  }
  if (typeof (a == null ? void 0 : a.schema) == "object") {
    if (a.validate || hi.call(this, a), o === (0, tt.normalizeId)(t)) {
      const { schema: l } = a, { schemaId: c } = this.opts, d = l[c];
      return d && (s = (0, tt.resolveUrl)(this.opts.uriResolver, s, d)), new Ks({ schema: l, schemaId: c, root: e, baseId: s });
    }
    return ho.call(this, r, a);
  }
}
Ue.resolveSchema = Gs;
const qv = /* @__PURE__ */ new Set([
  "properties",
  "patternProperties",
  "enum",
  "dependencies",
  "definitions"
]);
function ho(e, { baseId: t, schema: r, root: n }) {
  var s;
  if (((s = e.fragment) === null || s === void 0 ? void 0 : s[0]) !== "/")
    return;
  for (const l of e.fragment.slice(1).split("/")) {
    if (typeof r == "boolean")
      return;
    const c = r[(0, Jc.unescapeFragment)(l)];
    if (c === void 0)
      return;
    r = c;
    const d = typeof r == "object" && r[this.opts.schemaId];
    !qv.has(l) && d && (t = (0, tt.resolveUrl)(this.opts.uriResolver, t, d));
  }
  let o;
  if (typeof r != "boolean" && r.$ref && !(0, Jc.schemaHasRulesButRef)(r, this.RULES)) {
    const l = (0, tt.resolveUrl)(this.opts.uriResolver, t, r.$ref);
    o = Gs.call(this, n, l);
  }
  const { schemaId: a } = this.opts;
  if (o = o || new Ks({ schema: r, schemaId: a, root: n, baseId: t }), o.schema !== o.root.schema)
    return o;
}
const Kv = "https://raw.githubusercontent.com/ajv-validator/ajv/master/lib/refs/data.json#", Gv = "Meta-schema for $data reference (JSON AnySchema extension proposal)", Hv = "object", Wv = [
  "$data"
], Bv = {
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
}, Xv = !1, Jv = {
  $id: Kv,
  description: Gv,
  type: Hv,
  required: Wv,
  properties: Bv,
  additionalProperties: Xv
};
var pi = {};
Object.defineProperty(pi, "__esModule", { value: !0 });
const Dd = Gu;
Dd.code = 'require("ajv/dist/runtime/uri").default';
pi.default = Dd;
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
  const n = Fn, s = sn, o = br, a = Ue, l = te, c = Ne, d = ve, u = D, h = Jv, E = pi, g = (P, m) => new RegExp(P, m);
  g.code = "new RegExp";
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
  ]), y = {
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
  function N(P) {
    var m, S, $, i, f, b, O, I, V, L, se, qe, Ht, Wt, Bt, Xt, Jt, Yt, Zt, Qt, xt, er, tr, rr, nr;
    const Xe = P.strict, sr = (m = P.code) === null || m === void 0 ? void 0 : m.optimize, cn = sr === !0 || sr === void 0 ? 1 : sr || 0, ln = ($ = (S = P.code) === null || S === void 0 ? void 0 : S.regExp) !== null && $ !== void 0 ? $ : g, xs = (i = P.uriResolver) !== null && i !== void 0 ? i : E.default;
    return {
      strictSchema: (b = (f = P.strictSchema) !== null && f !== void 0 ? f : Xe) !== null && b !== void 0 ? b : !0,
      strictNumbers: (I = (O = P.strictNumbers) !== null && O !== void 0 ? O : Xe) !== null && I !== void 0 ? I : !0,
      strictTypes: (L = (V = P.strictTypes) !== null && V !== void 0 ? V : Xe) !== null && L !== void 0 ? L : "log",
      strictTuples: (qe = (se = P.strictTuples) !== null && se !== void 0 ? se : Xe) !== null && qe !== void 0 ? qe : "log",
      strictRequired: (Wt = (Ht = P.strictRequired) !== null && Ht !== void 0 ? Ht : Xe) !== null && Wt !== void 0 ? Wt : !1,
      code: P.code ? { ...P.code, optimize: cn, regExp: ln } : { optimize: cn, regExp: ln },
      loopRequired: (Bt = P.loopRequired) !== null && Bt !== void 0 ? Bt : v,
      loopEnum: (Xt = P.loopEnum) !== null && Xt !== void 0 ? Xt : v,
      meta: (Jt = P.meta) !== null && Jt !== void 0 ? Jt : !0,
      messages: (Yt = P.messages) !== null && Yt !== void 0 ? Yt : !0,
      inlineRefs: (Zt = P.inlineRefs) !== null && Zt !== void 0 ? Zt : !0,
      schemaId: (Qt = P.schemaId) !== null && Qt !== void 0 ? Qt : "$id",
      addUsedSchema: (xt = P.addUsedSchema) !== null && xt !== void 0 ? xt : !0,
      validateSchema: (er = P.validateSchema) !== null && er !== void 0 ? er : !0,
      validateFormats: (tr = P.validateFormats) !== null && tr !== void 0 ? tr : !0,
      unicodeRegExp: (rr = P.unicodeRegExp) !== null && rr !== void 0 ? rr : !0,
      int32range: (nr = P.int32range) !== null && nr !== void 0 ? nr : !0,
      uriResolver: xs
    };
  }
  class T {
    constructor(m = {}) {
      this.schemas = {}, this.refs = {}, this.formats = /* @__PURE__ */ Object.create(null), this._compilations = /* @__PURE__ */ new Set(), this._loading = {}, this._cache = /* @__PURE__ */ new Map(), m = this.opts = { ...m, ...N(m) };
      const { es5: S, lines: $ } = this.opts.code;
      this.scope = new l.ValueScope({ scope: {}, prefixes: _, es5: S, lines: $ }), this.logger = G(m.logger);
      const i = m.validateFormats;
      m.validateFormats = !1, this.RULES = (0, o.getRules)(), R.call(this, y, m, "NOT SUPPORTED"), R.call(this, p, m, "DEPRECATED", "warn"), this._metaOpts = ge.call(this), m.formats && fe.call(this), this._addVocabularies(), this._addDefaultMetaSchema(), m.keywords && pe.call(this, m.keywords), typeof m.meta == "object" && this.addMetaSchema(m.meta), X.call(this), m.validateFormats = i;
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
      async function i(L, se) {
        await f.call(this, L.$schema);
        const qe = this._addSchema(L, se);
        return qe.validate || b.call(this, qe);
      }
      async function f(L) {
        L && !this.getSchema(L) && await i.call(this, { $ref: L }, !0);
      }
      async function b(L) {
        try {
          return this._compileSchemaEnv(L);
        } catch (se) {
          if (!(se instanceof s.default))
            throw se;
          return O.call(this, se), await I.call(this, se.missingSchema), b.call(this, L);
        }
      }
      function O({ missingSchema: L, missingRef: se }) {
        if (this.refs[L])
          throw new Error(`AnySchema ${L} is loaded but ${se} cannot be resolved`);
      }
      async function I(L) {
        const se = await V.call(this, L);
        this.refs[L] || await f.call(this, se.$schema), this.refs[L] || this.addSchema(se, L, S);
      }
      async function V(L) {
        const se = this._loading[L];
        if (se)
          return se;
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
      for (; typeof (S = K.call(this, m)) == "string"; )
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
          const S = K.call(this, m);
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
        return (0, u.eachItem)($, (f) => le.call(this, f)), this;
      A.call(this, S);
      const i = {
        ...S,
        type: (0, d.getJSONTypes)(S.type),
        schemaType: (0, d.getJSONTypes)(S.schemaType)
      };
      return (0, u.eachItem)($, i.type.length === 0 ? (f) => le.call(this, f, i) : (f) => i.type.forEach((b) => le.call(this, f, i, b))), this;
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
          const { $data: V } = I.definition, L = b[O];
          V && L && (b[O] = M(L));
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
      const V = c.getSchemaRefs.call(this, m, $);
      return I = new a.SchemaEnv({ schema: m, schemaId: O, meta: S, baseId: $, localRefs: V }), this._cache.set(I.schema, I), f && !$.startsWith("#") && ($ && this._checkUnique($), this.refs[$] = I), i && this.validateSchema(m, !0), I;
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
  function R(P, m, S, $ = "error") {
    for (const i in P) {
      const f = i;
      f in m && this.logger[$](`${S}: option ${i}. ${P[f]}`);
    }
  }
  function K(P) {
    return P = (0, c.normalizeId)(P), this.schemas[P] || this.refs[P];
  }
  function X() {
    const P = this.opts.schemas;
    if (P)
      if (Array.isArray(P))
        this.addSchema(P);
      else
        for (const m in P)
          this.addSchema(P[m], m);
  }
  function fe() {
    for (const P in this.opts.formats) {
      const m = this.opts.formats[P];
      m && this.addFormat(P, m);
    }
  }
  function pe(P) {
    if (Array.isArray(P)) {
      this.addVocabulary(P);
      return;
    }
    this.logger.warn("keywords option as map is deprecated, pass array");
    for (const m in P) {
      const S = P[m];
      S.keyword || (S.keyword = m), this.addKeyword(S);
    }
  }
  function ge() {
    const P = { ...this.opts };
    for (const m of w)
      delete P[m];
    return P;
  }
  const F = { log() {
  }, warn() {
  }, error() {
  } };
  function G(P) {
    if (P === !1)
      return F;
    if (P === void 0)
      return console;
    if (P.log && P.warn && P.error)
      return P;
    throw new Error("logger must implement log, warn and error methods");
  }
  const oe = /^[a-z_$][a-z0-9_$:-]*$/i;
  function H(P, m) {
    const { RULES: S } = this;
    if ((0, u.eachItem)(P, ($) => {
      if (S.keywords[$])
        throw new Error(`Keyword ${$} is already defined`);
      if (!oe.test($))
        throw new Error(`Keyword ${$} has invalid name`);
    }), !!m && m.$data && !("code" in m || "validate" in m))
      throw new Error('$data keyword must have "code" or "validate" function');
  }
  function le(P, m, S) {
    var $;
    const i = m == null ? void 0 : m.post;
    if (S && i)
      throw new Error('keyword with "post" flag cannot have "type"');
    const { RULES: f } = this;
    let b = i ? f.post : f.rules.find(({ type: I }) => I === S);
    if (b || (b = { type: S, rules: [] }, f.rules.push(b)), f.keywords[P] = !0, !m)
      return;
    const O = {
      keyword: P,
      definition: {
        ...m,
        type: (0, d.getJSONTypes)(m.type),
        schemaType: (0, d.getJSONTypes)(m.schemaType)
      }
    };
    m.before ? k.call(this, b, O, m.before) : b.rules.push(O), f.all[P] = O, ($ = m.implements) === null || $ === void 0 || $.forEach((I) => this.addKeyword(I));
  }
  function k(P, m, S) {
    const $ = P.rules.findIndex((i) => i.keyword === S);
    $ >= 0 ? P.rules.splice($, 0, m) : (P.rules.push(m), this.logger.warn(`rule ${S} is not defined`));
  }
  function A(P) {
    let { metaSchema: m } = P;
    m !== void 0 && (P.$data && this.opts.$data && (m = M(m)), P.validateSchema = this.compile(m, !0));
  }
  const z = {
    $ref: "https://raw.githubusercontent.com/ajv-validator/ajv/master/lib/refs/data.json#"
  };
  function M(P) {
    return { anyOf: [P, z] };
  }
})(nd);
var mi = {}, $i = {}, yi = {};
Object.defineProperty(yi, "__esModule", { value: !0 });
const Yv = {
  keyword: "id",
  code() {
    throw new Error('NOT SUPPORTED: keyword "id", use "$id" for schema ID');
  }
};
yi.default = Yv;
var Sr = {};
Object.defineProperty(Sr, "__esModule", { value: !0 });
Sr.callRef = Sr.getValidate = void 0;
const Zv = sn, Yc = ne, ze = te, Or = yt, Zc = Ue, Yn = D, Qv = {
  keyword: "$ref",
  schemaType: "string",
  code(e) {
    const { gen: t, schema: r, it: n } = e, { baseId: s, schemaEnv: o, validateName: a, opts: l, self: c } = n, { root: d } = o;
    if ((r === "#" || r === "#/") && s === d.baseId)
      return h();
    const u = Zc.resolveRef.call(c, d, s, r);
    if (u === void 0)
      throw new Zv.default(n.opts.uriResolver, s, r);
    if (u instanceof Zc.SchemaEnv)
      return E(u);
    return g(u);
    function h() {
      if (o === d)
        return ms(e, a, o, o.$async);
      const w = t.scopeValue("root", { ref: d });
      return ms(e, (0, ze._)`${w}.validate`, d, d.$async);
    }
    function E(w) {
      const _ = Md(e, w);
      ms(e, _, w, w.$async);
    }
    function g(w) {
      const _ = t.scopeValue("schema", l.code.source === !0 ? { ref: w, code: (0, ze.stringify)(w) } : { ref: w }), y = t.name("valid"), p = e.subschema({
        schema: w,
        dataTypes: [],
        schemaPath: ze.nil,
        topSchemaRef: _,
        errSchemaPath: r
      }, y);
      e.mergeEvaluated(p), e.ok(y);
    }
  }
};
function Md(e, t) {
  const { gen: r } = e;
  return t.validate ? r.scopeValue("validate", { ref: t.validate }) : (0, ze._)`${r.scopeValue("wrapper", { ref: t })}.validate`;
}
Sr.getValidate = Md;
function ms(e, t, r, n) {
  const { gen: s, it: o } = e, { allErrors: a, schemaEnv: l, opts: c } = o, d = c.passContext ? Or.default.this : ze.nil;
  n ? u() : h();
  function u() {
    if (!l.$async)
      throw new Error("async schema referenced by sync schema");
    const w = s.let("valid");
    s.try(() => {
      s.code((0, ze._)`await ${(0, Yc.callValidateCode)(e, t, d)}`), g(t), a || s.assign(w, !0);
    }, (_) => {
      s.if((0, ze._)`!(${_} instanceof ${o.ValidationError})`, () => s.throw(_)), E(_), a || s.assign(w, !1);
    }), e.ok(w);
  }
  function h() {
    e.result((0, Yc.callValidateCode)(e, t, d), () => g(t), () => E(t));
  }
  function E(w) {
    const _ = (0, ze._)`${w}.errors`;
    s.assign(Or.default.vErrors, (0, ze._)`${Or.default.vErrors} === null ? ${_} : ${Or.default.vErrors}.concat(${_})`), s.assign(Or.default.errors, (0, ze._)`${Or.default.vErrors}.length`);
  }
  function g(w) {
    var _;
    if (!o.opts.unevaluated)
      return;
    const y = (_ = r == null ? void 0 : r.validate) === null || _ === void 0 ? void 0 : _.evaluated;
    if (o.props !== !0)
      if (y && !y.dynamicProps)
        y.props !== void 0 && (o.props = Yn.mergeEvaluated.props(s, y.props, o.props));
      else {
        const p = s.var("props", (0, ze._)`${w}.evaluated.props`);
        o.props = Yn.mergeEvaluated.props(s, p, o.props, ze.Name);
      }
    if (o.items !== !0)
      if (y && !y.dynamicItems)
        y.items !== void 0 && (o.items = Yn.mergeEvaluated.items(s, y.items, o.items));
      else {
        const p = s.var("items", (0, ze._)`${w}.evaluated.items`);
        o.items = Yn.mergeEvaluated.items(s, p, o.items, ze.Name);
      }
  }
}
Sr.callRef = ms;
Sr.default = Qv;
Object.defineProperty($i, "__esModule", { value: !0 });
const xv = yi, ew = Sr, tw = [
  "$schema",
  "$id",
  "$defs",
  "$vocabulary",
  { keyword: "$comment" },
  "definitions",
  xv.default,
  ew.default
];
$i.default = tw;
var gi = {}, _i = {};
Object.defineProperty(_i, "__esModule", { value: !0 });
const Ns = te, Ct = Ns.operators, Ts = {
  maximum: { okStr: "<=", ok: Ct.LTE, fail: Ct.GT },
  minimum: { okStr: ">=", ok: Ct.GTE, fail: Ct.LT },
  exclusiveMaximum: { okStr: "<", ok: Ct.LT, fail: Ct.GTE },
  exclusiveMinimum: { okStr: ">", ok: Ct.GT, fail: Ct.LTE }
}, rw = {
  message: ({ keyword: e, schemaCode: t }) => (0, Ns.str)`must be ${Ts[e].okStr} ${t}`,
  params: ({ keyword: e, schemaCode: t }) => (0, Ns._)`{comparison: ${Ts[e].okStr}, limit: ${t}}`
}, nw = {
  keyword: Object.keys(Ts),
  type: "number",
  schemaType: "number",
  $data: !0,
  error: rw,
  code(e) {
    const { keyword: t, data: r, schemaCode: n } = e;
    e.fail$data((0, Ns._)`${r} ${Ts[t].fail} ${n} || isNaN(${r})`);
  }
};
_i.default = nw;
var vi = {};
Object.defineProperty(vi, "__esModule", { value: !0 });
const Pn = te, sw = {
  message: ({ schemaCode: e }) => (0, Pn.str)`must be multiple of ${e}`,
  params: ({ schemaCode: e }) => (0, Pn._)`{multipleOf: ${e}}`
}, ow = {
  keyword: "multipleOf",
  type: "number",
  schemaType: "number",
  $data: !0,
  error: sw,
  code(e) {
    const { gen: t, data: r, schemaCode: n, it: s } = e, o = s.opts.multipleOfPrecision, a = t.let("res"), l = o ? (0, Pn._)`Math.abs(Math.round(${a}) - ${a}) > 1e-${o}` : (0, Pn._)`${a} !== parseInt(${a})`;
    e.fail$data((0, Pn._)`(${n} === 0 || (${a} = ${r}/${n}, ${l}))`);
  }
};
vi.default = ow;
var wi = {}, Ei = {};
Object.defineProperty(Ei, "__esModule", { value: !0 });
function Ld(e) {
  const t = e.length;
  let r = 0, n = 0, s;
  for (; n < t; )
    r++, s = e.charCodeAt(n++), s >= 55296 && s <= 56319 && n < t && (s = e.charCodeAt(n), (s & 64512) === 56320 && n++);
  return r;
}
Ei.default = Ld;
Ld.code = 'require("ajv/dist/runtime/ucs2length").default';
Object.defineProperty(wi, "__esModule", { value: !0 });
const fr = te, aw = D, iw = Ei, cw = {
  message({ keyword: e, schemaCode: t }) {
    const r = e === "maxLength" ? "more" : "fewer";
    return (0, fr.str)`must NOT have ${r} than ${t} characters`;
  },
  params: ({ schemaCode: e }) => (0, fr._)`{limit: ${e}}`
}, lw = {
  keyword: ["maxLength", "minLength"],
  type: "string",
  schemaType: "number",
  $data: !0,
  error: cw,
  code(e) {
    const { keyword: t, data: r, schemaCode: n, it: s } = e, o = t === "maxLength" ? fr.operators.GT : fr.operators.LT, a = s.opts.unicode === !1 ? (0, fr._)`${r}.length` : (0, fr._)`${(0, aw.useFunc)(e.gen, iw.default)}(${r})`;
    e.fail$data((0, fr._)`${a} ${o} ${n}`);
  }
};
wi.default = lw;
var bi = {};
Object.defineProperty(bi, "__esModule", { value: !0 });
const uw = ne, dw = D, Mr = te, fw = {
  message: ({ schemaCode: e }) => (0, Mr.str)`must match pattern "${e}"`,
  params: ({ schemaCode: e }) => (0, Mr._)`{pattern: ${e}}`
}, hw = {
  keyword: "pattern",
  type: "string",
  schemaType: "string",
  $data: !0,
  error: fw,
  code(e) {
    const { gen: t, data: r, $data: n, schema: s, schemaCode: o, it: a } = e, l = a.opts.unicodeRegExp ? "u" : "";
    if (n) {
      const { regExp: c } = a.opts.code, d = c.code === "new RegExp" ? (0, Mr._)`new RegExp` : (0, dw.useFunc)(t, c), u = t.let("valid");
      t.try(() => t.assign(u, (0, Mr._)`${d}(${o}, ${l}).test(${r})`), () => t.assign(u, !1)), e.fail$data((0, Mr._)`!${u}`);
    } else {
      const c = (0, uw.usePattern)(e, s);
      e.fail$data((0, Mr._)`!${c}.test(${r})`);
    }
  }
};
bi.default = hw;
var Si = {};
Object.defineProperty(Si, "__esModule", { value: !0 });
const Nn = te, pw = {
  message({ keyword: e, schemaCode: t }) {
    const r = e === "maxProperties" ? "more" : "fewer";
    return (0, Nn.str)`must NOT have ${r} than ${t} properties`;
  },
  params: ({ schemaCode: e }) => (0, Nn._)`{limit: ${e}}`
}, mw = {
  keyword: ["maxProperties", "minProperties"],
  type: "object",
  schemaType: "number",
  $data: !0,
  error: pw,
  code(e) {
    const { keyword: t, data: r, schemaCode: n } = e, s = t === "maxProperties" ? Nn.operators.GT : Nn.operators.LT;
    e.fail$data((0, Nn._)`Object.keys(${r}).length ${s} ${n}`);
  }
};
Si.default = mw;
var Pi = {};
Object.defineProperty(Pi, "__esModule", { value: !0 });
const mn = ne, Tn = te, $w = D, yw = {
  message: ({ params: { missingProperty: e } }) => (0, Tn.str)`must have required property '${e}'`,
  params: ({ params: { missingProperty: e } }) => (0, Tn._)`{missingProperty: ${e}}`
}, gw = {
  keyword: "required",
  type: "object",
  schemaType: "array",
  $data: !0,
  error: yw,
  code(e) {
    const { gen: t, schema: r, schemaCode: n, data: s, $data: o, it: a } = e, { opts: l } = a;
    if (!o && r.length === 0)
      return;
    const c = r.length >= l.loopRequired;
    if (a.allErrors ? d() : u(), l.strictRequired) {
      const g = e.parentSchema.properties, { definedProperties: w } = e.it;
      for (const _ of r)
        if ((g == null ? void 0 : g[_]) === void 0 && !w.has(_)) {
          const y = a.schemaEnv.baseId + a.errSchemaPath, p = `required property "${_}" is not defined at "${y}" (strictRequired)`;
          (0, $w.checkStrictMode)(a, p, a.opts.strictRequired);
        }
    }
    function d() {
      if (c || o)
        e.block$data(Tn.nil, h);
      else
        for (const g of r)
          (0, mn.checkReportMissingProp)(e, g);
    }
    function u() {
      const g = t.let("missing");
      if (c || o) {
        const w = t.let("valid", !0);
        e.block$data(w, () => E(g, w)), e.ok(w);
      } else
        t.if((0, mn.checkMissingProp)(e, r, g)), (0, mn.reportMissingProp)(e, g), t.else();
    }
    function h() {
      t.forOf("prop", n, (g) => {
        e.setParams({ missingProperty: g }), t.if((0, mn.noPropertyInData)(t, s, g, l.ownProperties), () => e.error());
      });
    }
    function E(g, w) {
      e.setParams({ missingProperty: g }), t.forOf(g, n, () => {
        t.assign(w, (0, mn.propertyInData)(t, s, g, l.ownProperties)), t.if((0, Tn.not)(w), () => {
          e.error(), t.break();
        });
      }, Tn.nil);
    }
  }
};
Pi.default = gw;
var Ni = {};
Object.defineProperty(Ni, "__esModule", { value: !0 });
const Rn = te, _w = {
  message({ keyword: e, schemaCode: t }) {
    const r = e === "maxItems" ? "more" : "fewer";
    return (0, Rn.str)`must NOT have ${r} than ${t} items`;
  },
  params: ({ schemaCode: e }) => (0, Rn._)`{limit: ${e}}`
}, vw = {
  keyword: ["maxItems", "minItems"],
  type: "array",
  schemaType: "number",
  $data: !0,
  error: _w,
  code(e) {
    const { keyword: t, data: r, schemaCode: n } = e, s = t === "maxItems" ? Rn.operators.GT : Rn.operators.LT;
    e.fail$data((0, Rn._)`${r}.length ${s} ${n}`);
  }
};
Ni.default = vw;
var Ti = {}, zn = {};
Object.defineProperty(zn, "__esModule", { value: !0 });
const Vd = Ds;
Vd.code = 'require("ajv/dist/runtime/equal").default';
zn.default = Vd;
Object.defineProperty(Ti, "__esModule", { value: !0 });
const po = ve, Se = te, ww = D, Ew = zn, bw = {
  message: ({ params: { i: e, j: t } }) => (0, Se.str)`must NOT have duplicate items (items ## ${t} and ${e} are identical)`,
  params: ({ params: { i: e, j: t } }) => (0, Se._)`{i: ${e}, j: ${t}}`
}, Sw = {
  keyword: "uniqueItems",
  type: "array",
  schemaType: "boolean",
  $data: !0,
  error: bw,
  code(e) {
    const { gen: t, data: r, $data: n, schema: s, parentSchema: o, schemaCode: a, it: l } = e;
    if (!n && !s)
      return;
    const c = t.let("valid"), d = o.items ? (0, po.getSchemaTypes)(o.items) : [];
    e.block$data(c, u, (0, Se._)`${a} === false`), e.ok(c);
    function u() {
      const w = t.let("i", (0, Se._)`${r}.length`), _ = t.let("j");
      e.setParams({ i: w, j: _ }), t.assign(c, !0), t.if((0, Se._)`${w} > 1`, () => (h() ? E : g)(w, _));
    }
    function h() {
      return d.length > 0 && !d.some((w) => w === "object" || w === "array");
    }
    function E(w, _) {
      const y = t.name("item"), p = (0, po.checkDataTypes)(d, y, l.opts.strictNumbers, po.DataType.Wrong), v = t.const("indices", (0, Se._)`{}`);
      t.for((0, Se._)`;${w}--;`, () => {
        t.let(y, (0, Se._)`${r}[${w}]`), t.if(p, (0, Se._)`continue`), d.length > 1 && t.if((0, Se._)`typeof ${y} == "string"`, (0, Se._)`${y} += "_"`), t.if((0, Se._)`typeof ${v}[${y}] == "number"`, () => {
          t.assign(_, (0, Se._)`${v}[${y}]`), e.error(), t.assign(c, !1).break();
        }).code((0, Se._)`${v}[${y}] = ${w}`);
      });
    }
    function g(w, _) {
      const y = (0, ww.useFunc)(t, Ew.default), p = t.name("outer");
      t.label(p).for((0, Se._)`;${w}--;`, () => t.for((0, Se._)`${_} = ${w}; ${_}--;`, () => t.if((0, Se._)`${y}(${r}[${w}], ${r}[${_}])`, () => {
        e.error(), t.assign(c, !1).break(p);
      })));
    }
  }
};
Ti.default = Sw;
var Ri = {};
Object.defineProperty(Ri, "__esModule", { value: !0 });
const Go = te, Pw = D, Nw = zn, Tw = {
  message: "must be equal to constant",
  params: ({ schemaCode: e }) => (0, Go._)`{allowedValue: ${e}}`
}, Rw = {
  keyword: "const",
  $data: !0,
  error: Tw,
  code(e) {
    const { gen: t, data: r, $data: n, schemaCode: s, schema: o } = e;
    n || o && typeof o == "object" ? e.fail$data((0, Go._)`!${(0, Pw.useFunc)(t, Nw.default)}(${r}, ${s})`) : e.fail((0, Go._)`${o} !== ${r}`);
  }
};
Ri.default = Rw;
var Oi = {};
Object.defineProperty(Oi, "__esModule", { value: !0 });
const gn = te, Ow = D, Iw = zn, jw = {
  message: "must be equal to one of the allowed values",
  params: ({ schemaCode: e }) => (0, gn._)`{allowedValues: ${e}}`
}, Aw = {
  keyword: "enum",
  schemaType: "array",
  $data: !0,
  error: jw,
  code(e) {
    const { gen: t, data: r, $data: n, schema: s, schemaCode: o, it: a } = e;
    if (!n && s.length === 0)
      throw new Error("enum must have non-empty array");
    const l = s.length >= a.opts.loopEnum;
    let c;
    const d = () => c ?? (c = (0, Ow.useFunc)(t, Iw.default));
    let u;
    if (l || n)
      u = t.let("valid"), e.block$data(u, h);
    else {
      if (!Array.isArray(s))
        throw new Error("ajv implementation error");
      const g = t.const("vSchema", o);
      u = (0, gn.or)(...s.map((w, _) => E(g, _)));
    }
    e.pass(u);
    function h() {
      t.assign(u, !1), t.forOf("v", o, (g) => t.if((0, gn._)`${d()}(${r}, ${g})`, () => t.assign(u, !0).break()));
    }
    function E(g, w) {
      const _ = s[w];
      return typeof _ == "object" && _ !== null ? (0, gn._)`${d()}(${r}, ${g}[${w}])` : (0, gn._)`${r} === ${_}`;
    }
  }
};
Oi.default = Aw;
Object.defineProperty(gi, "__esModule", { value: !0 });
const kw = _i, Cw = vi, Dw = wi, Mw = bi, Lw = Si, Vw = Pi, Fw = Ni, zw = Ti, Uw = Ri, qw = Oi, Kw = [
  // number
  kw.default,
  Cw.default,
  // string
  Dw.default,
  Mw.default,
  // object
  Lw.default,
  Vw.default,
  // array
  Fw.default,
  zw.default,
  // any
  { keyword: "type", schemaType: ["string", "array"] },
  { keyword: "nullable", schemaType: "boolean" },
  Uw.default,
  qw.default
];
gi.default = Kw;
var Ii = {}, on = {};
Object.defineProperty(on, "__esModule", { value: !0 });
on.validateAdditionalItems = void 0;
const hr = te, Ho = D, Gw = {
  message: ({ params: { len: e } }) => (0, hr.str)`must NOT have more than ${e} items`,
  params: ({ params: { len: e } }) => (0, hr._)`{limit: ${e}}`
}, Hw = {
  keyword: "additionalItems",
  type: "array",
  schemaType: ["boolean", "object"],
  before: "uniqueItems",
  error: Gw,
  code(e) {
    const { parentSchema: t, it: r } = e, { items: n } = t;
    if (!Array.isArray(n)) {
      (0, Ho.checkStrictMode)(r, '"additionalItems" is ignored when "items" is not an array of schemas');
      return;
    }
    Fd(e, n);
  }
};
function Fd(e, t) {
  const { gen: r, schema: n, data: s, keyword: o, it: a } = e;
  a.items = !0;
  const l = r.const("len", (0, hr._)`${s}.length`);
  if (n === !1)
    e.setParams({ len: t.length }), e.pass((0, hr._)`${l} <= ${t.length}`);
  else if (typeof n == "object" && !(0, Ho.alwaysValidSchema)(a, n)) {
    const d = r.var("valid", (0, hr._)`${l} <= ${t.length}`);
    r.if((0, hr.not)(d), () => c(d)), e.ok(d);
  }
  function c(d) {
    r.forRange("i", t.length, l, (u) => {
      e.subschema({ keyword: o, dataProp: u, dataPropType: Ho.Type.Num }, d), a.allErrors || r.if((0, hr.not)(d), () => r.break());
    });
  }
}
on.validateAdditionalItems = Fd;
on.default = Hw;
var ji = {}, an = {};
Object.defineProperty(an, "__esModule", { value: !0 });
an.validateTuple = void 0;
const Qc = te, $s = D, Ww = ne, Bw = {
  keyword: "items",
  type: "array",
  schemaType: ["object", "array", "boolean"],
  before: "uniqueItems",
  code(e) {
    const { schema: t, it: r } = e;
    if (Array.isArray(t))
      return zd(e, "additionalItems", t);
    r.items = !0, !(0, $s.alwaysValidSchema)(r, t) && e.ok((0, Ww.validateArray)(e));
  }
};
function zd(e, t, r = e.schema) {
  const { gen: n, parentSchema: s, data: o, keyword: a, it: l } = e;
  u(s), l.opts.unevaluated && r.length && l.items !== !0 && (l.items = $s.mergeEvaluated.items(n, r.length, l.items));
  const c = n.name("valid"), d = n.const("len", (0, Qc._)`${o}.length`);
  r.forEach((h, E) => {
    (0, $s.alwaysValidSchema)(l, h) || (n.if((0, Qc._)`${d} > ${E}`, () => e.subschema({
      keyword: a,
      schemaProp: E,
      dataProp: E
    }, c)), e.ok(c));
  });
  function u(h) {
    const { opts: E, errSchemaPath: g } = l, w = r.length, _ = w === h.minItems && (w === h.maxItems || h[t] === !1);
    if (E.strictTuples && !_) {
      const y = `"${a}" is ${w}-tuple, but minItems or maxItems/${t} are not specified or different at path "${g}"`;
      (0, $s.checkStrictMode)(l, y, E.strictTuples);
    }
  }
}
an.validateTuple = zd;
an.default = Bw;
Object.defineProperty(ji, "__esModule", { value: !0 });
const Xw = an, Jw = {
  keyword: "prefixItems",
  type: "array",
  schemaType: ["array"],
  before: "uniqueItems",
  code: (e) => (0, Xw.validateTuple)(e, "items")
};
ji.default = Jw;
var Ai = {};
Object.defineProperty(Ai, "__esModule", { value: !0 });
const xc = te, Yw = D, Zw = ne, Qw = on, xw = {
  message: ({ params: { len: e } }) => (0, xc.str)`must NOT have more than ${e} items`,
  params: ({ params: { len: e } }) => (0, xc._)`{limit: ${e}}`
}, eE = {
  keyword: "items",
  type: "array",
  schemaType: ["object", "boolean"],
  before: "uniqueItems",
  error: xw,
  code(e) {
    const { schema: t, parentSchema: r, it: n } = e, { prefixItems: s } = r;
    n.items = !0, !(0, Yw.alwaysValidSchema)(n, t) && (s ? (0, Qw.validateAdditionalItems)(e, s) : e.ok((0, Zw.validateArray)(e)));
  }
};
Ai.default = eE;
var ki = {};
Object.defineProperty(ki, "__esModule", { value: !0 });
const Be = te, Zn = D, tE = {
  message: ({ params: { min: e, max: t } }) => t === void 0 ? (0, Be.str)`must contain at least ${e} valid item(s)` : (0, Be.str)`must contain at least ${e} and no more than ${t} valid item(s)`,
  params: ({ params: { min: e, max: t } }) => t === void 0 ? (0, Be._)`{minContains: ${e}}` : (0, Be._)`{minContains: ${e}, maxContains: ${t}}`
}, rE = {
  keyword: "contains",
  type: "array",
  schemaType: ["object", "boolean"],
  before: "uniqueItems",
  trackErrors: !0,
  error: tE,
  code(e) {
    const { gen: t, schema: r, parentSchema: n, data: s, it: o } = e;
    let a, l;
    const { minContains: c, maxContains: d } = n;
    o.opts.next ? (a = c === void 0 ? 1 : c, l = d) : a = 1;
    const u = t.const("len", (0, Be._)`${s}.length`);
    if (e.setParams({ min: a, max: l }), l === void 0 && a === 0) {
      (0, Zn.checkStrictMode)(o, '"minContains" == 0 without "maxContains": "contains" keyword ignored');
      return;
    }
    if (l !== void 0 && a > l) {
      (0, Zn.checkStrictMode)(o, '"minContains" > "maxContains" is always invalid'), e.fail();
      return;
    }
    if ((0, Zn.alwaysValidSchema)(o, r)) {
      let _ = (0, Be._)`${u} >= ${a}`;
      l !== void 0 && (_ = (0, Be._)`${_} && ${u} <= ${l}`), e.pass(_);
      return;
    }
    o.items = !0;
    const h = t.name("valid");
    l === void 0 && a === 1 ? g(h, () => t.if(h, () => t.break())) : a === 0 ? (t.let(h, !0), l !== void 0 && t.if((0, Be._)`${s}.length > 0`, E)) : (t.let(h, !1), E()), e.result(h, () => e.reset());
    function E() {
      const _ = t.name("_valid"), y = t.let("count", 0);
      g(_, () => t.if(_, () => w(y)));
    }
    function g(_, y) {
      t.forRange("i", 0, u, (p) => {
        e.subschema({
          keyword: "contains",
          dataProp: p,
          dataPropType: Zn.Type.Num,
          compositeRule: !0
        }, _), y();
      });
    }
    function w(_) {
      t.code((0, Be._)`${_}++`), l === void 0 ? t.if((0, Be._)`${_} >= ${a}`, () => t.assign(h, !0).break()) : (t.if((0, Be._)`${_} > ${l}`, () => t.assign(h, !1).break()), a === 1 ? t.assign(h, !0) : t.if((0, Be._)`${_} >= ${a}`, () => t.assign(h, !0)));
    }
  }
};
ki.default = rE;
var Ud = {};
(function(e) {
  Object.defineProperty(e, "__esModule", { value: !0 }), e.validateSchemaDeps = e.validatePropertyDeps = e.error = void 0;
  const t = te, r = D, n = ne;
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
    const g = u.let("missing");
    for (const w in d) {
      const _ = d[w];
      if (_.length === 0)
        continue;
      const y = (0, n.propertyInData)(u, h, w, E.opts.ownProperties);
      c.setParams({
        property: w,
        depsCount: _.length,
        deps: _.join(", ")
      }), E.allErrors ? u.if(y, () => {
        for (const p of _)
          (0, n.checkReportMissingProp)(c, p);
      }) : (u.if((0, t._)`${y} && (${(0, n.checkMissingProp)(c, _, g)})`), (0, n.reportMissingProp)(c, g), u.else());
    }
  }
  e.validatePropertyDeps = a;
  function l(c, d = c.schema) {
    const { gen: u, data: h, keyword: E, it: g } = c, w = u.name("valid");
    for (const _ in d)
      (0, r.alwaysValidSchema)(g, d[_]) || (u.if(
        (0, n.propertyInData)(u, h, _, g.opts.ownProperties),
        () => {
          const y = c.subschema({ keyword: E, schemaProp: _ }, w);
          c.mergeValidEvaluated(y, w);
        },
        () => u.var(w, !0)
        // TODO var
      ), c.ok(w));
  }
  e.validateSchemaDeps = l, e.default = s;
})(Ud);
var Ci = {};
Object.defineProperty(Ci, "__esModule", { value: !0 });
const qd = te, nE = D, sE = {
  message: "property name must be valid",
  params: ({ params: e }) => (0, qd._)`{propertyName: ${e.propertyName}}`
}, oE = {
  keyword: "propertyNames",
  type: "object",
  schemaType: ["object", "boolean"],
  error: sE,
  code(e) {
    const { gen: t, schema: r, data: n, it: s } = e;
    if ((0, nE.alwaysValidSchema)(s, r))
      return;
    const o = t.name("valid");
    t.forIn("key", n, (a) => {
      e.setParams({ propertyName: a }), e.subschema({
        keyword: "propertyNames",
        data: a,
        dataTypes: ["string"],
        propertyName: a,
        compositeRule: !0
      }, o), t.if((0, qd.not)(o), () => {
        e.error(!0), s.allErrors || t.break();
      });
    }), e.ok(o);
  }
};
Ci.default = oE;
var Hs = {};
Object.defineProperty(Hs, "__esModule", { value: !0 });
const Qn = ne, xe = te, aE = yt, xn = D, iE = {
  message: "must NOT have additional properties",
  params: ({ params: e }) => (0, xe._)`{additionalProperty: ${e.additionalProperty}}`
}, cE = {
  keyword: "additionalProperties",
  type: ["object"],
  schemaType: ["boolean", "object"],
  allowUndefined: !0,
  trackErrors: !0,
  error: iE,
  code(e) {
    const { gen: t, schema: r, parentSchema: n, data: s, errsCount: o, it: a } = e;
    if (!o)
      throw new Error("ajv implementation error");
    const { allErrors: l, opts: c } = a;
    if (a.props = !0, c.removeAdditional !== "all" && (0, xn.alwaysValidSchema)(a, r))
      return;
    const d = (0, Qn.allSchemaProperties)(n.properties), u = (0, Qn.allSchemaProperties)(n.patternProperties);
    h(), e.ok((0, xe._)`${o} === ${aE.default.errors}`);
    function h() {
      t.forIn("key", s, (y) => {
        !d.length && !u.length ? w(y) : t.if(E(y), () => w(y));
      });
    }
    function E(y) {
      let p;
      if (d.length > 8) {
        const v = (0, xn.schemaRefOrVal)(a, n.properties, "properties");
        p = (0, Qn.isOwnProperty)(t, v, y);
      } else d.length ? p = (0, xe.or)(...d.map((v) => (0, xe._)`${y} === ${v}`)) : p = xe.nil;
      return u.length && (p = (0, xe.or)(p, ...u.map((v) => (0, xe._)`${(0, Qn.usePattern)(e, v)}.test(${y})`))), (0, xe.not)(p);
    }
    function g(y) {
      t.code((0, xe._)`delete ${s}[${y}]`);
    }
    function w(y) {
      if (c.removeAdditional === "all" || c.removeAdditional && r === !1) {
        g(y);
        return;
      }
      if (r === !1) {
        e.setParams({ additionalProperty: y }), e.error(), l || t.break();
        return;
      }
      if (typeof r == "object" && !(0, xn.alwaysValidSchema)(a, r)) {
        const p = t.name("valid");
        c.removeAdditional === "failing" ? (_(y, p, !1), t.if((0, xe.not)(p), () => {
          e.reset(), g(y);
        })) : (_(y, p), l || t.if((0, xe.not)(p), () => t.break()));
      }
    }
    function _(y, p, v) {
      const N = {
        keyword: "additionalProperties",
        dataProp: y,
        dataPropType: xn.Type.Str
      };
      v === !1 && Object.assign(N, {
        compositeRule: !0,
        createErrors: !1,
        allErrors: !1
      }), e.subschema(N, p);
    }
  }
};
Hs.default = cE;
var Di = {};
Object.defineProperty(Di, "__esModule", { value: !0 });
const lE = ot, el = ne, mo = D, tl = Hs, uE = {
  keyword: "properties",
  type: "object",
  schemaType: "object",
  code(e) {
    const { gen: t, schema: r, parentSchema: n, data: s, it: o } = e;
    o.opts.removeAdditional === "all" && n.additionalProperties === void 0 && tl.default.code(new lE.KeywordCxt(o, tl.default, "additionalProperties"));
    const a = (0, el.allSchemaProperties)(r);
    for (const h of a)
      o.definedProperties.add(h);
    o.opts.unevaluated && a.length && o.props !== !0 && (o.props = mo.mergeEvaluated.props(t, (0, mo.toHash)(a), o.props));
    const l = a.filter((h) => !(0, mo.alwaysValidSchema)(o, r[h]));
    if (l.length === 0)
      return;
    const c = t.name("valid");
    for (const h of l)
      d(h) ? u(h) : (t.if((0, el.propertyInData)(t, s, h, o.opts.ownProperties)), u(h), o.allErrors || t.else().var(c, !0), t.endIf()), e.it.definedProperties.add(h), e.ok(c);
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
Di.default = uE;
var Mi = {};
Object.defineProperty(Mi, "__esModule", { value: !0 });
const rl = ne, es = te, nl = D, sl = D, dE = {
  keyword: "patternProperties",
  type: "object",
  schemaType: "object",
  code(e) {
    const { gen: t, schema: r, data: n, parentSchema: s, it: o } = e, { opts: a } = o, l = (0, rl.allSchemaProperties)(r), c = l.filter((_) => (0, nl.alwaysValidSchema)(o, r[_]));
    if (l.length === 0 || c.length === l.length && (!o.opts.unevaluated || o.props === !0))
      return;
    const d = a.strictSchema && !a.allowMatchingProperties && s.properties, u = t.name("valid");
    o.props !== !0 && !(o.props instanceof es.Name) && (o.props = (0, sl.evaluatedPropsToName)(t, o.props));
    const { props: h } = o;
    E();
    function E() {
      for (const _ of l)
        d && g(_), o.allErrors ? w(_) : (t.var(u, !0), w(_), t.if(u));
    }
    function g(_) {
      for (const y in d)
        new RegExp(_).test(y) && (0, nl.checkStrictMode)(o, `property ${y} matches pattern ${_} (use allowMatchingProperties)`);
    }
    function w(_) {
      t.forIn("key", n, (y) => {
        t.if((0, es._)`${(0, rl.usePattern)(e, _)}.test(${y})`, () => {
          const p = c.includes(_);
          p || e.subschema({
            keyword: "patternProperties",
            schemaProp: _,
            dataProp: y,
            dataPropType: sl.Type.Str
          }, u), o.opts.unevaluated && h !== !0 ? t.assign((0, es._)`${h}[${y}]`, !0) : !p && !o.allErrors && t.if((0, es.not)(u), () => t.break());
        });
      });
    }
  }
};
Mi.default = dE;
var Li = {};
Object.defineProperty(Li, "__esModule", { value: !0 });
const fE = D, hE = {
  keyword: "not",
  schemaType: ["object", "boolean"],
  trackErrors: !0,
  code(e) {
    const { gen: t, schema: r, it: n } = e;
    if ((0, fE.alwaysValidSchema)(n, r)) {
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
Li.default = hE;
var Vi = {};
Object.defineProperty(Vi, "__esModule", { value: !0 });
const pE = ne, mE = {
  keyword: "anyOf",
  schemaType: "array",
  trackErrors: !0,
  code: pE.validateUnion,
  error: { message: "must match a schema in anyOf" }
};
Vi.default = mE;
var Fi = {};
Object.defineProperty(Fi, "__esModule", { value: !0 });
const ys = te, $E = D, yE = {
  message: "must match exactly one schema in oneOf",
  params: ({ params: e }) => (0, ys._)`{passingSchemas: ${e.passing}}`
}, gE = {
  keyword: "oneOf",
  schemaType: "array",
  trackErrors: !0,
  error: yE,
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
        (0, $E.alwaysValidSchema)(s, u) ? t.var(c, !0) : E = e.subschema({
          keyword: "oneOf",
          schemaProp: h,
          compositeRule: !0
        }, c), h > 0 && t.if((0, ys._)`${c} && ${a}`).assign(a, !1).assign(l, (0, ys._)`[${l}, ${h}]`).else(), t.if(c, () => {
          t.assign(a, !0), t.assign(l, h), E && e.mergeEvaluated(E, ys.Name);
        });
      });
    }
  }
};
Fi.default = gE;
var zi = {};
Object.defineProperty(zi, "__esModule", { value: !0 });
const _E = D, vE = {
  keyword: "allOf",
  schemaType: "array",
  code(e) {
    const { gen: t, schema: r, it: n } = e;
    if (!Array.isArray(r))
      throw new Error("ajv implementation error");
    const s = t.name("valid");
    r.forEach((o, a) => {
      if ((0, _E.alwaysValidSchema)(n, o))
        return;
      const l = e.subschema({ keyword: "allOf", schemaProp: a }, s);
      e.ok(s), e.mergeEvaluated(l);
    });
  }
};
zi.default = vE;
var Ui = {};
Object.defineProperty(Ui, "__esModule", { value: !0 });
const Rs = te, Kd = D, wE = {
  message: ({ params: e }) => (0, Rs.str)`must match "${e.ifClause}" schema`,
  params: ({ params: e }) => (0, Rs._)`{failingKeyword: ${e.ifClause}}`
}, EE = {
  keyword: "if",
  schemaType: ["object", "boolean"],
  trackErrors: !0,
  error: wE,
  code(e) {
    const { gen: t, parentSchema: r, it: n } = e;
    r.then === void 0 && r.else === void 0 && (0, Kd.checkStrictMode)(n, '"if" without "then" and "else" is ignored');
    const s = ol(n, "then"), o = ol(n, "else");
    if (!s && !o)
      return;
    const a = t.let("valid", !0), l = t.name("_valid");
    if (c(), e.reset(), s && o) {
      const u = t.let("ifClause");
      e.setParams({ ifClause: u }), t.if(l, d("then", u), d("else", u));
    } else s ? t.if(l, d("then")) : t.if((0, Rs.not)(l), d("else"));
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
        t.assign(a, l), e.mergeValidEvaluated(E, a), h ? t.assign(h, (0, Rs._)`${u}`) : e.setParams({ ifClause: u });
      };
    }
  }
};
function ol(e, t) {
  const r = e.schema[t];
  return r !== void 0 && !(0, Kd.alwaysValidSchema)(e, r);
}
Ui.default = EE;
var qi = {};
Object.defineProperty(qi, "__esModule", { value: !0 });
const bE = D, SE = {
  keyword: ["then", "else"],
  schemaType: ["object", "boolean"],
  code({ keyword: e, parentSchema: t, it: r }) {
    t.if === void 0 && (0, bE.checkStrictMode)(r, `"${e}" without "if" is ignored`);
  }
};
qi.default = SE;
Object.defineProperty(Ii, "__esModule", { value: !0 });
const PE = on, NE = ji, TE = an, RE = Ai, OE = ki, IE = Ud, jE = Ci, AE = Hs, kE = Di, CE = Mi, DE = Li, ME = Vi, LE = Fi, VE = zi, FE = Ui, zE = qi;
function UE(e = !1) {
  const t = [
    // any
    DE.default,
    ME.default,
    LE.default,
    VE.default,
    FE.default,
    zE.default,
    // object
    jE.default,
    AE.default,
    IE.default,
    kE.default,
    CE.default
  ];
  return e ? t.push(NE.default, RE.default) : t.push(PE.default, TE.default), t.push(OE.default), t;
}
Ii.default = UE;
var Ki = {}, Gi = {};
Object.defineProperty(Gi, "__esModule", { value: !0 });
const $e = te, qE = {
  message: ({ schemaCode: e }) => (0, $e.str)`must match format "${e}"`,
  params: ({ schemaCode: e }) => (0, $e._)`{format: ${e}}`
}, KE = {
  keyword: "format",
  type: ["number", "string"],
  schemaType: "string",
  $data: !0,
  error: qE,
  code(e, t) {
    const { gen: r, data: n, $data: s, schema: o, schemaCode: a, it: l } = e, { opts: c, errSchemaPath: d, schemaEnv: u, self: h } = l;
    if (!c.validateFormats)
      return;
    s ? E() : g();
    function E() {
      const w = r.scopeValue("formats", {
        ref: h.formats,
        code: c.code.formats
      }), _ = r.const("fDef", (0, $e._)`${w}[${a}]`), y = r.let("fType"), p = r.let("format");
      r.if((0, $e._)`typeof ${_} == "object" && !(${_} instanceof RegExp)`, () => r.assign(y, (0, $e._)`${_}.type || "string"`).assign(p, (0, $e._)`${_}.validate`), () => r.assign(y, (0, $e._)`"string"`).assign(p, _)), e.fail$data((0, $e.or)(v(), N()));
      function v() {
        return c.strictSchema === !1 ? $e.nil : (0, $e._)`${a} && !${p}`;
      }
      function N() {
        const T = u.$async ? (0, $e._)`(${_}.async ? await ${p}(${n}) : ${p}(${n}))` : (0, $e._)`${p}(${n})`, R = (0, $e._)`(typeof ${p} == "function" ? ${T} : ${p}.test(${n}))`;
        return (0, $e._)`${p} && ${p} !== true && ${y} === ${t} && !${R}`;
      }
    }
    function g() {
      const w = h.formats[o];
      if (!w) {
        v();
        return;
      }
      if (w === !0)
        return;
      const [_, y, p] = N(w);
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
      function N(R) {
        const K = R instanceof RegExp ? (0, $e.regexpCode)(R) : c.code.formats ? (0, $e._)`${c.code.formats}${(0, $e.getProperty)(o)}` : void 0, X = r.scopeValue("formats", { key: o, ref: R, code: K });
        return typeof R == "object" && !(R instanceof RegExp) ? [R.type || "string", R.validate, (0, $e._)`${X}.validate`] : ["string", R, X];
      }
      function T() {
        if (typeof w == "object" && !(w instanceof RegExp) && w.async) {
          if (!u.$async)
            throw new Error("async format in sync schema");
          return (0, $e._)`await ${p}(${n})`;
        }
        return typeof y == "function" ? (0, $e._)`${p}(${n})` : (0, $e._)`${p}.test(${n})`;
      }
    }
  }
};
Gi.default = KE;
Object.defineProperty(Ki, "__esModule", { value: !0 });
const GE = Gi, HE = [GE.default];
Ki.default = HE;
var Yr = {};
Object.defineProperty(Yr, "__esModule", { value: !0 });
Yr.contentVocabulary = Yr.metadataVocabulary = void 0;
Yr.metadataVocabulary = [
  "title",
  "description",
  "default",
  "deprecated",
  "readOnly",
  "writeOnly",
  "examples"
];
Yr.contentVocabulary = [
  "contentMediaType",
  "contentEncoding",
  "contentSchema"
];
Object.defineProperty(mi, "__esModule", { value: !0 });
const WE = $i, BE = gi, XE = Ii, JE = Ki, al = Yr, YE = [
  WE.default,
  BE.default,
  (0, XE.default)(),
  JE.default,
  al.metadataVocabulary,
  al.contentVocabulary
];
mi.default = YE;
var Hi = {}, Ws = {};
Object.defineProperty(Ws, "__esModule", { value: !0 });
Ws.DiscrError = void 0;
var il;
(function(e) {
  e.Tag = "tag", e.Mapping = "mapping";
})(il || (Ws.DiscrError = il = {}));
Object.defineProperty(Hi, "__esModule", { value: !0 });
const Ar = te, Wo = Ws, cl = Ue, ZE = sn, QE = D, xE = {
  message: ({ params: { discrError: e, tagName: t } }) => e === Wo.DiscrError.Tag ? `tag "${t}" must be string` : `value of tag "${t}" must be in oneOf`,
  params: ({ params: { discrError: e, tag: t, tagName: r } }) => (0, Ar._)`{error: ${e}, tag: ${r}, tagValue: ${t}}`
}, eb = {
  keyword: "discriminator",
  type: "object",
  schemaType: "object",
  error: xE,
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
    t.if((0, Ar._)`typeof ${d} == "string"`, () => u(), () => e.error(!1, { discrError: Wo.DiscrError.Tag, tag: d, tagName: l })), e.ok(c);
    function u() {
      const g = E();
      t.if(!1);
      for (const w in g)
        t.elseIf((0, Ar._)`${d} === ${w}`), t.assign(c, h(g[w]));
      t.else(), e.error(!1, { discrError: Wo.DiscrError.Mapping, tag: d, tagName: l }), t.endIf();
    }
    function h(g) {
      const w = t.name("valid"), _ = e.subschema({ keyword: "oneOf", schemaProp: g }, w);
      return e.mergeEvaluated(_, Ar.Name), w;
    }
    function E() {
      var g;
      const w = {}, _ = p(s);
      let y = !0;
      for (let T = 0; T < a.length; T++) {
        let R = a[T];
        if (R != null && R.$ref && !(0, QE.schemaHasRulesButRef)(R, o.self.RULES)) {
          const X = R.$ref;
          if (R = cl.resolveRef.call(o.self, o.schemaEnv.root, o.baseId, X), R instanceof cl.SchemaEnv && (R = R.schema), R === void 0)
            throw new ZE.default(o.opts.uriResolver, o.baseId, X);
        }
        const K = (g = R == null ? void 0 : R.properties) === null || g === void 0 ? void 0 : g[l];
        if (typeof K != "object")
          throw new Error(`discriminator: oneOf subschemas (or referenced schemas) must have "properties/${l}"`);
        y = y && (_ || p(R)), v(K, T);
      }
      if (!y)
        throw new Error(`discriminator: "${l}" must be required`);
      return w;
      function p({ required: T }) {
        return Array.isArray(T) && T.includes(l);
      }
      function v(T, R) {
        if (T.const)
          N(T.const, R);
        else if (T.enum)
          for (const K of T.enum)
            N(K, R);
        else
          throw new Error(`discriminator: "properties/${l}" must have "const" or "enum"`);
      }
      function N(T, R) {
        if (typeof T != "string" || T in w)
          throw new Error(`discriminator: "${l}" values must be unique strings`);
        w[T] = R;
      }
    }
  }
};
Hi.default = eb;
const tb = "http://json-schema.org/draft-07/schema#", rb = "http://json-schema.org/draft-07/schema#", nb = "Core schema meta-schema", sb = {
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
}, ob = [
  "object",
  "boolean"
], ab = {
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
}, ib = {
  $schema: tb,
  $id: rb,
  title: nb,
  definitions: sb,
  type: ob,
  properties: ab,
  default: !0
};
(function(e, t) {
  Object.defineProperty(t, "__esModule", { value: !0 }), t.MissingRefError = t.ValidationError = t.CodeGen = t.Name = t.nil = t.stringify = t.str = t._ = t.KeywordCxt = t.Ajv = void 0;
  const r = nd, n = mi, s = Hi, o = ib, a = ["/properties"], l = "http://json-schema.org/draft-07/schema";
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
  var h = Fn;
  Object.defineProperty(t, "ValidationError", { enumerable: !0, get: function() {
    return h.default;
  } });
  var E = sn;
  Object.defineProperty(t, "MissingRefError", { enumerable: !0, get: function() {
    return E.default;
  } });
})(Fo, Fo.exports);
var cb = Fo.exports;
(function(e) {
  Object.defineProperty(e, "__esModule", { value: !0 }), e.formatLimitDefinition = void 0;
  const t = cb, r = te, n = r.operators, s = {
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
      const { gen: c, data: d, schemaCode: u, keyword: h, it: E } = l, { opts: g, self: w } = E;
      if (!g.validateFormats)
        return;
      const _ = new t.KeywordCxt(E, w.RULES.all.format.definition, "format");
      _.$data ? y() : p();
      function y() {
        const N = c.scopeValue("formats", {
          ref: w.formats,
          code: g.code.formats
        }), T = c.const("fmt", (0, r._)`${N}[${_.schemaCode}]`);
        l.fail$data((0, r.or)((0, r._)`typeof ${T} != "object"`, (0, r._)`${T} instanceof RegExp`, (0, r._)`typeof ${T}.compare != "function"`, v(T)));
      }
      function p() {
        const N = _.schema, T = w.formats[N];
        if (!T || T === !0)
          return;
        if (typeof T != "object" || T instanceof RegExp || typeof T.compare != "function")
          throw new Error(`"${h}": format "${N}" does not define "compare" function`);
        const R = c.scopeValue("formats", {
          key: N,
          ref: T,
          code: g.code.formats ? (0, r._)`${g.code.formats}${(0, r.getProperty)(N)}` : void 0
        });
        l.fail$data(v(R));
      }
      function v(N) {
        return (0, r._)`${N}.compare(${d}, ${u}) ${s[h].fail} 0`;
      }
    },
    dependencies: ["format"]
  };
  const a = (l) => (l.addKeyword(e.formatLimitDefinition), l);
  e.default = a;
})(rd);
(function(e, t) {
  Object.defineProperty(t, "__esModule", { value: !0 });
  const r = td, n = rd, s = te, o = new s.Name("fullFormats"), a = new s.Name("fastFormats"), l = (d, u = { keywords: !0 }) => {
    if (Array.isArray(u))
      return c(d, u, r.fullFormats, o), d;
    const [h, E] = u.mode === "fast" ? [r.fastFormats, a] : [r.fullFormats, o], g = u.formats || r.formatNames;
    return c(d, g, h, E), u.keywords && (0, n.default)(d), d;
  };
  l.get = (d, u = "full") => {
    const E = (u === "fast" ? r.fastFormats : r.fullFormats)[d];
    if (!E)
      throw new Error(`Unknown format "${d}"`);
    return E;
  };
  function c(d, u, h, E) {
    var g, w;
    (g = (w = d.opts.code).formats) !== null && g !== void 0 || (w.formats = (0, s._)`require("ajv-formats/dist/formats").${E}`);
    for (const _ of u)
      d.addFormat(_, h[_]);
  }
  e.exports = t = l, Object.defineProperty(t, "__esModule", { value: !0 }), t.default = l;
})(Vo, Vo.exports);
var lb = Vo.exports;
const ub = /* @__PURE__ */ Zl(lb), db = (e, t, r, n) => {
  if (r === "length" || r === "prototype" || r === "arguments" || r === "caller")
    return;
  const s = Object.getOwnPropertyDescriptor(e, r), o = Object.getOwnPropertyDescriptor(t, r);
  !fb(s, o) && n || Object.defineProperty(e, r, o);
}, fb = function(e, t) {
  return e === void 0 || e.configurable || e.writable === t.writable && e.enumerable === t.enumerable && e.configurable === t.configurable && (e.writable || e.value === t.value);
}, hb = (e, t) => {
  const r = Object.getPrototypeOf(t);
  r !== Object.getPrototypeOf(e) && Object.setPrototypeOf(e, r);
}, pb = (e, t) => `/* Wrapped ${e}*/
${t}`, mb = Object.getOwnPropertyDescriptor(Function.prototype, "toString"), $b = Object.getOwnPropertyDescriptor(Function.prototype.toString, "name"), yb = (e, t, r) => {
  const n = r === "" ? "" : `with ${r.trim()}() `, s = pb.bind(null, n, t.toString());
  Object.defineProperty(s, "name", $b);
  const { writable: o, enumerable: a, configurable: l } = mb;
  Object.defineProperty(e, "toString", { value: s, writable: o, enumerable: a, configurable: l });
};
function gb(e, t, { ignoreNonConfigurable: r = !1 } = {}) {
  const { name: n } = e;
  for (const s of Reflect.ownKeys(t))
    db(e, t, s, r);
  return hb(e, t), yb(e, t, n), e;
}
const ll = (e, t = {}) => {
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
    }, g = () => {
      l = void 0, a && (clearTimeout(a), a = void 0), o && (c = e.apply(h, u));
    }, w = s && !a;
    return clearTimeout(a), a = setTimeout(E, r), n > 0 && n !== Number.POSITIVE_INFINITY && !l && (l = setTimeout(g, n)), w && (c = e.apply(h, u)), c;
  };
  return gb(d, e), d.cancel = () => {
    a && (clearTimeout(a), a = void 0), l && (clearTimeout(l), l = void 0);
  }, d;
};
var Bo = { exports: {} };
const _b = "2.0.0", Gd = 256, vb = Number.MAX_SAFE_INTEGER || /* istanbul ignore next */
9007199254740991, wb = 16, Eb = Gd - 6, bb = [
  "major",
  "premajor",
  "minor",
  "preminor",
  "patch",
  "prepatch",
  "prerelease"
];
var Un = {
  MAX_LENGTH: Gd,
  MAX_SAFE_COMPONENT_LENGTH: wb,
  MAX_SAFE_BUILD_LENGTH: Eb,
  MAX_SAFE_INTEGER: vb,
  RELEASE_TYPES: bb,
  SEMVER_SPEC_VERSION: _b,
  FLAG_INCLUDE_PRERELEASE: 1,
  FLAG_LOOSE: 2
};
const Sb = typeof process == "object" && process.env && process.env.NODE_DEBUG && /\bsemver\b/i.test(process.env.NODE_DEBUG) ? (...e) => console.error("SEMVER", ...e) : () => {
};
var Bs = Sb;
(function(e, t) {
  const {
    MAX_SAFE_COMPONENT_LENGTH: r,
    MAX_SAFE_BUILD_LENGTH: n,
    MAX_LENGTH: s
  } = Un, o = Bs;
  t = e.exports = {};
  const a = t.re = [], l = t.safeRe = [], c = t.src = [], d = t.safeSrc = [], u = t.t = {};
  let h = 0;
  const E = "[a-zA-Z0-9-]", g = [
    ["\\s", 1],
    ["\\d", s],
    [E, n]
  ], w = (y) => {
    for (const [p, v] of g)
      y = y.split(`${p}*`).join(`${p}{0,${v}}`).split(`${p}+`).join(`${p}{1,${v}}`);
    return y;
  }, _ = (y, p, v) => {
    const N = w(p), T = h++;
    o(y, T, p), u[y] = T, c[T] = p, d[T] = N, a[T] = new RegExp(p, v ? "g" : void 0), l[T] = new RegExp(N, v ? "g" : void 0);
  };
  _("NUMERICIDENTIFIER", "0|[1-9]\\d*"), _("NUMERICIDENTIFIERLOOSE", "\\d+"), _("NONNUMERICIDENTIFIER", `\\d*[a-zA-Z-]${E}*`), _("MAINVERSION", `(${c[u.NUMERICIDENTIFIER]})\\.(${c[u.NUMERICIDENTIFIER]})\\.(${c[u.NUMERICIDENTIFIER]})`), _("MAINVERSIONLOOSE", `(${c[u.NUMERICIDENTIFIERLOOSE]})\\.(${c[u.NUMERICIDENTIFIERLOOSE]})\\.(${c[u.NUMERICIDENTIFIERLOOSE]})`), _("PRERELEASEIDENTIFIER", `(?:${c[u.NONNUMERICIDENTIFIER]}|${c[u.NUMERICIDENTIFIER]})`), _("PRERELEASEIDENTIFIERLOOSE", `(?:${c[u.NONNUMERICIDENTIFIER]}|${c[u.NUMERICIDENTIFIERLOOSE]})`), _("PRERELEASE", `(?:-(${c[u.PRERELEASEIDENTIFIER]}(?:\\.${c[u.PRERELEASEIDENTIFIER]})*))`), _("PRERELEASELOOSE", `(?:-?(${c[u.PRERELEASEIDENTIFIERLOOSE]}(?:\\.${c[u.PRERELEASEIDENTIFIERLOOSE]})*))`), _("BUILDIDENTIFIER", `${E}+`), _("BUILD", `(?:\\+(${c[u.BUILDIDENTIFIER]}(?:\\.${c[u.BUILDIDENTIFIER]})*))`), _("FULLPLAIN", `v?${c[u.MAINVERSION]}${c[u.PRERELEASE]}?${c[u.BUILD]}?`), _("FULL", `^${c[u.FULLPLAIN]}$`), _("LOOSEPLAIN", `[v=\\s]*${c[u.MAINVERSIONLOOSE]}${c[u.PRERELEASELOOSE]}?${c[u.BUILD]}?`), _("LOOSE", `^${c[u.LOOSEPLAIN]}$`), _("GTLT", "((?:<|>)?=?)"), _("XRANGEIDENTIFIERLOOSE", `${c[u.NUMERICIDENTIFIERLOOSE]}|x|X|\\*`), _("XRANGEIDENTIFIER", `${c[u.NUMERICIDENTIFIER]}|x|X|\\*`), _("XRANGEPLAIN", `[v=\\s]*(${c[u.XRANGEIDENTIFIER]})(?:\\.(${c[u.XRANGEIDENTIFIER]})(?:\\.(${c[u.XRANGEIDENTIFIER]})(?:${c[u.PRERELEASE]})?${c[u.BUILD]}?)?)?`), _("XRANGEPLAINLOOSE", `[v=\\s]*(${c[u.XRANGEIDENTIFIERLOOSE]})(?:\\.(${c[u.XRANGEIDENTIFIERLOOSE]})(?:\\.(${c[u.XRANGEIDENTIFIERLOOSE]})(?:${c[u.PRERELEASELOOSE]})?${c[u.BUILD]}?)?)?`), _("XRANGE", `^${c[u.GTLT]}\\s*${c[u.XRANGEPLAIN]}$`), _("XRANGELOOSE", `^${c[u.GTLT]}\\s*${c[u.XRANGEPLAINLOOSE]}$`), _("COERCEPLAIN", `(^|[^\\d])(\\d{1,${r}})(?:\\.(\\d{1,${r}}))?(?:\\.(\\d{1,${r}}))?`), _("COERCE", `${c[u.COERCEPLAIN]}(?:$|[^\\d])`), _("COERCEFULL", c[u.COERCEPLAIN] + `(?:${c[u.PRERELEASE]})?(?:${c[u.BUILD]})?(?:$|[^\\d])`), _("COERCERTL", c[u.COERCE], !0), _("COERCERTLFULL", c[u.COERCEFULL], !0), _("LONETILDE", "(?:~>?)"), _("TILDETRIM", `(\\s*)${c[u.LONETILDE]}\\s+`, !0), t.tildeTrimReplace = "$1~", _("TILDE", `^${c[u.LONETILDE]}${c[u.XRANGEPLAIN]}$`), _("TILDELOOSE", `^${c[u.LONETILDE]}${c[u.XRANGEPLAINLOOSE]}$`), _("LONECARET", "(?:\\^)"), _("CARETTRIM", `(\\s*)${c[u.LONECARET]}\\s+`, !0), t.caretTrimReplace = "$1^", _("CARET", `^${c[u.LONECARET]}${c[u.XRANGEPLAIN]}$`), _("CARETLOOSE", `^${c[u.LONECARET]}${c[u.XRANGEPLAINLOOSE]}$`), _("COMPARATORLOOSE", `^${c[u.GTLT]}\\s*(${c[u.LOOSEPLAIN]})$|^$`), _("COMPARATOR", `^${c[u.GTLT]}\\s*(${c[u.FULLPLAIN]})$|^$`), _("COMPARATORTRIM", `(\\s*)${c[u.GTLT]}\\s*(${c[u.LOOSEPLAIN]}|${c[u.XRANGEPLAIN]})`, !0), t.comparatorTrimReplace = "$1$2$3", _("HYPHENRANGE", `^\\s*(${c[u.XRANGEPLAIN]})\\s+-\\s+(${c[u.XRANGEPLAIN]})\\s*$`), _("HYPHENRANGELOOSE", `^\\s*(${c[u.XRANGEPLAINLOOSE]})\\s+-\\s+(${c[u.XRANGEPLAINLOOSE]})\\s*$`), _("STAR", "(<|>)?=?\\s*\\*"), _("GTE0", "^\\s*>=\\s*0\\.0\\.0\\s*$"), _("GTE0PRE", "^\\s*>=\\s*0\\.0\\.0-0\\s*$");
})(Bo, Bo.exports);
var qn = Bo.exports;
const Pb = Object.freeze({ loose: !0 }), Nb = Object.freeze({}), Tb = (e) => e ? typeof e != "object" ? Pb : e : Nb;
var Wi = Tb;
const ul = /^[0-9]+$/, Hd = (e, t) => {
  if (typeof e == "number" && typeof t == "number")
    return e === t ? 0 : e < t ? -1 : 1;
  const r = ul.test(e), n = ul.test(t);
  return r && n && (e = +e, t = +t), e === t ? 0 : r && !n ? -1 : n && !r ? 1 : e < t ? -1 : 1;
}, Rb = (e, t) => Hd(t, e);
var Wd = {
  compareIdentifiers: Hd,
  rcompareIdentifiers: Rb
};
const ts = Bs, { MAX_LENGTH: dl, MAX_SAFE_INTEGER: rs } = Un, { safeRe: ns, t: ss } = qn, Ob = Wi, { compareIdentifiers: $o } = Wd;
let Ib = class lt {
  constructor(t, r) {
    if (r = Ob(r), t instanceof lt) {
      if (t.loose === !!r.loose && t.includePrerelease === !!r.includePrerelease)
        return t;
      t = t.version;
    } else if (typeof t != "string")
      throw new TypeError(`Invalid version. Must be a string. Got type "${typeof t}".`);
    if (t.length > dl)
      throw new TypeError(
        `version is longer than ${dl} characters`
      );
    ts("SemVer", t, r), this.options = r, this.loose = !!r.loose, this.includePrerelease = !!r.includePrerelease;
    const n = t.trim().match(r.loose ? ns[ss.LOOSE] : ns[ss.FULL]);
    if (!n)
      throw new TypeError(`Invalid Version: ${t}`);
    if (this.raw = t, this.major = +n[1], this.minor = +n[2], this.patch = +n[3], this.major > rs || this.major < 0)
      throw new TypeError("Invalid major version");
    if (this.minor > rs || this.minor < 0)
      throw new TypeError("Invalid minor version");
    if (this.patch > rs || this.patch < 0)
      throw new TypeError("Invalid patch version");
    n[4] ? this.prerelease = n[4].split(".").map((s) => {
      if (/^[0-9]+$/.test(s)) {
        const o = +s;
        if (o >= 0 && o < rs)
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
    if (ts("SemVer.compare", this.version, this.options, t), !(t instanceof lt)) {
      if (typeof t == "string" && t === this.version)
        return 0;
      t = new lt(t, this.options);
    }
    return t.version === this.version ? 0 : this.compareMain(t) || this.comparePre(t);
  }
  compareMain(t) {
    return t instanceof lt || (t = new lt(t, this.options)), this.major < t.major ? -1 : this.major > t.major ? 1 : this.minor < t.minor ? -1 : this.minor > t.minor ? 1 : this.patch < t.patch ? -1 : this.patch > t.patch ? 1 : 0;
  }
  comparePre(t) {
    if (t instanceof lt || (t = new lt(t, this.options)), this.prerelease.length && !t.prerelease.length)
      return -1;
    if (!this.prerelease.length && t.prerelease.length)
      return 1;
    if (!this.prerelease.length && !t.prerelease.length)
      return 0;
    let r = 0;
    do {
      const n = this.prerelease[r], s = t.prerelease[r];
      if (ts("prerelease compare", r, n, s), n === void 0 && s === void 0)
        return 0;
      if (s === void 0)
        return 1;
      if (n === void 0)
        return -1;
      if (n === s)
        continue;
      return $o(n, s);
    } while (++r);
  }
  compareBuild(t) {
    t instanceof lt || (t = new lt(t, this.options));
    let r = 0;
    do {
      const n = this.build[r], s = t.build[r];
      if (ts("build compare", r, n, s), n === void 0 && s === void 0)
        return 0;
      if (s === void 0)
        return 1;
      if (n === void 0)
        return -1;
      if (n === s)
        continue;
      return $o(n, s);
    } while (++r);
  }
  // preminor will bump the version up to the next minor release, and immediately
  // down to pre-release. premajor and prepatch work the same way.
  inc(t, r, n) {
    if (t.startsWith("pre")) {
      if (!r && n === !1)
        throw new Error("invalid increment argument: identifier is empty");
      if (r) {
        const s = `-${r}`.match(this.options.loose ? ns[ss.PRERELEASELOOSE] : ns[ss.PRERELEASE]);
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
          n === !1 && (o = [r]), $o(this.prerelease[0], r) === 0 ? isNaN(this.prerelease[1]) && (this.prerelease = o) : this.prerelease = o;
        }
        break;
      }
      default:
        throw new Error(`invalid increment argument: ${t}`);
    }
    return this.raw = this.format(), this.build.length && (this.raw += `+${this.build.join(".")}`), this;
  }
};
var ke = Ib;
const fl = ke, jb = (e, t, r = !1) => {
  if (e instanceof fl)
    return e;
  try {
    return new fl(e, t);
  } catch (n) {
    if (!r)
      return null;
    throw n;
  }
};
var Pr = jb;
const Ab = Pr, kb = (e, t) => {
  const r = Ab(e, t);
  return r ? r.version : null;
};
var Cb = kb;
const Db = Pr, Mb = (e, t) => {
  const r = Db(e.trim().replace(/^[=v]+/, ""), t);
  return r ? r.version : null;
};
var Lb = Mb;
const hl = ke, Vb = (e, t, r, n, s) => {
  typeof r == "string" && (s = n, n = r, r = void 0);
  try {
    return new hl(
      e instanceof hl ? e.version : e,
      r
    ).inc(t, n, s).version;
  } catch {
    return null;
  }
};
var Fb = Vb;
const pl = Pr, zb = (e, t) => {
  const r = pl(e, null, !0), n = pl(t, null, !0), s = r.compare(n);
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
var Ub = zb;
const qb = ke, Kb = (e, t) => new qb(e, t).major;
var Gb = Kb;
const Hb = ke, Wb = (e, t) => new Hb(e, t).minor;
var Bb = Wb;
const Xb = ke, Jb = (e, t) => new Xb(e, t).patch;
var Yb = Jb;
const Zb = Pr, Qb = (e, t) => {
  const r = Zb(e, t);
  return r && r.prerelease.length ? r.prerelease : null;
};
var xb = Qb;
const ml = ke, e1 = (e, t, r) => new ml(e, r).compare(new ml(t, r));
var at = e1;
const t1 = at, r1 = (e, t, r) => t1(t, e, r);
var n1 = r1;
const s1 = at, o1 = (e, t) => s1(e, t, !0);
var a1 = o1;
const $l = ke, i1 = (e, t, r) => {
  const n = new $l(e, r), s = new $l(t, r);
  return n.compare(s) || n.compareBuild(s);
};
var Bi = i1;
const c1 = Bi, l1 = (e, t) => e.sort((r, n) => c1(r, n, t));
var u1 = l1;
const d1 = Bi, f1 = (e, t) => e.sort((r, n) => d1(n, r, t));
var h1 = f1;
const p1 = at, m1 = (e, t, r) => p1(e, t, r) > 0;
var Xs = m1;
const $1 = at, y1 = (e, t, r) => $1(e, t, r) < 0;
var Xi = y1;
const g1 = at, _1 = (e, t, r) => g1(e, t, r) === 0;
var Bd = _1;
const v1 = at, w1 = (e, t, r) => v1(e, t, r) !== 0;
var Xd = w1;
const E1 = at, b1 = (e, t, r) => E1(e, t, r) >= 0;
var Ji = b1;
const S1 = at, P1 = (e, t, r) => S1(e, t, r) <= 0;
var Yi = P1;
const N1 = Bd, T1 = Xd, R1 = Xs, O1 = Ji, I1 = Xi, j1 = Yi, A1 = (e, t, r, n) => {
  switch (t) {
    case "===":
      return typeof e == "object" && (e = e.version), typeof r == "object" && (r = r.version), e === r;
    case "!==":
      return typeof e == "object" && (e = e.version), typeof r == "object" && (r = r.version), e !== r;
    case "":
    case "=":
    case "==":
      return N1(e, r, n);
    case "!=":
      return T1(e, r, n);
    case ">":
      return R1(e, r, n);
    case ">=":
      return O1(e, r, n);
    case "<":
      return I1(e, r, n);
    case "<=":
      return j1(e, r, n);
    default:
      throw new TypeError(`Invalid operator: ${t}`);
  }
};
var Jd = A1;
const k1 = ke, C1 = Pr, { safeRe: os, t: as } = qn, D1 = (e, t) => {
  if (e instanceof k1)
    return e;
  if (typeof e == "number" && (e = String(e)), typeof e != "string")
    return null;
  t = t || {};
  let r = null;
  if (!t.rtl)
    r = e.match(t.includePrerelease ? os[as.COERCEFULL] : os[as.COERCE]);
  else {
    const c = t.includePrerelease ? os[as.COERCERTLFULL] : os[as.COERCERTL];
    let d;
    for (; (d = c.exec(e)) && (!r || r.index + r[0].length !== e.length); )
      (!r || d.index + d[0].length !== r.index + r[0].length) && (r = d), c.lastIndex = d.index + d[1].length + d[2].length;
    c.lastIndex = -1;
  }
  if (r === null)
    return null;
  const n = r[2], s = r[3] || "0", o = r[4] || "0", a = t.includePrerelease && r[5] ? `-${r[5]}` : "", l = t.includePrerelease && r[6] ? `+${r[6]}` : "";
  return C1(`${n}.${s}.${o}${a}${l}`, t);
};
var M1 = D1;
const L1 = Pr, V1 = Un, F1 = ke, z1 = (e, t, r) => {
  if (!V1.RELEASE_TYPES.includes(t))
    return null;
  const n = U1(e, r);
  return n && q1(n, t);
}, U1 = (e, t) => {
  const r = e instanceof F1 ? e.version : e;
  return L1(r, t);
}, q1 = (e, t) => {
  if (K1(t))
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
}, K1 = (e) => e.startsWith("pre");
var G1 = z1;
class H1 {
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
var W1 = H1, yo, yl;
function it() {
  if (yl) return yo;
  yl = 1;
  const e = /\s+/g;
  class t {
    constructor(A, z) {
      if (z = s(z), A instanceof t)
        return A.loose === !!z.loose && A.includePrerelease === !!z.includePrerelease ? A : new t(A.raw, z);
      if (A instanceof o)
        return this.raw = A.value, this.set = [[A]], this.formatted = void 0, this;
      if (this.options = z, this.loose = !!z.loose, this.includePrerelease = !!z.includePrerelease, this.raw = A.trim().replace(e, " "), this.set = this.raw.split("||").map((M) => this.parseRange(M.trim())).filter((M) => M.length), !this.set.length)
        throw new TypeError(`Invalid SemVer Range: ${this.raw}`);
      if (this.set.length > 1) {
        const M = this.set[0];
        if (this.set = this.set.filter((P) => !p(P[0])), this.set.length === 0)
          this.set = [M];
        else if (this.set.length > 1) {
          for (const P of this.set)
            if (P.length === 1 && v(P[0])) {
              this.set = [P];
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
          const z = this.set[A];
          for (let M = 0; M < z.length; M++)
            M > 0 && (this.formatted += " "), this.formatted += z[M].toString().trim();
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
      A = A.replace(y, "");
      const M = ((this.options.includePrerelease && w) | (this.options.loose && _)) + ":" + A, P = n.get(M);
      if (P)
        return P;
      const m = this.options.loose, S = m ? c[u.HYPHENRANGELOOSE] : c[u.HYPHENRANGE];
      A = A.replace(S, H(this.options.includePrerelease)), a("hyphen replace", A), A = A.replace(c[u.COMPARATORTRIM], h), a("comparator trim", A), A = A.replace(c[u.TILDETRIM], E), a("tilde trim", A), A = A.replace(c[u.CARETTRIM], g), a("caret trim", A);
      let $ = A.split(" ").map((O) => T(O, this.options)).join(" ").split(/\s+/).map((O) => oe(O, this.options));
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
    intersects(A, z) {
      if (!(A instanceof t))
        throw new TypeError("a Range is required");
      return this.set.some((M) => N(M, z) && A.set.some((P) => N(P, z) && M.every((m) => P.every((S) => m.intersects(S, z)))));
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
      for (let z = 0; z < this.set.length; z++)
        if (le(this.set[z], A, this.options))
          return !0;
      return !1;
    }
  }
  yo = t;
  const r = W1, n = new r(), s = Wi, o = Js(), a = Bs, l = ke, {
    safeRe: c,
    src: d,
    t: u,
    comparatorTrimReplace: h,
    tildeTrimReplace: E,
    caretTrimReplace: g
  } = qn, { FLAG_INCLUDE_PRERELEASE: w, FLAG_LOOSE: _ } = Un, y = new RegExp(d[u.BUILD], "g"), p = (k) => k.value === "<0.0.0-0", v = (k) => k.value === "", N = (k, A) => {
    let z = !0;
    const M = k.slice();
    let P = M.pop();
    for (; z && M.length; )
      z = M.every((m) => P.intersects(m, A)), P = M.pop();
    return z;
  }, T = (k, A) => (k = k.replace(c[u.BUILD], ""), a("comp", k, A), k = fe(k, A), a("caret", k), k = K(k, A), a("tildes", k), k = ge(k, A), a("xrange", k), k = G(k, A), a("stars", k), k), R = (k) => !k || k.toLowerCase() === "x" || k === "*", K = (k, A) => k.trim().split(/\s+/).map((z) => X(z, A)).join(" "), X = (k, A) => {
    const z = A.loose ? c[u.TILDELOOSE] : c[u.TILDE];
    return k.replace(z, (M, P, m, S, $) => {
      a("tilde", k, M, P, m, S, $);
      let i;
      return R(P) ? i = "" : R(m) ? i = `>=${P}.0.0 <${+P + 1}.0.0-0` : R(S) ? i = `>=${P}.${m}.0 <${P}.${+m + 1}.0-0` : $ ? (a("replaceTilde pr", $), i = `>=${P}.${m}.${S}-${$} <${P}.${+m + 1}.0-0`) : i = `>=${P}.${m}.${S} <${P}.${+m + 1}.0-0`, a("tilde return", i), i;
    });
  }, fe = (k, A) => k.trim().split(/\s+/).map((z) => pe(z, A)).join(" "), pe = (k, A) => {
    a("caret", k, A);
    const z = A.loose ? c[u.CARETLOOSE] : c[u.CARET], M = A.includePrerelease ? "-0" : "";
    return k.replace(z, (P, m, S, $, i) => {
      a("caret", k, P, m, S, $, i);
      let f;
      return R(m) ? f = "" : R(S) ? f = `>=${m}.0.0${M} <${+m + 1}.0.0-0` : R($) ? m === "0" ? f = `>=${m}.${S}.0${M} <${m}.${+S + 1}.0-0` : f = `>=${m}.${S}.0${M} <${+m + 1}.0.0-0` : i ? (a("replaceCaret pr", i), m === "0" ? S === "0" ? f = `>=${m}.${S}.${$}-${i} <${m}.${S}.${+$ + 1}-0` : f = `>=${m}.${S}.${$}-${i} <${m}.${+S + 1}.0-0` : f = `>=${m}.${S}.${$}-${i} <${+m + 1}.0.0-0`) : (a("no pr"), m === "0" ? S === "0" ? f = `>=${m}.${S}.${$}${M} <${m}.${S}.${+$ + 1}-0` : f = `>=${m}.${S}.${$}${M} <${m}.${+S + 1}.0-0` : f = `>=${m}.${S}.${$} <${+m + 1}.0.0-0`), a("caret return", f), f;
    });
  }, ge = (k, A) => (a("replaceXRanges", k, A), k.split(/\s+/).map((z) => F(z, A)).join(" ")), F = (k, A) => {
    k = k.trim();
    const z = A.loose ? c[u.XRANGELOOSE] : c[u.XRANGE];
    return k.replace(z, (M, P, m, S, $, i) => {
      a("xRange", k, M, P, m, S, $, i);
      const f = R(m), b = f || R(S), O = b || R($), I = O;
      return P === "=" && I && (P = ""), i = A.includePrerelease ? "-0" : "", f ? P === ">" || P === "<" ? M = "<0.0.0-0" : M = "*" : P && I ? (b && (S = 0), $ = 0, P === ">" ? (P = ">=", b ? (m = +m + 1, S = 0, $ = 0) : (S = +S + 1, $ = 0)) : P === "<=" && (P = "<", b ? m = +m + 1 : S = +S + 1), P === "<" && (i = "-0"), M = `${P + m}.${S}.${$}${i}`) : b ? M = `>=${m}.0.0${i} <${+m + 1}.0.0-0` : O && (M = `>=${m}.${S}.0${i} <${m}.${+S + 1}.0-0`), a("xRange return", M), M;
    });
  }, G = (k, A) => (a("replaceStars", k, A), k.trim().replace(c[u.STAR], "")), oe = (k, A) => (a("replaceGTE0", k, A), k.trim().replace(c[A.includePrerelease ? u.GTE0PRE : u.GTE0], "")), H = (k) => (A, z, M, P, m, S, $, i, f, b, O, I) => (R(M) ? z = "" : R(P) ? z = `>=${M}.0.0${k ? "-0" : ""}` : R(m) ? z = `>=${M}.${P}.0${k ? "-0" : ""}` : S ? z = `>=${z}` : z = `>=${z}${k ? "-0" : ""}`, R(f) ? i = "" : R(b) ? i = `<${+f + 1}.0.0-0` : R(O) ? i = `<${f}.${+b + 1}.0-0` : I ? i = `<=${f}.${b}.${O}-${I}` : k ? i = `<${f}.${b}.${+O + 1}-0` : i = `<=${i}`, `${z} ${i}`.trim()), le = (k, A, z) => {
    for (let M = 0; M < k.length; M++)
      if (!k[M].test(A))
        return !1;
    if (A.prerelease.length && !z.includePrerelease) {
      for (let M = 0; M < k.length; M++)
        if (a(k[M].semver), k[M].semver !== o.ANY && k[M].semver.prerelease.length > 0) {
          const P = k[M].semver;
          if (P.major === A.major && P.minor === A.minor && P.patch === A.patch)
            return !0;
        }
      return !1;
    }
    return !0;
  };
  return yo;
}
var go, gl;
function Js() {
  if (gl) return go;
  gl = 1;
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
  go = t;
  const r = Wi, { safeRe: n, t: s } = qn, o = Jd, a = Bs, l = ke, c = it();
  return go;
}
const B1 = it(), X1 = (e, t, r) => {
  try {
    t = new B1(t, r);
  } catch {
    return !1;
  }
  return t.test(e);
};
var Ys = X1;
const J1 = it(), Y1 = (e, t) => new J1(e, t).set.map((r) => r.map((n) => n.value).join(" ").trim().split(" "));
var Z1 = Y1;
const Q1 = ke, x1 = it(), eS = (e, t, r) => {
  let n = null, s = null, o = null;
  try {
    o = new x1(t, r);
  } catch {
    return null;
  }
  return e.forEach((a) => {
    o.test(a) && (!n || s.compare(a) === -1) && (n = a, s = new Q1(n, r));
  }), n;
};
var tS = eS;
const rS = ke, nS = it(), sS = (e, t, r) => {
  let n = null, s = null, o = null;
  try {
    o = new nS(t, r);
  } catch {
    return null;
  }
  return e.forEach((a) => {
    o.test(a) && (!n || s.compare(a) === 1) && (n = a, s = new rS(n, r));
  }), n;
};
var oS = sS;
const _o = ke, aS = it(), _l = Xs, iS = (e, t) => {
  e = new aS(e, t);
  let r = new _o("0.0.0");
  if (e.test(r) || (r = new _o("0.0.0-0"), e.test(r)))
    return r;
  r = null;
  for (let n = 0; n < e.set.length; ++n) {
    const s = e.set[n];
    let o = null;
    s.forEach((a) => {
      const l = new _o(a.semver.version);
      switch (a.operator) {
        case ">":
          l.prerelease.length === 0 ? l.patch++ : l.prerelease.push(0), l.raw = l.format();
        case "":
        case ">=":
          (!o || _l(l, o)) && (o = l);
          break;
        case "<":
        case "<=":
          break;
        default:
          throw new Error(`Unexpected operation: ${a.operator}`);
      }
    }), o && (!r || _l(r, o)) && (r = o);
  }
  return r && e.test(r) ? r : null;
};
var cS = iS;
const lS = it(), uS = (e, t) => {
  try {
    return new lS(e, t).range || "*";
  } catch {
    return null;
  }
};
var dS = uS;
const fS = ke, Yd = Js(), { ANY: hS } = Yd, pS = it(), mS = Ys, vl = Xs, wl = Xi, $S = Yi, yS = Ji, gS = (e, t, r, n) => {
  e = new fS(e, n), t = new pS(t, n);
  let s, o, a, l, c;
  switch (r) {
    case ">":
      s = vl, o = $S, a = wl, l = ">", c = ">=";
      break;
    case "<":
      s = wl, o = yS, a = vl, l = "<", c = "<=";
      break;
    default:
      throw new TypeError('Must provide a hilo val of "<" or ">"');
  }
  if (mS(e, t, n))
    return !1;
  for (let d = 0; d < t.set.length; ++d) {
    const u = t.set[d];
    let h = null, E = null;
    if (u.forEach((g) => {
      g.semver === hS && (g = new Yd(">=0.0.0")), h = h || g, E = E || g, s(g.semver, h.semver, n) ? h = g : a(g.semver, E.semver, n) && (E = g);
    }), h.operator === l || h.operator === c || (!E.operator || E.operator === l) && o(e, E.semver))
      return !1;
    if (E.operator === c && a(e, E.semver))
      return !1;
  }
  return !0;
};
var Zi = gS;
const _S = Zi, vS = (e, t, r) => _S(e, t, ">", r);
var wS = vS;
const ES = Zi, bS = (e, t, r) => ES(e, t, "<", r);
var SS = bS;
const El = it(), PS = (e, t, r) => (e = new El(e, r), t = new El(t, r), e.intersects(t, r));
var NS = PS;
const TS = Ys, RS = at;
var OS = (e, t, r) => {
  const n = [];
  let s = null, o = null;
  const a = e.sort((u, h) => RS(u, h, r));
  for (const u of a)
    TS(u, t, r) ? (o = u, s || (s = u)) : (o && n.push([s, o]), o = null, s = null);
  s && n.push([s, null]);
  const l = [];
  for (const [u, h] of n)
    u === h ? l.push(u) : !h && u === a[0] ? l.push("*") : h ? u === a[0] ? l.push(`<=${h}`) : l.push(`${u} - ${h}`) : l.push(`>=${u}`);
  const c = l.join(" || "), d = typeof t.raw == "string" ? t.raw : String(t);
  return c.length < d.length ? c : t;
};
const bl = it(), Qi = Js(), { ANY: vo } = Qi, wo = Ys, xi = at, IS = (e, t, r = {}) => {
  if (e === t)
    return !0;
  e = new bl(e, r), t = new bl(t, r);
  let n = !1;
  e: for (const s of e.set) {
    for (const o of t.set) {
      const a = AS(s, o, r);
      if (n = n || a !== null, a)
        continue e;
    }
    if (n)
      return !1;
  }
  return !0;
}, jS = [new Qi(">=0.0.0-0")], Sl = [new Qi(">=0.0.0")], AS = (e, t, r) => {
  if (e === t)
    return !0;
  if (e.length === 1 && e[0].semver === vo) {
    if (t.length === 1 && t[0].semver === vo)
      return !0;
    r.includePrerelease ? e = jS : e = Sl;
  }
  if (t.length === 1 && t[0].semver === vo) {
    if (r.includePrerelease)
      return !0;
    t = Sl;
  }
  const n = /* @__PURE__ */ new Set();
  let s, o;
  for (const g of e)
    g.operator === ">" || g.operator === ">=" ? s = Pl(s, g, r) : g.operator === "<" || g.operator === "<=" ? o = Nl(o, g, r) : n.add(g.semver);
  if (n.size > 1)
    return null;
  let a;
  if (s && o) {
    if (a = xi(s.semver, o.semver, r), a > 0)
      return null;
    if (a === 0 && (s.operator !== ">=" || o.operator !== "<="))
      return null;
  }
  for (const g of n) {
    if (s && !wo(g, String(s), r) || o && !wo(g, String(o), r))
      return null;
    for (const w of t)
      if (!wo(g, String(w), r))
        return !1;
    return !0;
  }
  let l, c, d, u, h = o && !r.includePrerelease && o.semver.prerelease.length ? o.semver : !1, E = s && !r.includePrerelease && s.semver.prerelease.length ? s.semver : !1;
  h && h.prerelease.length === 1 && o.operator === "<" && h.prerelease[0] === 0 && (h = !1);
  for (const g of t) {
    if (u = u || g.operator === ">" || g.operator === ">=", d = d || g.operator === "<" || g.operator === "<=", s) {
      if (E && g.semver.prerelease && g.semver.prerelease.length && g.semver.major === E.major && g.semver.minor === E.minor && g.semver.patch === E.patch && (E = !1), g.operator === ">" || g.operator === ">=") {
        if (l = Pl(s, g, r), l === g && l !== s)
          return !1;
      } else if (s.operator === ">=" && !g.test(s.semver))
        return !1;
    }
    if (o) {
      if (h && g.semver.prerelease && g.semver.prerelease.length && g.semver.major === h.major && g.semver.minor === h.minor && g.semver.patch === h.patch && (h = !1), g.operator === "<" || g.operator === "<=") {
        if (c = Nl(o, g, r), c === g && c !== o)
          return !1;
      } else if (o.operator === "<=" && !g.test(o.semver))
        return !1;
    }
    if (!g.operator && (o || s) && a !== 0)
      return !1;
  }
  return !(s && d && !o && a !== 0 || o && u && !s && a !== 0 || E || h);
}, Pl = (e, t, r) => {
  if (!e)
    return t;
  const n = xi(e.semver, t.semver, r);
  return n > 0 ? e : n < 0 || t.operator === ">" && e.operator === ">=" ? t : e;
}, Nl = (e, t, r) => {
  if (!e)
    return t;
  const n = xi(e.semver, t.semver, r);
  return n < 0 ? e : n > 0 || t.operator === "<" && e.operator === "<=" ? t : e;
};
var kS = IS;
const Eo = qn, Tl = Un, CS = ke, Rl = Wd, DS = Pr, MS = Cb, LS = Lb, VS = Fb, FS = Ub, zS = Gb, US = Bb, qS = Yb, KS = xb, GS = at, HS = n1, WS = a1, BS = Bi, XS = u1, JS = h1, YS = Xs, ZS = Xi, QS = Bd, xS = Xd, eP = Ji, tP = Yi, rP = Jd, nP = M1, sP = G1, oP = Js(), aP = it(), iP = Ys, cP = Z1, lP = tS, uP = oS, dP = cS, fP = dS, hP = Zi, pP = wS, mP = SS, $P = NS, yP = OS, gP = kS;
var _P = {
  parse: DS,
  valid: MS,
  clean: LS,
  inc: VS,
  diff: FS,
  major: zS,
  minor: US,
  patch: qS,
  prerelease: KS,
  compare: GS,
  rcompare: HS,
  compareLoose: WS,
  compareBuild: BS,
  sort: XS,
  rsort: JS,
  gt: YS,
  lt: ZS,
  eq: QS,
  neq: xS,
  gte: eP,
  lte: tP,
  cmp: rP,
  coerce: nP,
  truncate: sP,
  Comparator: oP,
  Range: aP,
  satisfies: iP,
  toComparators: cP,
  maxSatisfying: lP,
  minSatisfying: uP,
  minVersion: dP,
  validRange: fP,
  outside: hP,
  gtr: pP,
  ltr: mP,
  intersects: $P,
  simplifyRange: yP,
  subset: gP,
  SemVer: CS,
  re: Eo.re,
  src: Eo.src,
  tokens: Eo.t,
  SEMVER_SPEC_VERSION: Tl.SEMVER_SPEC_VERSION,
  RELEASE_TYPES: Tl.RELEASE_TYPES,
  compareIdentifiers: Rl.compareIdentifiers,
  rcompareIdentifiers: Rl.rcompareIdentifiers
};
const Ir = /* @__PURE__ */ Zl(_P), vP = Object.prototype.toString, wP = "[object Uint8Array]", EP = "[object ArrayBuffer]";
function Zd(e, t, r) {
  return e ? e.constructor === t ? !0 : vP.call(e) === r : !1;
}
function Qd(e) {
  return Zd(e, Uint8Array, wP);
}
function bP(e) {
  return Zd(e, ArrayBuffer, EP);
}
function SP(e) {
  return Qd(e) || bP(e);
}
function PP(e) {
  if (!Qd(e))
    throw new TypeError(`Expected \`Uint8Array\`, got \`${typeof e}\``);
}
function NP(e) {
  if (!SP(e))
    throw new TypeError(`Expected \`Uint8Array\` or \`ArrayBuffer\`, got \`${typeof e}\``);
}
function bo(e, t) {
  if (e.length === 0)
    return new Uint8Array(0);
  t ?? (t = e.reduce((s, o) => s + o.length, 0));
  const r = new Uint8Array(t);
  let n = 0;
  for (const s of e)
    PP(s), r.set(s, n), n += s.length;
  return r;
}
const is = {
  utf8: new globalThis.TextDecoder("utf8")
};
function cs(e, t = "utf8") {
  return NP(e), is[t] ?? (is[t] = new globalThis.TextDecoder(t)), is[t].decode(e);
}
function TP(e) {
  if (typeof e != "string")
    throw new TypeError(`Expected \`string\`, got \`${typeof e}\``);
}
const RP = new globalThis.TextEncoder();
function So(e) {
  return TP(e), RP.encode(e);
}
Array.from({ length: 256 }, (e, t) => t.toString(16).padStart(2, "0"));
const Ol = "aes-256-cbc", xd = /* @__PURE__ */ new Set([
  "aes-256-cbc",
  "aes-256-gcm",
  "aes-256-ctr"
]), OP = (e) => typeof e == "string" && xd.has(e), wt = () => /* @__PURE__ */ Object.create(null), Il = (e) => e !== void 0, Po = (e, t) => {
  const r = /* @__PURE__ */ new Set([
    "undefined",
    "symbol",
    "function"
  ]), n = typeof t;
  if (r.has(n))
    throw new TypeError(`Setting a value of type \`${n}\` for key \`${e}\` is not allowed as it's not supported by JSON`);
}, Mt = "__internal__", No = `${Mt}.migrations.version`;
var Vt, Ft, mr, Ve, He, $r, yr, Hr, ut, we, ef, tf, rf, nf, sf, of, af, cf;
class IP {
  constructor(t = {}) {
    Je(this, we);
    un(this, "path");
    un(this, "events");
    Je(this, Vt);
    Je(this, Ft);
    Je(this, mr);
    Je(this, Ve);
    Je(this, He, {});
    Je(this, $r, !1);
    Je(this, yr);
    Je(this, Hr);
    Je(this, ut);
    un(this, "_deserialize", (t) => JSON.parse(t));
    un(this, "_serialize", (t) => JSON.stringify(t, void 0, "	"));
    const r = gt(this, we, ef).call(this, t);
    Le(this, Ve, r), gt(this, we, tf).call(this, r), gt(this, we, nf).call(this, r), gt(this, we, sf).call(this, r), this.events = new EventTarget(), Le(this, Ft, r.encryptionKey), Le(this, mr, r.encryptionAlgorithm ?? Ol), this.path = gt(this, we, of).call(this, r), gt(this, we, af).call(this, r), r.watch && this._watch();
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
      if (Po(o, a), Y(this, Ve).accessPropertiesByDotNotation)
        Kn(n, o, a);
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
    return Y(this, Ve).accessPropertiesByDotNotation ? ro(this.store, t) : t in this.store;
  }
  appendToArray(t, r) {
    Po(t, r);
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
      Il(Y(this, He)[r]) && this.set(r, Y(this, He)[r]);
  }
  delete(t) {
    const { store: r } = this;
    Y(this, Ve).accessPropertiesByDotNotation ? Af(r, t) : delete r[t], this.store = r;
  }
  /**
      Delete all items.
  
      This resets known items to their default values, if defined by the `defaults` or `schema` option.
      */
  clear() {
    const t = wt();
    for (const r of Object.keys(Y(this, He)))
      Il(Y(this, He)[r]) && (Po(r, Y(this, He)[r]), Y(this, Ve).accessPropertiesByDotNotation ? Kn(t, r, Y(this, He)[r]) : t[r] = Y(this, He)[r]);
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
      const r = Z.readFileSync(this.path, Y(this, Ft) ? null : "utf8"), n = this._decryptData(r);
      return ((o) => {
        const a = this._deserialize(o);
        return Y(this, $r) || this._validate(a), Object.assign(wt(), a);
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
    if (this._ensureDirectory(), !ro(t, Mt))
      try {
        const r = Z.readFileSync(this.path, Y(this, Ft) ? null : "utf8"), n = this._decryptData(r), s = this._deserialize(n);
        ro(s, Mt) && Kn(t, Mt, ic(s, Mt));
      } catch {
      }
    Y(this, $r) || this._validate(t), this._write(t), this.events.dispatchEvent(new Event("change"));
  }
  *[Symbol.iterator]() {
    for (const [t, r] of Object.entries(this.store))
      this._isReservedKeyPath(t) || (yield [t, r]);
  }
  /**
  Close the file watcher if one exists. This is useful in tests to prevent the process from hanging.
  */
  _closeWatcher() {
    Y(this, yr) && (Y(this, yr).close(), Le(this, yr, void 0)), Y(this, Hr) && (Z.unwatchFile(this.path), Le(this, Hr, !1)), Le(this, ut, void 0);
  }
  _decryptData(t) {
    const r = Y(this, Ft);
    if (!r)
      return typeof t == "string" ? t : cs(t);
    const n = Y(this, mr), s = n === "aes-256-gcm" ? 16 : 0, o = ":".codePointAt(0), a = typeof t == "string" ? t.codePointAt(16) : t[16];
    if (!(o !== void 0 && a === o)) {
      if (n === "aes-256-cbc")
        return typeof t == "string" ? t : cs(t);
      throw new Error("Failed to decrypt config data.");
    }
    const c = (g) => {
      if (s === 0)
        return { ciphertext: g };
      const w = g.length - s;
      if (w < 0)
        throw new Error("Invalid authentication tag length.");
      return {
        ciphertext: g.slice(0, w),
        authenticationTag: g.slice(w)
      };
    }, d = t.slice(0, 16), u = t.slice(17), h = typeof u == "string" ? So(u) : u, E = (g) => {
      const { ciphertext: w, authenticationTag: _ } = c(h), y = dn.pbkdf2Sync(r, g, 1e4, 32, "sha512"), p = dn.createDecipheriv(n, y, d);
      return _ && p.setAuthTag(_), cs(bo([p.update(w), p.final()]));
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
      return typeof t == "string" ? t : cs(t);
    throw new Error("Failed to decrypt config data.");
  }
  _handleStoreChange(t) {
    let r = this.store;
    const n = () => {
      const s = r, o = this.store;
      oc(o, s) || (r = o, t.call(this, o, s));
    };
    return this.events.addEventListener("change", n), () => {
      this.events.removeEventListener("change", n);
    };
  }
  _handleValueChange(t, r) {
    let n = t();
    const s = () => {
      const o = n, a = t();
      oc(a, o) || (n = a, r.call(this, a, o));
    };
    return this.events.addEventListener("change", s), () => {
      this.events.removeEventListener("change", s);
    };
  }
  _validate(t) {
    if (!Y(this, Vt) || Y(this, Vt).call(this, t) || !Y(this, Vt).errors)
      return;
    const n = Y(this, Vt).errors.map(({ instancePath: s, message: o = "" }) => `\`${s.slice(1)}\` ${o}`);
    throw new Error("Config schema violation: " + n.join("; "));
  }
  _ensureDirectory() {
    Z.mkdirSync(J.dirname(this.path), { recursive: !0 });
  }
  _write(t) {
    let r = this._serialize(t);
    const n = Y(this, Ft);
    if (n) {
      const s = dn.randomBytes(16), o = dn.pbkdf2Sync(n, s, 1e4, 32, "sha512"), a = dn.createCipheriv(Y(this, mr), o, s), l = bo([a.update(So(r)), a.final()]), c = [s, So(":"), l];
      Y(this, mr) === "aes-256-gcm" && c.push(a.getAuthTag()), r = bo(c);
    }
    if (he.env.SNAP)
      Z.writeFileSync(this.path, r, { mode: Y(this, Ve).configFileMode });
    else
      try {
        Yl(this.path, r, { mode: Y(this, Ve).configFileMode });
      } catch (s) {
        if ((s == null ? void 0 : s.code) === "EXDEV") {
          Z.writeFileSync(this.path, r, { mode: Y(this, Ve).configFileMode });
          return;
        }
        throw s;
      }
  }
  _watch() {
    if (this._ensureDirectory(), Z.existsSync(this.path) || this._write(wt()), he.platform === "win32" || he.platform === "darwin") {
      Y(this, ut) ?? Le(this, ut, ll(() => {
        this.events.dispatchEvent(new Event("change"));
      }, { wait: 100 }));
      const t = J.dirname(this.path), r = J.basename(this.path);
      Le(this, yr, Z.watch(t, { persistent: !1, encoding: "utf8" }, (n, s) => {
        s && s !== r || typeof Y(this, ut) == "function" && Y(this, ut).call(this);
      }));
    } else
      Y(this, ut) ?? Le(this, ut, ll(() => {
        this.events.dispatchEvent(new Event("change"));
      }, { wait: 1e3 })), Z.watchFile(this.path, { persistent: !1 }, (t, r) => {
        typeof Y(this, ut) == "function" && Y(this, ut).call(this);
      }), Le(this, Hr, !0);
  }
  _migrate(t, r, n) {
    let s = this._get(No, "0.0.0");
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
        c == null || c(this), this._set(No, l), s = l, a = structuredClone(this.store);
      } catch (c) {
        this.store = a;
        const d = c instanceof Error ? c.message : String(c);
        throw new Error(`Something went wrong during the migration! Changes applied to the store until this failed migration will be restored. ${d}`);
      }
    (this._isVersionInRangeFormat(s) || !Ir.eq(s, r)) && this._set(No, r);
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
    return Ir.clean(t) === null;
  }
  _shouldPerformMigration(t, r, n) {
    return this._isVersionInRangeFormat(t) ? r !== "0.0.0" && Ir.satisfies(r, t) ? !1 : Ir.satisfies(n, t) : !(Ir.lte(t, r) || Ir.gt(t, n));
  }
  _get(t, r) {
    return ic(this.store, t, r);
  }
  _set(t, r) {
    const { store: n } = this;
    Kn(n, t, r), this.store = n;
  }
}
Vt = new WeakMap(), Ft = new WeakMap(), mr = new WeakMap(), Ve = new WeakMap(), He = new WeakMap(), $r = new WeakMap(), yr = new WeakMap(), Hr = new WeakMap(), ut = new WeakMap(), we = new WeakSet(), ef = function(t) {
  const r = {
    configName: "config",
    fileExtension: "json",
    projectSuffix: "nodejs",
    clearInvalidConfig: !1,
    accessPropertiesByDotNotation: !0,
    configFileMode: 438,
    ...t
  };
  if (r.encryptionAlgorithm ?? (r.encryptionAlgorithm = Ol), !OP(r.encryptionAlgorithm))
    throw new TypeError(`The \`encryptionAlgorithm\` option must be one of: ${[...xd].join(", ")}`);
  if (!r.cwd) {
    if (!r.projectName)
      throw new Error("Please specify the `projectName` option.");
    r.cwd = Mf(r.projectName, { suffix: r.projectSuffix }).config;
  }
  return typeof r.fileExtension == "string" && (r.fileExtension = r.fileExtension.replace(/^\.+/, "")), r;
}, tf = function(t) {
  if (!(t.schema ?? t.ajvOptions ?? t.rootSchema))
    return;
  if (t.schema && typeof t.schema != "object")
    throw new TypeError("The `schema` option must be an object.");
  const r = ub.default, n = new Yg.Ajv2020({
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
  Le(this, Vt, n.compile(s)), gt(this, we, rf).call(this, t.schema);
}, rf = function(t) {
  const r = Object.entries(t ?? {});
  for (const [n, s] of r) {
    if (!s || typeof s != "object" || !Object.hasOwn(s, "default"))
      continue;
    const { default: o } = s;
    o !== void 0 && (Y(this, He)[n] = o);
  }
}, nf = function(t) {
  t.defaults && Object.assign(Y(this, He), t.defaults);
}, sf = function(t) {
  t.serialize && (this._serialize = t.serialize), t.deserialize && (this._deserialize = t.deserialize);
}, of = function(t) {
  const r = typeof t.fileExtension == "string" ? t.fileExtension : void 0, n = r ? `.${r}` : "";
  return J.resolve(t.cwd, `${t.configName ?? "config"}${n}`);
}, af = function(t) {
  if (t.migrations) {
    gt(this, we, cf).call(this, t), this._validate(this.store);
    return;
  }
  const r = this.store, n = Object.assign(wt(), t.defaults ?? {}, r);
  this._validate(n);
  try {
    ac.deepEqual(r, n);
  } catch {
    this.store = n;
  }
}, cf = function(t) {
  const { migrations: r, projectVersion: n } = t;
  if (r) {
    if (!n)
      throw new Error("Please specify the `projectVersion` option.");
    Le(this, $r, !0);
    try {
      const s = this.store, o = Object.assign(wt(), t.defaults ?? {}, s);
      try {
        ac.deepEqual(s, o);
      } catch {
        this._write(o);
      }
      this._migrate(r, n, t.beforeEachMigration);
    } finally {
      Le(this, $r, !1);
    }
  }
};
const { app: gs, ipcMain: Xo, shell: jP } = ql;
let jl = !1;
const Al = () => {
  if (!Xo || !gs)
    throw new Error("Electron Store: You need to call `.initRenderer()` from the main process.");
  const e = {
    defaultCwd: gs.getPath("userData"),
    appVersion: gs.getVersion()
  };
  return jl || (Xo.on("electron-store-get-data", (t) => {
    t.returnValue = e;
  }), jl = !0), e;
};
class AP extends IP {
  constructor(t) {
    let r, n;
    if (he.type === "renderer") {
      const s = ql.ipcRenderer.sendSync("electron-store-get-data");
      if (!s)
        throw new Error("Electron Store: You need to call `.initRenderer()` from the main process.");
      ({ defaultCwd: r, appVersion: n } = s);
    } else Xo && gs && ({ defaultCwd: r, appVersion: n } = Al());
    t = {
      name: "config",
      ...t
    }, t.projectVersion || (t.projectVersion = n), t.cwd ? t.cwd = J.isAbsolute(t.cwd) ? t.cwd : J.join(r, t.cwd) : t.cwd = r, t.configName = t.name, delete t.name, super(t);
  }
  static initRenderer() {
    Al();
  }
  async openInEditor() {
    const t = await jP.openPath(this.path);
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
function gr(e) {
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
const lf = { width: 360, height: 440 }, kP = { width: 320, height: 340 }, kl = { width: 320, height: 72 };
function CP(e, t) {
  return { x: e.x + Math.max(0, e.width - t), y: e.y };
}
function DP(e, t, r, n) {
  const s = Math.max(1, t.width), o = Math.max(1, t.height), a = n ? kl : e, l = n ? kl : kP, c = r ? Math.min(1, s / l.width, o / l.height) : 1;
  return {
    width: r ? Math.min(s, Math.ceil(a.width * c)) : a.width,
    height: r ? Math.min(o, Math.ceil(a.height * c)) : a.height,
    minWidth: Math.ceil(l.width * c),
    minHeight: Math.ceil(l.height * c),
    zoom: c
  };
}
function Cl(e) {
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
const uf = J.dirname(Nf(import.meta.url));
process.env.APP_ROOT = J.join(uf, "../..");
const hN = J.join(process.env.APP_ROOT, "dist-electron"), df = J.join(process.env.APP_ROOT, "dist"), kn = process.env.VITE_DEV_SERVER_URL;
process.env.VITE_PUBLIC = kn ? J.join(process.env.APP_ROOT, "public") : df;
xo.release().startsWith("6.1") && Te.disableHardwareAcceleration();
process.platform === "win32" && Te.setAppUserModelId(Te.getName());
Te.requestSingleInstanceLock() || (Te.quit(), process.exit(0));
const ff = 20;
let hf = lf, Zr = !1;
const MP = 500, pf = 5e3, LP = 1e3;
function ec(e) {
  return typeof e == "object" && e !== null && !Array.isArray(e);
}
function qt(e, t) {
  return typeof e == "string" ? e.trim().slice(0, t) : "";
}
function Os(e, t = (/* @__PURE__ */ new Date()).toISOString()) {
  if (typeof e != "string") return t;
  const r = new Date(e);
  return Number.isNaN(r.getTime()) ? t : r.toISOString();
}
function Dl(e) {
  if (typeof e != "string" || !/^\d{4}-\d{2}-\d{2}$/.test(e)) return "";
  const t = /* @__PURE__ */ new Date(`${e}T00:00:00`);
  return Number.isNaN(t.getTime()) ? "" : e;
}
function mf(e) {
  return typeof e == "string" && /^\d{8}$/.test(e) ? e : "";
}
function Ml(e) {
  return Array.isArray(e) ? e.slice(0, MP).flatMap((t) => {
    if (!ec(t)) return [];
    const r = qt(t.id, 128), n = qt(t.name, 160), s = mf(t.planDate);
    return !r || !n || !s ? [] : [{ id: r, name: n, planDate: s, createdAt: Os(t.createdAt) }];
  }) : [];
}
function Ll(e) {
  return Array.isArray(e) ? e.slice(0, pf).flatMap((t) => {
    if (!ec(t)) return [];
    const r = qt(t.id, 128), n = qt(t.title, 240), s = qt(t.planId, 128), o = mf(t.planDate), a = Number(t.priority);
    if (!r || !n || !s || !o || ![1, 2, 3, 4].includes(a)) return [];
    const l = t.longTaskId == null ? null : qt(t.longTaskId, 128) || null;
    return [{
      id: r,
      title: n,
      pinned: t.pinned === !0,
      planId: s,
      planDate: o,
      longTaskId: l,
      priority: a,
      dueAt: Os(t.dueAt),
      completed: t.completed === !0,
      createdAt: Os(t.createdAt)
    }];
  }) : [];
}
function Vl(e) {
  return Array.isArray(e) ? e.slice(0, LP).flatMap((t) => {
    if (!ec(t)) return [];
    const r = qt(t.id, 128), n = qt(t.name, 240), s = Dl(t.start), o = Dl(t.end);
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
      delayedAt: t.delayedAt == null ? null : Os(t.delayedAt, "")
    }];
  }) : [];
}
const VP = new AP({
  name: "planner-data",
  defaults: {
    shortPlans: [],
    shortTasks: [],
    longTasks: [],
    notifiedTaskIds: [],
    preferences: Et
  }
}), ye = VP;
let j = null, rt = null, ct = null, On = null, ae = null, tc = 0, rc = gr(ye.get("preferences")).liveRefraction, Zs = !1, Lr = null, Vr = null, Fr = null, zr = null, Jo = null, Is = !1;
const $f = J.join(uf, "../preload/index.mjs"), yf = J.join(df, "index.html");
function FP(e, t, r) {
  const n = Math.max(0, Math.min(r, Math.floor(Math.min(e, t) / 2))), s = [];
  let o = 0, a = -1;
  for (let l = 0; l < t; l += 1) {
    const c = l < n ? n - l - 0.5 : l >= t - n ? l - (t - n) + 0.5 : 0, d = c > 0 ? Math.ceil(n - Math.sqrt(Math.max(0, n * n - c * c))) : 0;
    a !== -1 && d !== a && (s.push({ x: a, y: o, width: e - a * 2, height: l - o }), o = l), a = d;
  }
  return s.push({ x: a, y: o, width: e - a * 2, height: t - o }), s.filter((l) => l.width > 0 && l.height > 0);
}
function Yo(e) {
  if (process.platform !== "win32" || e.isDestroyed()) return;
  const { width: t, height: r } = e.getContentBounds(), n = Math.round(ff * e.webContents.getZoomFactor());
  e.setShape(FP(t, r, n));
}
function nc(e) {
  return nt.dipToScreenRect(e, e.getBounds());
}
function Qs() {
  ae == null || ae.destroy(), ae = null, tc = 0;
}
function js(e) {
  if (!(process.platform !== "win32" || ae || e.isDestroyed() || !e.isVisible())) {
    try {
      if (rc && Oo.isSupported()) {
        const t = nc(e), r = nt.getDisplayMatching(e.getBounds()).scaleFactor;
        e.setContentProtection(!0), ae = Oo.createPanel({
          ...t,
          dpr: r,
          cornerRadius: ff * e.webContents.getZoomFactor() * r,
          blurSigma: 0.35 * r,
          displacementScale: 72 * r,
          aberrationIntensity: 0.35,
          saturation: 1,
          excludeFromCapture: !0,
          anchorWindow: e
        }), tc = ae ? r : 0;
      }
    } catch {
      ae = null;
    }
    ae || e.setContentProtection(!1);
  }
}
function In(e = j) {
  if (!rc || !e || e.isDestroyed()) return;
  if (!ae) {
    js(e);
    return;
  }
  const t = nt.getDisplayMatching(e.getBounds()).scaleFactor;
  if (Math.abs(t - tc) > 0.01) {
    Qs(), js(e);
    return;
  }
  ae.setBounds(nc(e)), ae.anchor(e);
}
function Qr(e = j) {
  if (!e || e.isDestroyed()) return;
  const t = nt.getDisplayMatching(e.getBounds()), { workArea: r } = t;
  Jo !== t.id && _r(), Jo = t.id;
  const n = gr(ye.get("preferences")).adaptToDisplay, s = DP(hf, r, n, Zr);
  e.setResizable(!Zr), e.setMinimumSize(s.minWidth, s.minHeight), e.webContents.setZoomFactor(s.zoom), e.setContentSize(s.width, s.height, !1), Yo(e), Cn(e), Qs(), e.isVisible() && (In(e), ae == null || ae.show(0));
}
function To() {
  zr && clearTimeout(zr), zr = setTimeout(() => {
    zr = null, Qr();
  }, 180);
}
function Cn(e) {
  const t = e.getBounds(), { workArea: r } = nt.getDisplayMatching(t), { x: n, y: s } = CP(r, t.width);
  t.x === n && t.y === s || (Fr && clearTimeout(Fr), Is = !0, e.setPosition(n, s, !1), Fr = setTimeout(() => {
    Is = !1, Fr = null;
  }, 160));
}
function zP(e) {
  Is || (Lr && clearTimeout(Lr), Lr = setTimeout(() => {
    Lr = null, e.isDestroyed() || (nt.getDisplayMatching(e.getBounds()).id !== Jo ? Qr(e) : Cn(e));
  }, 520));
}
function UP(e) {
  const t = e.getNativeWindowHandle();
  return process.arch === "x64" ? t.readBigUInt64LE(0).toString() : t.readUInt32LE(0).toString();
}
function gf() {
  const e = "zorder-helper.exe";
  return Te.isPackaged ? J.join(process.resourcesPath, e) : J.join(process.env.APP_ROOT, "build", e);
}
const As = J.join(Te.getPath("appData"), "Microsoft", "Windows", "Themes", "TranscodedWallpaper");
let Zo, Fl = 0;
async function qP(e) {
  try {
    const { x: r, y: n, width: s, height: o } = nc(e), a = ["--wallpaper", String(r + Math.floor(s / 2)), String(n + Math.floor(o / 2))], { stdout: l } = await Ee(Hl)(gf(), a, { windowsHide: !0, timeout: 3500 });
    if (/^#[0-9a-f]{6}$/i.test(l)) return l;
    const c = await Ro.createThumbnailFromPath(l, { width: 96, height: 96 });
    if (!c.isEmpty()) return Cl(c.toBitmap());
  } catch {
  }
  const t = Ro.createFromBuffer(await Of(As));
  return t.isEmpty() ? null : Cl(t.resize({ width: 64 }).toBitmap());
}
function _r() {
  clearTimeout(Zo);
  const e = ++Fl;
  process.platform !== "win32" || !gr(ye.get("preferences")).followWallpaper || (Zo = setTimeout(async () => {
    const t = j;
    if (!t || t.isDestroyed()) return;
    const r = await qP(t).catch(() => null);
    e === Fl && !t.isDestroyed() && t.webContents.send("planner:wallpaper", r);
  }, 350));
}
function _f(e) {
  Gl(As, _r), e && process.platform === "win32" && Tf(As, { interval: 4e3, persistent: !1 }, _r), _r();
}
function KP(e = j) {
  if (!e || e.isDestroyed() || (e.setAlwaysOnTop(!1), e.setSkipTaskbar(!0), process.platform !== "win32") || !e.isVisible()) return;
  const t = gf();
  if (!Rf(t)) return;
  const r = UP(e);
  Hl(t, [r], { windowsHide: !0, timeout: 1e3 }, () => {
    ae && e === j && ae.anchor(e);
  });
}
function pr(e = 80) {
  Vr && clearTimeout(Vr), Vr = setTimeout(() => {
    Vr = null, KP();
  }, e);
}
function $t(e = !1) {
  !j || j.isDestroyed() || (j.setSkipTaskbar(!0), j.setFocusable(!0), j.setIgnoreMouseEvents(!1), Cn(j), j.showInactive(), In(j), ae == null || ae.show(e ? 120 : 60), j.setSkipTaskbar(!0), pr(e ? 260 : 40));
}
function zl() {
  !j || j.isDestroyed() || ($t(!1), pr(120));
}
function ht() {
  if (!rt) return;
  const e = !!(j && !j.isDestroyed() && j.isVisible()), t = Pf.buildFromTemplate([
    {
      label: e ? "隐藏窗口" : "显示窗口",
      click: () => {
        !j || j.isDestroyed() || (j.isVisible() ? j.hide() : $t(!0), ht());
      }
    },
    { type: "separator" },
    {
      label: "退出",
      click: () => {
        Zs = !0, Te.quit();
      }
    }
  ]);
  rt.setToolTip("映程"), rt.setContextMenu(t);
}
function GP() {
  if (rt) return;
  const e = J.join(process.env.VITE_PUBLIC, "favicon.ico"), t = Ro.createFromPath(e);
  rt = new bf(t.isEmpty() ? e : t), rt.on("click", () => {
    !j || j.isDestroyed() || (j.isVisible() ? j.hide() : $t(!0), ht());
  }), rt.on("double-click", () => {
    !j || j.isDestroyed() || ($t(!0), ht());
  }), ht();
}
function HP() {
  if (ct && !ct.isDestroyed()) return;
  const { bounds: e } = nt.getDisplayNearestPoint(nt.getCursorScreenPoint());
  ct = new Qo({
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
      preload: $f,
      contextIsolation: !0,
      nodeIntegration: !1,
      sandbox: !0
    }
  }), ct.setIgnoreMouseEvents(!0, { forward: !0 }), kn ? ct.loadURL(`${kn}#celebrate`) : ct.loadFile(yf, { hash: "celebrate" }), setTimeout(() => {
    ct && !ct.isDestroyed() && ct.close(), ct = null;
  }, 2200);
}
function Ul() {
  if (!_s.isSupported()) return;
  const e = Date.now(), t = 5 * 60 * 1e3, r = ye.get("shortTasks"), n = new Set(ye.get("notifiedTaskIds"));
  for (const s of r) {
    if (s.completed) continue;
    const o = new Date(s.dueAt).getTime();
    if (Number.isNaN(o)) continue;
    const a = o - e;
    a >= 0 && a <= t && !n.has(s.id) && (new _s({
      title: "任务提醒",
      body: `${s.title} 将在 5 分钟内到期`,
      silent: !1
    }).show(), n.add(s.id));
  }
  ye.set("notifiedTaskIds", [...n]);
}
function WP() {
  On && clearInterval(On), Ul(), On = setInterval(Ul, 60 * 1e3);
}
function BP() {
  process.platform === "win32" && Te.isPackaged && Te.setLoginItemSettings({
    openAtLogin: !0,
    openAsHidden: !0,
    path: process.execPath,
    args: ["--hidden"]
  });
}
function XP() {
  _t.handle("planner:get-data", () => ({
    shortPlans: Ml(ye.get("shortPlans")),
    shortTasks: Ll(ye.get("shortTasks")),
    longTasks: Vl(ye.get("longTasks")),
    notifiedTaskIds: Array.isArray(ye.get("notifiedTaskIds")) ? ye.get("notifiedTaskIds").filter((e) => typeof e == "string").slice(0, pf) : [],
    preferences: gr(ye.get("preferences"))
  })), _t.handle("planner:save-short-plans", (e, t) => {
    const r = Ml(t);
    return ye.set("shortPlans", r), r;
  }), _t.handle("planner:save-short-tasks", (e, t) => {
    const r = Ll(t), n = new Map(ye.get("shortTasks").map((a) => [a.id, a.dueAt]));
    ye.set("shortTasks", r);
    const s = new Set(r.filter((a) => !a.completed && n.get(a.id) === a.dueAt).map((a) => a.id)), o = ye.get("notifiedTaskIds").filter((a) => s.has(a));
    return ye.set("notifiedTaskIds", o), r;
  }), _t.handle("planner:save-long-tasks", (e, t) => {
    const r = Vl(t);
    return ye.set("longTasks", r), r;
  }), _t.handle("planner:save-preferences", (e, t) => {
    const r = gr(t), n = gr(ye.get("preferences"));
    return ye.set("preferences", r), n.liveRefraction !== r.liveRefraction && j && !j.isDestroyed() && (rc = r.liveRefraction, Qs(), js(j), ae == null || ae.show(0)), n.adaptToDisplay !== r.adaptToDisplay && Qr(), n.followWallpaper !== r.followWallpaper && _f(r.followWallpaper), r;
  }), _t.on("planner:request-wallpaper", (e) => {
    e.sender === (j == null ? void 0 : j.webContents) && _r();
  }), _t.on("planner:set-mini", (e, t) => {
    !j || e.sender !== j.webContents || typeof t != "boolean" || Zr === t || (Zr = t, Qr(j));
  }), _t.on("planner:focus-finished", (e, t) => {
    e.sender !== (j == null ? void 0 : j.webContents) || !_s.isSupported() || new _s({
      title: t === !0 ? "休息结束" : "本轮专注完成",
      body: t === !0 ? "准备好后，开始下一轮专注。" : "休息 5 分钟，放松一下。"
    }).show();
  }), _t.on("planner:celebrate", () => {
    HP();
  });
}
async function vf() {
  const e = process.argv.includes("--hidden") && !process.argv.includes("--show");
  j = new Qo({
    title: "映程",
    ...lf,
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
    icon: J.join(process.env.VITE_PUBLIC, "favicon.ico"),
    webPreferences: {
      preload: $f,
      contextIsolation: !0,
      nodeIntegration: !1,
      sandbox: !0,
      backgroundThrottling: !1
    }
  }), j.setSkipTaskbar(!0), Yo(j), j.webContents.setZoomFactor(1), j.webContents.setVisualZoomLevelLimits(1, 1), Cn(j), kn ? j.loadURL(kn) : j.loadFile(yf), j.once("ready-to-show", () => {
    e ? ht() : ($t(!0), zl());
  }), setTimeout(() => {
    j && !j.isDestroyed() && !e && ($t(!0), zl());
  }, 1200), j.webContents.on("did-finish-load", () => {
    Zr = !1, Qr(j), e || $t(!0), ht();
  }), j.on("show", () => {
    j && (j.setAlwaysOnTop(!1), j.setSkipTaskbar(!0), Cn(j), js(j), In(j), ae == null || ae.show(80), pr(40), ht());
  }), j.on("hide", () => {
    ae == null || ae.hide(80), ht();
  }), j.on("focus", () => pr(80)), j.on("blur", () => pr(40)), j.on("resized", () => {
    if (!j || Zr) return;
    const [t, r] = j.getContentSize(), n = j.webContents.getZoomFactor();
    hf = { width: Math.round(t / n), height: Math.round(r / n) }, Qr(j);
  }), j.on("resize", () => {
    j && (Yo(j), In(j), pr(120));
  }), j.on("move", () => {
    j && !j.isDestroyed() && !Is && zP(j), In(j), pr(180), ht();
  }), j.on("close", (t) => {
    Zs || (t.preventDefault(), j == null || j.hide());
  }), j.webContents.setWindowOpenHandler(({ url: t }) => {
    try {
      const r = new URL(t);
      r.protocol === "https:" && Sf.openExternal(r.toString());
    } catch {
    }
    return { action: "deny" };
  }), j.webContents.on("will-navigate", (t) => {
    t.preventDefault();
  });
}
Te.whenReady().then(() => {
  BP(), XP(), GP(), vf(), WP(), _f(gr(ye.get("preferences")).followWallpaper), process.platform === "win32" && (j == null || j.hookWindowMessage(26, _r)), nt.on("display-metrics-changed", () => To()), nt.on("display-added", () => To()), nt.on("display-removed", () => To()), Kl.register("CommandOrControl+Shift+T", () => {
    !j || j.isDestroyed() || (j.isVisible() ? (j.hide(), ht()) : $t(!0));
  });
});
Te.on("before-quit", () => {
  Zs = !0;
});
Te.on("window-all-closed", () => {
  process.platform !== "darwin" && Zs && Te.quit();
});
Te.on("will-quit", () => {
  On && clearInterval(On), Gl(As, _r), clearTimeout(Zo), Lr && clearTimeout(Lr), Vr && clearTimeout(Vr), Fr && clearTimeout(Fr), zr && clearTimeout(zr), Kl.unregisterAll(), Qs(), Oo.shutdown(), rt == null || rt.destroy(), rt = null;
});
Te.on("second-instance", () => {
  j && !j.isDestroyed() && (j.isMinimized() && j.restore(), $t(!0));
});
Te.on("activate", () => {
  Qo.getAllWindows().length ? $t(!0) : vf();
});
export {
  hN as MAIN_DIST,
  df as RENDERER_DIST,
  kn as VITE_DEV_SERVER_URL
};
