"use strict";
const express = require("express");
const app = express();

app.set('view engine', 'ejs');
app.use("/public", express.static(__dirname + "/public"));
app.use(express.urlencoded({ extended: true }));

let station = [
  { id:1, code:"JE01", name:"東京駅"},
  { id:2, code:"JE07", name:"舞浜駅"},
  { id:3, code:"JE12", name:"新習志野駅"},
  { id:4, code:"JE13", name:"幕張豊砂駅"},
  { id:5, code:"JE14", name:"海浜幕張駅"},
  { id:6, code:"JE05", name:"新浦安駅"},
];

let station2 = [
  {
    id: 1,
    code: "JE01",
    name: "東京駅",
    change: "総武本線，中央線，etc",
    passengers: 403831,
    distance: 0
  },
  {
    id: 2,
    code: "JE02",
    name: "八丁堀駅",
    change: "日比谷線",
    passengers: 31071,
    distance: 1.2
  },
  {
    id: 3,
    code: "JE05",
    name: "新木場駅",
    change: "有楽町線，りんかい線",
    passengers: 67206,
    distance: 7.4
  },
  {
    id: 4,
    code: "JE07",
    name: "舞浜駅",
    change: "舞浜リゾートライン",
    passengers: 76156,
    distance: 12.7
  },
  {
    id: 5,
    code: "JE12",
    name: "新習志野駅",
    change: "",
    passengers: 11655,
    distance: 28.3
  },
  {
    id: 6,
    code: "JE17",
    name: "千葉みなと駅",
    change: "千葉都市モノレール",
    passengers: 16602,
    distance: 39.0
  },
  {
    id: 7,
    code: "JE18",
    name: "蘇我駅",
    change: "内房線，外房線",
    passengers: 31328,
    distance: 43.0
  }
];

app.get("/keiyo2", (req, res) => {
  res.render("keiyo2", { data: station2 });
});

app.get("/keiyo2/create", (req, res) => {
  res.redirect("/public/keiyo2_new.html");
});

app.post("/keiyo2", (req, res) => {
  const code = req.body.code.trim();
  const name = req.body.name.trim();
  const change = req.body.change.trim();
  const passengers = Number(req.body.passengers);
  const distance = Number(req.body.distance);

  // 現在使われている最大の番号の次を、新しい駅の番号にする。
  let id = 1;
  for (const station of station2) {
    if (station.id >= id) {
      id = Number(station.id) + 1;
    }
  }

  station2.push({ id, code, name, change, passengers, distance });
  res.redirect("/keiyo2");
});

// 駅の詳細を表示する
app.get("/keiyo2/:number", (req, res) => {
  const number = Number(req.params.number);

  if (!Number.isInteger(number) || number < 0 || number >= station2.length) {
    return res.status(404).send("指定した駅はありません。");
  }

  res.render("keiyo2_detail", { number: number, data: station2[number] });
});

// 現在の値が入った編集画面を表示する
app.get("/keiyo2/edit/:number", (req, res) => {
  const number = Number(req.params.number);

  if (!Number.isInteger(number) || number < 0 || number >= station2.length) {
    return res.status(404).send("指定した駅はありません。");
  }

  res.render("keiyo2_edit", { number: number, data: station2[number] });
});

// 編集画面から送られた値で、選択した駅を更新する
app.post("/keiyo2/update/:number", (req, res) => {
  const number = Number(req.params.number);

  if (!Number.isInteger(number) || number < 0 || number >= station2.length) {
    return res.status(404).send("指定した駅はありません。");
  }

  const { code, name, change, passengers, distance } = req.body;

  if (typeof code !== "string" || code.trim() === "" ||
      typeof name !== "string" || name.trim() === "" ||
      typeof change !== "string" ||
      typeof passengers !== "string" || passengers.trim() === "" ||
      typeof distance !== "string" || distance.trim() === "") {
    return res.status(400).send("駅コード・駅名・乗降客数・距離を入力してください。");
  }

  const people = Number(passengers);
  const km = Number(distance);

  if (!Number.isInteger(people) || people < 0 ||
      !Number.isFinite(km) || km < 0) {
    return res.status(400).send("乗降客数は0以上の整数、距離は0以上の数値で入力してください。");
  }

  const station = station2[number];
  station.code = code.trim();
  station.name = name.trim();
  station.change = change.trim();
  station.passengers = people;
  station.distance = km;

  res.redirect("/keiyo2");
});

app.get("/keiyo", (req, res) => {
  // 本来ならここにDBとのやり取りが入る
  res.render('db1', { data: station });
});

app.get("/keiyo_add", (req, res) => {
  let id = req.query.id;
  let code = req.query.code;
  let name = req.query.name;
  let newdata = { id: id, code: code, name: name };
  station.push( newdata );
  res.render('db1', { data: station });
});

// ゲームのデータ（練習用の架空のゲーム）
let games = [
  { id: 1, name: "ff14", genre: "MMORPG" },
  { id: 2, name: "ポケモン", genre: "RPG" },
  { id: 3, name: "原神", genre: "MMORPG" },
];

