import { useEffect, useRef, useState } from "react";

const STAGES = [
  [0, "INITIALIZING KERNEL"], [0.06, "SPOOFING MAC ADDRESS"], [0.14, "ROUTING THROUGH PROXY CHAIN"],
  [0.24, "SCANNING OPEN PORTS"], [0.36, "INJECTING PAYLOAD"], [0.48, "BREAKING ENCRYPTION"],
  [0.62, "BYPASSING FIREWALL"], [0.74, "ESCALATING PRIVILEGES"], [0.86, "EXTRACTING DATABASE"],
  [0.94, "ERASING TRACES"], [0.99, "OPENING ROOT SHELL"],
];
const POOLS = [
  ["connecting to node", "handshake with gateway", "resolving host", "tunnel established", "rotating exit relay"],
  ["port 22 open", "port 443 filtered", "port 3306 open", "port 8080 open", "service banner grabbed"],
  ["uploading shellcode", "heap spray complete", "stack overflow triggered", "offset located", "payload delivered"],
  ["hash collision found", "rainbow table hit", "AES block decoded", "salt recovered", "session token cloned"],
  ["IDS signature evaded", "firewall rule patched", "honeypot detected, avoided", "VPN layer stripped", "logging disabled"],
  ["uid=0 acquired", "sudoers modified", "kernel module loaded", "ssh key appended", "root.txt readable"],
  ["dumping table users", "dumping table orders", "compressing archive", "exfil chunk sent", "checksum verified"],
  ["wiping auth.log", "spoofing timestamps", "clearing bash history", "shredding temp files", "trace nulled"],
];
const HEX = "0123456789ABCDEF";
const rnd = (a) => a[Math.floor(Math.random() * a.length)];
const ip = () => [10 + (Math.random() * 200 | 0), Math.random() * 255 | 0, Math.random() * 255 | 0, 1 + (Math.random() * 253 | 0)].join(".");
const fmt = (s) => { s = Math.max(0, Math.round(s)); return String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0"); };
const hexLine = () => {
  let s = "0x" + Math.floor(Math.random() * 65535).toString(16).toUpperCase().padStart(4, "0") + "  ";
  for (let i = 0; i < 8; i++) s += HEX[Math.random() * 16 | 0] + HEX[Math.random() * 16 | 0] + " ";
  return s;
};
const progressAt = (t, dur) => {
  const x = t / dur;
  if (x >= 1) return 1;
  return Math.min(0.995, Math.max(0, x + Math.sin(x * 23) * 0.012 * (1 - x)));
};

export default function HackLoader({ duration = 120, onDone }) {
  const canvasRef = useRef(null);
  const speedRef = useRef(1);
  const [ui, setUi] = useState({ p: 0, t: 0, logs: [], hex: "", pw: "-".repeat(16), tgt: ip() });
  const [finished, setFinished] = useState(false);

  // matrix rain
  useEffect(() => {
    const c = canvasRef.current, ctx = c.getContext("2d"), fs = 16;
    let cols = [];
    const size = () => {
      c.width = window.innerWidth; c.height = window.innerHeight;
      cols = Array.from({ length: Math.ceil(c.width / fs) }, () => Math.random() * -50);
    };
    size();
    window.addEventListener("resize", size);
    const chars = "01ABCDEF<>/\\{}[]$#@%&*=+";
    const id = setInterval(() => {
      ctx.fillStyle = "rgba(2,10,5,.12)"; ctx.fillRect(0, 0, c.width, c.height);
      ctx.fillStyle = "#2dff7a"; ctx.font = fs + "px monospace";
      cols.forEach((y, i) => {
        ctx.fillText(chars[Math.floor(Math.random() * chars.length)], i * fs, y * fs);
        if (y * fs > c.height && Math.random() > 0.975) cols[i] = 0;
        cols[i] += speedRef.current;
      });
    }, 50);
    return () => { clearInterval(id); window.removeEventListener("resize", size); };
  }, []);

  // main loop
  useEffect(() => {
    const start = Date.now();
    const pwTarget = Array.from({ length: 16 }, () => HEX[Math.random() * 16 | 0]).join("");
    let logs = [], lastLog = 0, fixedTgt = null;
    const addLog = (text, cls) => {
      logs = [...logs, { text: "[" + fmt((Date.now() - start) / 1000) + "] " + text, cls }].slice(-60);
    };
    addLog("NULLPOINT v4.2 online", "ok");
    let doneTimer;
    const id = setInterval(() => {
      const t = (Date.now() - start) / 1000, p = progressAt(t, duration);
      speedRef.current = 1 + p * 1.5;
      if (Date.now() - lastLog > 420 - p * 300) {
        lastLog = Date.now();
        let line = rnd(POOLS[Math.min(POOLS.length - 1, Math.floor(p * POOLS.length))]);
        const r = Math.random();
        if (r < 0.2) line += " " + ip();
        if (r > 0.93) addLog("WARNING: " + line + " - retrying", "warn");
        else if (r < 0.04) addLog("ALERT: counter-intrusion probe from " + ip(), "bad");
        else addLog(line, "ok");
      }
      const rp = Math.max(0, Math.min(1, (p - 0.4) / 0.3));
      let pw = "";
      for (let j = 0; j < 16; j++) pw += j < rp * 16 ? pwTarget[j] : p < 0.4 ? "-" : HEX[Math.random() * 16 | 0];
      let hex = "";
      for (let k = 0; k < 14; k++) hex += hexLine() + "\n";
      if (p >= 0.24 && !fixedTgt) fixedTgt = ip();
      setUi({ p, t, logs, hex, pw, tgt: fixedTgt || ip() });
      if (t >= duration) {
        clearInterval(id);
        addLog("ROOT SHELL OPEN", "ok");
        setUi((u) => ({ ...u, p: 1, logs }));
        setFinished(true);
        doneTimer = setTimeout(() => onDone && onDone(), 2500);
      }
    }, 120);
    return () => { clearInterval(id); clearTimeout(doneTimer); };
  }, [duration]); // eslint-disable-line

  const { p, t, logs, hex, pw, tgt } = ui;
  let si = 0;
  STAGES.forEach((s, i) => { if (p >= s[0]) si = i; });
  const trace = p < 0.2 ? "TRACE: NONE" : p < 0.5 ? "TRACE: 3 HOPS AWAY" : p < 0.8 ? "TRACE: 1 HOP AWAY!" : p < 0.94 ? "TRACE: DETECTED - EVADING" : "TRACE: NULLED";
  const traceCls = p >= 0.5 && p < 0.94 ? "bad" : p >= 0.94 ? "ok" : "warn";

  return (
    <div className="hkl-root">
      <style>{CSS}</style>
      <canvas ref={canvasRef} className="hkl-rain" />
      <div className="hkl-scan" />
      {finished && (
        <div className="hkl-end">
          <h1>ACCESS GRANTED</h1>
          <div>Root shell opened. Loading your system...</div>
        </div>
      )}
      <div className="hkl-hud">
        <div className="hkl-box hkl-top">
          <span>TARGET: {tgt}</span><span>{fmt(t)}</span><span className={"hkl-" + traceCls}>{trace}</span>
        </div>
        <div className="hkl-box hkl-logbox">
          <b>terminal</b>
          <div className="hkl-log">{logs.map((l, i) => <div key={i} className={"hkl-" + l.cls}>{l.text}</div>)}</div>
        </div>
        <div className="hkl-side">
          <div className="hkl-box"><b>decrypting key</b><div className="hkl-pw">{pw}</div></div>
          <div className="hkl-box hkl-hex"><b>memory dump</b><div>{hex}</div></div>
        </div>
        <div className="hkl-box hkl-bottom">
          <div className="hkl-stage"><span>{STAGES[si][1]}</span><span>{(p * 100).toFixed(1)}%</span></div>
          <div className="hkl-bar"><div className="hkl-fill" style={{ width: p * 100 + "%" }} /></div>
          <div className="hkl-meta">
            <span>ETA {fmt(duration - t)}</span><span>NODES {Math.floor(p * 412)}</span>
            <span>PACKETS {Math.floor(p * p * 9400000).toLocaleString("en-US")}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

const CSS = `
.hkl-root{position:fixed;inset:0;z-index:2147483000;background:#020a05;color:#2dff7a;font:14px/1.45 "Courier New",ui-monospace,Menlo,Consolas,monospace;overflow:hidden}
.hkl-root *{box-sizing:border-box}
.hkl-rain{position:absolute;inset:0;width:100%;height:100%;opacity:.35}
.hkl-scan{position:absolute;inset:0;pointer-events:none;background:repeating-linear-gradient(0deg,rgba(0,0,0,.18) 0 1px,transparent 1px 3px);z-index:5}
.hkl-hud{position:absolute;inset:0;z-index:3;display:grid;grid-template-columns:1.3fr 1fr;grid-template-rows:auto 1fr auto;gap:10px;padding:12px}
.hkl-box{background:rgba(2,16,8,.82);border:1px solid #0f6b32;padding:10px;overflow:hidden;min-height:0}
.hkl-box>b{display:block;color:#ffc23a;margin-bottom:6px;font-weight:normal}
.hkl-top{grid-column:1/-1;display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap}
.hkl-log{white-space:pre-wrap;word-break:break-all;display:flex;flex-direction:column;justify-content:flex-end;height:calc(100% - 24px)}
.hkl-ok{color:#2dff7a}.hkl-warn{color:#ffc23a}.hkl-bad{color:#ff3b4e}
.hkl-side{display:flex;flex-direction:column;gap:10px;min-height:0}
.hkl-hex{flex:1;color:#14a84a;word-break:break-all;font-size:12px}
.hkl-pw{font-size:clamp(18px,3.4vw,30px);letter-spacing:.2em;text-shadow:0 0 10px #2dff7a;word-break:break-all}
.hkl-bottom{grid-column:1/-1}
.hkl-stage{display:flex;justify-content:space-between;gap:12px;margin-bottom:6px}
.hkl-bar{height:22px;border:1px solid #2dff7a;background:rgba(0,0,0,.5)}
.hkl-fill{height:100%;background:repeating-linear-gradient(90deg,#2dff7a 0 10px,#14a84a 10px 12px);box-shadow:0 0 14px #2dff7a}
.hkl-meta{display:flex;justify-content:space-between;margin-top:6px;color:#14a84a;flex-wrap:wrap;gap:8px}
.hkl-end{position:absolute;inset:0;z-index:6;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;text-align:center;padding:24px;background:rgba(2,10,5,.9)}
.hkl-end h1{margin:0;font-size:clamp(28px,7vw,64px);letter-spacing:.12em;text-shadow:0 0 18px #2dff7a;animation:hklflick 1.2s infinite}
@keyframes hklflick{0%,100%{opacity:1}94%{opacity:.4}96%{opacity:1}98%{opacity:.6}}
@media(max-width:720px){
  .hkl-hud{grid-template-columns:1fr;grid-template-rows:auto 1fr auto auto}
  .hkl-side{flex-direction:row}.hkl-side .hkl-box{flex:1}.hkl-hex{display:none}
}
@media(prefers-reduced-motion:reduce){.hkl-end h1{animation:none}}
`;
