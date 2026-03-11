import { Router } from "express";
import * as controller from "../controllers/teacherStudents.controller"

const router = Router()

router.post("/register", controller.registerStudents);
router.get("/common-students", controller.getCommonStudents);
router.post("/suspend", controller.suspendStudent);
router.post("/retrieve-notification-list", controller.retrieveNotificationStudentsList);

export default router;