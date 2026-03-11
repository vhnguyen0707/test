import Joi from "joi";

export const retrieveForNotificationsSchema = Joi.object({
    teacher: Joi.string().email().required(),
    notification: Joi.string().required(),
});