app.get("/games", (req, res) => {
  res.render("games", { data: games });
});

app.get("/games/create", (req, res) => {
  res.render("games_add", {
    form: { id: "", name: "", genre: "" },
    error: ""
  });
});

app.post("/games", (req, res) => {
  const form = {
    id: typeof req.body.id === "string" ? req.body.id : "",
    name: typeof req.body.name === "string" ? req.body.name : "",
    genre: typeof req.body.genre === "string" ? req.body.genre : ""
  };

  const id = Number(form.id);
  const name = form.name.trim();
  const genre = form.genre.trim();

  if (!Number.isSafeInteger(id) || id < 1 || name === "" || genre === "") {
    return res.status(400).render("games_add", {
      form,
      error: "番号は1以上の整数にし、ゲーム名とジャンルを入力してください。"
    });
  }

  if (games.some(game => game.id === id)) {
    return res.status(409).render("games_add", {
      form,
      error: "その番号は登録済みです。"
    });
  }

  games.push({ id, name, genre });
  res.redirect(303, "/games");
});

app.get("/hello1", (req, res) => {
  const message1 = "Hello world";
  const message2 = "Bon jour";
  res.render('show', { greet1:message1, greet2:message2});
});

app.get("/hello2", (req, res) => {
  res.render('show', { greet1:"Hello world", greet2:"Bon jour"});
});

app.get("/icon", (req, res) => {
  res.render('icon', { filename:"./public/Apple_logo_black.svg", alt:"Apple Logo"});
});

app.get("/omikuji1", (req, res) => {
  const num = Math.floor( Math.random() * 6 + 1 );
  let luck = '';
  if( num==1 ) luck = '大吉';
  else if( num==2 ) luck = '中吉';

  res.send( '今日の運勢は' + luck + 'です' );
});

app.get("/omikuji2", (req, res) => {
  const num = Math.floor( Math.random() * 6 + 1 );
  let luck = '';
  if( num==1 ) luck = '大吉';
  else if( num==2 ) luck = '中吉';

  res.render( 'omikuji2', {result:luck} );
});

app.get("/janken", (req, res) => {
  let hand = req.query.hand;
  let win = Number( req.query.win );
  let total = Number( req.query.total );
  console.log( {hand, win, total});
  const num = Math.floor( Math.random() * 3 + 1 );
  let cpu = '';
  let judgement = '';
  if( num==1 ) cpu = 'グー';
  else if( num==2 ) cpu = 'チョキ';
  else cpu = 'パー';
  // ここに勝敗の判定を入れる
  // 以下の数行は人間の勝ちの場合の処理なので，
  // 判定に沿ってあいこと負けの処理を追加する
  judgement = '勝ち';
  win += 1;
  total += 1;
  const display = {
    your: hand,
    cpu: cpu,
    judgement: judgement,
    win: win,
    total: total
  }
  res.render( 'janken', display );
});

// ラジオボタンで手を選ぶじゃんけん
app.get("/janken2", (req, res) => {
  const hand = req.query.hand;
  if (hand != "グー" && hand != "チョキ" && hand != "パー") {
    return res.redirect("/public/janken2.html");
  }

  let win = Number(req.query.win);
  let total = Number(req.query.total);

  const num = Math.floor(Math.random() * 3 + 1);
  let cpu = "";
  if (num == 1) cpu = "グー";
  else if (num == 2) cpu = "チョキ";
  else cpu = "パー";

  let judgement = "";
  if (hand == cpu) {
    judgement = "あいこ";
  } else if (
    (hand == "グー" && cpu == "チョキ") ||
    (hand == "チョキ" && cpu == "パー") ||
    (hand == "パー" && cpu == "グー")
  ) {
    judgement = "勝ち";
    win += 1;
  } else {
    judgement = "負け";
  }
  // あいこも1回の対戦として数える。
  total += 1;

  const display = {
    your: hand,
    cpu: cpu,
    judgement: judgement,
    win: win,
    total: total
  };
  res.render("janken2", display);
});

// 削除する駅の確認画面を表示する
app.get("/keiyo2/delete/:number", (req, res) => {
  const number = Number(req.params.number);

  if (!Number.isInteger(number) || number < 0 || number >= station2.length) {
    return res.status(404).send("指定した駅はありません。");
  }

  res.render("keiyo2_delete", { number: number, data: station2[number] });
});

// 確認画面で「削除する」が押されたら、その駅を1件削除する
app.post("/keiyo2/delete/:number", (req, res) => {
  const number = Number(req.params.number);

  if (!Number.isInteger(number) || number < 0 || number >= station2.length) {
    return res.status(404).send("指定した駅はありません。");
  }

  // 配列の位置が変わっていたら、別の駅を削除しないように止める
  if (String(station2[number].id) !== req.body.id) {
    return res.status(409).send("駅一覧が変更されています。一覧から駅を選び直してください。");
  }

  station2.splice(number, 1);
  res.redirect("/keiyo2");
});

app.listen(8080, () => console.log("Example app listening on port 8080!"));
