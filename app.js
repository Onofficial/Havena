require("dotenv").config();
const express = require("express");
const app = express();
const mongoose = require("mongoose");
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");

//custom middlewares
const ExpressError = require("./utils/ExpressError");


app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.static(path.join(__dirname, "public")));
app.use(express.urlencoded({extended : true}));
app.use(express.json());
app.use(methodOverride("_method"));
app.engine('ejs', ejsMate);

// Listing routes
const listingsRouter = require("./routes/listings.js");
app.use("/listings", listingsRouter);

// Review routes

const reviewRouter = require("./routes/Review.js");
app.use("/listings/:id/reviews", reviewRouter);


main()
    .then(() => {
        console.log("MongoDB connected successfully");
    })
    .catch(err => console.log(err));

async function main() {
  await mongoose.connect(process.env.MONGO_URI);


}


app.get("/", (req,res) => {
    res.send("Hi, i am root")
})




app.all("/{*splat}", (req, res, next) => {
    next(new ExpressError(404, "Page Not Found"));
});

// custom middleware
app.use((err, req, res, next) => {
    let statusCode = err.statusCode || 500;
    let message = err.message || "Something went wrong!";

    // 400 — Bad Request
    if (statusCode === 400) {
        message = "The information you submitted is not valid.";
    }

    // 401 — Unauthorized
    if (statusCode === 401) {
        message = "You need to log in to continue.";
    }

    // 403 — Forbidden
    if (statusCode === 403) {
        message = "You do not have permission to access this page.";
    }

    // 404 — Not Found
    if (statusCode === 404) {
        message = "The page or listing you are looking for could not be found.";
    }

    // 500 — Internal Server Error
    if (statusCode === 500) {
        message = "Something went wrong on our end. Please try again later.";
    }

    res.status(statusCode).render("listings/error.ejs", {
        statusCode,
        message
    });
});

app.listen(8080, () => {
    console.log("server is listening to 8080");
});
