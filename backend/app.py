import os
import sqlite3
from contextlib import closing

from flask import Flask, jsonify, request
from flask_cors import CORS

DB = os.environ.get("DB_PATH", os.path.join(os.path.dirname(__file__), "lumora.db"))
app = Flask(__name__)
app.config["MAX_CONTENT_LENGTH"] = 2048
CORS(app, resources={r"/api/*": {"origins": os.environ.get("ALLOWED_ORIGIN", "*")}})


def query(sql, args=()):
    with closing(sqlite3.connect(DB, timeout=10)) as con:
        con.row_factory = sqlite3.Row
        with con:
            return [dict(r) for r in con.execute(sql, args).fetchall()]


query("""CREATE TABLE IF NOT EXISTS runs(
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL, score INTEGER NOT NULL, seconds INTEGER NOT NULL,
    created TEXT DEFAULT CURRENT_TIMESTAMP)""")


@app.get("/api/health")
def health():
    return jsonify(ok=True)


@app.get("/api/leaderboard")
def leaderboard():
    return jsonify(query(
        "SELECT name, score, seconds FROM runs ORDER BY score DESC, seconds, id LIMIT 10"))


@app.get("/api/players/<name>")
def player(name):
    return jsonify(query(
        "SELECT COUNT(*) AS plays, MAX(score) AS best FROM runs WHERE name=?", (name,))[0])


@app.post("/api/runs")
def add_run():
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return jsonify(error="Send a JSON object."), 400
    name, score, seconds = data.get("name"), data.get("score"), data.get("seconds")
    if not isinstance(name, str) or not 1 <= len(name.strip()) <= 16:
        return jsonify(error="Name must be 1–16 characters."), 400
    if type(score) is not int or not 0 <= score <= 1500:
        return jsonify(error="Invalid score."), 400
    if type(seconds) is not int or not 1 <= seconds <= 86400:
        return jsonify(error="Invalid time."), 400
    query("INSERT INTO runs(name, score, seconds) VALUES(?,?,?)",
          (name.strip(), score, seconds))
    return jsonify(ok=True), 201


@app.errorhandler(sqlite3.Error)
def db_error(err):
    app.logger.exception(err)
    return jsonify(error="The record book is unavailable."), 500


if __name__ == "__main__":
    app.run(port=5000)
