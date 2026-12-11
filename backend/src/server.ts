import { config } from "dotenv";

config();
import app from "./app";

const PORT = Number(process.env.PORT) || 5000;

if (!process.env.JWT_SECRET) {
  throw new Error("JWT_SECRET is required");
}

app.listen(PORT, () => {
  console.log(`FAMS backend running on port ${PORT}`);

  console.log(
    `API URL: http://localhost:${PORT}/api/v1`
  );
});