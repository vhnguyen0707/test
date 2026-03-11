import Joi from "joi";

export const getCommonStudentsSchema = Joi.object({
    teacher: Joi.alternatives()
        .try(
            Joi.string().email(),
            Joi.array().items(Joi.string().email())
        )
        .required()
});