// Script Playwright para capturar vistas autenticadas de Sabor al Instante
// Uso: node scripts/capturas-auth.mjs
// Credenciales vienen de variables de entorno para no quedar en el repo.

import { chromium } from "playwright";
import { existsSync, mkdirSync } from "fs";
import { join } from "path";

const BASE = "https://sabor-al-instante-remasterd.vercel.app";

const ADMIN_EMAIL    = process.env.SAB_ADMIN_EMAIL;
const ADMIN_PASS     = process.env.SAB_ADMIN_PASS;
const USER_EMAIL     = process.env.SAB_USER_EMAIL;
const USER_PASS      = process.env.SAB_USER_PASS;

function requireEnv(name, value) {
  if (!value) throw new Error(`Falta variable de entorno: ${name}`);
  return value;
}

const OUT_DESKTOP = "docs/documentacion/capturas/desktop";
const OUT_MOBILE  = "docs/documentacion/capturas/mobile";

const DESKTOP = { width: 1366, height: 768 };
const MOBILE  = { width: 390,  height: 844 };

function ensureDirs() {
  for (const d of [OUT_DESKTOP, OUT_MOBILE]) {
    if (!existsSync(d)) mkdirSync(d, { recursive: true });
  }
}

async function loginAs(page, email, password) {
  await page.goto(`${BASE}/login`, { waitUntil: "networkidle" });
  await page.fill('input[type="email"], input[name="email"]', email);
  await page.fill('input[type="password"], input[name="password"]', password);
  await page.click('button[type="submit"]');
  await page.waitForTimeout(2000);
}

async function snap(page, url, name, viewport) {
  await page.setViewportSize(viewport);
  await page.goto(`${BASE}${url}`, { waitUntil: "networkidle" });
  await page.waitForTimeout(800);
  const dir  = viewport.width > 500 ? OUT_DESKTOP : OUT_MOBILE;
  const file = join(dir, `${name}.png`);
  await page.screenshot({ path: file, fullPage: false });
  console.log(`  ✓ ${file}`);
}

async function capture(context, label, urls) {
  const page = await context.newPage();
  console.log(`\n── ${label} ──`);
  for (const { url, name } of urls) {
    await snap(page, url, name, DESKTOP);
    await snap(page, url, name, MOBILE);
  }
  await page.close();
}

(async () => {
  ensureDirs();
  const browser = await chromium.launch();

  // ── Sesión usuario normal ──────────────────────────────────────────────────
  const ctxUser = await browser.newContext();
  const loginUser = await ctxUser.newPage();
  await loginAs(loginUser, USER_EMAIL, USER_PASS);
  await loginUser.close();

  await capture(ctxUser, "Usuario", [
    { url: "/cuenta",          name: "cuenta" },
    { url: "/cuenta/reservas", name: "cuenta-reservas" },
    { url: "/menu",            name: "menu-usuario" },
  ]);
  await ctxUser.close();

  // ── Sesión admin ───────────────────────────────────────────────────────────
  const ctxAdmin = await browser.newContext();
  const loginAdmin = await ctxAdmin.newPage();
  await loginAs(loginAdmin, ADMIN_EMAIL, ADMIN_PASS);
  await loginAdmin.close();

  await capture(ctxAdmin, "Admin", [
    { url: "/admin",             name: "admin" },
    { url: "/admin/platos",      name: "admin-platos" },
    { url: "/admin/categorias",  name: "admin-categorias" },
    { url: "/admin/reservas",    name: "admin-reservas" },
    { url: "/admin/mensajes",    name: "admin-mensajes" },
    { url: "/admin/usuarios",    name: "admin-usuarios" },
    // Header con menú de usuario abierto (vista pública con sesión)
    { url: "/",                  name: "home-admin" },
    { url: "/menu",              name: "menu-admin" },
  ]);
  await ctxAdmin.close();

  await browser.close();
  console.log("\n✅ Capturas autenticadas completadas.");
})();
