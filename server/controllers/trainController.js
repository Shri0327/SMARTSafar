import TrainModel from "../models/trainModel.js";

const trainModel = new TrainModel();

class TrainController {
  /**
   * GET /api/trains/between?fromId=1&toId=5&date=2026-02-01
   */
  listTrainsBetweenStations = async (req, res, next) => {
    try {
      const { fromId, toId, date } = req.query;

      if (!fromId || !toId || !date) {
        return res.status(400).json({
          success: false,
          message: "fromId, toId and date are required",
        });
      }

      const trains = await trainModel.getTrainsBetweenStations(
        Number(fromId),
        Number(toId),
        date,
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
   * GET /api/trains/:trainId/route?date=2026-02-01
   */
  getTrainRoute = async (req, res, next) => {
    try {
      const { trainId } = req.params;
      const { date } = req.query;

      if (!date) {
        return res.status(400).json({
          success: false,
          message: "journey date is required",
        });
      }

      const route = await trainModel.getTrainRoute(Number(trainId), date);

      res.json({
        success: true,
        count: route.length,
        data: route,
      });
    } catch (err) {
      next(err);
    }
  };

  /**
   * GET /api/trains/search?from=NDLS&to=MMCT&date=2026-02-01
   */
  searchTrains = async (req, res, next) => {
    try {
      const { from, to, date } = req.query;

      if (!from || !to || !date) {
        return res.status(400).json({
          success: false,
          message: "from, to and date are required",
        });
      }

      const trains = await trainModel.searchTrains(from, to, date);

      res.json({
        success: true,
        count: trains.length,
        data: trains,
      });
    } catch (err) {
      next(err);
    }
  };

  // Add train-related controller methods here ( after creating corresponding model methods )
}

export default TrainController;
