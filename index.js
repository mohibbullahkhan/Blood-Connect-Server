const express = require("express");
const cors = require("cors");
require("dotenv").config();
const app = express();
const port = process.env.PORT || 5000;

//middleware
app.use(cors());
app.use(express.json());

const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");
const uri = `mongodb+srv://${process.env.DB_USERNAME}:${process.env.DB_PASSWORD}@cluster0.kcv09gc.mongodb.net/?appName=Cluster0`;

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

async function run() {
  try {
    // Connect the client to the server	(optional starting in v4.7)
    // await client.connect();
    // await client.connect();
    const db = client.db("next-ejp");
    const bloodCollection = db.collection("bloods");

    app.post("/bloods", async (req, res) => {
      const newBill = req.body;
      console.log(newBill);
      const result = await bloodCollection.insertOne(newBill);
      res.send(result);
    });

    app.get("/bloods", async (req, res) => {
      //const cursor = bloodCollection.find();

      const result = await bloodCollection.find().toArray();

      res.send(result);
    });

    app.get("/bloods/:id", async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const result = await bloodCollection.findOne(query);
      res.send(result);
    });

    app.get("/myBloods", async (req, res) => {
      // 1. Get the owner's email from the query parameters (e.g., /myBloods?ownerEmail=user@example.com)
      const ownerEmail = req.query.ownerEmail;

      // 2. Initialize the MongoDB query object
      const query = {};

      // 3. Conditional filter: Only add the filter if the ownerEmail parameter is provided
      if (ownerEmail) {
        // We target the 'ownerEmail' field in the MongoDB document
        query.ownerEmail = ownerEmail;
      } else {
        // OPTIONAL: If no email is provided, you might want to return an error or an empty array
        // to enforce that this endpoint is only used for filtering.
        // For security, you should NOT return all data if no email is provided.
        return res
          .status(400)
          .send({ message: "Missing required 'ownerEmail' query parameter." });
      }

      try {
        // 4. Execute the find query with the specified filter
        const cursor = bloodCollection.find(query);
        const result = await cursor.toArray();

        // 5. Send the filtered results back
        res.send(result);
      } catch (error) {
        console.error("Error fetching myBloods:", error);
        res.status(500).send({
          message: "Internal server error while retrieving blood records.",
        });
      }
    });

    app.delete("/bloods/:id", async (req, res) => {
      const id = req.params.id;

      // 1. Validate the ID and convert it to MongoDB ObjectId
      if (!id || id.length !== 24) {
        return res.status(400).send({ message: "Invalid ID format." });
      }

      try {
        const query = { _id: new ObjectId(id) };

        // 2. Execute the deletion
        const result = await bloodCollection.deleteOne(query);

        // 3. Check if a document was actually deleted
        if (result.deletedCount === 0) {
          return res
            .status(404)
            .send({ message: "No document found with that ID." });
        }

        // 4. Send success response
        res.send({
          deletedCount: result.deletedCount,
          message: `Document with ID ${id} deleted successfully.`,
        });
      } catch (error) {
        console.error("Error deleting document:", error);
        // Send a 500 error for server/database issues
        res
          .status(500)
          .send({ message: "Internal server error during deletion." });
      }
    });

    app.get("/", (req, res) => {
      res.send("Hello World!");
    });

    // Send a ping to confirm a successful connection
    // await client.db("admin").command({ ping: 1 });
    console.log(
      "Pinged your deployment. You successfully connected to MongoDB!"
    );
  } finally {
    // Ensures that the client will close when you finish/error
    //await client.close();
  }
}
run().catch(console.dir);

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`);
});
