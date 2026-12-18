"use strict";

const express = require("express");
const path = require("node:path");
const catalogs = require("./catalogs");
const catalogRouter = require("./routes");

const app = express();

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.urlencoded({ extended: true }));
app.use("/assets", express.static(path.join(__dirname, "public")));
app.locals.catalogs = catalogs;

app.get("/", (req, res) => res.redirect("/games"));
for (const catalog of catalogs) {
  app.use(catalog.base, catalogRouter(catalog));
}

app.use((req, res) => {
  res.status(404).render("not_found", { catalog: null });
});

app.listen(8081, () => {
  console.log("Library: http://localhost:8081/games");
});
