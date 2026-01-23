import {
  getTrainsBetweenStations,
  getTrainRoute as getTrainRouteService,
} from "../services/listTrains.service.js";

/**
 * Station A → Station B
 * GET /api/trains/between?fromId=1&toId=5&date=2026-02-01
 */
export const listTrainsBetweenStations = async (req, res, next) => {
  try {
    const { fromId, toId, date } = req.query;

    if (!fromId || !toId || !date) {
      return res.status(400).json({
        success: false,
        message: "fromId, toId and date are required",
      });
    }

    const trains = await getTrainsBetweenStations(
      Number(fromId),
      Number(toId),
      date
    );

    res.json({
      success: true,
      count: trains.length,
      data: trains,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Full route of a selected train
 * GET /api/trains/:trainId/route?date=2026-02-01
 */
export const getTrainRoute = async (req, res, next) => {
  try {
    const { trainId } = req.params;
    const { date } = req.query;

    if (!date) {
      return res.status(400).json({
        success: false,
        message: "journey date is required",
      });
    }

    const route = await getTrainRouteService(
      Number(trainId),
      date
    );

    res.json({
      success: true,
      count: route.length,
      data: route,
    });
  } catch (err) {
    next(err);
  }
};
