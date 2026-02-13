import StationModel from "../models/stationModel.js";

const stationModel = new StationModel();

class StationController {
  searchStations = async (req, res, next) => {
    try {
      const { q } = req.query;

      if (!q || q.length < 2) {
        return res.json([]);
      }

      const stations = await stationModel.searchStations(q);
      res.json(stations);
    } catch (err) {
      next(err);
    }
  };
}

export default StationController;
