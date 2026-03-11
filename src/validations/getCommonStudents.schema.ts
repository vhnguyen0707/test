import Joi from "joi";

export const getCommonStudentsSchema = Joi.object({
    teacher: Joi
        .array()
        .items(Joi.string().email())
        .min(1)
        .required()
        .single() // accept single value & treat it as array
});