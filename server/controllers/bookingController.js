import BookingModel from "../models/bookingModel.js";

const bookingModel = new BookingModel();

class BookingController {

  getPNRStatus = async (req, res, next) => {
    try {
      const { pnr } = req.params;

      if (!pnr) {
        return res.status(400).json({ success: false, message: "PNR is required" });
      }

      // JWT email is in sub (Spring)
      const email = req.user?.sub;
      if (!email) {
        return res.status(401).json({ success: false, message: "Invalid token payload" });
      }

      const userId = await bookingModel.getUserIdByEmail(email);
      if (!userId) {
        return res.status(404).json({ success: false, message: "User not found" });
      }

      const data = await bookingModel.getBookingByPNR(pnr, userId);

      if (!data) {
        return res.status(404).json({
          success: false,
          message: "PNR not found (or not owned by you)",
        });
      }

      return res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  };


  /**
   * POST /bookings/checkout
   * Body:
   * {
   *   userId,
   *   trainId,
   *   journeyDate,
   *   fromStationId,
   *   toStationId,
   *   passengers: [{ name, age, gender }],
   *   selectedSeatIds: [1,2,3],
   *   amount
   * }
   */
  checkout = async (req, res, next) => {
    try {
      const {
        trainId,
        journeyDate,
        fromStationId,
        toStationId,
        passengers,
        selectedSeatIds,
        amount,
      } = req.body;

      // ✅ derive email from Spring JWT ("sub")
      const email = req.user?.sub;
      if (!email) {
        return res.status(401).json({
          success: false,
          message: "Invalid token payload (email missing)",
        });
      }

      // ✅ lookup userId in booking DB by email
      const userId = await bookingModel.getUserIdByEmail(email);
      if (!userId) {
        return res.status(404).json({
          success: false,
          message: `User not found in booking DB for email: ${email}`,
        });
      }

      // Basic validations (removed userId check)
      if (!trainId || !journeyDate || !fromStationId || !toStationId) {
        return res.status(400).json({
          success: false,
          message: "trainId, journeyDate, fromStationId, toStationId are required",
        });
      }

      if (!Array.isArray(passengers) || passengers.length === 0) {
        return res.status(400).json({
          success: false,
          message: "passengers array is required",
        });
      }

      if (!Array.isArray(selectedSeatIds) || selectedSeatIds.length === 0) {
        return res.status(400).json({
          success: false,
          message: "selectedSeatIds array is required",
        });
      }

      if (passengers.length !== selectedSeatIds.length) {
        return res.status(400).json({
          success: false,
          message: "passengers count must match selectedSeatIds count",
        });
      }

      // Validate passenger names quickly
      const hasEmptyName = passengers.some((p) => !p?.name || !p.name.trim());
      if (hasEmptyName) {
        return res.status(400).json({
          success: false,
          message: "each passenger must have a name",
        });
      }

      const result = await bookingModel.checkout({
        userId: Number(userId), // ✅ from DB lookup
        trainId: Number(trainId),
        journeyDate,
        fromStationId: Number(fromStationId),
        toStationId: Number(toStationId),
        passengers: passengers.map((p) => ({
          name: p.name,
          age:
            p.age !== undefined && p.age !== null && p.age !== ""
              ? Number(p.age)
              : null,
          gender: p.gender ?? null,
        })),
        selectedSeatIds: selectedSeatIds.map(Number),
        amount:
          amount !== undefined && amount !== null && amount !== ""
            ? Number(amount)
            : 0,
      });

      return res.status(201).json({
        success: true,
        message: "Booking confirmed",
        data: result,
      });
    } catch (err) {
      if (err.message.includes("seat unavailable")) {
        return res.status(409).json({ success: false, message: err.message });
      }
      next(err);
    }
  };

  cancelPNR = async (req, res, next) => {
    try {
      const { pnr } = req.params;

      const email = req.user?.sub;
      if (!email) {
        return res.status(401).json({ success: false, message: "Invalid token payload" });
      }

      const userId = await bookingModel.getUserIdByEmail(email);
      if (!userId) {
        return res.status(404).json({ success: false, message: "User not found" });
      }

      const result = await bookingModel.cancelByPNR({ pnr, userId });

      return res.json({
        success: true,
        message: result.alreadyCancelled ? "Ticket already cancelled" : "Ticket cancelled",
        data: result,
      });
    } catch (err) {
      if (err.message.includes("PNR not found")) {
        return res.status(404).json({ success: false, message: err.message });
      }
      next(err);
    }
  };

  reportMissed = async (req, res, next) => {
    try {
      const { pnr } = req.params;
      const email = req.user?.sub;
      if (!email) return res.status(401).json({ success: false, message: "Invalid token" });

      const userId = await bookingModel.getUserIdByEmail(email);
      if (!userId) return res.status(404).json({ success: false, message: "User not found" });

      const result = await bookingModel.reportMissedTrain({ pnr, userId });
      return res.json(result);
    } catch (err) {
      next(err);
    }
  };




  getUserBookings = async (req, res, next) => {
    try {
      const email = req.user?.sub;
      if (!email) return res.status(401).json({ success: false, message: "Invalid token" });

      const userId = await bookingModel.getUserIdByEmail(email);
      if (!userId) return res.status(404).json({ success: false, message: "User not found" });

      const bookings = await bookingModel.getUserBookings(userId);
      res.json({ success: true, data: bookings });
    } catch (err) {
      next(err);
    }
  };

  getTrainNameById = async (req, res, next) => {
    try {
      const { trainId } = req.params;
      if (!trainId) {
        return res.status(400).json({ success: false, message: "trainId is required" });
      }
      const trainName = await bookingModel.gettrainnameById(trainId);
      res.json({ success: true, data: { trainName } });
    } catch (err) {
      next(err);
    }
  };

}

export default BookingController;
