const mongoose = require("mongoose");

// review Schema 

const reviewSchema = new mongoose.Schema ({
    comment : String,
    rating : {
        type : Number,
        min : 1,
        max : 5,
    },
    createdAt : {
        type : Date,
        default: Date.now,
    },
});


const Review = mongoose.model("review", reviewSchema);


module.exports = Review;
