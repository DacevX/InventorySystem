require("dotenv").config();

// Import Express to create the HTTP server and define routes.
const express = require("express");
// Use CORS to make requests from other origins.
const cors = require("cors");
// Import Firestore db instance from configuration.
const { db } = require("./src/config/firebase.js");
// Import product routes.
const productRoutes = require("./src/routes/productsRoutes.js");

// Create the Express application instance.
const app = express();
// Get the port from .env or use 4000 as a fallback.
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

// Base route: verifies that the Express server is up.
app.get("/", (req, res) => {
  res.status(200).json({
    ok: true,
    service: "inventory-api",
    message: "Servidor Express funcionando",
  });
});

// Health route: verifies real connectivity with Cloud Firestore.
app.get("/api/health", async (req, res) => {
  try {
    await db.listCollections();

    res.status(200).json({
      ok: true,
      server: "up",
      database: "firestore connected",
    });
  } catch (error) {
    res.status(500).json({
      ok: false,
      server: "up",
      database: "firestore error",
      detail: error.message,
    });
  }
});

// Mount inventory product CRUD routes.
app.use("/api/products", productRoutes);

// Fallback for unknown routes.
app.use((req, res) => {
  res.status(404).json({
    ok: false,
    message: "Route not found",
  });
});

app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
