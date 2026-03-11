import Joi from "joi";

export const registerSchema = Joi.object({
    teacher: Joi.string().email().required(),
    students: Joi.array().items(Joi.string().email()).min(1).required(),
});