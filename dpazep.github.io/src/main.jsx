import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import { createClient } from "@supabase/supabase-js";
import { Search, Globe2, Shield, Plus, Pencil, Trash2, LogOut, X, Calculator as CalculatorIcon, ArrowLeftRight } from "lucide-react";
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
    title: "Drazer Price", subtitle: "Каталог цен и предметов",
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
    title: "Drazer Price", subtitle: "Items & values catalog",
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


function getTradeItemPrice(item, permanent) {
  if (!item) return null;
  const rawValue = item.type === "fruit" && permanent && item.permanent_value != null
    ? item.permanent_value
    : item.value;
  if (rawValue === null || rawValue === undefined || rawValue === "") return null;
  const value = Number(rawValue);
  return Number.isFinite(value) ? value : null;
}

const tradeCalculatorStyles = `
  .topbar { flex-wrap: wrap; }
  .dp-page-tabs {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 5px;
    margin-inline: auto;
    padding: 4px;
    border: 1px solid rgba(202, 126, 137, .2);
    border-radius: 999px;
    background: rgba(36, 24, 28, .76);
    flex-shrink: 0;
  }
  .dp-page-tab {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 7px;
    min-height: 36px;
    padding: 8px 15px;
    border: 0;
    border-radius: 999px;
    color: #d7c6c8;
    background: transparent;
    font: inherit;
    font-size: 13px;
    font-weight: 650;
    cursor: pointer;
    transition: background .18s ease, color .18s ease, transform .18s ease;
    white-space: nowrap;
  }
  .dp-page-tab:hover { color: #fff; background: rgba(180, 91, 105, .17); }
  .dp-page-tab.active {
    color: #fff;
    background: linear-gradient(135deg, #a94d5b, #783640);
    box-shadow: 0 3px 12px rgba(100, 34, 45, .26);
  }
  .dp-trade-page {
    width: min(100% - 32px, 1040px);
    margin: 34px auto 76px;
    color: #f4e9eb;
  }
  .dp-trade-heading { text-align: center; margin: 0 auto 22px; }
  .dp-trade-eyebrow {
    margin-bottom: 8px;
    color: #c17b86;
    font-size: 11px;
    font-weight: 750;
    letter-spacing: .16em;
    text-transform: uppercase;
  }
  .dp-trade-heading h1 { margin: 0; color: #fff; font-size: clamp(25px, 4vw, 36px); line-height: 1.15; }
  .dp-trade-heading p { margin: 9px 0 0; color: #bcaeb1; font-size: 14px; }
  .dp-trade-picker-mode { display: flex; align-items: center; justify-content: center; gap: 6px; margin: 0 16px 12px; padding: 5px; border: 1px solid rgba(202, 126, 137, .22); border-radius: 12px; background: rgba(255,255,255,.035); }
  .dp-trade-picker-mode-label { margin-right: auto; padding-left: 7px; color: #bcaeb1; font-size: 11px; font-weight: 700; }
  .dp-trade-picker-mode button { min-height: 34px; padding: 7px 14px; border: 1px solid transparent; border-radius: 8px; color: #cdbdc0; background: transparent; font: inherit; font-size: 11px; font-weight: 800; cursor: pointer; }
  .dp-trade-picker-mode button.active { border-color: rgba(219, 139, 151, .45); color: #fff; background: linear-gradient(135deg, #a94d5b, #783640); }
  .dp-trade-board {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 44px minmax(0, 1fr);
    align-items: center;
    gap: clamp(8px, 2vw, 20px);
    padding: clamp(14px, 3vw, 27px);
    border: 1px solid rgba(198, 129, 139, .2);
    border-radius: 20px;
    background: linear-gradient(145deg, rgba(38, 29, 32, .98), rgba(25, 22, 24, .98));
    box-shadow: 0 18px 48px rgba(0, 0, 0, .2), inset 0 1px 0 rgba(255,255,255,.025);
  }
  .dp-trade-side { min-width: 0; }
  .dp-trade-side-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 13px; }
  .dp-trade-side-title { margin: 0; color: #f7edef; font-size: clamp(13px, 2vw, 17px); font-weight: 780; letter-spacing: .025em; }
  .dp-trade-total { color: #e5a5ae; font-size: clamp(13px, 2vw, 17px); font-weight: 800; white-space: nowrap; }
  .dp-trade-slots { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: clamp(7px, 1.4vw, 12px); }
  .dp-trade-slot-wrap { position: relative; min-width: 0; }
  .dp-trade-slot {
    position: relative; display: flex; width: 100%; aspect-ratio: 1 / 1;
    flex-direction: column; align-items: center; justify-content: center; gap: 7px;
    overflow: hidden; padding: 9px; border: 1px dashed rgba(190, 133, 142, .36);
    border-radius: 13px; color: #e9dadd; background: linear-gradient(145deg, rgba(56, 42, 47, .85), rgba(37, 29, 33, .9));
    font: inherit; cursor: pointer; transition: border-color .16s ease, background .16s ease, transform .16s ease;
  }
  .dp-trade-slot:hover { border-color: #bd7883; background: linear-gradient(145deg, rgba(78, 47, 55, .9), rgba(43, 31, 36, .96)); transform: translateY(-1px); }
  .dp-trade-slot.empty { border-style: dashed; background: repeating-linear-gradient(135deg, rgba(255,255,255,.018) 0 5px, transparent 5px 10px), rgba(39, 31, 34, .82); }
  .dp-trade-slot-plus { display: grid; width: 38px; height: 38px; place-items: center; border-radius: 50%; color: #fff; background: linear-gradient(145deg, #bd6573, #813b47); box-shadow: 0 5px 16px rgba(122, 48, 61, .3); }
  .dp-trade-slot-hint { color: #c7b5b9; font-size: 11px; font-weight: 650; text-align: center; }
  .dp-trade-slot-image { width: min(68%, 92px); height: 52%; object-fit: contain; filter: drop-shadow(0 5px 9px rgba(0,0,0,.24)); }
  .dp-trade-slot-name { display: -webkit-box; max-width: 100%; overflow: hidden; color: #f4e7e9; font-size: 11px; font-weight: 700; line-height: 1.25; text-align: center; overflow-wrap: anywhere; -webkit-line-clamp: 2; -webkit-box-orient: vertical; }
  .dp-trade-slot-price { color: #e6a0aa; font-size: 11px; font-weight: 800; }
  .dp-trade-slot-remove { position: absolute; z-index: 2; top: 6px; right: 6px; display: grid; width: 25px; height: 25px; place-items: center; padding: 0; border: 1px solid rgba(255,255,255,.12); border-radius: 50%; color: #fff; background: rgba(20, 16, 18, .86); cursor: pointer; }
  .dp-trade-slot-remove:hover { background: #9c3e4c; }
  .dp-trade-swap {
    display: grid; width: 40px; height: 40px; place-items: center; padding: 0;
    border: 1px solid rgba(199, 128, 139, .32); border-radius: 50%; color: #f6e8ea;
    background: #38282d; cursor: pointer; transition: transform .18s ease, background .18s ease;
  }
  .dp-trade-swap:hover { transform: rotate(180deg); background: #6d3540; }
  .dp-trade-result { display: flex; align-items: center; justify-content: space-between; gap: 16px; margin-top: 15px; padding: 17px 20px; border: 1px solid rgba(198, 129, 139, .2); border-radius: 15px; background: rgba(35, 27, 30, .92); }
  .dp-trade-result-label { color: #c9b8bc; font-size: 12px; font-weight: 650; }
  .dp-trade-result-value { margin-top: 4px; color: #fff; font-size: 22px; font-weight: 850; letter-spacing: .02em; }
  .dp-trade-result-note { margin-top: 4px; color: #b9a9ad; font-size: 12px; }
  .dp-trade-badge { flex: 0 0 auto; padding: 8px 13px; border-radius: 999px; font-size: 12px; font-weight: 850; letter-spacing: .04em; }
  .dp-trade-badge.win { color: #9df0bd; background: rgba(45, 122, 75, .2); border: 1px solid rgba(100, 205, 143, .28); }
  .dp-trade-badge.fair { color: #f5d493; background: rgba(153, 113, 43, .18); border: 1px solid rgba(223, 184, 104, .28); }
  .dp-trade-badge.loss { color: #ffabb2; background: rgba(150, 51, 65, .2); border: 1px solid rgba(225, 105, 121, .28); }
  .dp-trade-badge.pending { color: #d7c5c9; background: rgba(255,255,255,.055); border: 1px solid rgba(255,255,255,.1); }
  .dp-trade-picker-backdrop { position: fixed; z-index: 10000; inset: 0; display: grid; place-items: center; padding: 18px; background: rgba(9, 7, 8, .76); backdrop-filter: blur(7px); }
  .dp-trade-picker { display: flex; width: min(94vw, 880px); max-height: min(88vh, 860px); flex-direction: column; overflow: hidden; border: 1px solid rgba(205, 130, 142, .3); border-radius: 18px; color: #f4e9eb; background: #211a1d; box-shadow: 0 24px 80px rgba(0,0,0,.5); }
  .dp-trade-picker-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 17px 18px; border-bottom: 1px solid rgba(255,255,255,.08); }
  .dp-trade-picker-head h2 { margin: 0; color: #fff; font-size: 18px; }
  .dp-trade-picker-close { display: grid; width: 34px; height: 34px; place-items: center; border: 0; border-radius: 50%; color: #e9dadd; background: rgba(255,255,255,.07); cursor: pointer; }
  .dp-trade-picker-search { display: flex; align-items: center; gap: 10px; margin: 14px 16px; padding: 0 12px; border: 1px solid rgba(205, 130, 142, .25); border-radius: 11px; color: #bdaeb1; background: rgba(255,255,255,.045); }
  .dp-trade-picker-search input { width: 100%; min-width: 0; padding: 12px 0; border: 0; outline: 0; color: #fff; background: transparent; font: inherit; }
  .dp-trade-picker-list { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; overflow-y: auto; padding: 0 16px 16px; }
  .dp-trade-picker-item { display: flex; min-width: 0; min-height: 76px; align-items: center; gap: 12px; padding: 11px; border: 1px solid rgba(255,255,255,.075); border-radius: 11px; color: #f1e5e7; background: rgba(255,255,255,.035); text-align: left; cursor: pointer; }
  .dp-trade-picker-item:hover { border-color: rgba(208, 126, 140, .55); background: rgba(153, 65, 81, .16); }
  .dp-trade-picker-item img { width: 54px; height: 54px; flex: 0 0 54px; object-fit: contain; }
  .dp-trade-picker-item-info { display: flex; min-width: 0; flex-direction: column; gap: 4px; }
  .dp-trade-picker-item-name { overflow: hidden; font-size: 13px; font-weight: 700; text-overflow: ellipsis; white-space: nowrap; }
  .dp-trade-picker-item-price { color: #d997a1; font-size: 12px; font-weight: 750; }
  .dp-trade-picker-empty { grid-column: 1 / -1; padding: 24px 8px; color: #bcaeb1; text-align: center; font-size: 13px; }
  @media (max-width: 760px) {
    .dp-page-tabs { order: 3; flex-basis: 100%; width: fit-content; margin: 8px auto 0; }
    .dp-trade-page { margin-top: 25px; }
    .dp-trade-board { grid-template-columns: minmax(0,1fr); gap: 13px; }
    .dp-trade-picker { width: min(94vw, 760px); max-height: 88vh; }
    .dp-trade-picker-list { grid-template-columns: repeat(2, minmax(0,1fr)); }
    .dp-trade-swap { justify-self: center; transform: rotate(90deg); }
    .dp-trade-swap:hover { transform: rotate(270deg); }
  }
  @media (max-width: 440px) {
    .dp-trade-picker-mode { flex-wrap: wrap; }
    .dp-trade-picker-mode-label { flex-basis: 100%; margin: 0; text-align: center; }
    .dp-page-tab { min-height: 34px; padding: 7px 11px; font-size: 12px; }
    .dp-trade-picker-list { grid-template-columns: repeat(2, minmax(0,1fr)); }
    .dp-trade-picker { width: min(96vw, 760px); max-height: 88vh; }
    .dp-trade-result { align-items: flex-start; padding: 14px; }
  }
`;

