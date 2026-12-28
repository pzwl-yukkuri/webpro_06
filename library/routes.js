"use strict";

const express = require("express");

function readId(value) {
  if (typeof value !== "string" || !/^\d+$/.test(value.trim())) {
    return null;
  }
  const id = Number(value);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

// 入力をそのまま表示する値と、保存用に変換した値を分ける。
function readForm(fields, body) {
  const values = {};
  const record = {};
  const errors = [];

  for (const field of fields) {
    const input = body[field.key];
    if (field.type === "checkbox") {
      values[field.key] = input === "true";
      record[field.key] = values[field.key];
      continue;
    }

    const raw = typeof input === "string" ? input : "";
    values[field.key] = raw;
    const value = raw.trim();

    if (field.options) {
      if (!field.options.some(([option]) => option === value)) {
        errors.push(field.label + "を選んでください。");
        continue;
      }
      record[field.key] = field.key === "rating" ? Number(value) : value;
    } else if (field.type === "integer" || field.type === "decimal") {
      const integer = field.type === "integer";
      const pattern = integer ? /^\d+$/ : /^\d+(\.\d)?$/;
      const number = Number(value);
      if (!pattern.test(value) || !Number.isFinite(number) ||
          (integer && !Number.isSafeInteger(number))) {
        const range = integer ? "0以上の整数" : "0以上、小数第1位までの数値";
        errors.push(field.label + "は" + range + "を入力してください。");
        continue;
      }
      record[field.key] = number;
    } else {
      if (field.required && value === "") {
        errors.push(field.label + "を入力してください。");
      }
      record[field.key] = field.type === "textarea" ? raw : value;
    }
  }

  return { values, record, errors };
}

function listData(catalog, query) {
  const errors = [];
  function readQuery(key) {
    if (query[key] === undefined) return "";
    if (typeof query[key] === "string") return query[key];
    errors.push(key + " の条件を1つ指定してください。");
    return "";
  }

  const q = readQuery("q").trim();
  const sort = readQuery("sort") || "id";
  const favorite = readQuery("favorite");
  const filters = catalog.filters.map(key => {
    const field = catalog.fields.find(field => field.key === key);
    const values = field.options
      ? field.options.map(([value]) => value)
      : catalog.items.map(item => item[key]);
    const options = [...new Set(values)];
    if (!field.options) options.sort((a, b) => a.localeCompare(b, "ja"));
    const selected = readQuery(key);
    if (selected && !options.includes(selected)) {
      errors.push(field.label + "の条件を選び直してください。");
    }
    return { key, label: field.label, options, selected };
  });

  if (!catalog.sorts.some(([key]) => key === sort)) {
    errors.push("並べ替えの条件を選び直してください。");
  }
  if (favorite && favorite !== "true" && favorite !== "false") {
    errors.push("お気に入りの条件を選び直してください。");
  }

  const keyword = q.toLowerCase();
  // 絞り込みで作った配列を並べ替え、保存データの順序は保つ。
  const rows = errors.length ? [] : catalog.items.filter(item =>
    catalog.search.some(key => item[key].toLowerCase().includes(keyword)) &&
    filters.every(filter => !filter.selected || item[filter.key] === filter.selected) &&
    (favorite !== "true" || item.favorite)
  );
  rows.sort((a, b) => (sort === "id" ? 0 : b[sort] - a[sort]) || a.id - b.id);
  return { rows, q, sort, favorite, filters, errors };
}

function summarize(catalog) {
  const items = catalog.items;
  const rated = items.filter(item => item.rating > 0);
  const average = rated.length
    ? (rated.reduce((sum, item) => sum + item.rating, 0) / rated.length).toFixed(1)
    : "未評価";
  const counts = [
    ["登録総数", items.length + "件"],
    ["お気に入り", items.filter(item => item.favorite).length + "件"],
    ["平均評価", average]
  ];
  if (catalog.totalKey) {
    const total = items.reduce((sum, item) => sum + item[catalog.totalKey], 0);
    counts.push([catalog.totalLabel, catalog.totalKey === "playHours"
      ? total.toFixed(1) + "時間" : total + "回"]);
  }
  const byStatus = (catalog.statuses || []).map(status =>
    [status, items.filter(item => item.status === status).length]);
  return { counts, byStatus };
}

function formatValue(key, value) {
  if (key === "rating") return value === 0 ? "未評価" : value + " / 5";
  if (key === "favorite") return value ? "はい" : "いいえ";
  if (key === "playHours") return value.toFixed(1) + "時間";
  if (key === "playCount") return value + "回";
  return value === "" ? "—" : value;
}

module.exports = function catalogRouter(catalog) {
  const router = express.Router();
  const { items, fields, base } = catalog;
  const columns = catalog.columns.map(key => fields.find(field => field.key === key));
  router.use((req, res, next) => {
    res.locals.catalog = catalog;
    res.locals.formatValue = formatValue;
    next();
  });

  router.get("/", (req, res) => {
    const list = listData(catalog, req.query);
    res.status(list.errors.length ? 400 : 200).render("list", {
      list, columns, summary: summarize(catalog)
    });
  });

  router.get("/create", (req, res) => {
    const values = { id: "" };
    for (const field of fields) {
      values[field.key] = field.defaultValue ?? "";
    }
    res.render("form", { values, errors: [], editing: false });
  });

  router.post("/", (req, res) => {
    const body = req.body || {};
    const { values, record, errors } = readForm(fields, body);
    values.id = typeof body.id === "string" ? body.id : "";
    const id = readId(values.id);

    if (id === null) errors.unshift("番号は1以上の整数を入力してください。");
    if (errors.length) {
      return res.status(400).render("form", { values, errors, editing: false });
    }
    if (items.some(item => item.id === id)) {
      return res.status(409).render("form", {
        values, errors: ["その番号は登録済みです。"], editing: false
      });
    }

    items.push({ id, ...record });
    res.redirect(303, base);
  });

  // 詳細・編集・削除で使う登録番号をここで確認する。
  router.param("id", (req, res, next, rawId) => {
    const id = readId(rawId);
    const index = items.findIndex(item => item.id === id);
    if (index === -1) {
      return res.status(404).render("not_found");
    }
    res.locals.item = items[index];
    req.itemIndex = index;
    next();
  });

  router.get("/:id", (req, res) => {
    res.render("detail");
  });

  router.get("/:id/edit", (req, res) => {
    res.render("form", { values: res.locals.item, errors: [], editing: true });
  });

  router.post("/:id/edit", (req, res) => {
    const { values, record, errors } = readForm(fields, req.body || {});
    const id = res.locals.item.id;
    if (errors.length) {
      return res.status(400).render("form", { values: { id, ...values }, errors, editing: true });
    }

    items[req.itemIndex] = { id, ...record };
    res.redirect(303, base + "/" + id);
  });

  router.get("/:id/delete", (req, res) => {
    res.render("delete");
  });

  router.post("/:id/delete", (req, res) => {
    if (req.body?.confirm !== "yes") {
      return res.status(400).render("delete", { error: "「削除する」を選んで確定してください。" });
    }
    items.splice(req.itemIndex, 1);
    res.redirect(303, base);
  });

  return router;
};
