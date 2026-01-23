module.exports = (err, req, res, next) => {
  console.error("ERROR 💥", err);

  res.status(500).json({
    success: false,
    message: "Internal Server Error",
    error: err.message
  });
};
