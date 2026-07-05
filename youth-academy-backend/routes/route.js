const express = require("express");
const router = express.Router();
const controlls = require("../controllers/player.controller");

router
  .route("/")
  .get(controlls.getPlayers)
  .post(controlls.createPlayer);

router
  .route("/:id")
  .get(controlls.getPlayerById)
  .patch(controlls.updatePlayer)
  .delete(controlls.deletePlayer);

module.exports = router;
