const express = require("express");
const router = express.Router();
const Listing = require("../Models/listing");
const wrapAsync = require("../utils/wrapAsync");
const ExpressError = require("../utils/ExpressError");
const { listingSchema } = require("../schema.js");


//joi function 

const validateListing = (req, res, next) => {
    let result = listingSchema.validate(req.body);
    console.log(result);

    if (result.error) {
        let errMsg = result.error.details.map((el) => el.message).join(",");
        throw new ExpressError(400, errMsg);
    } else {
        req.validatedData = result.value;
        next();
    }
};


//index route 

// This router is mounted at /listings in app.js, so paths here are relative.
router.get("/", wrapAsync(async (req, res) => {
    let allListings = await Listing.find({});
    res.render("listings/index.ejs", { allListings });
}));

router.get("/new", (req, res) => {
    res.render("listings/new.ejs");
});

// create route
// app.post("/listings", wrapAsync(async (req, res) => {
//     let result =  listingSchema.validate(req.body);
//     console.log(result);
//     if (result.error) {
//         throw new ExpressError(400, result.error)
//     }
//     const newListing = new Listing(req.body.listing);
//     await newListing.save();
//     res.redirect(`/listings/${newListing._id}`);
// }));


router.post("/", validateListing, wrapAsync(async (req, res) => {

    const newListing = new Listing(req.validatedData.listing);

    await newListing.save();
    req.flash("success", "New listing created successfully.");

    res.redirect(`/listings/${newListing._id}`);
}));



//show route 

router.get("/:id", wrapAsync(async(req,res) => {
    let {id} = req.params;
    const listing = await Listing.findById(id).populate("reviews");

    if (!listing) {
        req.flash("error", "The listing you are looking for has already been deleted.");
        return res.redirect("/listings");
    }

    res.render("listings/show.ejs", { listing });
} ));

//edit route

router.get("/:id/edit", wrapAsync( async(req,res) => {
    let {id} = req.params;
    const listing = await Listing.findById(id);

    if (!listing) {
        req.flash("error", "The listing you are trying to edit no longer exists.");
        return res.redirect("/listings");
    }

    res.render("listings/edit.ejs", {listing});
})); 


// router.post("/test", (req, res) => {
//     console.log("TEST ROUTE HIT");
//     res.send("Route is working!");
// });

//update route

router.put("/:id",validateListing, wrapAsync ( async (req,res) => {
    let {id} = req.params;
    const listing = await Listing.findByIdAndUpdate(id, {...req.body.listing});

    if (!listing) {
        req.flash("error", "The listing you are trying to update no longer exists.");
        return res.redirect("/listings");
    }

    req.flash("success", "Listing updated successfully.");
    res.redirect("/listings")
}))

//delete route 

router.delete("/:id", wrapAsync(async (req,res) => {
    let {id} = req.params;
    const listing = await Listing.findByIdAndDelete(id);

    if (!listing) {
        req.flash("error", "The listing you are trying to delete no longer exists.");
        return res.redirect("/listings");
    }

    req.flash("success", "Listing deleted successfully.");
    res.redirect("/listings");
}));


module.exports = router;
