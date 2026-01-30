import express from "express"
import mainRouter from "./mainRouter.js"

const app = express()

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use("/api" , mainRouter)

app.listen(3000, () => {
    console.log("App running on Port: 3000")
})
