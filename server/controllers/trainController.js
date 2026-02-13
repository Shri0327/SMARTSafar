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

  /**
 * GET /api/trains/:trainId/classes
 */
  getTrainClasses = async (req, res, next) => {
    try {
      const { trainId } = req.params;

      if (!trainId) {
        return res.status(400).json({
          success: false,
          message: "trainId is required",
        });
      }

      const classes = await trainModel.getTrainClasses(Number(trainId));

      res.json({
        success: true,
        count: classes.length,
        data: classes,
      });
    } catch (err) {
      next(err);
    }
  };

  /**
 * GET /api/trains/:trainId/seats/available
 * ?journeyDate=2026-02-01&fromStationId=1&toStationId=5&classCode=3A
 */
  getAvailableSeats = async (req, res, next) => {
    try {
      const { trainId } = req.params;
      const { journeyDate, fromStationId, toStationId, classCode } = req.query;

      if (!journeyDate || !fromStationId || !toStationId || !classCode) {
        return res.status(400).json({
          success: false,
          message:
            "journeyDate, fromStationId, toStationId and classCode are required",
        });
      }

      const seats = await trainModel.getAvailableSeats({
        trainId: Number(trainId),
        journeyDate,
        fromStationId: Number(fromStationId),
        toStationId: Number(toStationId),
        classCode,
      });

      res.json({
        success: true,
        count: seats.length,
        data: seats,
      });
    } catch (err) {
      next(err);
    }
  };

  /**
 * GET /trains/:trainId/fare?fromStationId=1&toStationId=5&classCode=2A&passengers=2
 */
  getFare = async (req, res, next) => {
    try {
      const { trainId } = req.params;
      const { fromStationId, toStationId, classCode, passengers } = req.query;

      if (!fromStationId || !toStationId || !classCode) {
        return res.status(400).json({
          success: false,
          message: "fromStationId, toStationId and classCode are required",
        });
      }

      const passengerCount = passengers ? Number(passengers) : 1;

      const fare = await trainModel.calculateFare(
        Number(trainId),
        Number(fromStationId),
        Number(toStationId),
        classCode,
        passengerCount
      );

      if (!fare) {
        return res.status(404).json({
          success: false,
          message: "Fare not found (check train route or fare_rules)",
        });
      }

      res.json({ success: true, data: fare });
    } catch (err) {
      next(err);
    }
  };


  getTrainByNumber = async (req, res, next) => {
    try {
      const { trainNumber } = req.params;
      const train = await trainModel.getTrainDetailsByNumber(trainNumber);

      if (!train) {
        return res.status(404).json({ success: false, message: "Train not found" });
      }

      res.json({ success: true, data: train });
    } catch (err) {
      next(err);
    }
  };

  // Add train-related controller methods here ( after creating corresponding model methods )
}

export default TrainController;
