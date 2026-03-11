import { Router } from "express";
import * as controller from "../controllers/school.controller.js"

const router = Router()

router.post("/register", controller.registerStudents);
router.get("/commonstudents", controller.getCommonStudents);
router.post("/suspend", controller.suspendStudent);
router.post("/retrievefornotifications", controller.retrieveForNotifications);

export default router;