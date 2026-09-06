import { Router, type IRouter } from "express";
import healthRouter from "./health";
import hcmRouter from "./hcm";

const router: IRouter = Router();

router.use(healthRouter);
router.use(hcmRouter);

export default router;
