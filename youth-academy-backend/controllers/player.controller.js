const Player = require("../models/player.model");
const dbName = process.env.DB_NAME || "youthacadmy";

const getPlayers = async (req, res) => {
  try {
    const players = await Player.find();
    res.status(200).json({
      status: "success",
      count: players.length,
      data: { [dbName]: players },
    });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message });
  }
};

const createPlayer = async (req, res) => {
  try {
    const newPlayer = await Player.create(req.body);
    res.status(201).json({ status: "success", data: { [dbName]: newPlayer } });
  } catch (err) {
    res.status(400).json({ status: "failed", message: err.message });
  }
};

const getPlayerById = async (req, res) => {
  try {
    const player = await Player.findById(req.params.id);
    if (!player) {
      return res.status(404).json({
        status: "error",
        message: "player not found",
      });
    }
    return res.status(200).json({
      status: "success",
      data: { [dbName]: player },
    });
  } catch (err) {
    return res.status(500).json({ status: "error", message: err.message });
  }
};

const updatePlayer = async (req, res) => {
  try {
    const player = await Player.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!player) {
      return res.status(404).json({ status: "error", message: "player not found" });
    }
    return res.status(200).json({
      status: "success",
      data: { [dbName]: player },
    });
  } catch (err) {
    return res.status(400).json({ status: "failed", message: err.message });
  }
};

const deletePlayer = async (req, res) => {
  try {
    const player = await Player.findByIdAndDelete(req.params.id);
    if (!player) {
      return res.status(404).json({ status: "error", message: "player not found" });
    }
    return res.status(200).json({
      status: "success",
      data: { [dbName]: player },
    });
  } catch (err) {
    return res.status(500).json({ status: "error", message: err.message });
  }
};

module.exports = {
  getPlayers,
  createPlayer,
  getPlayerById,
  updatePlayer,
  deletePlayer,
};
