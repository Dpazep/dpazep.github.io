import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import { createClient } from "@supabase/supabase-js";
import { Search, Globe2, Shield, Plus, Pencil, Trash2, LogOut, X, Menu } from "lucide-react";
import "./style.css";
function getImageGlow(img) {
  try {
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d", {
      willReadFrequently: true
    });

    canvas.width = 30;
    canvas.height = 30;

    ctx.drawImage(img, 0, 0, 30, 30);

    const pixels = ctx.getImageData(0, 0, 30, 30).data;

    let r = 0, g = 0, b = 0, count = 0;

    for (let i = 0; i < pixels.length; i += 4) {
      if (pixels[i + 3] < 100) continue;

      const brightness =
        (pixels[i] + pixels[i + 1] + pixels[i + 2]) / 3;

      if (brightness < 35) continue;

      r += pixels[i];
      g += pixels[i + 1];
      b += pixels[i + 2];
      count++;
    }

    if (!count) return "rgba(80, 120, 180, 0.3)";

    return `rgba(
      ${Math.round(r / count)},
      ${Math.round(g / count)},
      ${Math.round(b / count)},
      0.5
    )`;

  } catch (error) {
    console.error("Не удалось определить цвет изображения:", error);
    return "rgba(80, 120, 180, 0.3)";
  }
}

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
const supabase = supabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey) : null;

const copy = {
  ru: {
    title: "Drazer Prise", subtitle: "Каталог цен и предметов",
    search: "Найти предмет...", all: "Все предметы", fruits: "Фрукты", skins: "Скины", passes: "Геймпассы", other: "Другое",
    noItems: "Пока нет предметов", noItemsHint: "Проверенные предметы появятся здесь после добавления в каталог.",
    admin: "Админ-панель", signIn: "Войти", email: "Электронная почта", password: "Пароль",
    signOut: "Выйти", add: "Добавить предмет", edit: "Изменить", delete: "Удалить",
    nameRu: "Название на русском", nameEn: "Название на английском", type: "Тип предмета",
    value: "Стоимость", image: "Ссылка на изображение", save: "Сохранить", cancel: "Отмена",
    fruit: "Фрукт", skin: "Скин", gamepass: "Геймпасс", valueHint: "Оставь пустым, если стоимость не нужна.",
    loading: "Загрузка...", setup: "Подключи Supabase, чтобы включить каталог и вход администратора.",
    loginError: "Не удалось войти. Проверь почту и пароль.", saveError: "Не удалось сохранить. Проверь подключение и права доступа.",
    deleteConfirm: "Удалить этот предмет?", adminOnly: "Управление доступно только авторизованному администратору.",
    language: "Язык", filter: "Фильтр", allTypes: "Все типы", valueLabel: "Стоимость"
  },
    en: {
    title: "Drazer Prise", subtitle: "Items & values catalog",
    search: "Search items...", all: "All items", fruits: "Fruits", skins: "Skins", passes: "Gamepasses", other: "Other",
    noItems: "No items yet", noItemsHint: "Verified items will appear here after they are added to the catalog.",
    admin: "Admin panel", signIn: "Sign in", email: "Email", password: "Password",
    signOut: "Sign out", add: "Add item", edit: "Edit", delete: "Delete",
    nameRu: "Russian name", nameEn: "English name", type: "Item type",
    value: "Value", image: "Image URL", save: "Save", cancel: "Cancel",
    fruit: "Fruit", skin: "Skin", gamepass: "Gamepass", valueHint: "Leave blank if this item has no value.",
    loading: "Loading...", setup: "Connect Supabase to enable the catalog and administrator sign-in.",
    loginError: "Sign-in failed. Check your email and password.", saveError: "Could not save. Check the connection and access policies.",
    deleteConfirm: "Delete this item?", adminOnly: "Management is available only to an authenticated administrator.",
    language: "Language", filter: "Filter", allTypes: "All types", valueLabel: "Value"
  }
};

const emptyForm = { name_ru: "", name_en: "", type: "fruit", value: "", image_url: "" };

