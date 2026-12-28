"use strict";

const rating = {
  key: "rating", label: "評価", defaultValue: 0,
  options: [
    ["0", "未評価"], ["1", "1 / 5"], ["2", "2 / 5"], ["3", "3 / 5"],
    ["4", "4 / 5"], ["5", "5 / 5"]
  ]
};
const favorite = { key: "favorite", label: "お気に入り", type: "checkbox", defaultValue: false };
const memo = { key: "memo", label: "メモ", type: "textarea", defaultValue: "" };
const idSort = ["id", "番号の小さい順"];
const ratingSort = ["rating", "評価の高い順"];
const gameStatuses = ["未プレイ", "プレイ中", "クリア済", "中断"];
const bookStatuses = ["未読", "読書中", "読了", "中断"];
const games = [
  { id: 1, name: "ff14", genre: "MMORPG", platform: "PC", status: "プレイ中",
    rating: 5, playHours: 12.5, favorite: true, memo: "友人と遊ぶ。" },
  { id: 2, name: "ポケモン", genre: "RPG", platform: "Nintendo Switch", status: "クリア済",
    rating: 4, playHours: 18, favorite: false, memo: "図鑑を集める。" },
  { id: 3, name: "原神", genre: "MMORPG", platform: "PC", status: "未プレイ",
    rating: 0, playHours: 0, favorite: false, memo: "" }
];

const books = [
  { id: 1, title: "吾輩は猫である", author: "夏目漱石", category: "小説", status: "未読",
    rating: 0, favorite: false, memo: "" },
  { id: 2, title: "銀河鉄道の夜", author: "宮沢賢治", category: "童話", status: "未読",
    rating: 0, favorite: false, memo: "" },
  { id: 3, title: "羅生門", author: "芥川龍之介", category: "短編小説", status: "未読",
    rating: 0, favorite: false, memo: "" }
];

const songs = [
  { id: 1, title: "夜に駆ける", artist: "YOASOBI", album: "THE BOOK", genre: "ポップ",
    rating: 0, playCount: 0, favorite: false, memo: "" },
  { id: 2, title: "Lemon", artist: "米津玄師", album: "STRAY SHEEP", genre: "ポップ",
    rating: 0, playCount: 0, favorite: false, memo: "" },
  { id: 3, title: "First Love", artist: "宇多田ヒカル", album: "First Love", genre: "ポップ",
    rating: 0, playCount: 0, favorite: false, memo: "" }
];

module.exports = [
  {
    title: "Game Library", base: "/games", itemLabel: "ゲーム", titleKey: "name",
    items: games, search: ["name", "memo"], searchLabel: "ゲーム名・メモ",
    filters: ["genre", "platform", "status"], statuses: gameStatuses,
    sorts: [idSort, ratingSort, ["playHours", "プレイ時間の長い順"]],
    totalKey: "playHours", totalLabel: "合計プレイ時間",
    fields: [
      { key: "name", label: "ゲーム名", required: true },
      { key: "genre", label: "ジャンル", required: true },
      { key: "platform", label: "対応機種", required: true },
      { key: "status", label: "プレイ状況", defaultValue: gameStatuses[0],
        options: gameStatuses.map(status => [status, status]) },
      rating,
      { key: "playHours", label: "累計プレイ時間（時間）", type: "decimal", defaultValue: 0 },
      favorite, memo
    ],
    columns: ["name", "genre", "platform", "status", "rating", "favorite"]
  },
  {
    title: "Book Library", base: "/books", itemLabel: "本", titleKey: "title",
    items: books, search: ["title", "author", "memo"], searchLabel: "書名・著者・メモ",
    filters: ["category", "status"], statuses: bookStatuses, sorts: [idSort, ratingSort],
    fields: [
      { key: "title", label: "書名", required: true },
      { key: "author", label: "著者", required: true },
      { key: "category", label: "分類", required: true },
      { key: "status", label: "読書状況", defaultValue: bookStatuses[0],
        options: bookStatuses.map(status => [status, status]) },
      rating, favorite, memo
    ],
    columns: ["title", "author", "category", "status", "rating", "favorite"]
  },
  {
    title: "Song Library", base: "/songs", itemLabel: "曲", titleKey: "title",
    items: songs, search: ["title", "artist", "album", "memo"], searchLabel: "曲名・アーティスト・アルバム・メモ",
    filters: ["artist", "genre"], sorts: [idSort, ratingSort, ["playCount", "再生回数の多い順"]],
    totalKey: "playCount", totalLabel: "合計再生回数",
    fields: [
      { key: "title", label: "曲名", required: true },
      { key: "artist", label: "アーティスト", required: true },
      { key: "album", label: "アルバム", defaultValue: "" },
      { key: "genre", label: "ジャンル", required: true },
      rating,
      { key: "playCount", label: "累計再生回数", type: "integer", defaultValue: 0 },
      favorite, memo
    ],
    columns: ["title", "artist", "genre", "rating", "playCount", "favorite"]
  }
];