function TradeCalculator({ items, lang }) {
  const isRu = lang === "ru";
  const words = isRu ? {
    title: "Калькулятор обмена",
    subtitle: "Сравни стоимость предметов перед обменом",
    give: "ТЫ ОТДАЁШЬ",
    receive: "ТЫ ПОЛУЧАЕШЬ",
    add: "Добавить предмет",
    total: "Итого",
    normal: "NORMAL",
    permanent: "PERMANENT",
    priceMode: "Режим цены фруктов",
    swap: "Поменять стороны",
    result: "Результат обмена",
    waiting: "Добавь предметы с обеих сторон",
    unknown: "У некоторых предметов нет цены",
    win: "W — ты получаешь больше",
    loss: "L — ты получаешь меньше",
    difference: "Разница в твою пользу",
    differenceLoss: "Переплата по стоимости",
    equal: "Равноценный обмен",
    picker: "Выбери предмет",
    search: "Поиск предмета...",
    empty: "Предметы не найдены",
    noImage: "Нет изображения",
    remove: "Убрать предмет"
  } : {
    title: "Trade Calculator",
    subtitle: "Compare item values before trading",
    give: "YOUR OFFER",
    receive: "YOU RECEIVE",
    add: "Add item",
    total: "Total",
    normal: "NORMAL",
    permanent: "PERMANENT",
    priceMode: "Fruit price mode",
    swap: "Swap sides",
    result: "Trade result",
    waiting: "Add items to both sides",
    unknown: "Some items have no value",
    win: "W — you receive more or equal value",
    loss: "L — you receive less value",
    difference: "Value gained",
    differenceLoss: "Value overpaid",
    equal: "Equal value",
    picker: "Choose an item",
    search: "Search items...",
    empty: "No items found",
    noImage: "No image",
    remove: "Remove item"
  };

  const [giveItems, setGiveItems] = useState([null, null, null, null]);
  const [receiveItems, setReceiveItems] = useState([null, null, null, null]);
  const [picker, setPicker] = useState(null);
  const [pickerQuery, setPickerQuery] = useState("");
  const [pickerPermanentMode, setPickerPermanentMode] = useState(false);

  const money = (value) => Number(value || 0).toLocaleString(isRu ? "ru-RU" : "en-US", {
    maximumFractionDigits: 2
  });
  const itemName = (item) => (isRu ? item?.name_ru : item?.name_en) || item?.name_en || item?.name_ru || "";
  const itemPrice = (item) => getTradeItemPrice(item, item?.tradePermanent === true);
  const itemImage = (item) => item?.type === "fruit" && item?.tradePermanent === true && item.permanent_image_url
    ? item.permanent_image_url
    : item?.image_url;

  const filteredPickerItems = useMemo(() => {
    const normalized = pickerQuery.trim().toLocaleLowerCase();
    return [...items]
      .filter((item) => {
        if (!normalized) return true;
        return `${item.name_ru || ""} ${item.name_en || ""}`.toLocaleLowerCase().includes(normalized);
      })
      .sort((a, b) => {
        const nameA = (isRu ? a.name_ru : a.name_en) || a.name_en || a.name_ru || "";
        const nameB = (isRu ? b.name_ru : b.name_en) || b.name_en || b.name_ru || "";
        return nameA.localeCompare(nameB, isRu ? "ru" : "en");
      });
  }, [items, pickerQuery, isRu]);

  const summarize = (selection) => {
    const selected = selection.filter(Boolean);
    const missing = selected.filter((item) => itemPrice(item) === null).length;
    const total = selected.reduce((sum, item) => sum + (itemPrice(item) ?? 0), 0);
    return { total, selectedCount: selected.length, missing };
  };

  const giveSummary = summarize(giveItems);
  const receiveSummary = summarize(receiveItems);
  const bothSidesHaveItems = giveSummary.selectedCount > 0 && receiveSummary.selectedCount > 0;
  const hasMissingPrices = giveSummary.missing > 0 || receiveSummary.missing > 0;
  const difference = receiveSummary.total - giveSummary.total;
  const resultType = !bothSidesHaveItems || hasMissingPrices
    ? "pending"
    : difference >= 0 ? "win" : "loss";

  function openPicker(side, index) {
    const currentSelection = side === "give" ? giveItems : receiveItems;
    setPicker({ side, index });
    setPickerPermanentMode(currentSelection[index]?.tradePermanent === true);
    setPickerQuery("");
  }

  function chooseItem(item) {
    if (!picker) return;
    const selectedItem = {
      ...item,
      tradePermanent: item.type === "fruit" && pickerPermanentMode
    };
    const setter = picker.side === "give" ? setGiveItems : setReceiveItems;
    setter((current) => current.map((entry, index) => index === picker.index ? selectedItem : entry));
    setPicker(null);
    setPickerQuery("");
  }

  function removeItem(side, index) {
    const setter = side === "give" ? setGiveItems : setReceiveItems;
    setter((current) => current.map((entry, itemIndex) => itemIndex === index ? null : entry));
  }

  function swapSides() {
    setGiveItems(receiveItems);
    setReceiveItems(giveItems);
  }

  function renderSide(side, selection, summary) {
    const isGive = side === "give";
    return (
      <section className="dp-trade-side">
        <div className="dp-trade-side-head">
          <h2 className="dp-trade-side-title">{isGive ? words.give : words.receive}</h2>
          <span className="dp-trade-total">{money(summary.total)}</span>
        </div>
        <div className="dp-trade-slots">
          {selection.map((item, index) => (
            <div className="dp-trade-slot-wrap" key={`${side}-${index}`}>
              <button
                type="button"
                className={`dp-trade-slot ${item ? "filled" : "empty"}`}
                onClick={() => openPicker(side, index)}
                aria-label={item ? `${words.picker}: ${itemName(item)}` : words.add}
              >
                {item ? (
                  <>
                    {itemImage(item) ? <img className="dp-trade-slot-image" src={itemImage(item)} alt={itemName(item)} loading="lazy" /> : <span className="dp-trade-slot-plus"><Plus size={22} /></span>}
                    <span className="dp-trade-slot-name">{itemName(item)}</span>
                    <span className="dp-trade-slot-price">{itemPrice(item) === null ? "—" : money(itemPrice(item))}</span>
                  </>
                ) : (
                  <>
                    <span className="dp-trade-slot-plus"><Plus size={23} /></span>
                    <span className="dp-trade-slot-hint">{words.add}</span>
                  </>
                )}
              </button>
              {item && (
                <button
                  type="button"
                  className="dp-trade-slot-remove"
                  onClick={() => removeItem(side, index)}
                  aria-label={words.remove}
                  title={words.remove}
                >
                  <X size={14} />
                </button>
              )}
            </div>
          ))}
        </div>
      </section>
    );
  }

  return (
    <section className="dp-trade-page">
      <div className="dp-trade-heading">
        <div className="dp-trade-eyebrow">DRAZER PRICE</div>
        <h1>{words.title}</h1>
        <p>{words.subtitle}</p>
      </div>

      <div className="dp-trade-board">
        {renderSide("give", giveItems, giveSummary)}
        <button type="button" className="dp-trade-swap" onClick={swapSides} title={words.swap} aria-label={words.swap}>
          <ArrowLeftRight size={19} />
        </button>
        {renderSide("receive", receiveItems, receiveSummary)}
      </div>

      <div className="dp-trade-result" aria-live="polite">
        <div>
          <div className="dp-trade-result-label">{words.result}</div>
          <div className={`dp-trade-result-value ${resultType}`}>
            {resultType === "win" ? "W" : resultType === "loss" ? "L" : "—"}
          </div>
          <div className="dp-trade-result-note">
            {!bothSidesHaveItems
              ? words.waiting
              : hasMissingPrices
                ? words.unknown
                : difference > 0
                  ? `${words.difference}: +${money(difference)}`
                  : difference < 0
                    ? `${words.differenceLoss}: ${money(Math.abs(difference))}`
                    : words.equal}
          </div>
        </div>
      </div>

      {picker && (
        <div
          className="dp-trade-picker-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setPicker(null);
          }}
        >
          <div className="dp-trade-picker" role="dialog" aria-modal="true" aria-label={words.picker}>
            <div className="dp-trade-picker-head">
              <h2>{words.picker}</h2>
              <button type="button" className="dp-trade-picker-close" onClick={() => setPicker(null)} aria-label="Close">
                <X size={18} />
              </button>
            </div>
            <div className="dp-trade-picker-mode" aria-label={words.priceMode}>
              <span className="dp-trade-picker-mode-label">{words.priceMode}</span>
              <button
                type="button"
                className={!pickerPermanentMode ? "active" : ""}
                aria-pressed={!pickerPermanentMode}
                onClick={() => setPickerPermanentMode(false)}
              >
                {words.normal}
              </button>
              <button
                type="button"
                className={pickerPermanentMode ? "active" : ""}
                aria-pressed={pickerPermanentMode}
                onClick={() => setPickerPermanentMode(true)}
              >
                {words.permanent}
              </button>
            </div>
            <label className="dp-trade-picker-search">
              <Search size={17} />
              <input
                autoFocus
                value={pickerQuery}
                onChange={(event) => setPickerQuery(event.target.value)}
                placeholder={words.search}
              />
            </label>
            <div className="dp-trade-picker-list">
              {filteredPickerItems.length ? filteredPickerItems.map((item) => {
                const price = getTradeItemPrice(item, item.type === "fruit" && pickerPermanentMode);
                const image = item.type === "fruit" && pickerPermanentMode && item.permanent_image_url
                  ? item.permanent_image_url
                  : item.image_url;
                return (
                  <button type="button" className="dp-trade-picker-item" key={item.id} onClick={() => chooseItem(item)}>
                    {image ? <img src={image} alt="" loading="lazy" /> : <span className="dp-trade-slot-plus"><Plus size={18} /></span>}
                    <span className="dp-trade-picker-item-info">
                      <span className="dp-trade-picker-item-name">{itemName(item)}</span>
                      <span className="dp-trade-picker-item-price">{price === null ? "—" : money(price)}</span>
                    </span>
                  </button>
                );
              }) : <div className="dp-trade-picker-empty">{words.empty}</div>}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

function App() {
  const [lang, setLang] = useState("ru");
  const [activeTab, setActiveTab] = useState("catalog");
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
    <style>{tradeCalculatorStyles}</style>
    <header className="topbar">
      <a className="brand" href="#" onClick={() => setActiveTab("catalog")}><span className="brand-mark">DP</span><span><b>{t.title}</b><small>{t.subtitle}</small></span></a>
      <nav className="dp-page-tabs" aria-label={lang === "ru" ? "Разделы сайта" : "Site sections"}>
        <button type="button" className={`dp-page-tab ${activeTab === "catalog" ? "active" : ""}`} onClick={() => setActiveTab("catalog")}>
          {lang === "ru" ? "Каталог" : "Catalog"}
        </button>
        <button type="button" className={`dp-page-tab ${activeTab === "calculator" ? "active" : ""}`} onClick={() => setActiveTab("calculator")}>
          <CalculatorIcon size={15} />{lang === "ru" ? "Калькулятор" : "Calculator"}
        </button>
      </nav>
      <div className="header-actions">
        <button className="icon-btn language" onClick={() => setLang(lang === "ru" ? "en" : "ru")} title={t.language}><Globe2 size={17}/>{lang.toUpperCase()}</button>
      </div>
    </header>

    <main>
      <div style={{ display: activeTab === "catalog" ? "block" : "none" }}>
      <>
      <section className="hero">
        <div className="eyebrow">COMMUNITY ITEM CATALOG</div>
        <h1>
  {lang === "ru"
    ? "Drazer Price — Цены и стоимость Blox Fruits"
    : "Drazer Price — Blox Fruits Prices & Values"}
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
      </>
      </div>
      <div style={{ display: activeTab === "calculator" ? "block" : "none" }}>
        <TradeCalculator items={items} lang={lang} />
      </div>
    </main>
    <footer><span className="brand-mark small">DP</span><span>Drazer Price</span><span className="footer-note">Unofficial community project</span></footer>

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
