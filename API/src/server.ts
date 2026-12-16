import app from "./app.ts";
import { connectToMongoDB } from "./config/db.ts";

app.listen(4000, () => {
  console.log("Server running on http://localhost:4000");
  connectToMongoDB();
});
