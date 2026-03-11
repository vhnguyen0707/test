import { Router } from "express";
import teacherStudentsRoutes from "./teacherStudents.routes";

const router = Router();
router.use("/", teacherStudentsRoutes);
export default router;