function App() {
  const [lang, setLang] = useState("ru");
  const [items, setItems] = useState([]);
  const [permanentItems, setPermanentItems] = useState({});
  const [showPermanent, setShowPermanent] = useState(false);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [sortOrder, setSortOrder] = useState("high");
  const [sortOpen, setSortOpen] = useState(false);
  const [loading, setLoading] = useState(Boolean(supabase));
  const [loadError, setLoadError] = useState(false);
  const [session, setSession] = useState(null);
  const [adminOpen, setAdminOpen] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const t = copy[lang];

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, current) => setSession(current));
    return () => listener.subscription.unsubscribe();
  }, []);

  async function loadItems() {
  if (!supabase) {
    setLoading(false);
    return;
  }

  setLoading(true);
  setLoadError(false);

  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const timeout = new Promise((_, reject) =>
        setTimeout(() => reject(new Error("Request timeout")), 10000)
      );

      const request = supabase
        .from("items")
       .select("id,name_ru,name_en,type,value,permanent_value,image_url,permanent_image_url,sort_order")
        .order("sort_order")
        .order("name_en");

      const { data, error } = await Promise.race([
        request,
        timeout
      ]);

      if (error) throw error;

      setItems(data || []);
      setLoadError(false);
      setLoading(false);
      return;

    } catch (error) {
      console.error(`Ошибка загрузки каталога (${attempt}/2):`, error);

      if (attempt === 1) {
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    }
  }

  setLoadError(true);
  setLoading(false);
}

  useEffect(() => { loadItems(); }, []);

  const filtered = useMemo(() => {
  return items
    .filter(item => {
      const name = `${item.name_ru || ""} ${item.name_en || ""}`.toLowerCase();
      return name.includes(query.toLowerCase()) &&
        (filter === "all" || item.type === filter);
    })
    .sort((a, b) => {
      const priceA = Number(a.value);
      const priceB = Number(b.value);

      const hasA = a.value !== null && a.value !== undefined && a.value !== "";
      const hasB = b.value !== null && b.value !== undefined && b.value !== "";

      if (!hasA && !hasB) return 0;
      if (!hasA) return 1;
      if (!hasB) return -1;

      return sortOrder === "high"
        ? priceB - priceA
        : priceA - priceB;
    });
}, [items, query, filter, sortOrder]);

  async function signIn(e) {
    e.preventDefault(); setError("");
    if (!supabase) { setError(t.setup); return; }
    const { error: authError } = await supabase.auth.signInWithPassword({ email, password });
    if (authError) setError(t.loginError);
    else { setLoginOpen(false); setAdminOpen(true); setPassword(""); }
  }

  async function signOut() {
    await supabase?.auth.signOut();
    setAdminOpen(false);
  }

  function startEdit(item = null) {
    setEditing(item?.id || null);
    setForm(item ? { name_ru: item.name_ru || "", name_en: item.name_en || "", type: item.type, value: item.value ?? "", image_url: item.image_url || "" } : emptyForm);
  }

  async function saveItem(e) {
    e.preventDefault(); setError("");
    if (!supabase || !session) { setError(t.adminOnly); return; }
    const payload = {
      name_ru: form.name_ru.trim(), name_en: form.name_en.trim(), type: form.type,
      value: form.value === "" ? null : Number(form.value),
      image_url: form.image_url.trim() || null
    };
    const result = editing
      ? await supabase.from("items").update(payload).eq("id", editing)
      : await supabase.from("items").insert(payload);
    if (result.error) { setError(t.saveError); return; }
    setForm(emptyForm); setEditing(null); await loadItems();
  }

  async function deleteItem(id) {
    if (!window.confirm(t.deleteConfirm) || !supabase || !session) return;
    const { error: deleteError } = await supabase.from("items").delete().eq("id", id);
    if (deleteError) setError(t.saveError); else await loadItems();
  }

  const types = [
  ["all", t.all],
  ["fruit", t.fruits],
  ["skin", t.skins],
  ["gamepass", t.passes],
  ["other", t.other]
];
  const [columns, setColumns] = useState(
  window.innerWidth <= 680 ? 2 :
  window.innerWidth <= 950 ? 4 : 5
);
const [visibleCount, setVisibleCount] = useState(30);
useEffect(() => {
  function updateColumns() {
    setColumns(
      window.innerWidth <= 680 ? 2 :
      window.innerWidth <= 950 ? 4 : 5
    );
  }
  window.addEventListener("resize", updateColumns);
  return () => window.removeEventListener("resize", updateColumns);
}, []);
  useEffect(() => {
  setVisibleCount(30);
}, [query, filter, sortOrder, items]);

  useEffect(() => {
  function handleScroll() {
    const nearBottom =
      window.innerHeight + window.scrollY >=
      document.documentElement.scrollHeight - 600;

    if (nearBottom) {
      setVisibleCount(prev =>
        Math.min(prev + 20, filtered.length)
      );
    }
  }

  window.addEventListener("scroll", handleScroll);
  return () => window.removeEventListener("scroll", handleScroll);
}, [filtered.length]);
  return (
  <div className="app-shell">
    <header className="topbar">
      <a className="brand" href="#"><span className="brand-mark">DP</span><span><b>{t.title}</b><small>{t.subtitle}</small></span></a>
      <div className="header-actions">
        <button className="icon-btn language" onClick={() => setLang(lang === "ru" ? "en" : "ru")} title={t.language}><Globe2 size={17}/>{lang.toUpperCase()}</button>
      </div>
    </header>

    <main>
      <section className="hero">
        <div className="eyebrow">COMMUNITY ITEM CATALOG</div>
        <h1>
  {lang === "ru"
    ? "Drazer Prise — Цены и стоимость Blox Fruits"
    : "Drazer Prise — Blox Fruits Prices & Values"}
</h1>
        <p>{lang === "ru" ? "Ищи фрукты, скины и геймпассы в едином каталоге." : "Find fruits, skins and gamepasses in one simple catalog."}</p>
        <div className="search-wrap"><Search size={19}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder={t.search}/><kbd>⌕</kbd></div>
      </section>

      <section className="catalog">
        <div className="catalog-head">
          <div><div className="section-kicker">{t.filter}</div><h2>{t.all}</h2></div>
          <div className="count">{filtered.length} <span>{lang === "ru" ? "предметов" : "items"}</span></div>
        </div>
        <nav className="filters">
          {types.map(([key, label]) => <button key={key} className={filter === key ? "filter active" : "filter"} onClick={() => setFilter(key)}>{label}</button>)}
        </nav>
        <div className="catalog-controls">
  <div className="sort-control">
    <label>{lang === "ru" ? "Сортировка:" : "Sort by:"}</label>
    <div className="custom-sort">
      <button
        className="sort-button"
        onClick={() => setSortOpen(!sortOpen)}
      >
        {sortOrder === "high"
          ? (lang === "ru" ? "Сначала дорогие" : "Highest price first")
          : (lang === "ru" ? "Сначала дешёвые" : "Lowest price first")}
        <span className={sortOpen ? "arrow rotated" : "arrow"}>⌄</span>
      </button>

      {sortOpen && (
        <div className="sort-menu">
          <button
            className={sortOrder === "high" ? "active" : ""}
            onClick={() => {
              setSortOrder("high");
              setSortOpen(false);
            }}
          >
            {lang === "ru" ? "Сначала дорогие" : "Highest price first"}
          </button>

          <button
            className={sortOrder === "low" ? "active" : ""}
            onClick={() => {
              setSortOrder("low");
              setSortOpen(false);
            }}
          >
            {lang === "ru" ? "Сначала дешёвые" : "Lowest price first"}
          </button>
        </div>
      )}
    </div>
  </div>

  <button
  className={`global-mode-switch ${showPermanent ? "permanent" : "normal"}`}
  onClick={() => {
    setShowPermanent(prev => !prev);
    setPermanentItems({});
  }}
>
  <span className="global-mode-knob" />
  <span>{showPermanent ? "PERMANENT" : "NORMAL"}</span>
</button>
</div>
        {!supabase && <div className="notice"><b>Настройка базы данных</b><span>{t.setup}</span></div>}
        {loading ? (
  <div className="empty">{t.loading}</div>
) : loadError ? (
  <div className="empty-state">
    <h3>Не удалось загрузить каталог</h3>
    <p>Проверь подключение и попробуй ещё раз.</p>
    <button onClick={loadItems}>Повторить загрузку</button>
  </div>
) : filtered.length === 0
          ? <div className="empty-state"><div className="empty-icon">✦</div><h3>{t.noItems}</h3><p>{t.noItemsHint}</p></div>
          : <div className="item-grid">{filtered.slice(0, visibleCount).map(item => <article className="item-card" key={item.id}>
              <div className="item-image">
  {item.type === "fruit" && (
    <span
  key={(permanentItems[item.id] ?? showPermanent) ? "P" : "N"}
  className={`mode-badge ${(permanentItems[item.id] ?? showPermanent) ? "permanent" : "normal"}`}
>
  {(permanentItems[item.id] ?? showPermanent) ? "P" : "N"}
</span>
  )}

  {((item.type === "fruit" && (permanentItems[item.id] ?? showPermanent) && item.permanent_image_url) || item.image_url)
  ? (
    <img
      crossOrigin="anonymous"
      src={
        item.type === "fruit" &&
        (permanentItems[item.id] ?? showPermanent) &&
        item.permanent_image_url
          ? item.permanent_image_url
          : item.image_url
      }
      alt={lang === "ru" ? item.name_ru : item.name_en}
      loading="lazy"
      onLoad={e => {
        const color = getImageGlow(e.currentTarget);
        e.currentTarget.parentElement.style.setProperty("--fruit-glow", color);
      }}
    />
  )
  : <span>✦</span>}
                </div>
             <div className="item-meta">
  <span className={`type-tag ${item.type}`}>{t[item.type]}</span>

  {(item.type === "fruit" && (permanentItems[item.id] ?? showPermanent)
    ? item.permanent_value
    : item.value) != null && (
    <b className="value">
      {Number(
        item.type === "fruit" && (permanentItems[item.id] ?? showPermanent)
          ? item.permanent_value
          : item.value
      ).toLocaleString(lang === "ru" ? "ru-RU" : "en-US")}
    </b>
  )}
</div>
              <h3>{(lang === "ru" ? item.name_ru : item.name_en) || item.name_en || item.name_ru}</h3>

{item.type === "fruit" && item.permanent_value != null && (
  <button
    className="permanent-button"
    onClick={() => setPermanentItems(prev => ({
      ...prev,
      [item.id]: !(prev[item.id] ?? showPermanent)
    }))}
  >
    {(permanentItems[item.id] ?? showPermanent)
      ? (lang === "ru" ? "Обычный фрукт" : "Normal fruit")
      : (lang === "ru" ? "Перманент" : "Permanent")}
  </button>
)}
              {session && <div className="card-tools"><button onClick={() => {startEdit(item);setAdminOpen(true)}}><Pencil size={14}/>{t.edit}</button><button onClick={() => deleteItem(item.id)}><Trash2 size={14}/>{t.delete}</button></div>}
            </article>)}</div>}
      </section>
    </main>
    <footer><span className="brand-mark small">DP</span><span>Drazer Prise</span><span className="footer-note">Unofficial community project</span></footer>

    {loginOpen && <div className="overlay" onMouseDown={e => e.target === e.currentTarget && setLoginOpen(false)}><form className="modal compact" onSubmit={signIn}>
      <button type="button" className="close" onClick={() => setLoginOpen(false)}><X/></button><div className="modal-icon"><Shield/></div><h2>{t.admin}</h2><p>{t.adminOnly}</p>
      <label>{t.email}<input type="email" required value={email} onChange={e => setEmail(e.target.value)}/></label>
      <label>{t.password}<input type="password" required value={password} onChange={e => setPassword(e.target.value)}/></label>
      {error && <div className="error">{error}</div>}<button className="primary full">{t.signIn}</button>
    </form></div>}

    {adminOpen && session && <div className="overlay" onMouseDown={e => e.target === e.currentTarget && setAdminOpen(false)}><div className="modal admin-modal">
      <div className="modal-head"><div><div className="section-kicker">OWNER TOOLS</div><h2>{t.admin}</h2></div><button className="close" onClick={() => setAdminOpen(false)}><X/></button></div>
      <div className="admin-toolbar"><span>{session.user.email}</span><button className="subtle-btn" onClick={signOut}><LogOut size={15}/>{t.signOut}</button></div>
      <form className="item-form" onSubmit={saveItem}>
        <h3>{editing ? t.edit : t.add}</h3>
        <div className="form-grid">
          <label>{t.nameRu}<input required value={form.name_ru} onChange={e => setForm({...form,name_ru:e.target.value})}/></label>
          <label>{t.nameEn}<input required value={form.name_en} onChange={e => setForm({...form,name_en:e.target.value})}/></label>
          <label>{t.type}<select value={form.type} onChange={e => setForm({...form,type:e.target.value})}><option value="fruit">{t.fruit}</option><option value="skin">{t.skin}</option><option value="gamepass">{t.gamepass}</option></select></label>
          <label>{t.value}<input type="number" min="0" step="any" value={form.value} onChange={e => setForm({...form,value:e.target.value})}/><small>{t.valueHint}</small></label>
          <label className="wide">{t.image}<input type="url" placeholder="https://..." value={form.image_url} onChange={e => setForm({...form,image_url:e.target.value})}/></label>
        </div>
        {error && <div className="error">{error}</div>}
        <div className="form-actions"><button type="button" className="subtle-btn" onClick={() => {setForm(emptyForm);setEditing(null)}}>{t.cancel}</button><button className="primary"><Plus size={16}/>{t.save}</button></div>
      </form>
      <div className="admin-list"><h3>{lang === "ru" ? "Предметы в каталоге" : "Catalog items"}</h3>{items.map(item => <div key={item.id}><span>{item.name_en} <small>({item.type})</small></span><button onClick={() => startEdit(item)}><Pencil size={14}/></button></div>)}</div>
    </div></div>}
    </div>
  );
}

createRoot(document.getElementById("root")).render(<App/>);
