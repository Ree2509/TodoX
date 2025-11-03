import dotenv from "dotenv";
import express from "express";
import taskRoute from "./route/taskRoute.js";
import connectDB  from "./config/db.js";
import cors from "cors";

dotenv.config();

const app = express();
const port = process.env.PORT || 6666;
app.use(express.json());
//middleware
app.use(cors());
const router = express.Router();

router.use("/tasks", taskRoute);


app.use(router);
connectDB().then(() =>{

    app.listen(port, () => {
        console.log(`Example app listening on port ${port}`);
    });
})


