const express = require("express");
const cors = require("cors");
const fs = require("fs");
const csv = require("csv-parser");
const path = require("path");

const app = express();

app.use(cors());
app.use(express.json());

let orders = [];
let csvLoaded = false;

// CSV Load with error handling
const csvFilePath = path.join(__dirname, "Online-Store-Orders.csv");

fs.createReadStream(csvFilePath)
  .pipe(csv())
  .on("data", (row) => {
    try {
      // Safely trim OrderID - check if it exists and is a string
      if (row.OrderID) {
        row.OrderID = String(row.OrderID).trim();
      }
      orders.push(row);
    } catch (error) {
      console.error("Error processing row:", error.message);
    }
  })
  .on("end", () => {
    csvLoaded = true;
    console.log("CSV Data Loaded Successfully");
    console.log("Total Orders:", orders.length);
  })
  .on("error", (error) => {
    console.error("Error reading CSV file:", error.message);
  });

// Home Route
app.get("/", (req, res) => {
  res.send("StorePulse Backend API Running");
});

// Get All Orders
app.get("/orders", (req, res) => {
  if (!csvLoaded) {
    return res.status(503).json({
      message: "CSV data is still loading. Please try again in a moment."
    });
  }
  res.json(orders);
});

// Get Order By OrderID
app.get("/orders/:id", (req, res) => {
  if (!csvLoaded) {
    return res.status(503).json({
      message: "CSV data is still loading. Please try again in a moment."
    });
  }

  const searchId = String(req.params.id).trim();
  const order = orders.find(o => o.OrderID === searchId);

  if (!order) {
    return res.status(404).json({
      message: "Order Not Found"
    });
  }

  res.json(order);
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error("Server error:", err.message);
  res.status(500).json({
    message: "Internal Server Error"
  });
});

// Start the server
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log("Waiting for CSV data to load...");
});

// Handle process errors to prevent crashes
process.on("uncaughtException", (error) => {
  console.error("Uncaught Exception:", error.message);
});

process.on("unhandledRejection", (reason, promise) => {
  console.error("Unhandled Rejection at:", promise, "reason:", reason);
});