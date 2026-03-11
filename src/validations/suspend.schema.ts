import Joi from "joi";

export const suspendSchema = Joi.object({
    student: Joi.string().email().required(),
});