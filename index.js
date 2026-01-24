import express from "express";
import moviesRouter from "./routes/movies.js";
import actorsRouter from "./routes/actors.js";

const app = express();
app.use(express.json());

const PORT = 3000;

//log svih dolaznih zahtjeva
const logCheck = (req, res, next) => {
  const naziv_poslužitelja = "movie-server";
  const date = new Date().toLocaleString();
  const method = req.method;
  const url = req.originalUrl;

  console.log(`[${naziv_poslužitelja}] [${date}] [${method}] [${url}]`);
  return next();
};
app.use(logCheck);

app.use("/movies", moviesRouter);
app.use("/actors", actorsRouter);

app.get("/", (req, res) => {
  res.status(200).send("Root endpoint poslužitelja!");
});

app.listen(PORT, (error) => {
  if (error) {
    console.error("Greška na poslužitelju: " + error.message);
  } else {
    console.log("Poslužitelj sluša na portu " + PORT);
  }
});
