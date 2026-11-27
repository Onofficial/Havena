const Joi = require("joi");

const listingSchema = Joi.object({
    listing: Joi.object({
        title: Joi.string()
            .pattern(/^[a-zA-Z\s.,!?'-]+$/)
            .required(),

        description: Joi.string()
            .pattern(/^[a-zA-Z\s.,!?'-]+$/)
            .required(),

        location: Joi.string()
            .pattern(/^[a-zA-Z\s.,!?'-]+$/)
            .required(),

        country: Joi.string()
            .pattern(/^[a-zA-Z\s.,!?'-]+$/)
            .required(),

        price: Joi.number().required().min(0),

        image: Joi.string().allow("", null)
    }).required()
});

const reviewSchema = Joi.object({
    review: Joi.object({
        rating: Joi.number().min(1).max(5).required(),
        comment: Joi.string().trim().min(1).required(),
    }).required(),
});

module.exports = { listingSchema, reviewSchema };


