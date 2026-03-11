import { Router } from "express";
import schoolRoutes from "./school.routes.js";

const router = Router();

// Test/health endpoint
router.get('/health', (req, res) => {
  return res.status(200).json({ status: 'ok', uptime: process.uptime() });
});

router.use('/', schoolRoutes);
export default router;