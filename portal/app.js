import { initializeApp, deleteApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import { getAuth, onAuthStateChanged, signInWithEmailAndPassword, signOut, sendPasswordResetEmail, createUserWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";
import { getFirestore, doc, getDoc, setDoc, addDoc, updateDoc, collection, query, where, getDocs, onSnapshot, serverTimestamp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";
import { firebaseConfig } from "./config.js";

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const $ = s => document.querySelector(s);
const esc = v => String(v ?? "").replace(/[&<>"']/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
const ST = { new: ["New", "s-new"], prog: ["In progress", "s-prog"], done: ["Done", "s-done"] };
const pill = s => `<span class="pill ${(ST[s] || ST.new)[1]}">${(ST[s] || ST.new)[0]}</span>`;
const when = t => t && t.toDate ? t.toDate().toLocaleDateString("en-US", { month: "short", day: "numeric" }) : "just now";
const ms = t => t && t.toMillis ? t.toMillis() : Date.now();
const safeLink = u => { try { const x = new URL(u); return x.protocol === "https:" ? x.href : ""; } catch { return ""; } };
let unsub = [];
const stopAll = () => { unsub.forEach(f => f()); unsub = []; };

function show(v) { document.querySelectorAll(".view").forEach(s => s.classList.toggle("on", s.id === "v-" + v)); scrollTo(0, 0); }

// ---------- auth ----------
$("#lf").addEventListener("submit", async e => {
  e.preventDefault(); $("#lerr").textContent = "";
  try { await signInWithEmailAndPassword(auth, $("#le").value.trim(), $("#lp").value); $("#lp").value = ""; }
  catch { $("#lerr").textContent = "That email and password don't match."; }
});
$("#forgot").onclick = async () => {
  const em = $("#le").value.trim();
  if (!em) { $("#lerr").textContent = "Type your email above first."; return; }
  try { await sendPasswordResetEmail(auth, em); } catch {}
  $("#lerr").textContent = "If that email has an account, a reset link is on its way.";
};
$("#sf").addEventListener("submit", async e => {
  e.preventDefault(); $("#serr").textContent = "";
  try { await createUserWithEmailAndPassword(auth, $("#se").value.trim(), $("#sp").value); $("#sp").value = ""; location.hash = ""; }
  catch (err) { $("#serr").textContent = err.code === "auth/email-already-in-use" ? "That email already has an account. Sign in instead." : "Couldn't create the account. Check the email and use 8+ characters."; }
});
document.querySelectorAll("[data-out]").forEach(b => b.onclick = () => signOut(auth));

onAuthStateChanged(auth, async user => {
  stopAll();
  if (!user) { show(location.hash === "#setup" ? "setup" : "login"); return; }
  show("load");
  try {
    const adm = await getDoc(doc(db, "admins", user.uid));
    if (adm.exists()) return startAdmin();
    const cl = await getDoc(doc(db, "clients", user.uid));
    if (cl.exists()) return startClient(user, cl.data());
  } catch {}
  $("#uidv").textContent = user.uid; show("wait");
});
addEventListener("hashchange", () => { if (!auth.currentUser) show(location.hash === "#setup" ? "setup" : "login"); });

// ---------- client ----------
function startClient(user, c) {
  show("client");
  $("#cHello").textContent = "Welcome back, " + (c.contact || "");
  $("#cName").textContent = c.name || "";
  $("#aName").textContent = c.agent || "Your AI agent";
  $("#aDesc").textContent = c.desc || "";
  const live = (c.status || "Live");
  $("#aStatus").textContent = live; $("#aStatus").className = "pill " + (live === "Live" ? "s-live" : "s-prog");
  $("#aFacts").innerHTML = [[c.kind, "Type"], [c.langs, "Languages"], [c.activity || "Not tracked yet", "Activity"], [when(c.updatedAt), "Last update"]]
    .map(f => `<div class="fact"><b title="${esc(f[0])}">${esc(f[0])}</b><span>${f[1]}</span></div>`).join("");
  const q = query(collection(db, "requests"), where("clientUid", "==", user.uid));
  unsub.push(onSnapshot(q, snap => {
    const mine = snap.docs.map(d => d.data()).sort((a, b) => ms(b.createdAt) - ms(a.createdAt));
    $("#myReqs").innerHTML = mine.length ? mine.map(r => `<div class="req"><div class="top"><h3>${esc(r.title)}</h3>${pill(r.status)}</div><p>${esc(r.details)}</p><p class="small">Sent ${when(r.createdAt)} · ${esc(r.priority)}${safeLink(r.link) ? ` · <a href="${esc(safeLink(r.link))}" style="color:var(--b)" target="_blank" rel="noopener">File link</a>` : ""}</p>${r.reply ? `<div class="reply"><b>Temple of Art Studio:</b> ${esc(r.reply)}</div>` : ""}</div>`).join("") : '<div class="empty">No requests yet. Send your first one above.</div>';
  }));
  $("#rf").onsubmit = async e => {
    e.preventDefault(); $("#rok").textContent = "Sending…";
    try {
      await addDoc(collection(db, "requests"), { clientUid: user.uid, clientName: c.name || "", title: $("#rt").value.trim(), details: $("#rd").value.trim(), priority: $("#rp").value, link: safeLink($("#rl").value.trim()), status: "new", reply: "", createdAt: serverTimestamp() });
      e.target.reset(); $("#rok").textContent = "Sent. We'll reply here.";
    } catch { $("#rok").textContent = "That didn't send. Please try again."; }
  };
}

// ---------- owner ----------
let tab = "open", reqs = [], clients = [];
function startAdmin() {
  show("admin");
  unsub.push(onSnapshot(collection(db, "requests"), s => { reqs = s.docs.map(d => ({ id: d.id, ...d.data() })); drawAdmin(); }));
  unsub.push(onSnapshot(collection(db, "clients"), s => { clients = s.docs.map(d => ({ id: d.id, ...d.data() })); drawAdmin(); }));
}
function drawAdmin() {
  const open = reqs.filter(r => r.status !== "done");
  $("#stats").innerHTML = [[open.length, "Open requests"], [reqs.filter(r => r.status === "new").length, "New, not started"], [clients.length, "Clients"]].map(s => `<div class="panel stat"><b>${s[0]}</b><span>${s[1]}</span></div>`).join("");
  $("#tabs").innerHTML = [["open", "Open"], ["new", "New"], ["prog", "In progress"], ["done", "Done"], ["all", "All"]].map(t => `<button type="button" data-t="${t[0]}" aria-pressed="${tab === t[0]}">${t[1]}</button>`).join("");
  const list = reqs.filter(r => tab === "all" || (tab === "open" ? r.status !== "done" : r.status === tab)).sort((a, b) => ms(b.createdAt) - ms(a.createdAt));
  $("#aReqs").innerHTML = list.length ? list.map(r => `<div class="req areq"><div><div class="who">${esc(r.clientName)}</div><h3 style="margin-top:2px">${esc(r.title)}</h3><p>${esc(r.details)}</p><p class="small">Sent ${when(r.createdAt)} · ${esc(r.priority)}${safeLink(r.link) ? ` · <a href="${esc(safeLink(r.link))}" style="color:var(--b)" target="_blank" rel="noopener">File link</a>` : ""}</p>
    <label for="rr-${esc(r.id)}">Reply to client</label><textarea id="rr-${esc(r.id)}" style="min-height:70px">${esc(r.reply)}</textarea></div>
    <div><label for="rs-${esc(r.id)}">Status</label><select id="rs-${esc(r.id)}">${Object.keys(ST).map(k => `<option value="${k}"${k === r.status ? " selected" : ""}>${ST[k][0]}</option>`).join("")}</select>
    <button class="btn" style="width:100%;margin-top:12px" type="button" data-save="${esc(r.id)}">Save</button><div class="ok" id="ro-${esc(r.id)}"></div></div></div>`).join("") : '<div class="empty">Nothing here.</div>';
  $("#cRows").innerHTML = clients.length ? clients.map(c => `<tr><td><b>${esc(c.name)}</b></td><td>${esc(c.email)}</td><td>${esc(c.agent)}</td><td>${reqs.filter(r => r.clientUid === c.id && r.status !== "done").length}</td></tr>`).join("") : '<tr><td colspan="4" class="muted">No clients yet. Add your first one below.</td></tr>';
}
$("#tabs").addEventListener("click", e => { const b = e.target.closest("[data-t]"); if (b) { tab = b.dataset.t; drawAdmin(); } });
$("#aReqs").addEventListener("click", async e => {
  const b = e.target.closest("[data-save]"); if (!b) return;
  const id = b.dataset.save, o = document.getElementById("ro-" + id);
  try { await updateDoc(doc(db, "requests", id), { status: document.getElementById("rs-" + id).value, reply: document.getElementById("rr-" + id).value.trim(), updatedAt: serverTimestamp() }); if (o) o.textContent = "Saved. The client sees it now."; }
  catch { if (o) o.textContent = "Couldn't save. Try again."; }
});
$("#cf").addEventListener("submit", async e => {
  e.preventDefault(); const ok = $("#cok"); ok.textContent = "Adding…";
  const email = $("#ce").value.trim();
  // A second app instance creates the client's login without signing the owner out.
  const tmp = initializeApp(firebaseConfig, "add-" + Date.now()), tAuth = getAuth(tmp);
  try {
    const pw = Array.from(crypto.getRandomValues(new Uint8Array(24)), x => x.toString(16).padStart(2, "0")).join("");
    const cred = await createUserWithEmailAndPassword(tAuth, email, pw);
    await setDoc(doc(db, "clients", cred.user.uid), { name: $("#cn").value.trim(), contact: $("#cc").value.trim(), email, agent: $("#ca").value.trim(), kind: $("#ck").value, langs: $("#cg").value.trim(), desc: $("#cd").value.trim(), status: "Setting up", createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
    await sendPasswordResetEmail(tAuth, email);
    e.target.reset(); $("#cg").value = "English";
    ok.textContent = "Added. " + email + " got an email to set their password.";
  } catch (err) {
    ok.textContent = err.code === "auth/email-already-in-use" ? "That email already has a login." : "Couldn't add the client. Check the email and try again.";
  } finally { await signOut(tAuth).catch(() => {}); await deleteApp(tmp).catch(() => {}); }
});

// ---------- galaxy background ----------
{
  const c = $("#g"), x = c.getContext("2d"), still = matchMedia("(prefers-reduced-motion: reduce)").matches; let w, h, P = [];
  const rs = () => { w = c.width = innerWidth; h = c.height = innerHeight; P = []; const n = Math.min(700, w * .8); for (let i = 0; i < n; i++) { const arm = i % 3, t = Math.random() * 5 + .3, r = t * Math.min(w, h) * .11, a = t * 1.6 + arm * 2.094 + (Math.random() - .5) * .6; P.push({ r: r + (Math.random() - .5) * 40, a, s: Math.random() * 1.3 + .2, o: Math.random() * .7 + .2, col: ["#ffffff", "#b9a7ff", "#8fe9ff", "#ffb3d8"][i % 4] }); } };
  addEventListener("resize", rs); rs();
  (function f(t) { x.clearRect(0, 0, w, h); const cx = w * .5, cy = h * .42, rot = t * .00004;
    for (const p of P) { const a = p.a + rot; x.globalAlpha = p.o * (.6 + .4 * Math.sin(t / 900 + p.r)); x.fillStyle = p.col; x.beginPath(); x.arc(cx + Math.cos(a) * p.r * 1.25, cy + Math.sin(a) * p.r * .55, p.s, 0, 7); x.fill(); }
    if (!still) requestAnimationFrame(f); })(0);
}
